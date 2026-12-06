import { groundY } from './scene.js';
import { FRAME } from './sky/directions.js';

export const EYE_HEIGHT = 1.66;

function standing(label, x, z, yaw, pitch) {
  return { label, position: [x, groundY(x, z) + EYE_HEIGHT, z], yaw, pitch };
}

export const viewpoints = {
  canonical: {
    label: 'Original Painting View',
    position: [0, 11, 16],
    yaw: 0,
    pitch: FRAME.pitch,
  },
  path: standing('Hillside path', 1.55, -9.0, 0.055, 0.10),
  street: standing('Village street', 0.40, -35.0, -0.14, 0.18),
  church: standing('Church side', 9.1, -41.8, 0.27, 0.42),
  outskirts: standing('Village outskirts', 35.8, -34.0, 0.30, 0.13),
  rear: standing('Rear-facing sky', 1.43, -14.0, Math.PI, 0.52),
  zenith: standing('Zenith', 0.25, -33.0, 0, Math.PI / 2 - 0.0005),
};
