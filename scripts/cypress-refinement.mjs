import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import { Box3, Group, Matrix4, PerspectiveCamera, Quaternion, Vector3 } from 'three';
import { splitGlb } from './architecture/inspect-glb.mjs';
import { features, frameRay } from '../src/sky/directions.js';
import { viewpoints } from '../src/viewpoints.js';
import { PAINTING_CAMERA } from '../src/world/config.js';
import { routes } from '../src/world/roads.js';
import { groundY } from '../src/world/terrain.js';
import { addVillage, buildingAnchors, buildingFoundation } from '../src/world/village.js';

const { values: options } = parseArgs({ options: {
  'proxy-root': { type: 'string', default: '.review-output/phase-5-baseline-dist' },
  'baseline-root': { type: 'string', default: '.review-output/phase-5.4-baseline-dist' },
  candidates: { type: 'string', default: '.review-output/phase-5.4-cypress-candidates' },
  output: { type: 'string', default: '.review-output/phase-5.4-cypress-comparison.json' },
  validator: { type: 'string', default: '.review-output/phase-4-validator/package/index.js' },
} });
const relativeGlb = 'assets/vegetation/foreground-cypress.glb';
const worldPivot = new Vector3(-4.95, groundY(-4.95, 68), 68);
const validate = createRequire(import.meta.url)(resolve(options.validator));
const hash = (bytes) => createHash('sha256').update(bytes).digest('hex');

function matrixFor(node) {
  if (node.matrix) return new Matrix4().fromArray(node.matrix);
  return new Matrix4().compose(new Vector3(...(node.translation ?? [0, 0, 0])),
    new Quaternion(...(node.rotation ?? [0, 0, 0, 1])), new Vector3(...(node.scale ?? [1, 1, 1])));
}

async function glbModel(filename, building) {
  const bytes = await readFile(filename);
  const { json, binary } = splitGlb(bytes);
  assert(json.buffers.every(({ uri }) => !uri));
  if (!building) assert.equal(json.images.length, 2);
  const origin = building ? new Vector3(building.x, building.foundation, building.z) : worldPivot;
  const viewBytes = (index) => {
    const { byteOffset = 0, byteLength } = json.bufferViews[index];
    return binary.subarray(byteOffset, byteOffset + byteLength);
  };
  const triangles = [];
  const apex = new Vector3(0, -Infinity, 0);
  const bounds = new Box3();

  function readNode(index, parent) {
    const node = json.nodes[index];
    const matrix = parent.clone().multiply(matrixFor(node));
    for (const primitive of json.meshes[node.mesh]?.primitives ?? []) {
      const position = json.accessors[primitive.attributes.POSITION];
      const stride = json.bufferViews[position.bufferView].byteStride ?? 12;
      const positions = viewBytes(position.bufferView);
      const points = Array.from({ length: position.count }, (_, offset) => {
        const start = (position.byteOffset ?? 0) + offset * stride;
        const point = new Vector3(positions.readFloatLE(start), positions.readFloatLE(start + 4), positions.readFloatLE(start + 8))
          .applyMatrix4(matrix).add(origin);
        if (point.y > apex.y) apex.copy(point);
        bounds.expandByPoint(point);
        return point;
      });
      const element = json.accessors[primitive.indices];
      const indices = viewBytes(element.bufferView);
      const step = { 5121: 1, 5123: 2, 5125: 4 }[element.componentType];
      const surface = json.materials[primitive.material].name.includes('bark') ? 'bark' : 'foliage';
      for (let offset = 0; offset < element.count; offset += 3) {
        triangles.push({ surface, vertices: [0, 1, 2].map((j) => points[indices.readUIntLE((element.byteOffset ?? 0) + (offset + j) * step, step)]) });
      }
    }
    for (const child of node.children ?? []) readNode(child, matrix);
  }

  const scene = json.scenes[json.scene ?? 0];
  assert.equal(scene.nodes.length, 1);
  const anchor = json.nodes[scene.nodes[0]].extras;
  assert.equal(anchor.anchorId, building?.id ?? 'foreground-cypress');
  assert.equal(anchor.frontAxis, '+Z');
  readNode(scene.nodes[0], new Matrix4().makeRotationY(building?.yaw ?? 0));
  if (building) return { triangles, bounds, apex };
  assert(Math.abs(apex.y - worldPivot.y - 12.25) < 1e-5);
  const checked = await validate.validateBytes(new Uint8Array(bytes), { uri: relativeGlb });
  assert.equal(checked.issues.numErrors, 0);
  return { triangles, bounds, apex, asset: { sha256: hash(bytes), bytes: bytes.length,
    validatorVersion: checked.validatorVersion, validatorIssues: checked.issues,
    materials: json.materials.map(({ name }) => name), primitives: json.meshes.reduce((sum, mesh) => sum + mesh.primitives.length, 0),
    images: json.images.map(({ name, bufferView }) => {
      const image = viewBytes(bufferView);
      return { name, sha256: hash(image), bytes: image.length, width: image.readUInt32BE(16), height: image.readUInt32BE(20) };
    }) } };
}

