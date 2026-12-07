import { createHash } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { HILLSIDE_START, PLAYER } from '../src/world/config.js';
import { cultivatedAreas, groundCoverSeed, orchardAreas, sampleGroundCover } from '../src/world/ground-cover.js';
import { environmentLayout, foregroundCypress, landscapeSeed, landscapeZones, openAreas, roadGap } from '../src/world/landscape-layout.js';
import { routes } from '../src/world/roads.js';
import { bounds } from '../src/world/terrain.js';
import { buildingAnchors } from '../src/world/village.js';

const output = process.argv[2]
  ? resolve(process.argv[2])
  : fileURLToPath(new URL('../docs/evidence/phase-5.4/', import.meta.url));
const hero = { ...foregroundCypress, kind: 'foreground-cypress', zone: 'A', footprint: foregroundCypress.breadth, low: true };
const plants = [hero, ...environmentLayout.plants];
const colliders = environmentLayout.colliders;
const plantById = new Map(plants.map((plant) => [plant.id, plant]));
const obstacleIds = new Set(colliders.map(({ id }) => id));
const number = (value) => value.toFixed(2);

const plantStyles = {
  'foreground-cypress': { label: 'Foreground cypress', fill: '#38977e' },
  cypress: { label: 'Cypresses', fill: '#4e9673' },
  olive: { label: 'Olives', fill: '#a1b87a' },
  grass: { label: 'Grass tufts', fill: '#9ea36e' },
  wheat: { label: 'Wheat groups', fill: '#cfad67' },
  flowers: { label: 'Wildflower groups', fill: '#ead498' },
  poppy: { label: 'Poppy groups', fill: '#d87c70' },
  lavender: { label: 'Lavender-like plants', fill: '#bba2d2' },
  rosemary: { label: 'Rosemary-like shrubs', fill: '#739f9a' },
  flowerpot: { label: 'Terracotta flowerpots', fill: '#f0a477' },
  stone: { label: 'Small stones', fill: '#a5acbc' },
  bench: { label: 'Bench', fill: '#e1bec2' },
};

const tally = (items) => ({
  review: items.length,
  low: items.filter(({ low }) => low).length,
  collidable: items.filter(({ id }) => obstacleIds.has(id)).length,
});
const breakdown = (items) => Object.fromEntries(Object.keys(plantStyles)
  .filter((kind) => items.some((plant) => plant.kind === kind))
  .map((kind) => [kind, tally(items.filter((plant) => plant.kind === kind))]));

const regions = Object.fromEntries(Object.entries(landscapeZones).map(([id, label]) => {
  const items = plants.filter(({ zone }) => zone === id);
  return [id, { label, ...tally(items), categories: breakdown(items) }];
}));
const closestPlant = environmentLayout.plants.filter(({ legacy }) => !legacy)
  .map((plant) => ({ id: plant.id, category: plant.kind, zone: plant.zone, gap: roadGap(plant.x, plant.z) - plant.footprint }))
  .reduce((closest, candidate) => candidate.gap < closest.gap ? candidate : closest);
const inventory = {
  schemaVersion: 2,
  units: 'metres',
  seed: landscapeSeed,
  layoutSha256: createHash('sha256').update(JSON.stringify(environmentLayout)).digest('hex'),
  summary: { ...tally(plants), largeCollidables: colliders.length },
  categories: breakdown(plants),
  regions,
  supplemental: { ...tally(plants.filter(({ coverage }) => coverage)), categories: breakdown(plants.filter(({ coverage }) => coverage)) },
  groundCover: { seed: groundCoverSeed, fields: cultivatedAreas, orchards: orchardAreas },
  roads: {
    requiredMargin: PLAYER.radius + .08,
    closestNewAsset: closestPlant,
  },
  openAreas,
  largeCollidables: colliders.map((item) => ({ ...item, kind: plantById.get(item.id)?.kind ?? (item.radius ? 'foreground-crown' : 'field-wall') })),
};

const roadColor = { descent: '#eac68c', left: '#a7c8ce', right: '#a7c8ce', cross1: '#d4a997', cross2: '#d4a997' };
const inset = { minX: -54, maxX: 54, minZ: -130, maxZ: -8 };
const zonePins = [
  ['A', 3, 80, 34, 12], ['B', 7, 35, -32, 16], ['C', 2, -17, 8, 23], ['D', -25, -64, -24, 14],
  ['E', -1, -83, 4, -22], ['F', 12, -69, 29, 10], ['G', 59, -25, 23, -16],
];

