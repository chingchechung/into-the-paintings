import { Box3 } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { bridgeDimensions } from './bridge-prototype.js';

const ids = ['rainbow-bridge', 'rainbow-bridge-lod1', 'rainbow-bridge-lod2'];
const slots = ['stone_body', 'stone_arch_trim', 'stone_paving', 'timber_rail'];
const mapNames = ['map', 'normalMap', 'roughnessMap'];
export const bridgeModes = ['proxy', 'auto', 'lod0', 'lod1', 'lod2'];
const assetUrl = (level) => new URL(`../../../assets/worlds/qingming-riverside/hero-assets/${ids[level]}.glb`, import.meta.url);

export function selectBridgeLod(previous, distanceM) {
  if (distanceM >= 92 || (previous === 2 && distanceM >= 78)) return 2;
  if (distanceM <= 38 || (previous === 0 && distanceM <= 46)) return 0;
  return 1;
}

async function loadBridge(url, signal) {
  const response = await fetch(url, { signal });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const bytes = await response.arrayBuffer();
  signal.throwIfAborted();
  return (await new GLTFLoader().parseAsync(bytes, new URL('.', url).href)).scene;
}

function sceneResources(scene) {
  const geometries = new Set();
  const materials = new Set();
  scene.traverse((part) => {
    if (!part.isMesh) return;
    geometries.add(part.geometry);
    for (const material of [part.material].flat()) materials.add(material);
  });
  return { geometries, materials };
}

function disposeMaterials(materials, retained = []) {
  const discarded = [...materials];
  const texturesOf = (items) => new Set([...items].flatMap((material) =>
    Object.values(material).filter((value) => value?.isTexture)));
  const keep = texturesOf(retained);
  const retainedImages = new Set([...keep].map((texture) => texture.image));
  const images = new Set();
  for (const texture of texturesOf(discarded)) {
    if (keep.has(texture)) continue;
    if (!retainedImages.has(texture.image)) images.add(texture.image);
    texture.dispose();
  }
  for (const image of images) image?.close?.();
  for (const material of discarded) material.dispose();
}

function prepareModel(scene, id) {
  const [root] = scene.children;
  const pivot = root?.userData.worldPivotMetres;
  if (scene.children.length !== 1 || root.userData.assetId !== id || root.userData.frontAxis !== '+Z'
    || !Array.isArray(pivot) || pivot.length !== 3 || pivot[0] !== 0
    || pivot[1] !== bridgeDimensions.landingHeight || pivot[2] !== 0
    || root.position.lengthSq() > 1e-12 || root.quaternion.angleTo(scene.quaternion) > 1e-6
    || Math.max(...root.scale.toArray().map((value) => Math.abs(value - 1))) > 1e-6) {
    throw new Error('Rainbow Bridge asset identity or placement is invalid.');
  }
  const { min, max } = new Box3().setFromObject(scene);
  if (![...min, ...max].every(Number.isFinite) || Math.abs(min.z + bridgeDimensions.halfLength) > .02
    || Math.abs(max.z - bridgeDimensions.halfLength) > .02 || min.x > -4.27 || max.x < 4.27
    || min.x < -4.42 || max.x > 4.42 || min.y < -2 || max.y > 6.31) {
    throw new Error('Rainbow Bridge asset bounds depart from the approved envelope.');
  }
  const materials = new Map();
  scene.traverse((part) => {
    if (!part.isMesh) return;
    const material = part.material;
    if (!part.geometry.attributes.position?.count || !slots.includes(material.name)
      || !mapNames.every((name) => material[name]?.image?.width > 0)
      || (materials.has(material.name) && materials.get(material.name) !== material)) {
      throw new Error('Rainbow Bridge geometry or material slots are invalid.');
    }
    materials.set(material.name, material);
    part.layers.enable(2);
  });
  if (materials.size !== slots.length) throw new Error('Rainbow Bridge material slots are incomplete.');
  scene.position.y = bridgeDimensions.landingHeight;
  return materials;
}

export function createBridgeAsset(bridge, { lifecycle, initialMode, onChange, load = loadBridge }) {
  const controller = new AbortController();
  const records = new Map();
  const shared = new Map();
  let mode = bridgeModes.includes(initialMode) ? initialMode : 'auto';
  let distanceM = null;
  let desiredLod = null;
  let activeLod = null;
  let automaticLod = null;

  function state() {
    const status = mode === 'proxy' ? 'proxy' : records.get(desiredLod)?.status ?? 'loading';
    return {
      mode, status, activeLod, desiredLod, distanceM, proxyVisible: activeLod === null,
      loadedLods: [...records].filter(([, record]) => record.status === 'ready').map(([level]) => level).sort(),
      assets: [...records].map(([level, { status, elapsedMs, transferBytes, encodedBytes, reason }]) =>
        ({ level, status, elapsedMs, transferBytes, encodedBytes, reason })),
    };
  }

  function showDesired() {
    const desired = records.get(desiredLod);
    if (mode === 'proxy' || desired?.status === 'fallback') activeLod = null;
    else if (desired?.status === 'ready') activeLod = desiredLod;
    for (const [level, { scene }] of records) {
      if (scene) scene.visible = level === activeLod;
    }
    bridge.setProceduralVisible(activeLod === null);
    onChange?.(state());
  }

  async function request(level) {
    const url = assetUrl(level);
    const record = { status: 'loading' };
    records.set(level, record);
    const started = performance.now();
    let scene;
    try {
      scene = await load(url, controller.signal);
      controller.signal.throwIfAborted();
      const materials = prepareModel(scene, ids[level]);
      if (shared.size) {
        scene.traverse((part) => {
          if (part.isMesh) part.material = shared.get(part.material.name);
        });
        disposeMaterials(materials.values(), shared.values());
      } else {
        for (const [name, material] of materials) shared.set(name, material);
      }
      scene.visible = false;
      bridge.group.add(scene);
      record.scene = scene;
      record.status = 'ready';
    } catch (error) {
      if (scene) {
        const { geometries, materials } = sceneResources(scene);
        const retained = new Set(shared.values());
        for (const geometry of geometries) geometry.dispose();
        disposeMaterials([...materials].filter((material) => !retained.has(material)), retained);
      }
      if (controller.signal.aborted) return;
      record.status = 'fallback';
      record.reason = error.message;
    }
    const resource = performance.getEntriesByName(url.href).at(-1);
    record.elapsedMs = performance.now() - started;
    record.transferBytes = resource?.transferSize ?? null;
    record.encodedBytes = resource?.encodedBodySize ?? null;
    showDesired();
  }

  function select() {
    if (controller.signal.aborted) return;
    const next = mode === 'proxy' ? null : mode === 'auto' ? automaticLod : Number(mode.at(-1));
    if (next === desiredLod) return;
    desiredLod = next;
    if (next !== null && !records.has(next)) void request(next);
    showDesired();
  }

  lifecycle.onStop(() => {
    controller.abort();
    for (const { scene } of records.values()) {
      if (!scene) continue;
      bridge.group.remove(scene);
      for (const geometry of sceneResources(scene).geometries) geometry.dispose();
    }
    disposeMaterials(shared.values());
    shared.clear();
    records.clear();
  });

  showDesired();
  return {
    state,
    setMode(nextMode) {
      if (!bridgeModes.includes(nextMode) || nextMode === mode) return;
      const previous = desiredLod;
      mode = nextMode;
      select();
      if (previous === desiredLod) showDesired();
    },
    update(position) {
      distanceM = Math.hypot(position.x, position.z);
      automaticLod = selectBridgeLod(automaticLod, distanceM);
      select();
    },
  };
}
