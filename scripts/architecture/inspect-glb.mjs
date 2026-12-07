import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { Matrix4, Quaternion, Vector3 } from 'three';

export function splitGlb(bytes) {
  assert.equal(bytes.toString('ascii', 0, 4), 'glTF');
  assert.equal(bytes.readUInt32LE(4), 2);
  assert.equal(bytes.readUInt32LE(8), bytes.length);
  const jsonBytes = bytes.readUInt32LE(12);
  assert.equal(bytes.toString('ascii', 16, 20), 'JSON');
  const jsonEnd = 20 + jsonBytes;
  const json = JSON.parse(bytes.toString('utf8', 20, jsonEnd));
  const binBytes = bytes.readUInt32LE(jsonEnd);
  assert.equal(bytes.toString('ascii', jsonEnd + 4, jsonEnd + 8), 'BIN\0');
  assert.equal(jsonEnd + 8 + binBytes, bytes.length);
  return { json, binary: bytes.subarray(jsonEnd + 8) };
}

function matrixFor(node) {
  if (node.matrix) return new Matrix4().fromArray(node.matrix);
  return new Matrix4().compose(
    new Vector3(...(node.translation ?? [0, 0, 0])),
    new Quaternion(...(node.rotation ?? [0, 0, 0, 1])),
    new Vector3(...(node.scale ?? [1, 1, 1])),
  );
}

