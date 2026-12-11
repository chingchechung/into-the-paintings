import { WebGLRenderer } from 'three';

export const qualityOptions = {
  review: { detail: 1, scale: 1, interval: 0 },
  low: { detail: 0.55, scale: 0.72, interval: 1000 / 30 },
};

export function openWebGL(canvas) {
  const context = canvas.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'high-performance' });
  if (!context) throw new Error('WebGL 2 is unavailable. Try Chrome or Edge with graphics acceleration enabled.');
  return { renderer: new WebGLRenderer({ canvas, context }), backend: 'WebGL 2', context };
}

export function createFrameSizer(renderer, camera, stage, viewport) {
  let sizing;
  return (composition, quality) => {
    stage.classList.toggle('composition', composition);
    const width = composition ? 1250 : Math.max(1, viewport.clientWidth);
    const height = composition ? 1000 : Math.max(1, viewport.clientHeight);
    const ratio = composition ? 1 : Math.min(1, devicePixelRatio) * qualityOptions[quality].scale;
    const key = width + '/' + height + '/' + ratio;
    if (key === sizing) return;
    renderer.setPixelRatio(ratio);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    sizing = key;
  };
}
