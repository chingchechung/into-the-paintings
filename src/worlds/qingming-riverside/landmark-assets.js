import { Box3 } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { landmarks } from './landmark-registry.js';
import { createLandmarkTextures, disposeModel, sceneResources } from './landmark-textures.js';

export const modes = ['auto', 'proxy', 'lod0', 'lod1', 'lod2'];
export function landmarkLod(previous, distance, [near, leaveNear, middle, leaveMiddle]) {
  if (distance <= near || (previous === 0 && distance <= leaveNear)) return 0;
  if (distance >= leaveMiddle || (previous === 2 && distance >= middle)) return 2;
  return 1;
}

async function fetchModel(url, signal) {
  const response = await fetch(url, {signal});
  if (!response.ok) throw new Error('HTTP ' + response.status);
  const bytes = await response.arrayBuffer();
  signal.throwIfAborted();
  const start = performance.now();
  const view = new DataView(bytes);
  if (view.getUint32(0,true) !== 0x46546c67 || view.getUint32(8,true) !== bytes.byteLength)
    throw new Error('Invalid GLB');
  const length = view.getUint32(12,true);
  const json = JSON.parse(new TextDecoder().decode(new Uint8Array(bytes,20,length)));
  if (json.buffers.length !== 1 || json.buffers[0].uri != null || json.extensionsRequired?.length ||
      !json.images.every(im => im.uri == null && im.mimeType === 'image/png' && Number.isInteger(im.bufferView)))
    throw new Error('Expected embedded buffers and PNGs');
  const images = json.images.map(im => {
    const { byteOffset = 0, byteLength } = json.bufferViews[im.bufferView];
    return new Uint8Array(bytes, 28 + length + byteOffset, byteLength);
  });
  const {scene, parser} = await new GLTFLoader().parseAsync(bytes, '');
  const encoded = new Map();
  for (const t of sceneResources(scene).textures) {
    const index = parser.associations.get(t)?.textures;
    encoded.set(t, images[json.textures[index]?.source]);
  }
  return {scene, encoded, decodeMs: performance.now()-start, bytes: bytes.byteLength};
}

export function checkPlacement(scene, spec, level) {
  const [root] = scene.children;
  const meta = root?.userData;
  if (scene.children.length !== 1 || root.name !== spec.assetId || meta.assetId !== spec.assetId ||
      meta.variantId !== spec.id || meta.frontAxis !== '+Z' || meta.lod !== level ||
      meta.worldYaw !== spec.yaw || meta.worldPivotMetres?.length !== 3 ||
      !spec.pivot.every((v,i) => v === meta.worldPivotMetres[i]) ||
      root.position.lengthSq() > 1e-12 || root.quaternion.angleTo(scene.quaternion) > 1e-6 ||
      !root.scale.toArray().every(v => Math.abs(v-1) < 1e-6)) throw new Error('Invalid landmark identity');
  const box = new Box3().setFromObject(scene);
  const low = box.min.toArray(), high = box.max.toArray();
  if (!spec.size.every((limit,i) => high[i]-low[i] <= limit + .002 && high[i]-low[i] > .65*limit &&
      (i === 1 ? low[i] >= (spec.id === 'timber' ? -1.43 : -.01) && low[i] <= .01 :
        Math.max(Math.abs(low[i]), Math.abs(high[i])) <= limit/2+.002))) throw new Error('Invalid landmark bounds');
  const roles = new Set(spec.roles);
  scene.traverse(part => {
    if (!part.isMesh) return;
    if (!part.geometry.attributes.position?.count || !roles.delete(part.material.name) ||
        !['map','normalMap','roughnessMap'].every(slot => {
          const im = part.material[slot]?.image;
          return im?.width === 256 && im.height === 256;
        })) throw new Error('Invalid landmark batch');
  });
  if (roles.size) throw new Error('Missing landmark role');
}

