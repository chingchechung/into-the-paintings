import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { markerAnchors, markerAreas, markerRange } from '../src/education/markers.js';
import { circleRadius } from '../src/education/magic-circles.js';
import { routes } from '../src/world/roads.js';
import { buildingAnchors } from '../src/world/village.js';
import { markerWalkRoutes } from '../tests/marker-route.mjs';

const output = resolve(process.argv[2] ?? 'docs/evidence/phase-6-refinement');
await mkdir(output, { recursive: true });
const number = (value) => value.toFixed(2);
const color = { descent: '#d2ae69', left: '#75aabd', right: '#75aabd', cross1: '#c38e80', cross2: '#c38e80' };
const leftLabels = [[18, -9], [18, 3], [19, -3], [20, 17], [19, 18]];
const rightLabels = [[0, 0], [0, 0], [18, 3], [-91, 20], [-52, 27]];

function plan({ id, minX, minZ, x, y, width, height, scale, labels, show }) {
  const chartX = (worldX) => x + (worldX - minX) * scale;
  const chartY = (worldZ) => y + (worldZ - minZ) * scale;
  const point = ([worldX, worldZ]) => `${number(chartX(worldX))},${number(chartY(worldZ))}`;
  const grid = [];
  for (let mark = Math.ceil(minX / 10) * 10; chartX(mark) < x + width; mark += 10) {
    grid.push(`M${number(chartX(mark))} ${y}v${height}`);
  }
  for (let mark = Math.ceil(minZ / 10) * 10; chartY(mark) < y + height; mark += 10) {
    grid.push(`M${x} ${number(chartY(mark))}h${width}`);
  }
  const shapes = Object.entries(routes).map(([name, road]) =>
    `<polyline points="${road.points.map(point).join(' ')}" fill="none" stroke="${color[name]}" stroke-width="${road.width * scale}" stroke-linecap="round" stroke-linejoin="round"/>`);
  for (const house of buildingAnchors) {
    const w = house.width * scale;
    const d = house.depth * scale;
    shapes.push(`<rect x="${-w / 2}" y="${-d / 2}" width="${w}" height="${d}" fill="${house.id === 'church' ? '#d4c9b6' : '#777e97'}" transform="translate(${number(chartX(house.x))} ${number(chartY(house.z))}) rotate(${-house.yaw * 180 / Math.PI})"/>`);
  }
  for (const { points } of markerWalkRoutes) {
    shapes.push(`<polyline points="${points.map(point).join(' ')}" fill="none" stroke="#fff3d0" stroke-width="1.5" stroke-dasharray="5 4" stroke-linecap="round"/>`);
  }
  markerAnchors.forEach((anchor, index) => {
    if (!show.includes(anchor.id)) return;
    const cx = chartX(anchor.x), cy = chartY(anchor.z);
    const area = markerAreas[index];
    const accent = index === 4 ? '#a6c3ed' : '#f4ce83';
    const [offsetX, offsetY] = labels[index];
    shapes.push(`<circle cx="${number(chartX(area.x))}" cy="${number(chartY(area.z))}" r="${area.radius * scale}" fill="none" stroke="#9cb59e" stroke-dasharray="1 2"/>`);
    shapes.push(`<circle cx="${number(cx)}" cy="${number(cy)}" r="${markerRange * scale}" fill="none" stroke="${accent}" stroke-dasharray="3 2" opacity=".8"/>`);
    shapes.push(`<circle cx="${number(cx)}" cy="${number(cy)}" r="${circleRadius * scale}" fill="none" stroke="${accent}" stroke-width="1.2"/>`);
    shapes.push(`<circle cx="${number(cx)}" cy="${number(cy)}" r="1.2" fill="${accent}"/>`);
    shapes.push(`<text class="point" x="${number(cx + offsetX)}" y="${number(cy + offsetY)}">${anchor.id} · ${anchor.region}</text>`);
  });
  if (show.includes('Q01')) {
    const [startX, startZ] = routes.descent.points[0];
    shapes.push(`<text class="point" x="${number(chartX(startX) + 11)}" y="${number(chartY(startZ) + 4)}">Painting start</text>`);
  }
  const church = buildingAnchors.find(({ id: buildingId }) => buildingId === 'church');
  if (id === 'village') shapes.push(`<text class="place" x="${number(chartX(church.x))}" y="${number(chartY(church.z) + 3)}" text-anchor="middle">Church</text>`);
  return `<clipPath id="${id}"><rect x="${x}" y="${y}" width="${width}" height="${height}" rx="4"/></clipPath>
  <g clip-path="url(#${id})"><rect x="${x}" y="${y}" width="${width}" height="${height}" fill="#182944"/>
  <path d="${grid.join(' ')}" stroke="#293b55" stroke-width=".7"/>${shapes.join('\n')}</g>
  <rect x="${x}" y="${y}" width="${width}" height="${height}" rx="4" fill="none" stroke="#40536f"/>`;
}

const ids = markerAnchors.map(({ id }) => id);
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="930" height="730" viewBox="0 0 930 730" role="img" aria-labelledby="title description">
<title id="title">Floating question markers</title>
<desc id="description">Top-down plan of the hillside road and the village streets. It marks five question anchors, their reserved clearings, walking routes and nominal interaction ranges.</desc>
<style>text{font:15px system-ui,sans-serif;fill:#ecf0f8}.title{font-size:28px;font-weight:650}.muted{font-size:13px;fill:#b4c2d7}.head{font-size:16px;font-weight:600}.point{font-size:12px;font-weight:650;paint-order:stroke;stroke:#17253b;stroke-width:4;stroke-linejoin:round}.place{fill:#283244;font-size:9px;font-weight:700}</style>
<rect width="930" height="730" fill="#111c30"/>
<text class="title" x="30" y="43">Floating question markers</text>
<text class="muted" x="30" y="66">Starry Night walking route · local metres · −Z is up</text>
<text class="head" x="30" y="100">Hillside and village overview</text><text class="head" x="409" y="100">Village detail</text>
${plan({ id: 'overview', minX: -57, minZ: -115, x: 30, y: 113, width: 342, height: 567, scale: 2.73, labels: leftLabels, show: ids })}
${plan({ id: 'village', minX: -56, minZ: -112, x: 409, y: 113, width: 491, height: 394, scale: 4.38, labels: rightLabels, show: ids.slice(2) })}
<path d="M41 704h54.6m-54.6-5v10m54.6-10v10 M420 530h43.8m-43.8-5v10m43.8-10v10" stroke="#e6dfca"/>
<text class="muted" x="104" y="709">20 m</text><text class="muted" x="473" y="535">10 m</text>
<circle cx="424" cy="572" r="5" fill="none" stroke="#f4ce83"/><text x="442" y="577">Practice marker and ground circle</text>
<circle cx="424" cy="603" r="4" fill="#a6c3ed"/><text x="442" y="608">Q05 · five-question units</text>
<circle cx="424" cy="635" r="9" fill="none" stroke="#f4ce83" stroke-dasharray="3 2"/><text x="442" y="640">2.65 m interaction range, subject to clearance</text>
<circle cx="424" cy="666" r="7" fill="none" stroke="#9cb59e" stroke-dasharray="1 2"/><text x="442" y="671">Audited marker reserve</text>
<path d="M416 697h17" stroke="#fff3d0" stroke-width="1.5" stroke-dasharray="5 4"/><text x="442" y="702">Verified walking route</text>
</svg>`;
await writeFile(resolve(output, 'marker-layout.svg'), `${svg}\n`);
