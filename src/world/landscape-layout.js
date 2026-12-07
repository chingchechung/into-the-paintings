import { PLAYER } from './config.js';
import { routes } from './roads.js';
import { bounds, groundY } from './terrain.js';
import { buildingAnchors } from './village.js';

export const landscapeSeed = 188906;
export const foregroundCypress = Object.freeze({ id: 'Foreground cypress', x: -4.95, z: 68, height: 12.25, breadth: 1.57, radius: .3925 });
// Three adjoining circles follow the measured dense lower crown. The original trunk remains a separate obstacle.
export const foregroundCrownColliders = Object.freeze([
  [-1.07, .28, 1.19], [-.01, .30, 1.23], [1.11, .30, 1.28],
].map(([x, z, radius], i) => Object.freeze({
  id: `Foreground cypress lower crown ${i + 1}`, x: foregroundCypress.x + x, z: foregroundCypress.z + z, radius,
})));
export const landscapeZones = Object.freeze({
  A: 'Painting hillside', B: 'Downhill margins', C: 'Village entrance', D: 'Main branches',
  E: 'Transverse streets', F: 'Church clearing', G: 'Outskirts and orchards',
});

export const fieldWalls = [
  { id: 'upper-field-wall', x: 13, z: 81, halfWidth: .31, halfDepth: 9, yaw: .10 },
  { id: 'lower-field-wall', x: -13.5, z: 26, halfWidth: .30, halfDepth: 6.5, yaw: -.16 },
];

// Keep open approach space in these areas. Positions serve only the landscape layout.
export const openAreas = [
  { x: 0, z: 82, radius: 1.9 }, { x: 5, z: 34, radius: 1.8 }, { x: 0, z: -18, radius: 2.9 },
  { x: 6.3, z: -60, radius: 2.2 }, { x: 0, z: -82, radius: 2.4 },
];

const speciesRadius = Object.freeze({
  cypress: .80, olive: 2.12, grass: .34, poppy: .40, flowers: .44, lavender: .34, rosemary: .52,
  flowerpot: .32, stone: .35, bench: .94, wheat: .46,
});
const cypresses = [
  ['East cypress', 'B', 16.5, 64, 7.1, .91, 1.68],
  ['West cypress', 'C', -36, -24, 6.5, .85, .85],
  ['Outskirts cypress', 'D', 31, -86, 7.4, .88, 4.82],
  ['Clearing rear cypress', 'F', 17.9, -75.2, 4.7, .62, 2.54],
  ['North verge cypress', 'B', -15.9, 31.6, 5.8, .73, 2.99],
  ['Orchard boundary cypress', 'G', 67.0, -25.8, 6.7, .76, 1.20],
];
const oliveCentres = [
  [-14, 76], [-22, 75], [-30, 72], [-37, 71], [-19, 63], [-29, 61], [-38, 59],
  [25, 48], [35, 45], [44, 44], [29, 36], [38, 35], [47, 33],
  [-39, -11], [-49, -11], [-43, -19], [-53, -20], [48, -31], [56, -33],
  [-46, -118], [-33, -119], [-18, -120], [15, -119], [32, -123],
  [49, -23.8], [57.5, -24.2], [64.4, -31.8], [61.9, -40.8], [68.6, -43.9],
  [-63, -22.6], [-58.5, -31.1], [-65.2, -34],
];

