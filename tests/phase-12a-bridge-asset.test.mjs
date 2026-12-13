import assert from 'node:assert/strict';
import test from 'node:test';
import { BoxGeometry, Group, Mesh, MeshStandardMaterial, Texture } from 'three';
import { createBridgeAsset, selectBridgeLod } from '../src/worlds/qingming-riverside/bridge-asset.js';

const slots = ['stone_body', 'stone_arch_trim', 'stone_paving', 'timber_rail'];

function model(id, slotsUsed = slots) {
  const scene = new Group();
  const root = new Group();
  root.userData = { assetId: id, frontAxis: '+Z', worldPivotMetres: [0, 1.2, 0] };
  scene.add(root);
  for (const name of slotsUsed) {
    const material = new MeshStandardMaterial({ name, map: new Texture({ width: 128 }),
      normalMap: new Texture({ width: 128 }), roughnessMap: new Texture({ width: 128 }) });
    root.add(new Mesh(new BoxGeometry(8.6, 2, 42), material));
  }
  return scene;
}

function setup(initialMode = 'auto') {
  const requests = [];
  const group = new Group();
  let showingProxy = true;
  let stop;
  const bridge = { group, setProceduralVisible: (show) => { showingProxy = show; } };
  const lifecycle = { onStop: (callback) => { stop = callback; } };
  const load = (url, signal) => new Promise((resolve, reject) => {
    requests.push({ id: String(url).split('/').at(-1).replace('.glb', ''), signal, resolve, reject });
  });
  const asset = createBridgeAsset(bridge, { lifecycle, initialMode, load });
  const visible = () => group.children.filter((scene) => scene.visible);
  return { asset, requests, visible, showingProxy: () => showingProxy, stop: () => stop() };
}

test('Rainbow Bridge automatic LOD thresholds include an entry and exit band', () => {
  assert.equal(selectBridgeLod(null, Math.hypot(22.6, 23.4)), 0);
  assert.equal(selectBridgeLod(0, 42), 0);
  assert.equal(selectBridgeLod(0, 46.001), 1);
  assert.equal(selectBridgeLod(1, 38.001), 1);
  assert.equal(selectBridgeLod(1, 38), 0);
  assert.equal(selectBridgeLod(1, 91.999), 1);
  assert.equal(selectBridgeLod(1, 92), 2);
  assert.equal(selectBridgeLod(2, 78), 2);
  assert.equal(selectBridgeLod(2, 77.999), 1);
});

test('Rainbow Bridge keeps coverage during loads, reuses shared materials, and caches visited LODs', async () => {
  const { asset, requests, visible, showingProxy, stop } = setup();
  asset.update({ x: 33, z: 0 });
  assert.equal(showingProxy(), true);
  assert.equal(asset.state().status, 'loading');
  assert.equal(requests[0].id, 'rainbow-bridge');

  const high = model('rainbow-bridge');
  requests[0].resolve(high);
  await Promise.resolve();
  const highMesh = high.children[0].children[0];
  assert.deepEqual(visible(), [high]);
  assert.equal(showingProxy(), false);
  assert.equal(highMesh.layers.isEnabled(2), true);
  assert.equal(high.position.y, 1.2);

  asset.update({ x: 42, z: 0 });
  assert.equal(requests.length, 1);
  asset.update({ x: 50, z: 0 });
  assert.deepEqual(visible(), [high]);
  const middle = model('rainbow-bridge-lod1');
  const middleMesh = middle.children[0].children[0];
  let released = 0;
  middleMesh.material.addEventListener('dispose', () => { released += 1; });
  requests[1].resolve(middle);
  await Promise.resolve();
  assert.deepEqual(visible(), [middle]);
  assert.equal(middleMesh.material, highMesh.material);
  assert.equal(released, 1);
  asset.update({ x: 33, z: 0 });
  assert.deepEqual(visible(), [high]);
  assert.equal(requests.length, 2);
  asset.setMode('proxy');
  assert.deepEqual(visible(), []);
  assert.equal(showingProxy(), true);
  asset.setMode('auto');
  assert.deepEqual(visible(), [high]);
  stop();
  assert.deepEqual(visible(), []);
});

test('Rainbow Bridge handles missing and invalid assets with the original visible structure', async () => {
  const { asset, requests, visible, showingProxy, stop } = setup('lod0');
  asset.update({ x: 33, z: 0 });
  requests[0].reject(new Error('HTTP 404'));
  await Promise.resolve();
  assert.equal(asset.state().status, 'fallback');
  assert.equal(asset.state().assets[0].reason, 'HTTP 404');
  assert.equal(showingProxy(), true);

  asset.setMode('lod1');
  requests[1].resolve(model('rainbow-bridge-lod1', ['stone_body']));
  await Promise.resolve();
  assert.equal(asset.state().status, 'fallback');
  assert.match(asset.state().assets[1].reason, /slots are incomplete/);
  assert.equal(showingProxy(), true);
  assert.deepEqual(visible(), []);
  asset.update({ x: 33, z: 0 });
  assert.equal(requests.length, 2);
  stop();
});

test('Rainbow Bridge discards a late load after the painting document stops', async () => {
  const { asset, requests, visible, showingProxy, stop } = setup('lod2');
  asset.update({ x: 33, z: 0 });
  stop();
  assert.equal(requests[0].signal.aborted, true);
  const late = model('rainbow-bridge-lod2');
  let released = 0;
  late.children[0].children[0].geometry.addEventListener('dispose', () => { released += 1; });
  requests[0].resolve(late);
  await Promise.resolve();
  assert.equal(released, 1);
  assert.deepEqual(visible(), []);
  assert.equal(showingProxy(), true);
});