async function proxyModel() {
  const { addLandscape } = await import(pathToFileURL(resolve(options['proxy-root'], 'src/world/landscape.js')).href);
  const world = new Group();
  addLandscape(world);
  world.updateMatrixWorld(true);
  const triangles = [];
  const bounds = new Box3();
  const apex = new Vector3(0, -Infinity, 0);
  world.traverse((mesh) => {
    if (!mesh.isMesh || !mesh.name.startsWith('Foreground cypress')) return;
    bounds.expandByObject(mesh, true);
    const positions = mesh.geometry.getAttribute('position');
    const indices = mesh.geometry.getIndex();
    for (let offset = 0; offset < (indices?.count ?? positions.count); offset += 3) {
      const vertices = [0, 1, 2].map((j) => new Vector3().fromBufferAttribute(positions, indices?.getX(offset + j) ?? offset + j).applyMatrix4(mesh.matrixWorld));
      for (const point of vertices) if (point.y > apex.y) apex.copy(point);
      triangles.push({ surface: /trunk/i.test(mesh.name) ? 'bark' : 'foliage', vertices });
    }
  });
  assert.equal(triangles.length, 1436);
  return { triangles, bounds, apex };
}

async function villageModels() {
  const group = new Group();
  const { hideProxy } = addVillage(group, groundY);
  const candidates = buildingAnchors.filter(({ replacementCandidate }) => replacementCandidate);
  for (const { id } of candidates) hideProxy(id);
  group.updateMatrixWorld(true);
  const village = [];
  group.traverse((mesh) => {
    if (!mesh.isInstancedMesh || !mesh.visible) return;
    const positions = mesh.geometry.getAttribute('position');
    const indices = mesh.geometry.getIndex();
    const matrix = new Matrix4();
    for (let i = 0; i < mesh.count; i += 1) {
      mesh.getMatrixAt(i, matrix);
      matrix.premultiply(mesh.matrixWorld);
      for (let offset = 0; offset < (indices?.count ?? positions.count); offset += 3) {
        const vertices = [0, 1, 2].map((j) => new Vector3().fromBufferAttribute(positions, indices?.getX(offset + j) ?? offset + j).applyMatrix4(matrix));
        village.push({ surface: 'masonry', vertices });
      }
    }
  });
  const detailed = await Promise.all(candidates.map(async (anchor) => {
    const foundation = buildingFoundation(anchor, groundY).bottom;
    const { triangles } = await glbModel(resolve(options['baseline-root'], 'assets/models', `${anchor.id}.glb`), { ...anchor, foundation });
    return [anchor.id, triangles];
  }));
  const church = detailed.find(([id]) => id === 'church')[1];
  village.push(...detailed.flatMap(([, triangles]) => triangles));
  return { village: { triangles: village }, church: { triangles: church } };
}

function upperGeometry(model) {
  const faces = model.triangles.filter(({ vertices }) => vertices.every((point) => point.y > worldPivot.y + 3.35))
    .map(({ vertices }) => vertices.map((point) => point.toArray().map((component) => component.toFixed(5)).join(',')).sort().join('|')).sort();
  return { triangles: faces.length, sha256: hash(faces.join('\n')) };
}

function frame(width, height, fieldOfView) {
  const camera = new PerspectiveCamera(fieldOfView, width / height, .08, 3600);
  const { position, yaw, pitch } = viewpoints.canonical;
  camera.position.fromArray(position);
  camera.rotation.set(pitch, yaw, 0, 'YXZ');
  camera.updateMatrixWorld();
  return camera;
}

