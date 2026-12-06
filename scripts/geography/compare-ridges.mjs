import { readFileSync, writeFileSync } from 'node:fs';
import { Group } from 'three';
import { addRidges, RIDGE_RADII, RIDGE_SECTOR } from '../../src/world/ridges.js';

const sampleFile = new URL('../../docs/evidence/phase-2/geography-samples.json', import.meta.url);
const outputFile = new URL('../../docs/evidence/phase-2/geography-world-comparison.svg', import.meta.url);
const { ray_samples_bearing_angle_distance_height_east_north: rays } =
  JSON.parse(readFileSync(sampleFile, 'utf8'));

const group = new Group();
addRidges(group);
const farRidge = group.children.at(-1);
const positions = farRidge.geometry.attributes.position;
const crowns = new Map();

for (let index = 0; index < positions.count; index += 1) {
  const x = positions.getX(index);
  const z = positions.getZ(index);
  // Each radial row shares a column direction. Quantize past float32 position noise.
  const degrees = Number((Math.atan2(x, -z) * 180 / Math.PI).toFixed(4));
  const azimuth = degrees * Math.PI / 180;
  if (Math.abs(azimuth) > RIDGE_SECTOR) continue;
  const height = positions.getY(index);
  crowns.set(azimuth, Math.max(height, crowns.get(azimuth) ?? -Infinity));
}

const worldPoints = [...crowns].sort(([a], [b]) => a - b)
  .map(([azimuth, height]) => [azimuth / RIDGE_SECTOR, height]);
const sourcePoints = rays.map(([bearing, angle]) => [(bearing - 180) / 40, angle]);
const worldHeights = worldPoints.map(([, height]) => height);

const left = 76;
const right = 838;
const xFor = (fraction) => left + (fraction + 1) / 2 * (right - left);
const line = (fromX, fromY, toX, toY, color) =>
  `<line x1="${fromX}" y1="${fromY}" x2="${toX}" y2="${toY}" stroke="${color}"/>`;
const label = (x, y, text, style = '') => `<text x="${x}" y="${y}" ${style}>${text}</text>`;
const centered = 'text-anchor="middle"';

function plot(points, top, bottom, yMin, yMax, yStep, suffix, color) {
  const yFor = (value) => bottom - (value - yMin) / (yMax - yMin) * (bottom - top);
  const elements = [];
  for (let value = yMin; value <= yMax; value += yStep) {
    elements.push(line(left, yFor(value), right, yFor(value), '#d8ddd3'));
    elements.push(label(left - 10, yFor(value) + 4, `${value}${suffix}`, 'text-anchor="end"'));
  }
  for (const fraction of [-1, -0.5, 0, 0.5, 1]) {
    elements.push(line(xFor(fraction), top, xFor(fraction), bottom, '#d8ddd3'));
  }
  const path = points.map(([fraction, value]) => `${xFor(fraction).toFixed(2)},${yFor(value).toFixed(2)}`).join(' ');
  elements.push(`<polyline points="${path}" fill="none" stroke="${color}" stroke-width="3" stroke-linejoin="round"/>`);
  return elements.join('\n');
}

const halfAngle = RIDGE_SECTOR * 180 / Math.PI;
const maxHeight = Math.max(...worldHeights);
const minHeight = Math.min(...worldHeights);
const bound = (height, round) => round(height / 10) * 10;
const sourceTicks = [-1, -0.5, 0, 0.5, 1].map((fraction) =>
  label(xFor(fraction), 307, `${180 + fraction * 40}°`, centered));
const worldTicks = [-1, -0.5, 0, 0.5, 1].map((fraction) =>
  label(xFor(fraction), 599, `${(fraction * halfAngle).toFixed(1)}°`, centered));

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="686" viewBox="0 0 900 686" role="img" aria-labelledby="title desc">
<title id="title">Source and runtime Alpilles skyline profiles</title>
<desc id="desc">Compare the skyline angle measured from IGN terrain with elevations of the actual farthest ridge mesh in the corresponding artistic sector.</desc>
<rect width="100%" height="100%" fill="#fcfaf3"/>
<g font-family="Arial, sans-serif" fill="#22313a" font-size="14">
${label(46, 34, 'Alpilles skyline and artistic terrain', 'font-size="25" font-weight="700"')}
${label(46, 82, 'Measured source skyline', 'font-size="18" font-weight="700"')}
${label(46, 105, 'Elevation angle from the town-center observer')}
${plot(sourcePoints, 125, 287, 0, 6, 1, '°', '#263e66')}
${sourceTicks.join('\n')}
${label((left + right) / 2, 330, 'Lambert-93 grid bearing (180° is grid south)', centered)}
${label(46, 375, 'Farthest ridge in the walkable world', 'font-size="18" font-weight="700"')}
${label(46, 400, `Crown height in scene metres · nominal radius ${RIDGE_RADII.at(-1)} m · actual mesh vertices`)}
${plot(worldPoints, 423, 579, bound(minHeight, Math.floor), bound(maxHeight, Math.ceil), 10, ' m', '#b45322')}
${worldTicks.join('\n')}
${label((left + right) / 2, 622, 'Scene azimuth (0° looks along −Z)', centered)}
${label(46, 660, 'Terrain from IGN RGE ALTI® · 5 m extraction, 6 Dec 2026 · Licence Ouverte 2.0', 'font-size="13"')}
</g>
</svg>
`;

if (process.argv.includes('--check')) {
  if (readFileSync(outputFile, 'utf8').replaceAll('\r\n', '\n') !== svg) {
    throw new Error('Outdated geographic scene comparison');
  }
} else {
  writeFileSync(outputFile, svg);
}
console.log(`Farthest ridge crown (${worldPoints.length} scene mesh columns): ${minHeight.toFixed(2)}–${maxHeight.toFixed(2)} m`);