function planLayer({ id, area, left, top, scale, step, focus }) {
  const xAt = (x) => left + (x - area.minX) * scale;
  const zAt = (z) => top + (z - area.minZ) * scale;
  const point = (x, z) => `${number(xAt(x))} ${number(zAt(z))}`;
  const width = (area.maxX - area.minX) * scale;
  const height = (area.maxZ - area.minZ) * scale;
  const visible = (x, z) => x >= area.minX && x <= area.maxX && z >= area.minZ && z <= area.maxZ;
  const grid = new Map();
  for (let z = area.minZ; z < area.maxZ; z += step) {
    for (let x = area.minX; x < area.maxX; x += step) {
      const { rgb } = sampleGroundCover(x + step / 2, z + step / 2);
      const fill = rgb.map((channel) => 4 * Math.round(channel / 4)).join(',');
      const cell = number(step * scale + .08);
      grid.set(fill, `${grid.get(fill) ?? ''}M${point(x, z)}h${cell}v${cell}h-${cell}z`);
    }
  }
  const rows = [...grid].map(([fill, path]) => `<path fill="rgb(${fill})" d="${path}"/>`);
  for (const [areas, style] of [[orchardAreas, 'orchard'], [cultivatedAreas, 'field']]) {
    for (const { x, z, radiusX, radiusZ, yaw } of areas) {
      rows.push(`<ellipse cx="0" cy="0" rx="${number(radiusX * scale)}" ry="${number(radiusZ * scale)}" transform="translate(${point(x, z)}) rotate(${number(-yaw * 180 / Math.PI)})" class="${style}"/>`);
    }
  }
  for (const [route, { width: paving, points }] of Object.entries(routes)) {
    rows.push(`<polyline points="${points.map(([x, z]) => point(x, z)).join(' ')}" fill="none" stroke="${roadColor[route]}" stroke-width="${number(paving * scale)}" stroke-linecap="round" stroke-linejoin="round"/>`);
  }
  for (const home of buildingAnchors) {
    const { id, width, depth, x, z, yaw, replacementCandidate } = home;
    const shade = replacementCandidate ? '#eee4ca' : '#8997a4';
    rows.push(`<rect x="${number(-width * scale / 2)}" y="${number(-depth * scale / 2)}" width="${number(width * scale)}" height="${number(depth * scale)}" fill="${shade}" stroke="#26393d" stroke-width=".7" transform="translate(${point(x, z)}) rotate(${number(-yaw * 180 / Math.PI)})"><title>${id}</title></rect>`);
  }
  for (const { x, z, radius } of openAreas) {
    rows.push(`<circle cx="${number(xAt(x))}" cy="${number(zAt(z))}" r="${number(radius * scale)}" class="open"/>`);
  }
  for (const { x, z, kind, footprint, coverage } of plants) {
    if (!visible(x, z)) continue;
    const scaleByType = kind === hero.kind ? 1 : .64;
    const mark = Math.max(focus ? 1 : .9, footprint * scale * scaleByType);
    rows.push(`<circle cx="${number(xAt(x))}" cy="${number(zAt(z))}" r="${number(mark)}" fill="${plantStyles[kind].fill}"${coverage ? ' class="supplemental"' : ''}/>`);
  }
  for (const { x, z, id, radius, yaw, halfWidth, halfDepth } of colliders) {
    if (!visible(x, z)) continue;
    const title = `<title>${id}</title>`;
    if (radius) {
      rows.push(`<circle cx="${number(xAt(x))}" cy="${number(zAt(z))}" r="${number(radius * scale)}" class="obstacle">${title}</circle>`);
    } else {
      rows.push(`<rect x="${number(-halfWidth * scale)}" y="${number(-halfDepth * scale)}" width="${number(2 * halfWidth * scale)}" height="${number(2 * halfDepth * scale)}" transform="translate(${point(x, z)}) rotate(${number(-yaw * 180 / Math.PI)})" class="obstacle">${title}</rect>`);
    }
  }
  if (!focus) {
    rows.push(`<rect x="${number(xAt(inset.minX))}" y="${number(zAt(inset.minZ))}" width="${number((inset.maxX - inset.minX) * scale)}" height="${number((inset.maxZ - inset.minZ) * scale)}" class="inset"/>`);
    rows.push(`<circle cx="${number(xAt(HILLSIDE_START.x))}" cy="${number(zAt(HILLSIDE_START.z))}" r="3.2" fill="#fff2ba" stroke="#26393d"/>`);
    rows.push(`<path d="M${point(HILLSIDE_START.x, HILLSIDE_START.z - 2.5)}v-8" stroke="#fff2ba" marker-end="url(#arrow)"/>`);
    rows.push(`<text x="${number(xAt(-13))}" y="${number(zAt(89))}" text-anchor="end" class="map-label">Original view</text>`);
    rows.push(`<text x="${number(xAt(-17))}" y="${number(zAt(66))}" text-anchor="end" class="map-label">Foreground cypress</text>`);
  } else {
    rows.push(`<text x="${number(xAt(12))}" y="${number(zAt(-64) + 4)}" text-anchor="middle" class="map-label">Church</text>`);
    rows.push(`<text x="${number(xAt(2))}" y="${number(zAt(-49) - 9)}" text-anchor="middle" class="map-label">Cross 1</text>`);
    rows.push(`<text x="${number(xAt(2))}" y="${number(zAt(-82) - 9)}" text-anchor="middle" class="map-label">Cross 2</text>`);
  }
  for (const [zone, x, z, dx, dz] of zonePins) {
    if (!visible(x, z)) continue;
    const endX = xAt(x) + dx;
    const endY = zAt(z) + dz;
    rows.push(`<path d="M${point(x, z)}L${number(endX)} ${number(endY)}" class="leader"/><circle cx="${number(endX)}" cy="${number(endY)}" r="9" class="badge"><title>${landscapeZones[zone]}</title></circle><text x="${number(endX)}" y="${number(endY + 3.8)}" class="badge-label">${zone}</text>`);
  }
  return `<defs><clipPath id="${id}"><rect x="${left}" y="${top}" width="${width}" height="${height}" rx="6"/></clipPath></defs>
    <g clip-path="url(#${id})">${rows.join('\n')}</g>
    <rect x="${left}" y="${top}" width="${width}" height="${height}" rx="6" fill="none" stroke="#53656a"/>`;
}

