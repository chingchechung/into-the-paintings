import { bridgeDimensions, deckHeight } from './bridge-prototype.js';
import { groundY } from './landscape-prototype.js';
import { createLayeredWalkingSurface } from './walking-surfaces.js';

export const handscrollLimits = Object.freeze({ minX: -261, maxX: 490, minZ: -51, maxZ: 70 });
export const poolBounds = Object.freeze({ minX: 405, maxX: 462, minZ: 34, maxZ: 64 });
export const timberBridge = Object.freeze({ x: 320, halfWidth: 4.5, landing: 21, rampInner: 13, deckHeight: 3.9 });
export const flatBank = 1.2;
export const riverReach = Object.freeze({ minX: -266, maxX: 391, halfWidth: bridgeDimensions.waterHalfWidth });
export const scaleAlternatives = Object.freeze([620, 840, 1100]);

export function timberHeight(z) {
  const { landing, rampInner, deckHeight } = timberBridge;
  const t = Math.min(1, Math.max(0, (landing - Math.abs(z)) / (landing - rampInner)));
  return flatBank + t * (deckHeight - flatBank);
}

export function terraceHeight(x) {
  return flatBank + 1.6 * Math.min(1, Math.max(0, (x - 464) / 9));
}

export const regions = Object.freeze([
  { id: 'R1', name: 'Rural landscape', station: [0, 105], minX: -257, maxX: -152, activity: 8 },
  { id: 'R2a', name: 'Riverside settlements and docks', station: [105, 205], minX: -152, maxX: -52, activity: 16 },
  { id: 'R2b', name: 'Rainbow Bridge market', station: [205, 355], minX: -52, maxX: 52, activity: 40 },
  { id: 'R3', name: 'City gate and commercial streets', station: [355, 575], minX: 52, maxX: 272, activity: 28 },
  { id: 'R4', name: 'Songzhu Hall and working waterfront', station: [575, 720], minX: 272, maxX: 367, activity: 16 },
  { id: 'R5', name: 'Jinming Pool and gardens', station: [720, 840], minX: 367, maxX: 487, activity: 9 },
]);

export const primaryRoads = Object.freeze([
  { id: 'rural-road', region: 'R1', width: 4.2, points: [[-257, 24], [-227, 24], [-212, 24], [-192, 24], [-152, 24]] },
  { id: 'settlement-road', region: 'R2a', width: 5.0, points: [[-152, 24], [-112, 24], [-86, 24], [-52, 24]] },
  { id: 'rainbow-market-route', region: 'R2b', width: 3.6, points: [[-52, 24], [-46, 22.5], [-34, 22.5],
    [-27, 24], [0, 24], [0, -24], [52, -24]] },
  { id: 'city-street', region: 'R3', width: 5.4, points: [[52, -24], [86, -24], [93, -24], [99, -24],
    [111, -24], [142, -24], [177, -24], [231, -24], [272, -24]] },
  { id: 'timber-waterfront-route', region: 'R4', width: 4.4, points: [[272, -24], [320, -24], [320, 24], [367, 24]] },
  { id: 'jinming-promenade', region: 'R5', width: 4.2, points: [[367, 24], [386, 24], [439, 24], [464, 24], [473, 24], [487, 24]] },
]);
export const routePoints = primaryRoads.flatMap(({ points }, i) => i === 0 ? points : points.slice(1));

export function regionAt(x) {
  return regions.find(({ maxX }) => x < maxX) ?? regions.at(-1);
}

export function routeStation(x, z) {
  let total = 0;
  let station = 0;
  let best = Infinity;
  for (let i = 1; i < routePoints.length; i += 1) {
    const [ax, az] = routePoints[i - 1];
    const [bx, bz] = routePoints[i];
    const dx = bx - ax, dz = bz - az;
    const length = Math.hypot(dx, dz);
    const blend = Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / (length * length)));
    const distance = Math.hypot(x - ax - blend * dx, z - az - blend * dz);
    if (distance < best) {
      best = distance;
      station = total + blend * length;
    }
    total += length;
  }
  return station;
}

