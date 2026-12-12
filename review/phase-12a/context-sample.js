import { Plane, Vector3 } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { bridgeDimensions } from './src/worlds/qingming-riverside/bridge-prototype.js';

// Imported only by the separate engineering copy built below the review site.
export async function installMasonrySample({ bridge, renderer, params, stage, lifecycle }) {
  const sample = params.get('bridge-sample');
  if (params.get('review') !== '1' || !['m1', 'm2'].includes(sample)) {
    stage.dataset.bridgeSample = 'baseline';
    return;
  }
  stage.dataset.bridgeSample = 'loading';
  const label = document.createElement('a');
  label.href = '../rainbow-bridge.html';
  label.textContent = sample.toUpperCase() + ' · 石拱局部樣品';
  label.className = 'bridge-sample-label';
  stage.append(label);
  try {
    const asset = await new GLTFLoader().loadAsync(new URL(`../samples/rainbow-bridge-${sample}.glb`, import.meta.url).href);
    if (!lifecycle.active) return;
    // The validated sample spans Z −6 to +6. Clip only the four solid/wall/trim meshes in this copy.
    // Market stalls, flags and railing visual geometry retain their original scene objects.
    const portions = bridge.group.children.slice(0, 4);
    if (portions[0]?.name !== 'Rainbow Bridge deck and soffit' || portions.some((part) => !part.isMesh)) {
      throw new Error('The reviewed bridge proxy structure changed.');
    }
    const clips = [new Plane(new Vector3(0, 0, 1), -6), new Plane(new Vector3(0, 0, -1), -6)];
    renderer.localClippingEnabled = true;
    for (const portion of portions) {
      for (const clip of clips) {
        const piece = portion.clone();
        piece.material = portion.material.clone();
        piece.material.clippingPlanes = [clip];
        bridge.group.add(piece);
      }
      portion.visible = false;
    }
    asset.scene.position.y = bridgeDimensions.landingHeight;
    asset.scene.traverse((part) => { if (part.isMesh) part.layers.enable(2); });
    bridge.group.add(asset.scene);
    stage.dataset.bridgeSample = sample;
  } catch (error) {
    label.textContent = 'Sample unavailable · accepted proxy';
    stage.dataset.bridgeSample = 'unavailable';
    console.error(error);
  }
}
