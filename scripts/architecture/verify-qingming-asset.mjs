import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { pathToFileURL } from 'node:url';
import { Box3, DoubleSide, Raycaster, Texture, Triangle, Vector3 } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { splitGlb } from './inspect-glb.mjs';

function pngOrJpegSize(data, mime) {
  if (mime === 'image/png') {
    assert(data.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])));
    assert.equal(data.toString('ascii', 12, 16), 'IHDR');
    return [data.readUInt32BE(16), data.readUInt32BE(20)];
  }
  assert.equal(mime, 'image/jpeg', 'Use embedded PNG or JPEG until a separate texture compression study.');
  assert.equal(data.readUInt16BE(0), 0xffd8);
  const sofSegments = new Set([0xc0, 0xc1, 0xc2, 0xc3, 0xc5, 0xc6, 0xc7, 0xc9, 0xca, 0xcb, 0xcd, 0xce, 0xcf]);
  for (let offset = 2; offset + 4 <= data.length;) {
    assert.equal(data[offset], 0xff, 'Invalid JPEG marker order.');
    const marker = data[++offset];
    if (marker === 0xff) continue;
    offset += 1;
    const length = data.readUInt16BE(offset);
    assert(length >= 2 && offset + length <= data.length && marker !== 0xda, 'JPEG has no valid frame size.');
    if (sofSegments.has(marker)) {
      assert(length >= 8);
      return [data.readUInt16BE(offset + 5), data.readUInt16BE(offset + 3)];
    }
    offset += length;
  }
  throw new Error('JPEG has no valid frame size.');
}

export function inspectAssetTextures(json, binary) {
  assert.equal(json.asset.version, '2.0');
  assert(!json.extensionsRequired?.length, 'Required extensions must be separately approved for offline QA and runtime.');
  assert(!(json.extensionsUsed ?? []).some((extension) => /draco|meshopt|basisu|texture_webp|texture_avif/i.test(extension)),
    'This verifier uses self-contained core geometry and PNG/JPEG textures.');
  assert(json.buffers.length === 1 && !json.buffers[0].uri && json.buffers[0].byteLength > 0
    && json.buffers[0].byteLength <= binary.length, 'Use a single embedded binary buffer.');
  const images = (json.images ?? []).map(({ name, mimeType, uri, bufferView }) => {
    assert(!uri && Number.isInteger(bufferView), 'Image must be embedded without a URI.');
    const { buffer, byteOffset = 0, byteLength } = json.bufferViews[bufferView];
    assert(buffer === 0 && byteOffset >= 0 && byteLength > 0 && byteOffset + byteLength <= binary.length);
    const data = binary.subarray(byteOffset, byteOffset + byteLength);
    const [width, height] = pngOrJpegSize(data, mimeType);
    assert(width > 0 && height > 0, 'Image dimensions must be positive.');
    return { name, mimeType, width, height, bytes: data.length, sha256: createHash('sha256').update(data).digest('hex') };
  });
  for (const { source } of json.textures ?? []) {
    assert(Number.isInteger(source) && source >= 0 && source < images.length, 'Invalid embedded texture reference.');
  }
  return images;
}

