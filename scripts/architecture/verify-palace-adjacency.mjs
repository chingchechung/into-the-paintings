// Validate the three exterior volumes in world coordinates, including partial load / fallback states.
import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
import { basename, join } from 'node:path';
import { Matrix4, Texture, Vector3 } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { createEastReach } from '../../src/worlds/qingming-riverside/handscroll-east.js';
import { flatBank } from '../../src/worlds/qingming-riverside/handscroll-layout.js';
import { landmarks } from '../../src/worlds/qingming-riverside/landmark-registry.js';
import { groundY } from '../../src/worlds/qingming-riverside/landscape-prototype.js';

const [folder] = process.argv.slice(2);
const { footprints, proxies } = createEastReach({ groundY });
const splitY = flatBank + 2.10;
const elevations = new Set([splitY]);
const modes = ['proxy', 'lod0', 'lod1', 'lod2'];
const slots = { south: 'garden-palace-south-gate', palace: 'garden-palace-central', wing: 'garden-palace-wing' };
const round = value => Number(value.toFixed(6));

async function load(spec, level) {
  const file = basename(spec.files[level]);
  const bytes = await readFile(join(folder, file.slice(0, -4), file));
  const loader = new GLTFLoader();
  loader.register(() => ({ name: 'GeometryOnly', loadTexture: () => Promise.resolve(new Texture()) }));
  const { scene } = await loader.parseAsync(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.length), '');
  const { assetId, variantId, lod } = scene.children[0].userData;
  assert.deepEqual([assetId, variantId, lod], [spec.assetId, spec.id, level]);
  scene.position.fromArray(spec.pivot);
  scene.rotation.y = spec.yaw;
  return scene;
}

function worldEdges(group, footprint, proxy) {
  const edges = [];
  let excess = -Infinity;
  function checkLow(x, z) {
    excess = Math.max(excess, Math.abs(x - footprint.x) - footprint.halfWidth,
      Math.abs(z - footprint.z) - footprint.halfDepth);
  }
  group.updateWorldMatrix(true, true);
  group.traverse(mesh => {
    if (!mesh.isMesh) return;
    const { index, attributes: { position } } = mesh.geometry;
    const n = index?.count ?? position.count;
    assert.equal(n % 3, 0);
    for (let instance = 0; instance < (mesh.isInstancedMesh ? mesh.count : 1); instance++) {
      const matrix = new Matrix4();
      if (mesh.isInstancedMesh) mesh.getMatrixAt(instance, matrix);
      matrix.premultiply(mesh.matrixWorld);
      const points = Array.from({ length: position.count }, (_, i) =>
        new Vector3().fromBufferAttribute(position, i).applyMatrix4(matrix));
      const point = i => points[index ? index.getX(i) : i];
      for (let i = 0; i < n; i += 3) {
        for (let j = 0; j < 3; j++) {
          const a = point(i + j), b = point(i + (j + 1) % 3);
          elevations.add(a.y);
          if (a.y <= splitY) checkLow(a.x, a.z);
          const [lo, hi] = a.y <= b.y ? [a, b] : [b, a];
          if (lo.y < splitY && splitY < hi.y) {
            const { x, z } = lo.clone().lerp(hi, (splitY - lo.y) / (hi.y - lo.y));
            checkLow(x, z);
          }
          edges.push([lo, hi]);
        }
      }
    }
  });
  // Existing greybox coping extends 2 cm over the footprint. New meshes must fit fully.
  // The proxy instance matrix stores world coordinates at Float32 precision near X=480 m.
  assert(Number.isFinite(excess) && excess <= (proxy ? .02 : 0) + .00002,
    footprint.id + ' low projection ' + excess);
  return { edges, excess };
}

const models = {};
for (const [id, collider] of Object.entries(slots)) {
  const spec = landmarks.find(entry => entry.id === id);
  const footprint = footprints.find(entry => entry.id === collider);
  assert.deepEqual(spec.pivot, [footprint.x, flatBank, footprint.z]);
  models[id] = [worldEdges(proxies[id], footprint, true)];
  for (let lod = 0; lod <= 2; lod++) models[id].push(worldEdges(await load(spec, lod), footprint, false));
}

// A triangle's Z extrema at fixed Y lie on its edges. Between consecutive vertex
// heights the active edges are affine in Y. The minimum gap between any two
// edges therefore occurs at an endpoint. Projecting across all X is conservative.
const heights = [...elevations].sort((a, b) => a - b);
const at = new Map(heights.map((y, i) => [y, i]));
for (const group of Object.values(models)) {
  for (const model of group) {
    const min = new Float64Array(heights.length).fill(Infinity);
    const max = new Float64Array(heights.length).fill(-Infinity);
    for (const [a, b] of model.edges) {
      const first = at.get(a.y), last = at.get(b.y);
      if (first === last) {
        min[first] = Math.min(min[first], a.z, b.z);
        max[first] = Math.max(max[first], a.z, b.z);
        continue;
      }
      for (let i = first; i <= last; i++) {
        const z = a.z + (b.z - a.z) * ((heights[i] - a.y) / (b.y - a.y));
        min[i] = Math.min(min[i], z);
        max[i] = Math.max(max[i], z);
      }
    }
    model.min = min;
    model.max = max;
  }
}

const pairs = [];
for (const [a, b] of [['south', 'palace'], ['palace', 'wing'], ['south', 'wing']]) {
  for (const [i, near] of models[a].entries()) {
    for (const [j, far] of models[b].entries()) {
      const lowAndHigh = [Infinity, Infinity];
      for (const [k, y] of heights.entries()) {
        const gap = far.min[k] - near.max[k];
        if (y <= splitY) lowAndHigh[0] = Math.min(lowAndHigh[0], gap);
        if (y >= splitY) lowAndHigh[1] = Math.min(lowAndHigh[1], gap);
      }
      const pair = { a, b, first: modes[i], second: modes[j], lowGapM: round(lowAndHigh[0]), highGapM: round(lowAndHigh[1]) };
      assert(lowAndHigh.every(gap => Number.isFinite(gap) && gap > .001), JSON.stringify(pair));
      pairs.push(pair);
    }
  }
}
const productionPairs = pairs.filter(p => p.first !== 'proxy' && p.second !== 'proxy').length;
assert.equal(productionPairs, 27);
assert.equal(pairs.length, 48);
const excessM = Object.fromEntries(Object.entries(models).map(([id, group]) =>
  [id, Object.fromEntries(group.map((model, i) => [modes[i], round(model.excess)]))]));
const report = { productionPairs, withProxy: pairs.length - productionPairs, splitWorldY: splitY,
  elevations: heights.length, maxSignedLowFootprintExcessM: excessM, pairs };
await writeFile(join(folder, 'adjacency.json'), JSON.stringify(report, null, 2) + '\n');
console.log('Palace adjacency passed', { productionPairs, withProxy: report.withProxy, elevations: heights.length });