function raster(model, camera, width, height) {
  const depth = new Float32Array(width * height).fill(Infinity);
  const mask = new Uint8Array(width * height);
  const edge = (a, b, x, y) => (x - a[0]) * (b[1] - a[1]) - (y - a[1]) * (b[0] - a[0]);
  for (const { surface, vertices } of model.triangles) {
    const points = vertices.map((world) => {
      const p = world.clone().project(camera);
      return [(p.x + 1) * width / 2, (1 - p.y) * height / 2, p.z];
    });
    const [a, b, c] = points;
    const area = edge(a, b, c[0], c[1]);
    if (!area) continue;
    const minX = Math.max(0, Math.floor(Math.min(a[0], b[0], c[0])));
    const maxX = Math.min(width - 1, Math.ceil(Math.max(a[0], b[0], c[0])));
    const minY = Math.max(0, Math.floor(Math.min(a[1], b[1], c[1])));
    const maxY = Math.min(height - 1, Math.ceil(Math.max(a[1], b[1], c[1])));
    const label = surface === 'bark' ? 1 : 2;
    for (let y = minY; y <= maxY; y += 1) {
      for (let x = minX; x <= maxX; x += 1) {
        const ua = edge(b, c, x + .5, y + .5) / area;
        const ub = edge(c, a, x + .5, y + .5) / area;
        const uc = 1 - ua - ub;
        if (ua < 0 || ub < 0 || uc < 0) continue;
        const sample = x + y * width;
        const z = ua * a[2] + ub * b[2] + uc * c[2];
        if (z >= depth[sample]) continue;
        depth[sample] = z;
        mask[sample] = label;
      }
    }
  }
  return mask;
}

function maskMetrics(mask, proxy, city, model, camera, width, height) {
  const extent = [width, height, -1, -1];
  const barkRows = [height, -1];
  let treePixels = 0;
  let lowerFoliagePixels = 0;
  let visibleBarkPixels = 0;
  let union = 0;
  let intersect = 0;
  let villagePixelsCovered = 0;
  let churchPixelsCovered = 0;
  const lowerPixel = Math.floor(height * .8) * width;
  const skyCentres = ['moon', 'venus', 'swirl', 'eddy'].map((name) => [name, features[name]]);
  skyCentres.push(...features.stars.map((uv, index) => [`star-${index + 1}`, uv]));
  const skyProbes = Object.fromEntries(skyCentres.map(([name, uv]) => {
    const ray = new Vector3(...frameRay(...uv)).multiplyScalar(2000).add(camera.position).project(camera);
    const x = Math.floor((ray.x + 1) * width / 2);
    const y = Math.floor((1 - ray.y) * height / 2);
    return [name, x >= 0 && x < width && y >= 0 && y < height && Boolean(mask[x + y * width])];
  }));
  for (let i = 0; i < mask.length; i += 1) {
    if (mask[i] || proxy[i]) union += 1;
    if (mask[i] && proxy[i]) intersect += 1;
    const value = mask[i];
    if (!value) continue;
    if (city.village[i]) villagePixelsCovered += 1;
    if (city.church[i]) churchPixelsCovered += 1;
    const x = i % width;
    const y = (i - x) / width;
    treePixels += 1;
    extent[0] = Math.min(extent[0], x);
    extent[1] = Math.min(extent[1], y);
    extent[2] = Math.max(extent[2], x);
    extent[3] = Math.max(extent[3], y);
    if (value === 2 && i >= lowerPixel) lowerFoliagePixels += 1;
    if (value === 1) {
      visibleBarkPixels += 1;
      barkRows[0] = Math.min(barkRows[0], y);
      barkRows[1] = Math.max(barkRows[1], y);
    }
  }
  const tip = model.apex.clone().project(camera);
  return { extent, normalizedApex: [(tip.x + 1) / 2, (1 - tip.y) / 2], treePixels, lowerFoliagePixels,
    visibleBarkPixels, visibleBarkVerticalPixels: Math.max(0, barkRows[1] - barkRows[0] + 1), proxyIntersectionOverUnion: intersect / union,
    villagePixelsCovered, churchPixelsCovered, skyProbes };
}

function lowSamples(model) {
  const result = [];
  for (const { vertices } of model.triangles) {
    if (vertices.every((point) => point.y > worldPivot.y + 2.40)) continue;
    const [a, b, c] = vertices;
    const subdivisions = Math.max(1, Math.ceil(Math.max(a.distanceTo(b), a.distanceTo(c), b.distanceTo(c)) / .075));
    const point = new Vector3();
    for (let i = 0; i <= subdivisions; i += 1) {
      for (let j = 0; j <= subdivisions - i; j += 1) {
        point.copy(a).multiplyScalar(1 - (i + j) / subdivisions).addScaledVector(b, i / subdivisions).addScaledVector(c, j / subdivisions);
        const aboveGround = point.y - groundY(point.x, point.z);
        if (aboveGround < .22 || aboveGround > 1.96) continue;
        result.push([point.x - worldPivot.x, point.z - worldPivot.z, aboveGround]);
      }
    }
  }
  return result;
}

function separationFromDescent(x, z, radius) {
  const { width, points } = routes.descent;
  let nearest = Infinity;
  for (let i = 1; i < points.length; i += 1) {
    const [ax, az] = points[i - 1];
    const [bx, bz] = points[i];
    const dx = bx - ax;
    const dz = bz - az;
    const fraction = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)));
    nearest = Math.min(nearest, Math.hypot(x - ax - fraction * dx, z - az - fraction * dz));
  }
  return nearest - width / 2 - radius;
}