const categoryLegend = Object.entries(plantStyles).map(([kind, { label, fill }], index) => {
  const y = 376 + index * 20;
  const values = inventory.categories[kind] ?? { review: 0, low: 0 };
  return `<circle cx="986" cy="${y - 4}" r="4" fill="${fill}"/><text x="997" y="${y}" class="small">${label}</text><text x="1202" y="${y}" text-anchor="end" class="number">${values.review} / ${values.low}</text>`;
}).join('\n');
const regionLegend = Object.entries(regions).map(([id, { label, review, low }], index) => {
  const y = 151 + index * 26;
  return `<circle cx="986" cy="${y - 4}" r="7" class="badge"/><text x="986" y="${y}" class="badge-label">${id}</text><text x="999" y="${y}" class="small">${label}</text><text x="1202" y="${y}" text-anchor="end" class="number">${review} / ${low}</text>`;
}).join('\n');

const diagram = `<svg xmlns="http://www.w3.org/2000/svg" width="1240" height="760" viewBox="0 0 1240 760" role="img" aria-labelledby="title desc">
  <title id="title">Phase 5.4 material coverage and landscape placement</title>
  <desc id="desc">A map of ground atlas colours, agricultural areas and olive groves, placed vegetation and solid obstacles. Counts show each quality setting.</desc>
  <defs><marker id="arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M 0 0 L 10 5 L 0 10 z" fill="#fff2ba"/></marker></defs>
  <style>
    text{font:15px system-ui,sans-serif;fill:#f2eadb}.heading{font-size:29px;font-weight:700}.small,.number{font-size:12px;fill:#d0dad2}.section{font-weight:650;letter-spacing:.2px}.number{font-family:ui-monospace,monospace}.map-label{font-size:11px;paint-order:stroke;stroke:#1d3337;stroke-width:3px;stroke-linejoin:round}.badge{fill:#f5e7bd;stroke:#253a3d;stroke-width:1.2}.badge-label{fill:#213338;font-size:10px;font-weight:750;text-anchor:middle}.leader{fill:none;stroke:#efe2af;stroke-width:1px}.open{fill:none;stroke:#ccf1e4;stroke-dasharray:2 2;stroke-width:.9px}.obstacle{fill:none;stroke:#ffba83;stroke-width:1px}.inset{fill:none;stroke:#eee8d5;stroke-dasharray:5 3;stroke-width:1.1px}
    .orchard,.field{fill:none;stroke-width:1px;stroke-dasharray:3 2}.orchard{stroke:#b5d595}.field{stroke:#f2bc73}.supplemental{stroke:#f5e8ba;stroke-width:.5px}
  </style>
  <rect width="1240" height="760" fill="#182b30"/>
  <text class="heading" x="37" y="49">Ground cover and landscape placement</text>
  <text class="small" x="38" y="74">Phase 5.4 · Local metres · Screen up is −Z · Seed ${landscapeSeed}</text>
  <text class="section" x="37" y="105">Walkable area · 300 × 345 m</text>
  <text class="section" x="511" y="105">Village and crossing streets</text>
  ${planLayer({ id: 'world', area: bounds, left: 36, top: 117, scale: 1.46, step: 10, focus: false })}
  ${planLayer({ id: 'village', area: inset, left: 510, top: 117, scale: 4.13, step: 4, focus: true })}
  <text class="section" x="978" y="127">Landscape zones</text>
  <text class="small" x="1202" y="127" text-anchor="end">Review / low</text>
  ${regionLegend}
  <path d="M978 325H1203" stroke="#53656a"/>
  <text class="section" x="978" y="348">Placed assets</text>
  <text class="small" x="1202" y="348" text-anchor="end">Review / low</text>
  ${categoryLegend}
  <path d="M978 612H1203" stroke="#53656a"/>
  <text class="section" x="978" y="637">Total instances</text>
  <text class="number" x="1202" y="637" text-anchor="end">${inventory.summary.review} / ${inventory.summary.low}</text>
  <text class="small" x="978" y="660">${inventory.summary.largeCollidables} landscape collidables at both settings</text>
  <path d="M38 650h73 m-73 -4v8 m73 -8v8 M512 650h41.3 m-41.3 -4v8 m41.3 -8v8" stroke="#c8d1c8"/>
  <text class="small" x="118" y="654">50 m</text><text class="small" x="562" y="654">10 m</text>
  <circle cx="42" cy="684" r="5" class="obstacle"/><text x="56" y="688" class="small">Collidable trunk / bench / wall outline</text>
  <circle cx="42" cy="709" r="5" class="open"/><text x="56" y="713" class="small">Clear outdoor approach</text>
  <ellipse cx="280" cy="684" rx="9" ry="4" class="orchard"/><text x="294" y="688" class="small">Orchard</text>
  <ellipse cx="280" cy="709" rx="9" ry="4" class="field"/><text x="294" y="713" class="small">Cultivated field</text>
  <path d="M515 683h18" stroke="${roadColor.descent}" stroke-width="4"/><text x="541" y="688" class="small">Downhill</text>
  <path d="M620 683h18" stroke="${roadColor.left}" stroke-width="4"/><text x="646" y="688" class="small">Branches</text>
  <path d="M734 683h18" stroke="${roadColor.cross1}" stroke-width="4"/><text x="760" y="688" class="small">Transverse streets</text>
  <rect x="515" y="704" width="13" height="8" fill="#eee4ca"/><text x="541" y="713" class="small">Detailed landmark</text>
  <rect x="681" y="704" width="13" height="8" fill="#8997a4"/><text x="708" y="713" class="small">Simplified house</text>
  <text class="small" x="38" y="743">Colours are sampled from the ground atlas generator. New plant placements have pale outlines. Plant markers are enlarged.</text>
</svg>`;

await mkdir(output, { recursive: true });
await Promise.all([
  writeFile(resolve(output, 'surface-coverage.svg'), `${diagram}\n`),
  writeFile(resolve(output, 'placement-inventory.json'), `${JSON.stringify(inventory, null, 2)}\n`),
]);
console.log(`Mapped ${inventory.summary.review} placements, ${inventory.summary.low} in Low, and ${inventory.summary.largeCollidables} landscape colliders.`);
