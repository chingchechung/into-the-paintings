import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Group } from 'three';
import { createWorld } from '../src/scene.js';
import { HILLSIDE_START, PLAYER } from '../src/world/config.js';
import { roadEdges, roadNodes, routes } from '../src/world/roads.js';
import { bounds, groundY, terrainGrid } from '../src/world/terrain.js';
import { buildingAnchors } from '../src/world/village.js';
import { walkingSpeed } from '../src/world/walking.js';

const output = process.argv[2]
  ? resolve(process.argv[2])
  : fileURLToPath(new URL('../docs/evidence/phase-2/', import.meta.url));
await mkdir(output, { recursive: true });

function roadMetrics({ width, points }) {
  let horizontal = 0, alongSurface = 0, steepest = 0, uphill = 0;
  for (let i = 1; i < points.length; i += 1) {
    const [x, z] = points[i - 1], [nextX, nextZ] = points[i];
    const length = Math.hypot(nextX - x, nextZ - z);
    const samples = Math.max(1, Math.ceil(length / 0.25));
    let fromY = groundY(x, z);
    horizontal += length;
    for (let sample = 1; sample <= samples; sample += 1) {
      const toY = groundY(x + (nextX - x) * sample / samples, z + (nextZ - z) * sample / samples);
      const climb = toY - fromY;
      steepest = Math.max(steepest, 100 * Math.abs(climb) / (length / samples));
      alongSurface += Math.hypot(length / samples, climb);
      if (climb > 1e-8) uphill += 1;
      fromY = toY;
    }
  }
  const netRise = groundY(...points.at(-1)) - groundY(...points[0]);
  return { width, horizontal, alongSurface, netRise, averageGrade: 100 * netRise / horizontal,
    steepest, uphillSamples: uphill, ordinaryWalkSeconds: horizontal / walkingSpeed(),
    acceleratedWalkSeconds: horizontal / walkingSpeed(true) };
}

function terrainRange() {
  let minimum = Infinity, maximum = -Infinity;
  const { minX, maxX, minZ, maxZ } = bounds;
  for (let x = minX; x <= maxX; x += terrainGrid.step) for (let z = minZ; z <= maxZ; z += terrainGrid.step) {
    const height = groundY(x, z);
    minimum = Math.min(minimum, height);
    maximum = Math.max(maximum, height);
  }
  return [minimum, maximum];
}

const world = createWorld(new Group());
const meshes = world.children.filter((item) => item.isMesh).map(({ name, geometry, count, isInstancedMesh }) => ({
  name, triangles: (geometry.index?.count ?? geometry.attributes.position.count) / 3 * (isInstancedMesh ? count : 1),
  geometryBytes: Object.values(geometry.attributes).reduce((total, attr) => total + attr.array.byteLength, 0)
    + (geometry.index?.array.byteLength ?? 0),
}));
const measurements = {
  units: 'metres', bounds, terrainGrid, terrainSampleRange: terrainRange(), player: PLAYER,
  start: { ...HILLSIDE_START, groundY: groundY(HILLSIDE_START.x, HILLSIDE_START.z) },
  roadNodes, roadEdges, routes: Object.fromEntries(Object.entries(routes).map(([name, route]) => [name, roadMetrics(route)])),
  buildingAnchors, meshes,
};
await writeFile(resolve(output, 'world-metrics.json'), `${JSON.stringify(measurements, null, 2)}\n`);

const roadColor = { descent: '#f6cf7e', left: '#9bcdda', right: '#9bcdda', cross1: '#eca992', cross2: '#eca992' };
const number = (value) => value.toFixed(2);