function collisionEstimate(samples) {
  const across = [-Infinity, -.50, .48, Infinity];
  const circles = [];
  const rounded = (number, places = 2) => Number(number.toFixed(places));
  for (let i = 1; i < across.length; i += 1) {
    const sector = samples.filter(([x]) => x >= across[i - 1] && x < across[i]);
    if (!sector.length) continue;
    const x = rounded((Math.min(...sector.map(([x]) => x)) + Math.max(...sector.map(([x]) => x))) / 2);
    const z = rounded((Math.min(...sector.map(([, z]) => z)) + Math.max(...sector.map(([, z]) => z))) / 2);
    const enclosingRadius = Math.max(...sector.map(([px, pz]) => Math.hypot(x - px, z - pz)));
    const radius = Math.max(.20, rounded(enclosingRadius - .10));
    circles.push({ x, z, radius });
  }
  const included = [...circles, { x: 0, z: 0, radius: .3925 }];
  const maxOutside = Math.max(0, ...samples.map(([x, z]) => Math.min(...included.map((circle) => Math.hypot(x - circle.x, z - circle.z) - circle.radius))));
  return { roughSuggestion: circles, maxSampleOutsideCircle: maxOutside,
    minimumPlayerCentreDistanceToSamples: .32 - maxOutside,
    minimumDistanceFromRoadEdge: Math.min(...included.map(({ x, z, radius }) => separationFromDescent(worldPivot.x + x, worldPivot.z + z, radius))) };
}

const models = { proxy: await proxyModel(), submitted: await glbModel(resolve(options['baseline-root'], relativeGlb)) };
for (const candidate of ['tapered', 'full']) models[candidate] = await glbModel(resolve(options.candidates, candidate, relativeGlb));
const records = Object.fromEntries(Object.entries(models).map(([name, model]) => {
  const samples = lowSamples(model);
  const along = (axis) => [Math.min(...samples.map((point) => point[axis])), Math.max(...samples.map((point) => point[axis]))];
  return [name, { ...model.asset, triangles: model.triangles.length,
    localBounds: { minimum: model.bounds.min.clone().sub(worldPivot).toArray(), maximum: model.bounds.max.clone().sub(worldPivot).toArray() },
    upperGeometry: upperGeometry(model), lowBand: { samples: samples.length, x: along(0), z: along(1), maxCentredRadius: Math.max(...samples.map(([x, z]) => Math.hypot(x, z))),
      collisionEstimate: collisionEstimate(samples) },
    views: {} }];
}));
for (const candidate of ['tapered', 'full']) {
  assert.deepEqual(records[candidate].upperGeometry, records.submitted.upperGeometry, `${candidate}: upper triangles changed`);
  assert.deepEqual(records[candidate].images, records.submitted.images, `${candidate}: embedded palette images changed`);
}

const buildings = await villageModels();
for (const [name, width, height, fov] of [['painting1250', 1250, 1000, PAINTING_CAMERA.fov], ['painting1920', 1920, 1080, PAINTING_CAMERA.fov]]) {
  const camera = frame(width, height, fov);
  const proxy = raster(models.proxy, camera, width, height);
  const city = { village: raster(buildings.village, camera, width, height), church: raster(buildings.church, camera, width, height) };
  for (const [entry, model] of Object.entries(models)) {
    records[entry].views[name] = maskMetrics(entry === 'proxy' ? proxy : raster(model, camera, width, height), proxy, city, model, camera, width, height);
  }
}
const result = { baselineRevision: 'e2cb9ce2956a01103fcd7ead8fb5b72b04874004',
  proxyRevision: '6148c128a5a958ba78b14d851c4dbb3f7ee7c66c',
  method: 'Depth-rasterized isolated tree triangles at pixel centres using the fixed camera. Both triangle sides included. The output measures geometric projected silhouette and visible bark before terrain occlusion. Lower foliage is sampled in the bottom fifth of each frame. Village and church overlap use the actual architectural GLBs at their anchors and the simplified house instance meshes, without terrain occlusion. Celestial probes refer to the existing artist-authored centre directions. The upper signature covers sorted triangles with every vertex above local Y 3.35 m, rounded to five decimal places. Walk-height samples use barycentric subdivision at intervals no greater than 0.075 m and the actual ground beneath each sample.',
  worldPivot: worldPivot.toArray(), lowBandAboveGround: [.22, 1.96], models: records };
await writeFile(resolve(options.output), `${JSON.stringify(result, null, 2)}\n`);
for (const [label, data] of Object.entries(records)) console.log(label, data.triangles, data.views.painting1250, data.lowBand);