function checkMeshes(scene, protectedBoxes) {
  let meshCount = 0;
  let triangles = 0;
  const triangle = new Triangle();
  const vectors = [triangle.a, triangle.b, triangle.c];
  const meshes = [];
  scene.traverse((mesh) => {
    if (!mesh.isMesh) return;
    assert(!mesh.isSkinnedMesh && !Object.keys(mesh.geometry.morphAttributes).length,
      'Check separately approved skin or morph animation before reusing this static clearance harness.');
    assert(mesh.matrixWorld.elements.every(Number.isFinite));
    const { index, attributes } = mesh.geometry;
    const positions = attributes.position;
    assert(positions && positions.count > 0 && positions.itemSize === 3, 'Mesh is missing 3D vertices.');
    for (const name of ['position', 'normal', 'uv']) {
      const attribute = attributes[name];
      assert(attribute?.count === positions.count && (attribute.isInterleavedBufferAttribute
        ? attribute.data.array : attribute.array).every(Number.isFinite), `Missing or non-finite ${name} attribute.`);
    }
    const elements = index?.count ?? positions.count;
    assert(elements > 0 && elements % 3 === 0, 'Each primitive must contain whole triangles.');
    for (let element = 0; element < elements; element += 3) {
      for (const [i, v] of vectors.entries()) {
        const vertex = index ? index.getX(element + i) : element + i;
        assert(Number.isInteger(vertex) && vertex >= 0 && vertex < positions.count, 'Invalid geometry index.');
        v.fromBufferAttribute(positions, vertex).applyMatrix4(mesh.matrixWorld);
      }
      assert(vectors.every(({ x, y, z }) => [x, y, z].every(Number.isFinite)), 'Invalid transformed vertex.');
      assert(triangle.getArea() > 0, 'Found a zero-area render triangle.');
      for (const { label, box } of protectedBoxes) {
        assert(!box.intersectsTriangle(triangle), `Geometry intersects protected opening ${label}.`);
      }
    }
    meshCount += 1;
    triangles += elements / 3;
    meshes.push(mesh);
  });
  assert(meshCount > 0 && triangles > 0, 'No valid render mesh found in the active scene.');
  return { meshCount, triangles, meshes };
}

function checkDeck(meshes, bounds, checks) {
  if (!checks.deckRaySamplesM?.length) return null;
  for (const mesh of meshes) {
    for (const material of [mesh.material].flat()) material.side = DoubleSide;
  }
  const down = new Vector3(0, -1, 0);
  const ray = new Raycaster();
  let maxDifferenceM = 0;
  for (const [x, expectedY, z] of checks.deckRaySamplesM) {
    ray.set(new Vector3(x, bounds.max.y + 1, z), down);
    const hit = ray.intersectObjects(meshes, false)[0];
    assert(hit, `Walking-surface ray missed at local X/Z ${x}/${z}.`);
    const difference = Math.abs(hit.point.y - expectedY);
    assert(difference <= checks.deckToleranceM, `Surface Y miss ${difference} m at local X/Z ${x}/${z}.`);
    maxDifferenceM = Math.max(maxDifferenceM, difference);
  }
  return { samples: checks.deckRaySamplesM.length, maxDifferenceM };
}

