import { createLayeredWalkingSurface } from '../../src/worlds/qingming-riverside/walking-surfaces.js';

const overlap = { minX: -3, maxX: 3, minZ: -2, maxZ: 4 };
export const stackedLayout = {
  supports: [
    { id: 'lower', ...overlap, heightAt: () => 0 },
    { id: 'upper', ...overlap, heightAt: () => 2.4 },
    { id: 'ramp', minX: 3, maxX: 9, minZ: -1, maxZ: 1, heightAt: (x) => .4 * (9 - x) },
    { id: 'landing', minX: 9, maxX: 12, minZ: -1, maxZ: 1, heightAt: () => 0 },
    { id: 'isolated', minX: 3.15, maxX: 5, minZ: 1.1, maxZ: 4, heightAt: () => 0 },
    { id: 'steep', minX: 9.3, maxX: 10.5, minZ: 1, maxZ: 3, heightAt: (_x, z) => (z - 1) * .55 },
  ],
  transitions: [
    { from: 'upper', to: 'ramp', axis: 'x', at: 3, min: -1, max: 1 },
    { from: 'ramp', to: 'landing', axis: 'x', at: 9, min: -1, max: 1 },
    { from: 'landing', to: 'steep', axis: 'z', at: 1, min: 9.3, max: 10.5 },
  ],
  obstacles: [
    { id: 'low-soffit', x: -1.5, z: 0, halfWidth: .26, halfDepth: .65, minY: 1.72, maxY: 1.94 },
    { id: 'tall-enough-canopy', x: -1.5, z: 2, halfWidth: .26, halfDepth: .65, minY: 1.93, maxY: 2.15 },
    { id: 'upper-rail', x: 0, z: -1.80, halfWidth: 3, halfDepth: .06, minY: 2.4, maxY: 3.45 },
    { id: 'upper-stall-wall', x: 1.4, z: 2.4, halfWidth: .08, halfDepth: .75, minY: 2.4, maxY: 3.5 },
  ],
};

export const stackedSupports = () => createLayeredWalkingSurface(stackedLayout);