export function inspectGlb(bytes, walkingBandHeight = 2.2) {
  const { json, binary } = splitGlb(bytes);
  assert.equal(json.asset.version, '2.0');
  assert(json.buffers.length === 1 && !json.buffers[0].uri);
  assert(!json.extensionsRequired?.length, 'Runtime assets use core glTF without required decoders.');
  const bufferView = (id) => {
    const { buffer, byteOffset = 0, byteLength } = json.bufferViews[id];
    assert.equal(buffer, 0);
    assert(byteOffset + byteLength <= binary.length);
    return binary.subarray(byteOffset, byteOffset + byteLength);
  };

  const materials = json.materials.map(({ name, normalTexture, emissiveFactor, pbrMetallicRoughness }) => ({
    name, hasNormal: Boolean(normalTexture), hasAlbedo: Boolean(pbrMetallicRoughness?.baseColorTexture), emissiveFactor,
  }));
  const images = json.images.map(({ name, mimeType, uri, bufferView: view }) => {
    assert(!uri && Number.isInteger(view), 'Images are embedded in the GLB.');
    assert.equal(mimeType, 'image/png');
    const pixels = bufferView(view);
    assert.equal(pixels.toString('ascii', 12, 16), 'IHDR');
    return { name, mimeType, width: pixels.readUInt32BE(16), height: pixels.readUInt32BE(20), bytes: pixels.length,
      sha256: createHash('sha256').update(pixels).digest('hex') };
  });
  const digest = createHash('sha256');
  const min = new Vector3(Infinity, Infinity, Infinity);
  const max = new Vector3(-Infinity, -Infinity, -Infinity);
  const apex = new Vector3();
  let nearGroundX = 0;
  let nearGroundZ = 0;
  let primitives = 0;
  let triangles = 0;
  let vertices = 0;
  let anchor;
  let front;

  function measureLowPoint(x, z) {
    nearGroundX = Math.max(nearGroundX, Math.abs(x));
    nearGroundZ = Math.max(nearGroundZ, Math.abs(z));
  }

  function measureBandEdge(a, b) {
    if ((a.y <= walkingBandHeight) === (b.y <= walkingBandHeight)) return;
    const t = (walkingBandHeight - a.y) / (b.y - a.y);
    measureLowPoint(a.x + (b.x - a.x) * t, a.z + (b.z - a.z) * t);
  }

  function visit(index, parent) {
    const node = json.nodes[index];
    const matrix = parent.clone().multiply(matrixFor(node));
    if (node.extras?.anchorId) anchor = { ...node.extras, pivot: new Vector3().setFromMatrixPosition(matrix).toArray() };
    if (node.extras?.entranceFacing === '+Z') front = new Vector3().setFromMatrixPosition(matrix).toArray();
    if (node.mesh !== undefined) {
      digest.update(JSON.stringify(matrix.toArray()));
      for (const primitive of json.meshes[node.mesh].primitives) {
        assert.equal(primitive.mode ?? 4, 4, 'Only triangle primitives are allowed in the samples.');
        for (const key of ['POSITION', 'NORMAL', 'TEXCOORD_0']) {
          assert(Number.isInteger(primitive.attributes[key]), `Primitive is missing ${key}`);
        }
        const position = json.accessors[primitive.attributes.POSITION];
        assert.equal(position.componentType, 5126);
        assert.equal(position.type, 'VEC3');
        const stride = json.bufferViews[position.bufferView].byteStride ?? 12;
        const data = bufferView(position.bufferView);
        const points = [];
        for (let i = 0; i < position.count; i += 1) {
          const offset = (position.byteOffset ?? 0) + i * stride;
          const vertex = new Vector3(data.readFloatLE(offset), data.readFloatLE(offset + 4), data.readFloatLE(offset + 8)).applyMatrix4(matrix);
          points.push(vertex);
          min.min(vertex);
          if (vertex.y > max.y) apex.copy(vertex);
          max.max(vertex);
          if (vertex.y <= walkingBandHeight) measureLowPoint(vertex.x, vertex.z);
        }
        const indexAccessor = json.accessors[primitive.indices];
        const elements = indexAccessor?.count ?? position.count;
        assert.equal(elements % 3, 0);
        let indexAt = (element) => element;
        if (indexAccessor) {
          const indexData = bufferView(indexAccessor.bufferView);
          const componentBytes = { 5121: 1, 5123: 2, 5125: 4 }[indexAccessor.componentType];
          assert(componentBytes, 'Expected unsigned triangle indices.');
          indexAt = (element) => indexData.readUIntLE((indexAccessor.byteOffset ?? 0) + element * componentBytes, componentBytes);
        }
        for (let element = 0; element < elements; element += 3) {
          const a = points[indexAt(element)];
          const b = points[indexAt(element + 1)];
          const c = points[indexAt(element + 2)];
          measureBandEdge(a, b);
          measureBandEdge(b, c);
          measureBandEdge(c, a);
        }
        triangles += elements / 3;
        vertices += position.count;
        primitives += 1;
        const attributes = Object.entries(primitive.attributes).sort(([a], [b]) => a.localeCompare(b));
        for (const [name, accessorId] of [...attributes, ['indices', primitive.indices]]) {
          if (accessorId === undefined) continue;
          const accessor = json.accessors[accessorId];
          digest.update(JSON.stringify([name, accessor.type, accessor.componentType, accessor.count, accessor.byteOffset ?? 0]));
          digest.update(bufferView(accessor.bufferView));
        }
      }
    }
    for (const child of node.children ?? []) visit(child, matrix);
  }

  for (const index of json.scenes[json.scene ?? 0].nodes) visit(index, new Matrix4());
  assert(anchor && front && primitives > 0);
  const sha256 = createHash('sha256').update(bytes).digest('hex');
  return {
    bytes: bytes.length, sha256, geometrySha256: digest.digest('hex'), generator: json.asset.generator,
    bounds: { min: min.toArray(), max: max.toArray(), size: max.clone().sub(min).toArray(), apex: apex.toArray() },
    nearGroundX, nearGroundZ, anchor, front,
    meshCount: json.meshes.length, primitives, triangles, vertices,
    materialCount: materials.length, materials,
    textureCount: json.textures.length, images,
    estimatedTextureBytes: Math.ceil(images.reduce((sum, { width, height }) => sum + width * height * 4 * 4 / 3, 0)),
  };
}