// One manager per Qingming mount. No requests survive a painting change.
// A queued need is computed afresh, so walking away never builds up stale jobs.
export function createLandmarkAssets({lifecycle, cells, proxies, load = fetchModel, specs = landmarks, limit = 2}) {
  const controller = new AbortController();
  const textures = createLandmarkTextures();
  const entries = specs.map(spec => ({
    spec, proxy: proxies[spec.id], mode: 'auto', records: new Map(),
    active: null, desired: null, automatic: null, relevant: false,
  }));
  let busy = 0, peak = 0, started = 0;
  const signal = controller.signal;
  function display(e) {
    const requested = e.records.get(e.desired);
    const next = e.desired === null || requested?.status === 'fallback' ? null :
      requested?.status === 'ready' ? e.desired : e.active;
    if (next === e.active) return;
    if (e.active !== null) e.records.get(e.active).scene.visible = false;
    e.active = next;
    e.proxy.visible = next === null;
    if (next !== null) e.records.get(next).scene.visible = true;
  }
  async function request(e) {
    const {spec,desired: level} = e;
    const url = new URL('../../../' + spec.files[level], import.meta.url);
    const record = {status:'loading', level};
    e.records.set(level, record);
    peak = Math.max(peak, ++busy);
    started++;
    const at = performance.now();
    let result, release;
    try {
      result = await load(url, signal);
      signal.throwIfAborted();
      const {scene, encoded, decodeMs, bytes} = result;
      checkPlacement(scene, spec, level);
      release = textures.acquire(sceneResources(scene).materials, encoded);
      scene.position.fromArray(spec.pivot);
      scene.rotation.y = spec.yaw;
      scene.visible = false;
      const detach = cells.attach(spec.cell, scene);
      Object.assign(record, {status:'ready', scene, release, detach, bytes, decodeMs});
    } catch (error) {
      if (result) disposeModel(result.scene, release);
      record.status = 'fallback';
      record.error = error.message;
    } finally {
      busy--;
      if (!signal.aborted) {
        record.loadMs = performance.now()-at;
        record.readyAtMs = performance.now();
        record.transfer = performance.getEntriesByName(url.href).at(-1)?.transferSize ?? null;
        display(e);
        pump();
      }
    }
  }
  const needed = e => e.desired !== null && !e.records.has(e.desired);
  function pump() {
    while (!signal.aborted && busy < limit) {
      let next;
      for (const e of entries) if (needed(e) && (!next || e.distance < next.distance)) next = e;
      if (!next) break;
      void request(next);
    }
  }
  function select(e) {
    const next = !e.relevant || e.mode === 'proxy' ? null : e.mode === 'auto' ? e.automatic : Number(e.mode.at(-1));
    if (next === e.desired) return;
    e.desired = next;
    display(e);
  }
  function update(position) {
    if (signal.aborted) return;
    for (const e of entries) {
      const [x,,z] = e.spec.pivot;
      e.distance = Math.hypot(position.x-x,position.z-z);
      // Include the reflection and the far plane margin when looking away.
      e.relevant = e.proxy.parent.visible && e.distance < 180 + Math.max(...e.spec.size)/2;
      e.automatic = landmarkLod(e.automatic, e.distance, e.spec.bands);
      select(e);
    }
    pump();
  }
  function setMode(id, mode) {
    if (!modes.includes(mode) || signal.aborted) return;
    for (const e of entries) if (e.spec.id === id || id === 'all') {
      e.mode = mode;
      select(e);
    }
    pump();
  }
  function state() {
    const placements = {};
    for (const e of entries) {
      const assets = [...e.records.values()].map(({scene,release,detach,...stats}) => stats);
      const status = signal.aborted ? 'disposed' : e.desired === null ? 'proxy' :
        e.records.get(e.desired)?.status ?? 'loading';
      const active = e.records.get(e.active)?.scene;
      placements[e.spec.id] = {mode:e.mode,status,activeLod:e.active,desiredLod:e.desired,
        distanceM:e.distance,relevant:e.relevant,proxyVisible:e.proxy.visible,
        visibleModels:[...e.records.values()].filter(r => r.scene?.visible).length,
        reflective:active?.children[0].children.find(m => m.isMesh)?.layers.isEnabled(2) ?? false,assets};
    }
    return {placements, pending:busy+entries.filter(needed).length, busy, peak, started, cache:textures.state()};
  }
  lifecycle.onStop(() => {
    controller.abort();
    for (const e of entries) {
      for (const {scene,release,detach} of e.records.values()) if (scene) {
        detach();
        disposeModel(scene, release);
      }
      e.records.clear();
      e.proxy.visible = true;
      e.active = e.desired = null;
    }
  });
  return {update, setMode, state};
}