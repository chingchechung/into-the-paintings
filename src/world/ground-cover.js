import { groundY, terrainGrid } from './terrain.js';
import { buildingAnchors } from './village.js';

const { minX, minZ, step, cellsX, cellsZ } = terrainGrid;
export const coverBounds = Object.freeze({ minX, minZ, width: cellsX * step, depth: cellsZ * step });
export const groundCoverSeed = 188954;

// Artist-authored fields and orchard envelopes follow established vegetation areas.
export const cultivatedAreas = Object.freeze([
  { x: -58, z: -22, radiusX: 10, radiusZ: 9, yaw: -.22 },
  { x: 71, z: -54, radiusX: 13, radiusZ: 11, yaw: .28 },
  { x: 29, z: 46, radiusX: 9, radiusZ: 10, yaw: -.39 },
]);
export const orchardAreas = Object.freeze([
  { x: -26, z: 68, radiusX: 17, radiusZ: 13, yaw: .10 },
  { x: 36, z: 42, radiusX: 17, radiusZ: 13, yaw: -.25 },
  { x: -51, z: -23, radiusX: 18, radiusZ: 16, yaw: .27 },
  { x: 60, z: -34, radiusX: 19, radiusZ: 17, yaw: -.15 },
  { x: -34, z: -115, radiusX: 21, radiusZ: 12, yaw: .20 },
  { x: 28, z: -119, radiusX: 22, radiusZ: 10, yaw: -.12 },
]);

const roundPads = buildingAnchors.map((anchor) => ({ ...anchor, sine: Math.sin(anchor.yaw), cosine: Math.cos(anchor.yaw) }));
const palette = {
  scrub: [67, 84, 64], dryGrass: [104, 105, 75], drySoil: [98, 82, 67],
  cultivation: [102, 88, 66], lightRock: [121, 119, 102], compacted: [104, 93, 81],
};
const tau = Math.PI * 2;

const clamp = (value) => Math.min(1, Math.max(0, value));
const lerp = (a, b, amount) => a + (b - a) * amount;
const smooth = (value) => { const t = clamp(value); return t * t * (3 - 2 * t); };
const fade = (a, b, value) => smooth((value - a) / (b - a));
const mix = (a, b, amount) => a.map((value, index) => lerp(value, b[index], amount));

function hash(x, z, seed) {
  let value = Math.imul(x, 0x1b873593) ^ Math.imul(z, 0x85ebca77) ^ seed;
  value = Math.imul(value ^ (value >>> 16), 0x85ebca6b);
  value = Math.imul(value ^ (value >>> 13), 0xc2b2ae35);
  return ((value ^ (value >>> 16)) >>> 0) / 0xffffffff;
}

function noise(x, z, seed) {
  const ix = Math.floor(x);
  const iz = Math.floor(z);
  const t = smooth(x - ix);
  const u = smooth(z - iz);
  return lerp(lerp(hash(ix, iz, seed), hash(ix + 1, iz, seed), t),
    lerp(hash(ix, iz + 1, seed), hash(ix + 1, iz + 1, seed), t), u);
}

function regionAt(area, x, z, edgeVariation) {
  const dx = x - area.x;
  const dz = z - area.z;
  const c = Math.cos(area.yaw);
  const s = Math.sin(area.yaw);
  const across = dx * c - dz * s;
  const along = dx * s + dz * c;
  const radius = Math.hypot(across / area.radiusX, along / area.radiusZ);
  return { across, along, amount: 1 - fade(.65, 1.13, radius + edgeVariation) };
}

function compactedPad(x, z) {
  let strongest = 0;
  for (const { x: centreX, z: centreZ, width, depth, sine, cosine } of roundPads) {
    const dx = x - centreX;
    const dz = z - centreZ;
    if (Math.abs(dx) > 13 || Math.abs(dz) > 13) continue;
    const u = Math.abs(dx * cosine - dz * sine);
    const v = dx * sine + dz * cosine;
    const sideGap = Math.hypot(Math.max(0, u - width / 2), Math.max(0, Math.abs(v) - depth / 2));
    const entry = v >= depth / 2 && u <= width * .32 ? 1 - fade(.62, 1.62, v - depth / 2) : 0;
    strongest = Math.max(strongest, 1 - fade(.24, .96, sideGap), entry);
  }
  return strongest;
}

// Colour is sRGB. The independent vegetation weight is linear and goes into PNG alpha.
export function sampleGroundCover(x, z) {
  const patch = noise(.083 * x, .083 * z, groundCoverSeed);
  const mottling = noise(.32 * x, .32 * z, groundCoverSeed + 21);
  const detail = noise(.66 * x, .66 * z, groundCoverSeed + 67);
  const slope = Math.hypot(groundY(x + 1, z) - groundY(x - 1, z), groundY(x, z + 1) - groundY(x, z - 1)) * .5;
  const foundation = compactedPad(x, z);
  const edgeVariation = (mottling - .5) * .20;
  let crop = 0;
  let furrows = 0;
  for (const field of cultivatedAreas) {
    const { across, along, amount } = regionAt(field, x, z, edgeVariation);
    if (amount <= crop) continue;
    crop = amount;
    const phase = tau * ((across + .27 * Math.sin(.24 * along)) / 1.76);
    furrows = (.5 + .5 * Math.cos(phase)) ** 1.6;
  }
  let orchard = 0;
  for (const grove of orchardAreas) orchard = Math.max(orchard, regionAt(grove, x, z, edgeVariation).amount);

  const rock = fade(.08, .27, slope) * (.24 + .49 * patch) + .23 * fade(.73, .93, mottling);
  const growing = fade(.11, .74, .47 * patch + .36 * mottling + .17 * detail + .21 - .20 * orchard);
  const vegetation = clamp(growing * (1 - .64 * rock) * (1 - crop * (.75 - .28 * furrows)) * (1 - foundation));
  const grassShade = mix(palette.scrub, palette.dryGrass, .22 + .63 * fade(.19, .84, patch * .62 + detail * .38));
  let soil = mix(palette.drySoil, palette.lightRock, .24 * mottling + .45 * rock);
  soil = mix(soil, palette.cultivation.map((value) => value * (.83 + .23 * furrows)), .89 * crop);
  soil = mix(soil, palette.compacted, foundation);
  const shade = .92 + .15 * noise(x * .047, z * .047, groundCoverSeed + 45) + .07 * detail;
  const rgb = mix(soil, grassShade, vegetation).map((value) => Math.round(value * shade));
  return { rgb, vegetation, crop, orchard, foundation, rock };
}