export const questionSites = Object.freeze([
  ['Q01', -19.4, 18.5, 'near-west-quay'],
  ['Q02', -192, 25.6, 'near-bank'],
  ['Q03', 177, -24, 'city-bank'],
  ['Q04', 330, 25, 'near-bank'],
  ['Q05', 483, 24, 'garden-terrace'],
]);

export const regionalTracks = Object.freeze([
  { region: 'R1', min: -184, max: -154, center: 26.4, radius: 1.1, speed: .81, count: 8 },
  { region: 'R2a', min: -137, max: -93, center: 18.6, radius: .9, speed: .92, count: 16 },
  { region: 'R3', min: 122, max: 181, center: -24.4, radius: 1.45, speed: .96, count: 15 },
  { region: 'R3', min: 184, max: 248, center: -24.4, radius: 1.5, speed: 1.02, count: 13 },
  { region: 'R4', min: 326, max: 342, center: 24.3, radius: 1.15, speed: .90, count: 8 },
  { region: 'R4', min: 281, max: 313, center: -19.5, radius: .8, speed: .87, count: 8 },
  { region: 'R5', min: 395, max: 452, center: 25.5, radius: 1, speed: .82, count: 9 },
]);

export const cityGrounds = [
  {id:'drill-ground',minX:55,maxX:89,minZ:-79,maxZ:-51,bank:'far-inland'},
  {id:'estate-garden',minX:229,maxX:258,minZ:-79,maxZ:-51,bank:'city-inland'},
];
// Two optional branches off the existing west bank and backwalk.
export const courtBounds = Object.freeze({minX:405,maxX:470,minZ:70,maxZ:105});
export const courtHeight = (_,z) => flatBank + .2 * Math.max(0,Math.min(6,z-70));
export const damHeight = x => flatBank + .18 * Math.max(0,Math.min(5,x-405));
const constantGround = () => flatBank;
const rainbowHeight = (_x, z) => deckHeight(z);
const woodHeight = (_x, z) => timberHeight(z);

