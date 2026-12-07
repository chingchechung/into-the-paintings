import { Box3, Vector3 } from 'three';
import { foregroundCypress } from './landscape-layout.js';

export const foregroundCypressUrl = new URL('../../assets/vegetation/foreground-cypress.glb', import.meta.url);

export async function loadForegroundTree() {
  const { GLTFLoader } = await import('three/addons/loaders/GLTFLoader.js');
  const { scene } = await new GLTFLoader().loadAsync(foregroundCypressUrl.href);
  const bounds = new Box3().setFromObject(scene, true);
  const pivot = new Vector3();
  let hasDatum = false;
  let triangles = 0;
  scene.traverse((object) => {
    if (object.userData.anchorId === 'foreground-cypress' && object.userData.frontAxis === '+Z'
      && object.getWorldPosition(pivot).length() < .01) hasDatum = true;
    if (object.isMesh) triangles += (object.geometry.index?.count ?? object.geometry.attributes.position.count) / 3;
  });
  if (!hasDatum || !triangles || bounds.isEmpty() || ![...bounds.min, ...bounds.max].every(Number.isFinite)
    || Math.abs(bounds.max.y - foregroundCypress.height) > .16 || bounds.min.y < -.35 || bounds.min.y > .12
    || Math.max(-bounds.min.x, bounds.max.x, -bounds.min.z, bounds.max.z) > foregroundCypress.breadth * 1.65) {
    throw new Error('The cypress asset does not match the hillside datum and canopy envelope.');
  }
  return { scene, triangles };
}
