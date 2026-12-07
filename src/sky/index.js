import { BackSide, Mesh, MeshBasicMaterial, SphereGeometry } from 'three';
import { loadPanorama, makePanoramaMaterial } from './panorama.js';
import { makeProceduralMaterial } from './procedural.js';

export async function createSky(scene, { useTSL, initialMode }) {
  let texture;
  let hybrid;
  let panoramaRequest;
  let mode = initialMode;
  let art = 'original';
  let selection = 0;
  const materials = useTSL ? {} : { B: makeProceduralMaterial() };
  const control = new MeshBasicMaterial({ color: 0x182951, side: BackSide, depthWrite: false, toneMapped: false, fog: false });
  const dome = new Mesh(new SphereGeometry(1, 48, 28), control);
  dome.scale.setScalar(1300);
  dome.frustumCulled = false;
  dome.renderOrder = -100;
  dome.name = 'World-direction sky';
  scene.add(dome);

  async function setMode(nextMode) {
    const request = ++selection;
    if (nextMode === 'A' || nextMode === 'C') {
      panoramaRequest ??= loadPanorama().then(async (panorama) => {
        texture = panorama;
        if (useTSL) {
          hybrid = (await import('./hybrid-tsl.js')).makeNodeHybrid(texture);
          materials.C = hybrid.material;
        } else {
          materials.A = makePanoramaMaterial(texture, false);
          materials.C = makePanoramaMaterial(texture, true);
        }
      }).catch((error) => {
        panoramaRequest = undefined;
        throw error;
      });
      await panoramaRequest;
    }
    if (request !== selection) return false;
    dome.material = nextMode === 'solid' ? control : materials[nextMode];
    mode = nextMode;
    setArt(art);
    return true;
  }

  function setArt(value) {
    if (value !== 'original' && value !== 'study') return false;
    art = value;
    const enabled = Number(art === 'study');
    if (materials.C?.uniforms) materials.C.uniforms.uArtStudy.value = enabled;
    hybrid?.setArt(enabled);
    return true;
  }

  await setMode(initialMode);
  return {
    get mode() { return mode; },
    get art() { return art; },
    get textureSize() { return texture ? [texture.image.width, texture.image.height] : [0, 0]; },
    setMode, setArt,
    update(camera, seconds, detail) {
      dome.position.copy(camera.position);
      const uniforms = dome.material.uniforms;
      if (uniforms?.uTime) uniforms.uTime.value = seconds;
      if (uniforms?.uQuality) uniforms.uQuality.value = detail;
      hybrid?.setTime(seconds);
    },
    setVisible(visible) { dome.visible = visible; },
  };
}
