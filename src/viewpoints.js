import { FRAME } from './sky/directions.js';
import { HILLSIDE_START, PLAYER, VILLAGE_ENTRY } from './world/config.js';
import { routes } from './world/roads.js';
import { groundY } from './world/terrain.js';

export const EYE_HEIGHT = PLAYER.eyeHeight;

function standing(label, x, z, yaw, pitch) {
  return { label, position: [x, groundY(x, z) + EYE_HEIGHT, z], yaw, pitch };
}

function approachAt(z) {
  const path = routes.descent.points;
  const next = path.findIndex((point) => point[1] <= z);
  const [x0, z0] = path[next - 1];
  const [x1, z1] = path[next];
  return x0 + (x1 - x0) * (z - z0) / (z1 - z0);
}

export const viewpoints = {
  canonical: standing('Original Painting View', HILLSIDE_START.x, HILLSIDE_START.z, HILLSIDE_START.yaw, FRAME.pitch),
  path: standing('Downhill road', approachAt(76), 76, 0.01, 0.09),
  uphill: standing('Looking uphill', approachAt(25), 25, Math.PI, 0.10),
  entry: standing('Village entry', VILLAGE_ENTRY.x, VILLAGE_ENTRY.z, 0, 0.13),
  left: standing('Left branch', -22, -60, -0.10, 0.13),
  right: standing('Right branch', 22, -60, 0.20, 0.13),
  cross1: standing('First transverse street', -12, -49, -Math.PI / 2, 0.15),
  cross2: standing('Second transverse street', 12, -82, Math.PI / 2, 0.15),
  street: standing('Village sky', 0, -49, -0.18, 0.50),
  church: standing('Church side', 25.6, -48, 0.85, 0.42),
  outskirts: standing('Village outskirts', 53, -30, 0.85, 0.085),
  rear: standing('Rear-facing sky', approachAt(43), 43, Math.PI, 0.52),
  zenith: standing('Zenith', 0, -49, 0, Math.PI / 2 - 0.0005),
};