// Authored cluster centres, radius, amount and repeating species order.
const clusters = [
  ['A', -3.5, 80.2, 1.4, 14, ['grass', 'grass', 'flowers', 'stone']],
  ['A', 6.1, 78.4, 1.9, 15, ['grass', 'grass', 'poppy', 'stone']],
  ['A', -7.8, 73.7, 1.6, 12, ['grass', 'rosemary', 'grass']],
  ['B', 1.0, 53.5, 1.36, 19, ['grass', 'poppy', 'flowers', 'grass', 'rosemary']],
  ['B', 8.2, 57.8, 2.3, 15, ['grass', 'rosemary', 'grass', 'stone']],
  ['B', -2.7, 39.6, 2.8, 23, ['grass', 'grass', 'poppy', 'rosemary']],
  ['B', 10.5, 40.1, 2.4, 21, ['grass', 'lavender', 'grass', 'flowers']],
  ['B', 1.5, 23.4, 2.2, 25, ['grass', 'poppy', 'grass', 'flowers']],
  ['B', 12.1, 14.5, 3.0, 18, ['grass', 'rosemary', 'stone']],
  ['B', 1.1, 3.8, 2.7, 20, ['grass', 'flowers', 'grass', 'poppy']],
  ['B', 10.1, -4.2, 1.7, 16, ['grass', 'poppy', 'rosemary']],
  ['C', -5.6, -17.5, 2.0, 16, ['grass', 'flowers', 'stone', 'rosemary']],
  ['C', 6.2, -16.0, 2.2, 20, ['grass', 'lavender', 'flowers', 'stone']],
  ['C', 6.9, -28.8, 2.7, 18, ['flowers', 'grass', 'grass', 'poppy']],
  ['D', -26.3, -34.6, 1.3, 12, ['grass', 'flowers', 'lavender']],
  ['D', -25.7, -63.4, 1.3, 12, ['grass', 'rosemary', 'flowers']],
  ['D', -26.1, -71.9, 1.25, 12, ['grass', 'flowers', 'grass', 'stone']],
  ['D', 26.0, -36.9, 1.2, 12, ['grass', 'poppy', 'flowers']],
  ['D', 25.9, -59.9, 1.2, 12, ['lavender', 'grass', 'rosemary']],
  ['D', 26.0, -75.7, 1.35, 12, ['grass', 'rosemary', 'flowers']],
  ['D', -25.6, -98.5, 1.3, 12, ['grass', 'poppy', 'rosemary']],
  ['E', -13.5, -45.7, 1.3, 12, ['grass', 'flowers', 'grass']],
  ['E', -7.8, -52.6, 1.4, 13, ['lavender', 'grass', 'flowers']],
  ['E', 9.2, -45.5, 1.5, 13, ['grass', 'flowers', 'stone']],
  ['E', -13.4, -85.3, 1.6, 13, ['rosemary', 'grass', 'poppy']],
  ['E', 9.7, -78.6, 1.4, 12, ['grass', 'grass', 'poppy', 'stone']],
  ['F', 4.5, -61.0, 1.4, 11, ['grass', 'flowers', 'rosemary']],
  ['F', 18.5, -72.8, 1.8, 14, ['grass', 'rosemary', 'grass', 'stone']],
  ['F', 16.9, -55.4, 1.3, 11, ['grass', 'flowers', 'stone']],
  ['G', -26.6, 72.5, 5.6, 30, ['grass', 'wheat', 'grass', 'poppy', 'stone']],
  ['G', -34.2, 60.4, 5.1, 24, ['grass', 'rosemary', 'grass', 'flowers']],
  ['G', 29.0, 43.5, 6.2, 30, ['grass', 'wheat', 'grass', 'stone']],
  ['G', 51.6, -26.4, 5.6, 32, ['grass', 'poppy', 'rosemary', 'grass']],
  ['G', 64.4, -35.2, 5.8, 32, ['grass', 'wheat', 'grass', 'stone']],
  ['G', -56.0, -24.2, 7.2, 29, ['wheat', 'grass', 'poppy', 'grass']],
  ['G', -41.4, -111.8, 6.8, 27, ['grass', 'wheat', 'rosemary']],
  ['G', 41.6, -112, 6.0, 29, ['grass', 'rosemary', 'grass', 'lavender']],
];

const pots = [
  ['D', -25.20, -70.58, 1.05], ['D', -26.22, -71.85, .82], ['D', -25.2, -55.9, .92],
  ['D', 25.92, -42.68, 1.05], ['D', 25.84, -43.45, .82], ['D', 26.15, -65.2, .90],
  ['E', -9.98, -53.1, .97], ['E', -14.5, -85.94, .93], ['F', 16.3, -56.10, .92],
];