export async function verifyQingmingAsset(bytes, { assetId, inventory, boundsToleranceM = .03 } = {}) {
  const { json, binary } = splitGlb(bytes);
  const images = inspectAssetTextures(json, binary);
  const sceneRoots = json.scenes[json.scene ?? 0].nodes;
  assert.equal(sceneRoots.length, 1, 'Use one container root in the GLB scene.');
  const rootNode = json.nodes[sceneRoots[0]];
  const root = rootNode.extras;
  const expectedAsset = assetId ?? root?.assetId;
  assert(expectedAsset && root?.assetId === expectedAsset && root.frontAxis === '+Z', 'Name a single asset root and +Z front.');
  assert.equal(rootNode.name, expectedAsset, 'Root name must equal stable asset ID.');
  for (const { primitives } of json.meshes ?? []) {
    assert(primitives.every(({ mode = 4 }) => mode === 4), 'Assets use triangle primitives.');
  }
  const loader = new GLTFLoader();
  // Preserve the full scene and geometry decode. Offline image checks above read the embedded bytes.
  loader.register(() => ({ name: 'OfflineTextureRead', loadTexture: () => Promise.resolve(new Texture()) }));
  const parsed = await loader.parseAsync(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.length), '');
  const { scene } = parsed;
  scene.updateMatrixWorld(true);
  const [sceneRoot] = scene.children;
  assert(sceneRoot.position.length() < 1e-6 && sceneRoot.quaternion.angleTo(scene.quaternion) < 1e-6
    && sceneRoot.scale.toArray().every((axis) => Math.abs(axis - 1) < 1e-6), 'Use a zero, unrotated, unit-scale local root.');
  const front = scene.getObjectByName('Facade_+Z') ?? scene.getObjectByName('Facade +Z');
  assert.equal(front?.userData.entranceFacing, '+Z', 'Missing authored +Z heading marker.');
  assert(front.getWorldPosition(new Vector3()).z > .01, 'Heading marker must lie on the positive Z side after export.');

  const spec = inventory?.assetClasses.find(({ id }) => id === expectedAsset);
  assert(!inventory || spec, `Unknown asset ${expectedAsset} in inventory.`);
  const checks = spec?.machineClearanceChecks ?? {};
  const protectedBoxes = (checks.protectedBoxesM ?? []).map(({ label, min, max }) => ({ label,
    box: new Box3(new Vector3(...min).addScalar(.002), new Vector3(...max).addScalar(-.002)),
  }));
  const { meshCount, triangles, meshes } = checkMeshes(scene, protectedBoxes);
  const bounds = new Box3().setFromObject(scene, true);
  const size = bounds.getSize(new Vector3()).toArray();
  assert(size.every((axis) => Number.isFinite(axis) && axis > 0), 'Asset bounds must be three-dimensional and finite.');
  const materials = (json.materials ?? []).map(({ name }) => name);
  assert(materials.length && materials.every((name) => typeof name === 'string' && name.length), 'Use named material slots.');
  if (spec) {
    assert(triangles <= spec.proposedTriangleBudget.lod0, 'LOD0 exceeds the working triangle budget.');
    const missing = spec.requiredMaterialSlots.filter((name) => !materials.includes(name));
    assert(missing.length === 0, `Missing material slots: ${missing.join(', ')}`);
    assert(images.every(({ width, height }) => Math.max(width, height) <= spec.proposedTextureBudget.maxEdgePx),
      'Texture exceeds the declared working cap.');
  }
  const limits = checks.maxLocalSizeM;
  if (limits) assert(size.every((axis, i) => axis <= limits[i] + boundsToleranceM), 'Geometry extends beyond the protected envelope.');
  if (checks.expectedBoundsM) {
    for (const [key, vector] of Object.entries({ min: bounds.min, max: bounds.max })) {
      assert(vector.toArray().every((value, i) => Math.abs(value - checks.expectedBoundsM[key][i]) <= boundsToleranceM),
        `Asset ${key} bounds differ from the expected calibration envelope.`);
    }
  }
  const deck = checkDeck(meshes, bounds, checks);
  return { assetId: expectedAsset, bytes: bytes.length, sha256: createHash('sha256').update(bytes).digest('hex'),
    generator: json.asset.generator, localFront: '+Z', localPivotM: sceneRoot.position.toArray(),
    localFrontMarkerM: front.getWorldPosition(new Vector3()).toArray(), sizeM: size, boundsM: { min: bounds.min.toArray(), max: bounds.max.toArray() },
    meshCount, triangles, materials, images, textureCount: (json.textures ?? []).length,
    verifiedOpeningCount: protectedBoxes.length, deck,
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const { values, positionals } = parseArgs({ allowPositionals: true, options: {
    spec: { type: 'string' }, asset: { type: 'string' }, output: { type: 'string' },
  } });
  assert(positionals.length === 1, 'Supply one GLB path. Use --spec for a Qingming inventory and --asset for the required asset ID.');
  const inventory = values.spec ? JSON.parse(await readFile(values.spec, 'utf8')) : undefined;
  const result = await verifyQingmingAsset(await readFile(positionals[0]), { assetId: values.asset, inventory });
  const report = `${JSON.stringify(result, null, 2)}\n`;
  if (values.output) await writeFile(values.output, report);
  console.log(report.trim());
}