export function handscrollSupports(dockSupports = []) {
  const { minX, maxX } = handscrollLimits;
  const { halfWidth: rainbow, rampInner, halfLength } = bridgeDimensions;
  const { x: timber, halfWidth, landing } = timberBridge;
  const west = timber - halfWidth;
  const east = timber + halfWidth;
  const supports = [];
  function patch(id, minX, maxX, minZ, maxZ, heightAt = groundY, linked) {
    supports.push({ id, minX, maxX, minZ, maxZ, heightAt, linked });
  }

  patch('rural-bank', minX, -218, 21, 34);
  patch('near-bank', -212, 344, 21, 34);
  patch('garden-bank', 348, 464, 21, 34);
  patch('rural-inland', minX, -218, 34, 51);
  patch('near-inland', -212, 344, 34, 51);
  patch('waterfront-inland', 348, 370, 34, 51);
  patch('pool-west', 370, poolBounds.minX, 34, 70);
  patch('pool-east', poolBounds.maxX, maxX, 34, 70);
  patch('pool-backwalk', poolBounds.minX, poolBounds.maxX, 64, 70);
  patch('far-bank', minX, 93, -34, -21);
  patch('city-bank', 99, maxX, -34, -21);
  patch('far-inland', minX, 93, -51, -34);
  patch('city-inland', 99, maxX, -51, -34);
  for (const p of cityGrounds) patch(p.id,p.minX,p.maxX,p.minZ,p.maxZ,constantGround,[p.bank]);

  patch('near-west-quay', minX, -rainbow, 13, 21);
  patch('near-east-quay', rainbow, west, 13, 21);
  patch('near-timber-quay', east, maxX, 13, 21);
  patch('far-west-quay', minX, -rainbow, -21, -13);
  patch('far-east-quay', rainbow, west, -21, -13);
  patch('far-timber-quay', east, maxX, -21, -13);

  patch('near-approach', -rainbow, rainbow, rampInner, halfLength, rainbowHeight, ['near-bank', 'bridge-deck']);
  patch('bridge-deck', -rainbow, rainbow, -rampInner, rampInner, rainbowHeight, ['near-approach', 'far-approach']);
  patch('far-approach', -rainbow, rainbow, -halfLength, -rampInner, rainbowHeight, ['bridge-deck', 'far-bank']);
  patch('timber-near-ramp', west, east, 13, landing, woodHeight, ['near-bank', 'timber-deck']);
  patch('timber-deck', west, east, -13, 13, woodHeight, ['timber-near-ramp', 'timber-far-ramp']);
  patch('timber-far-ramp', west, east, -landing, -13, woodHeight, ['timber-deck', 'city-bank']);

  patch('rural-crossing', -218, -212, 21, 28, constantGround, ['rural-bank', 'near-bank']);
  patch('gate-crossing', 93, 99, -28, -21, constantGround, ['far-bank', 'city-bank']);
  patch('waterfront-crossing', 344, 348, 21, 28, constantGround, ['near-bank', 'garden-bank']);
  patch('garden-ramp', 464, 473, 20, 31, terraceHeight, ['garden-bank', 'garden-terrace']);
  patch('garden-terrace', 473, maxX, 20, 31, terraceHeight, ['garden-ramp']);
  patch('pool-causeway', 437, 441, 34, 43, constantGround, ['garden-bank', 'pool-island']);
  patch('pool-island', 433, 445, 43, 51, constantGround, ['pool-causeway']);
  patch('garden-court-rise',courtBounds.minX,courtBounds.maxX,70,76,courtHeight,
    ['pool-backwalk','pool-east','garden-courts']);
  patch('garden-courts',courtBounds.minX,courtBounds.maxX,76,courtBounds.maxZ,courtHeight,['garden-court-rise']);
  patch('garden-dam-rise',405,410,47,51,damHeight,['pool-west','garden-twins']);
  patch('garden-twins',410,423,47,51,damHeight,['garden-dam-rise']);
  patch('west-dock', -116, -110, 8, 13, constantGround, ['near-west-quay']);
  patch('waterfront-dock', 298, 302, 9.4, 13, constantGround, ['near-east-quay']);
  for (const { bankId, ...dock } of dockSupports) supports.push({ ...dock, linked: [bankId] });
  return supports;
}

function sharedSeam(a, b) {
  if (a.linked && !a.linked.includes(b.id) || b.linked && !b.linked.includes(a.id)) return null;
  if (a.maxX === b.minX || b.maxX === a.minX) {
    return { axis: 'x', at: Math.max(a.minX, b.minX), min: Math.max(a.minZ, b.minZ), max: Math.min(a.maxZ, b.maxZ) };
  }
  if (a.maxZ === b.minZ || b.maxZ === a.minZ) {
    return { axis: 'z', at: Math.max(a.minZ, b.minZ), min: Math.max(a.minX, b.minX), max: Math.min(a.maxX, b.maxX) };
  }
  return null;
}

export function createHandscrollWalkingSurface({ bridge, landscape, architecture, reaches }) {
  const supports = handscrollSupports(architecture.dockSupports);
  const transitions = [];
  for (const [index, a] of supports.entries()) {
    for (const b of supports.slice(index + 1)) {
      const edge = sharedSeam(a, b);
      if (edge && edge.max - edge.min >= .64) transitions.push({ from: a.id, to: b.id, ...edge });
    }
  }
  return createLayeredWalkingSurface({ supports, transitions, obstacles: [
    ...landscape.footprints, ...architecture.footprints, ...bridge.footprints,
    ...reaches.flatMap((reach) => reach.footprints),
  ] });
}