// Phase 5.4 fills selected gaps while keeping the original seeded placements intact.
const coveragePatches = [
  ['A', 3.4, 78.1, 2.2, 13, 'poppy'], ['A', -4.7, 75.5, 1.8, 9, 'flowers'],
  ['B', -.5, 72.8, 2.0, 12, 'flowers'], ['B', 7.3, 67.4, 2.6, 15, 'poppy'],
  ['B', .7, 44.1, 2.4, 13, 'flowers'], ['B', 8.0, 29.5, 2.3, 12, 'rosemary'],
  ['B', -3.0, 19.7, 2.8, 14, 'poppy'], ['B', 5.3, 6.0, 2.3, 13, 'flowers'],
  ['C', -5.5, -12.2, 2.2, 13, 'rosemary'], ['C', 7.1, -20.1, 2.2, 12, 'flowers'],
  ['D', -24.9, -56.4, 1.5, 13, 'flowers'], ['D', 25.5, -62.9, 1.7, 11, 'poppy'],
  ['D', -24.8, -78.1, 1.5, 10, 'rosemary'], ['D', 25.7, -94.3, 1.9, 11, 'flowers'],
  ['E', -6.2, -51.9, 1.6, 10, 'flowers'], ['E', 7.8, -79.4, 1.8, 11, 'poppy'],
  ['F', 17.8, -54.3, 1.4, 10, 'flowers'], ['F', 6.1, -66.6, 1.9, 10, 'rosemary'],
  ['G', 56.1, -29.0, 3.2, 14, 'wheat'], ['G', -25.6, 67.6, 3.8, 17, 'poppy'],
  ['G', 49.4, -43.8, 3.7, 15, 'wheat'], ['G', -56.0, -37.4, 4.2, 16, 'flowers'],
];

export function placementRandom(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

function segmentGap(x, z, [ax, az], [bx, bz]) {
  const dx = bx - ax, dz = bz - az;
  const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)));
  return Math.hypot(x - ax - t * dx, z - az - t * dz);
}

export function roadGap(x, z) {
  let gap = Infinity;
  for (const { points, width } of Object.values(routes)) {
    for (let i = 1; i < points.length; i += 1) gap = Math.min(gap, segmentGap(x, z, points[i - 1], points[i]) - width / 2);
  }
  return gap;
}

function buildingGap(anchor, x, z) {
  const dx = x - anchor.x, dz = z - anchor.z;
  const sine = Math.sin(anchor.yaw), cosine = Math.cos(anchor.yaw);
  const localX = dx * cosine - dz * sine, localZ = dx * sine + dz * cosine;
  const gap = Math.hypot(Math.max(0, Math.abs(localX) - anchor.width / 2), Math.max(0, Math.abs(localZ) - anchor.depth / 2));
  // The central two-thirds of each front is kept open for doors/steps and the approach.
  const inEntry = Math.abs(localX) < anchor.width * .31 && localZ > anchor.depth / 2 && localZ < anchor.depth / 2 + 1.7;
  return inEntry ? 0 : gap;
}

export function canDress(x, z, footprint) {
  const buffer = footprint + PLAYER.radius + .08;
  return x > bounds.minX + buffer && x < bounds.maxX - buffer && z > bounds.minZ + buffer && z < bounds.maxZ - buffer
    && roadGap(x, z) >= buffer
    && buildingAnchors.every((anchor) => buildingGap(anchor, x, z) >= footprint + .13)
    && openAreas.every((area) => Math.hypot(x - area.x, z - area.z) > area.radius + footprint);
}

