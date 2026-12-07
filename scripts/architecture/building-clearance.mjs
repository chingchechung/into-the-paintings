import { PLAYER } from '../../src/world/config.js';
import { routes } from '../../src/world/roads.js';
import { groundY } from '../../src/world/terrain.js';

export function toWorld(anchor, x, z) {
  const cosine = Math.cos(anchor.yaw);
  const sine = Math.sin(anchor.yaw);
  return [anchor.x + x * cosine + z * sine, anchor.z - x * sine + z * cosine];
}

export function toLocal(anchor, x, z) {
  const cosine = Math.cos(anchor.yaw);
  const sine = Math.sin(anchor.yaw);
  const dx = x - anchor.x;
  const dz = z - anchor.z;
  return [dx * cosine - dz * sine, dx * sine + dz * cosine];
}

export function rectangleGap(x, z, halfWidth, halfDepth) {
  return Math.hypot(Math.max(0, Math.abs(x) - halfWidth), Math.max(0, Math.abs(z) - halfDepth));
}

export function measureClearance(anchor, foundation, model) {
  const halfWidth = anchor.width / 2;
  const halfDepth = anchor.depth / 2;
  const renderWidth = Math.max(halfWidth, model.nearGroundX);
  const renderDepth = Math.max(halfDepth, model.nearGroundZ);
  const minCenterGap = PLAYER.radius - Math.hypot(renderWidth - halfWidth, renderDepth - halfDepth);
  const sampleStep = .05;
  let closest = { route: null, lowerBound: Infinity };
  for (const [name, { points, width }] of Object.entries(routes)) {
    for (const [index, next] of points.slice(1).entries()) {
      const start = points[index];
      const dx = next[0] - start[0];
      const dz = next[1] - start[1];
      const samples = Math.max(1, Math.ceil(Math.hypot(dx, dz) / sampleStep));
      for (let sample = 0; sample <= samples; sample += 1) {
        const fraction = sample / samples;
        const [x, z] = toLocal(anchor, start[0] + fraction * dx, start[1] + fraction * dz);
        const gap = rectangleGap(x, z, renderWidth, renderDepth) - width / 2 - PLAYER.radius - sampleStep / 2;
        if (gap < closest.lowerBound) closest = { route: name, lowerBound: gap };
      }
    }
  }
  const heights = [];
  for (let i = -10; i <= 10; i += 1) {
    for (let j = -10; j <= 10; j += 1) {
      heights.push(groundY(...toWorld(anchor, halfWidth * i / 10, halfDepth * j / 10)));
    }
  }
  return {
    overrunX: renderWidth - halfWidth, overrunZ: renderDepth - halfDepth, minCenterGap,
    closestRoad: closest,
    footingBelowLowestSample: Math.min(...heights) - foundation.bottom - model.bounds.min[1],
    wallBaseAboveHighestSample: foundation.top - Math.max(...heights),
  };
}