function mapLayer({ name, x0, z0, width, depth, left, top, scale, step }) {
  const xAt = (x) => number(left + (x - x0) * scale);
  const zAt = (z) => number(top + (z - z0) * scale);
  const w = width * scale, h = depth * scale;
  const rows = [];
  const elevationBands = new Map();
  for (let z = z0; z < z0 + depth; z += step) for (let x = x0; x < x0 + width; x += step) {
    const elevation = groundY(x + step / 2, z + step / 2);
    const shade = Math.round(Math.max(0, Math.min(22, elevation)) * 0.8) * 3;
    const cell = number(step * scale + 0.08);
    elevationBands.set(shade, `${elevationBands.get(shade) ?? ''}M${xAt(x)} ${zAt(z)}h${cell}v${cell}h-${cell}z`);
  }
  for (const [shade, path] of elevationBands) rows.push(`<path fill="rgb(${22 + shade},${42 + shade},${60 + shade})" d="${path}"/>`);
  for (const [id, { width: roadWidth, points }] of Object.entries(routes)) {
    const coords = points.map(([x, z]) => `${xAt(x)},${zAt(z)}`).join(' ');
    rows.push(`<polyline points="${coords}" fill="none" stroke="${roadColor[id]}" stroke-width="${Math.max(1.4, roadWidth * scale)}" stroke-linecap="round" stroke-linejoin="round"/>`);
  }
  for (const home of buildingAnchors) {
    const width = home.width * scale, depth = home.depth * scale;
    const fill = home.id === 'church' ? '#f4edd2' : '#8e92b0';
    rows.push(`<rect x="${-width / 2}" y="${-depth / 2}" rx="0.7" width="${width}" height="${depth}" fill="${fill}" transform="translate(${xAt(home.x)} ${zAt(home.z)}) rotate(${-home.yaw * 180 / Math.PI})"/>`);
  }
  const mark = (text, x, z, color, dx, dy) => {
    rows.push(`<circle cx="${xAt(x)}" cy="${zAt(z)}" r="4" fill="${color}" stroke="#101b30" stroke-width="1.5"/>`);
    rows.push(`<text class="pin" x="${Number(xAt(x)) + dx}" y="${Number(zAt(z)) + dy}">${text}</text>`);
  };
  if (name === 'world') {
    mark('Hillside start', HILLSIDE_START.x, HILLSIDE_START.z, '#f6cf7e', 9, -5);
    const insetX = xAt(-47), insetZ = zAt(-120);
    rows.push(`<rect x="${insetX}" y="${insetZ}" width="${94 * scale}" height="${108 * scale}" fill="none" stroke="#f2f1e5" stroke-dasharray="4 3"/>`);
  } else {
    const church = buildingAnchors.find(({ id }) => id === 'church');
    mark('Church', church.x, church.z, '#f4edd2', -4, 17);
    mark('Entry', roadNodes.entry[0], roadNodes.entry[1], '#f6cf7e', 8, 10);
    rows.push(`<text class="pin" x="${xAt(0)}" y="${Number(zAt(-49)) - 11}" text-anchor="middle">Cross 1</text>`);
    rows.push(`<text class="pin" x="${xAt(0)}" y="${Number(zAt(-82)) - 10}" text-anchor="middle">Cross 2</text>`);
  }
  return `<defs><clipPath id="clip-${name}"><rect x="${left}" y="${top}" width="${w}" height="${h}" rx="3"/></clipPath></defs>
    <g clip-path="url(#clip-${name})">${rows.join('')}</g><rect x="${left}" y="${top}" width="${w}" height="${h}" rx="3" fill="none" stroke="#48607d"/>`;
}

const map = `<svg xmlns="http://www.w3.org/2000/svg" width="930" height="675" viewBox="0 0 930 675" role="img" aria-labelledby="title desc">
  <title id="title">Into the Paintings Phase 2 world layout</title><desc id="desc">Plan of the authored walkable area and village road graph, with terrain height tint, route and church markers.</desc>
  <style>text{font:15px system-ui,sans-serif;fill:#f4ead8}.small{font-size:13px;fill:#b8c8da}.pin{font-size:12px;paint-order:stroke;stroke:#122039;stroke-width:3;stroke-linejoin:round}.heading{font-size:28px;font-weight:600}.label{font-weight:600}</style>
  <rect width="930" height="675" fill="#101b30"/><text class="heading" x="35" y="51">Hillside and village</text>
  <text class="small" x="35" y="77">Authored play area · metres · screen up is local −Z</text>
  <text class="label" x="35" y="113">Playable world · 300 × 345 m</text><text class="label" x="494" y="113">Village road junctions</text>
  ${mapLayer({ name: 'world', x0: -150, z0: -175, width: 300, depth: 345, left: 35, top: 127, scale: 1.3, step: 5 })}
  ${mapLayer({ name: 'village', x0: -47, z0: -120, width: 94, depth: 108, left: 494, top: 127, scale: 4.2, step: 2 })}
  <path d="M39 598h65 M39 593v10 M104 593v10" stroke="#e6dfca"/><text class="small" x="115" y="603">50 m</text>
  <path d="M498 598h42 M498 593v10 M540 593v10" stroke="#e6dfca"/><text class="small" x="551" y="603">10 m</text>
  <text class="small" x="35" y="641">Darker tint · lower ground</text>
  <path d="M495 635h16" stroke="#f6cf7e" stroke-width="4"/><text class="small" x="519" y="640">Descent</text>
  <path d="M590 635h16" stroke="#9bcdda" stroke-width="4"/><text class="small" x="614" y="640">Branches</text>
  <path d="M702 635h16" stroke="#eca992" stroke-width="4"/><text class="small" x="726" y="640">Cross streets</text>
  <rect x="832" y="630" width="12" height="10" fill="#8e92b0"/><text class="small" x="850" y="640">Proxies</text>
</svg>`;
await writeFile(resolve(output, 'world-layout.svg'), `${map}\n`);
console.log(`Wrote world-layout.svg and world-metrics.json in ${output}.`);