export function landscapeLayout(seed = landscapeSeed) {
  const random = placementRandom(seed);
  const plants = [];
  const colliders = [{ id: foregroundCypress.id, x: foregroundCypress.x, z: foregroundCypress.z, radius: foregroundCypress.radius }, ...fieldWalls];
  function place(kind, zone, x, z, yaw, scale, flags = {}, rng = random) {
    const footprint = speciesRadius[kind] * Math.max(scale[0], scale[2]);
    if (!flags.legacy && !canDress(x, z, footprint)) return false;
    const y = groundY(x, z);
    plants.push({ kind, zone, x, y, z, yaw, scale, footprint, tone: rng(), low: flags.permanent || rng() < (flags.coverage ? .36 : .48),
      ...(flags.coverage ? { coverage: true } : {}),
      legacy: Boolean(flags.legacy), id: flags.id ?? `${zone}-${kind}-${plants.length + 1}` });
    return true;
  }

  cypresses.forEach(([id, zone, x, z, height, breadth, yaw], i) => {
    if (place('cypress', zone, x, z, yaw, [breadth, height, breadth], { id, legacy: i < 3, permanent: true })) {
      colliders.push({ id, x, z, radius: breadth * .25 });
    }
  });
  oliveCentres.forEach(([x, z], i) => {
    const size = .85 + .34 * (i % 6) / 5;
    const id = `olive-${i + 1}`;
    if (place('olive', 'G', x, z, i * 2.399963, [size, size, size], { id, legacy: i < 24, permanent: true })) {
      colliders.push({ id, x, z, radius: .33 });
    }
  });
  for (const [zone, cx, cz, radius, count, cycle] of clusters) {
    for (let i = 0; i < count; i += 1) {
      const angle = random() * Math.PI * 2;
      const r = radius * Math.sqrt(random());
      const size = .70 + random() * .47;
      const x = cx + Math.cos(angle) * r, z = cz + Math.sin(angle) * r;
      if (colliders.some((p) => Math.hypot(p.x - x, p.z - z) < (p.radius ?? .58))) continue;
      place(cycle[i % cycle.length], zone, x, z, random() * 6.2831853, [size, size, size]);
    }
  }
  // Three predictable close-range species frames, outside the actual paved edge.
  for (const [kind, x, z, size] of [['poppy', 1.0, 53.5, 1.15], ['grass', .72, 53.27, 1.07], ['flowers', .78, 53.90, 1.0], ['rosemary', .42, 54.03, .93]]) {
    place(kind, 'B', x, z, .73, [size, size, size], { permanent: true });
  }
  for (const [zone, x, z, size] of pots) place('flowerpot', zone, x, z, random() * Math.PI, [size, size, size], { permanent: true });
  const bench = { id: 'clearing-stone-bench', x: 17.7, z: -56.2, yaw: -.18, halfWidth: .81, halfDepth: .26 };
  if (place('bench', 'F', bench.x, bench.z, bench.yaw, [1, 1, 1], { id: bench.id, permanent: true })) colliders.push(bench);

  const patchRandom = placementRandom(seed ^ 0x504);
  for (const [zone, cx, cz, radius, count, accent] of coveragePatches) {
    const turn = patchRandom() * Math.PI;
    const sine = Math.sin(turn), cosine = Math.cos(turn);
    for (let i = 0; i < count; i += 1) {
      const angle = patchRandom() * 2 * Math.PI;
      const r = radius * Math.sqrt(patchRandom());
      const offsetX = r * Math.cos(angle), offsetZ = .61 * r * Math.sin(angle);
      const x = cx + cosine * offsetX - sine * offsetZ;
      const z = cz + sine * offsetX + cosine * offsetZ;
      const size = .66 + .40 * patchRandom();
      const kind = i % 4 === 1 ? accent : 'grass';
      const footprint = speciesRadius[kind] * size;
      if (plants.some((plant) => Math.hypot(plant.x - x, plant.z - z) < .58 * (footprint + plant.footprint))) continue;
      if (colliders.some((obstacle) => Math.hypot(obstacle.x - x, obstacle.z - z)
        < footprint + (obstacle.radius ?? Math.hypot(obstacle.halfWidth, obstacle.halfDepth)))) continue;
      place(kind, zone, x, z, patchRandom() * 2 * Math.PI, [size, size, size], { coverage: true }, patchRandom);
    }
  }
  colliders.push(...foregroundCrownColliders);
  return { plants, colliders };
}

export const environmentLayout = landscapeLayout();
