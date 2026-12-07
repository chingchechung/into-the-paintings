import { Box3, Vector3 } from 'three';
import { groundY } from './world/terrain.js';
import { buildingAnchors, buildingFoundation } from './world/village.js';

const detailedAnchors = buildingAnchors.filter(({ replacementCandidate }) => replacementCandidate);
export const detailedBuildingIds = Object.freeze(detailedAnchors.map(({ id }) => id));
export const modelUrl = (id) => new URL(`../assets/models/${id}.glb`, import.meta.url);

export function prepareBuilding(model, anchor) {
  const foundation = buildingFoundation(anchor, groundY);
  const plinthHeight = foundation.top - foundation.bottom;
  const bounds = new Box3().setFromObject(model, true);
  const size = bounds.getSize(new Vector3());
  let pivot;
  let front;
  let hasAlbedo = false;
  let hasNormal = false;
  let hasLightedGlass = false;
  model.traverse((object) => {
    if (object.userData.anchorId === anchor.id) pivot = object;
    if (object.userData.entranceFacing === '+Z') front = object;
    if (!object.isMesh) return;
    for (const material of [object.material].flat()) {
      hasAlbedo ||= Boolean(material.map?.image);
      hasNormal ||= Boolean(material.normalMap?.image);
      hasLightedGlass ||= material.emissive?.getHex() > 0 && material.emissiveIntensity > 0;
    }
  });
  const matches = (real, expected, epsilon = .015) => Math.abs(real - expected) <= epsilon;
  const datum = pivot?.userData;
  if (!front || datum?.frontAxis !== '+Z' || !matches(datum.footprintWidth, anchor.width)
    || !matches(datum.footprintDepth, anchor.depth) || !matches(datum.foundationDepth, plinthHeight)) {
    throw new Error('Building identity, foundation or facade orientation differs from its anchor.');
  }
  const marker = front.getWorldPosition(new Vector3());
  if (!matches(marker.z, anchor.depth / 2) || !matches(marker.y, plinthHeight)
    || !matches(pivot.getWorldPosition(new Vector3()).length(), 0)) {
    throw new Error('The model pivot or front marker is out of place.');
  }
  const church = anchor.kind === 'church';
  const expectedHeight = plinthHeight + (church ? anchor.towerHeight + anchor.spireHeight - .1 : anchor.wallHeight + anchor.roofRise);
  if (bounds.isEmpty() || ![...bounds.min, ...bounds.max].every(Number.isFinite) || !matches(bounds.min.y, 0)
    || size.x < anchor.width - .015 || size.z < anchor.depth - .015
    || Math.max(-bounds.min.x, bounds.max.x) > anchor.width / 2 + .35
    || Math.max(-bounds.min.z, bounds.max.z) > anchor.depth / 2 + .35
    || size.y < expectedHeight - .06 || size.y > expectedHeight + (church ? .06 : .9)) {
    throw new Error('The model dimensions exceed its approved envelope.');
  }
  if (!hasAlbedo || !hasNormal || !hasLightedGlass) throw new Error('Required painted, normal or emissive surfaces are missing.');
  model.name = `Detailed ${anchor.id}`;
  model.position.set(anchor.x, foundation.bottom, anchor.z);
  model.rotation.y = anchor.yaw;
  return { position: model.position.toArray(), yaw: anchor.yaw, height: size.y, foundation };
}

export function createArchitecture(world, hideProxy, moduleStarted) {
  const records = detailedBuildingIds.map((id) => ({ id, status: 'loading' }));
  let readyMs = null;
  let promise;

  function load() {
    if (promise) return promise;
    const loader = import('three/addons/loaders/GLTFLoader.js').then(({ GLTFLoader }) => new GLTFLoader());
    promise = Promise.all(records.map(async (record, index) => {
      const started = performance.now();
      const url = modelUrl(record.id).href;
      try {
        const asset = await (await loader).loadAsync(url);
        record.placement = prepareBuilding(asset.scene, detailedAnchors[index]);
        hideProxy(record.id);
        world.add(asset.scene);
        record.status = 'detailed';
      } catch (error) {
        record.status = 'proxy';
        record.reason = error.response?.status ? `HTTP ${error.response.status}` : (error.message || 'GLB read failed');
        console.warn(`Architecture ${record.id}: using proxy. ${record.reason}`);
      }
      record.elapsedMs = performance.now() - started;
      const resource = performance.getEntriesByName(url).at(-1);
      record.assetBodyBytes = resource?.encodedBodySize ?? null;
      record.assetTransferBytes = resource?.transferSize ?? null;
    })).then(() => { readyMs = performance.now() - moduleStarted; });
    return promise;
  }

  return { load, state: () => ({ architecture: records, architectureReadyMs: readyMs }) };
}
