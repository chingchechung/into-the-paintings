import { BufferGeometry, Color, Float32BufferAttribute, Group, Mesh, MeshLambertMaterial } from 'three';
import { createProxyBatch } from './greybox-parts.js';
import {
  flatBank, handscrollLimits, handscrollSupports, poolBounds, primaryRoads, riverReach, terraceHeight,
} from './handscroll-layout.js';

import {cityGrounds,courtBounds} from './handscroll-layout.js';
export const coreHalfWidth = 86;
const soil = new MeshLambertMaterial({ color: 0xa5a176 });
const stone = new MeshLambertMaterial({ color: 0x998d73 });
const revetment = 0x998d73;
const distantSoil = new MeshLambertMaterial({ color: 0x8e916d });
const roadColors = { R1: 0xab9268, R2a: 0xbcaa7c, R2b: 0xbfac88, R3: 0xbeb092, R4: 0xbfac88, R5: 0xc4ae86 };
const pavement = Object.fromEntries(Object.entries(roadColors).map(([id, color]) => [id, new MeshLambertMaterial({ color })]));
const vergePavement = new MeshLambertMaterial({ vertexColors: true });
const ditches = [[-218, -212, 21, 51, false], [93, 99, -51, -21, true], [344, 348, 21, 51, false]];

function slab(minX, maxX, minZ, maxZ, height, material) {
  const corners = [[minX, minZ], [maxX, minZ], [maxX, maxZ], [minX, maxZ]];
  const positions = corners.flatMap(([x, z]) => [x, height(x, z), z]);
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
  geometry.setIndex([0, 2, 1, 0, 3, 2]);
  geometry.computeVertexNormals();
  return new Mesh(geometry, material);
}

// Widen the painted strip on the narrow side of each junction. Both joins
// are straight and level. No change to supports, route stations or tracks.
function joinedStrip(start, end, road, neighbor, atStart) {
  const seam = atStart ? start : end;
  const interior = atStart ? end : start;
  const inset = [seam[0] + (atStart ? 5 : -5), seam[1]];
  const rows = [[seam, neighbor], [inset, road], [interior, road]];
  if (!atStart) rows.reverse();
  const vertices = [], colors = [];
  for (const [[x, z], { width, region }] of rows) {
    const tint = new Color(roadColors[region]);
    for (const side of [-1, 1]) {
      vertices.push(x, flatBank + .025, z + side * width / 2);
      colors.push(tint.r, tint.g, tint.b);
    }
  }
  const geo = new BufferGeometry();
  geo.setAttribute('position', new Float32BufferAttribute(vertices, 3));
  geo.setAttribute('color', new Float32BufferAttribute(colors, 3));
  geo.setIndex([0, 1, 2, 2, 1, 3, 2, 3, 4, 4, 3, 5]);
  geo.computeVertexNormals();
  return new Mesh(geo, vergePavement);
}

function roadPiece(start, end, road) {
  const [x0, z0] = start, [x1, z1] = end;
  if (road.region === 'R1' && x1 === -152) return joinedStrip(start, end, road, primaryRoads.find(r => r.region === 'R2a'), false);
  if (road.region === 'R4' && x0 === 272) return joinedStrip(start, end, road, primaryRoads.find(r => r.region === 'R3'), true);
  const { width } = road;
  const length = Math.hypot(x1 - x0, z1 - z0);
  const offsetX = (z1 - z0) * width / (2 * length);
  const offsetZ = -(x1 - x0) * width / (2 * length);
  const positions = [
    [x0 + offsetX, z0 + offsetZ], [x1 + offsetX, z1 + offsetZ],
    [x1 - offsetX, z1 - offsetZ], [x0 - offsetX, z0 - offsetZ],
  ].flatMap(([x, z]) => [x, flatBank + .025, z]);
  const geo = new BufferGeometry();
  geo.setAttribute('position', new Float32BufferAttribute(positions, 3));
  geo.setIndex([0, 2, 1, 0, 3, 2]);
  geo.computeVertexNormals();
  return new Mesh(geo, pavement[road.region]);
}

function outerRelief(start, end, side) {
  const zOrigin = side < 0 ? 80 : start >= 381 ? 106 : 86;
  const columns = Math.ceil((end - start) / 14);
  const offsets = [0, 10, 23, 38];
  const positions = [];
  const indices = [];
  for (let column = 0; column <= columns; column += 1) {
    const x = start + (end - start) * column / columns;
    const rise = 3.15 + Math.sin(x * .048 + side) * 1.15 + Math.cos(x * .123) * .65;
    for (const [band, offset] of offsets.entries()) {
      positions.push(x, 1.18 + rise * [0, .20, .82, 1.20][band], side * (zOrigin + offset));
      if (column === 0 || band === 0) continue;
      const near = (column - 1) * offsets.length + band - 1;
      const next = near + offsets.length;
      if (side > 0) indices.push(near, next + 1, next, near, near + 1, next + 1);
      else indices.push(near, next, next + 1, near, next + 1, near + 1);
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  const mesh = new Mesh(geometry, distantSoil);
  mesh.name = 'Outer landform behind the playable edge';
  return mesh;
}

export function createHandscrollTerrain() {
  const cells = [];
  const { minX, maxX } = handscrollLimits;
  const extraLand = handscrollSupports().filter(({ linked, id }) => !linked || id.startsWith('garden-'));
  const starts = [minX, -212, -136, -coreHalfWidth, coreHalfWidth, 153, 229, 305, 381, 457, maxX];
  const extended = new MeshLambertMaterial({ color: 0x8b8f67 });
  for (let i = 1; i < starts.length; i += 1) {
    const start = starts[i - 1], end = starts[i];
    const group = new Group();
    group.name = 'Handscroll terrain ' + i;
    const views = createProxyBatch();
    const outsideCore = end <= -coreHalfWidth || start >= coreHalfWidth;
    if (outsideCore) {
      for (const patch of extraLand) {
        const a = Math.max(start, patch.minX), b = Math.min(end, patch.maxX);
        if (b <= a) continue;
        group.add(slab(a, b, patch.minZ, patch.maxZ, patch.heightAt, patch.id.startsWith('garden-ramp')
          || patch.id === 'garden-terrace' || patch.id.startsWith('garden-dam') || patch.id === 'garden-twins' ? stone : soil));
      }
      for (const side of [-1, 1]) {
        const endOfQuay = Math.min(end, riverReach.maxX);
        if (endOfQuay > start) views.box((start + endOfQuay) / 2, .275, side * 13.53,
          endOfQuay - start, 1.85, 1.1, 0x998d73);
        group.add(slab(start, end, side > 0 ? (start < 370 ? 51 : 70) : -80,
          side > 0 ? (start >= 381 ? 106 : 86) : -51, () => 1.18, extended));
        group.add(outerRelief(start, end, side));
        for (let center = start + 8; center < end; center += 23) {
          for (const [offset, depth, size, tint] of [[0, 3.2, 4.3, 0x7d8f61], [4.1, 7.8, 5.5, 0x87936a]]) {
            const x = center + offset;
            if (x >= end) continue;
            const edge = side > 0 && x >= 370 ? 70 : 51;
            const z = side * (edge + depth + Math.sin(x * .24) * .85);
            if (side>0 && x>=courtBounds.minX-2 && x<=courtBounds.maxX+2 && z>=70) continue;
            if (cityGrounds.some(p=>x>=p.minX&&x<=p.maxX&&z>=p.minZ&&z<=p.maxZ)) continue;
            views.tree(x, 1.18, z, size + Math.sin(x * .38) * .6, tint);
          }
        }
      }
    } else {
      group.add(slab(start, end, -80, -55, () => 1.2, extended),
        slab(start, end, 55, 86, () => 1.2, extended), outerRelief(start, end, -1), outerRelief(start, end, 1));
      for (const [x, z, h] of [[-66, -61, 4.8], [-62, -66, 6.0], [-35, -68, 5.1],
        [-9, -63, 4.8], [12, -58, 4.9], [17, -65, 5.8], [54, -67, 5.2],
        [-47, 63, 4.3], [-41, 70, 5.4], [29, 61, 4.3], [35, 66, 5.0]]) views.tree(x, 1.2, z, h, 0x839368);
    }
    if (start === minX) {
      const head = riverReach.minX;
      group.add(slab(head - 24, minX, -80, -13, () => 1.18, extended),
        slab(head - 24, minX, 13, 86, () => 1.18, extended),
        slab(head - 24, head, -13, 13, (x) => x === head ? .04 : 1.18, extended));
      for (const [x, z, h] of [[-284, 18, 5.6], [-276, 33, 6.5], [-268, 44, 4.1],
        [-285, -16, 5.8], [-272, -28, 6.2], [-286, -44, 4.7]]) views.tree(x, 1.18, z, h, 0x7e8b60);
    }
    if (end === maxX) {
      group.add(slab(maxX, maxX + 24, -80, 86, () => 1.18, extended));
      for (const [x, z, h] of [[498, 39, 5.2], [507, 29, 7.2], [503, 43, 6.6],
        [499, 55, 6.7], [507, 65, 5.4], [505, -41, 5.0]]) views.tree(x, 1.18, z, h, 0x76896a);
    }
    if (start >= riverReach.maxX || end > riverReach.maxX) {
      const endSlope = riverReach.maxX + 8;
      const bankHeight = (x) => 1.18 * Math.min(1, (x - riverReach.maxX) / (endSlope - riverReach.maxX));
      const first = Math.max(start, riverReach.maxX);
      if (first < endSlope) group.add(slab(first, Math.min(end, endSlope), -13, 13, bankHeight, extended));
      if (end > endSlope) group.add(slab(Math.max(first, endSlope), end, -13, 13, bankHeight, extended));
    }
    const poolStart = Math.max(start, poolBounds.minX), poolEnd = Math.min(end, poolBounds.maxX);
    if (poolEnd > poolStart) {
      // Close the vertical space between the land surface and water plane.
      for (const z of [poolBounds.minZ - .14, poolBounds.maxZ + .14]) {
        views.box((poolStart + poolEnd) / 2, .55, z, poolEnd - poolStart, 1.3, .28, revetment);
      }
    }
    for (const x of [poolBounds.minX - .14, poolBounds.maxX + .14]) {
      if (x >= start && x < end) views.box(x, .55, (poolBounds.minZ + poolBounds.maxZ) / 2,
        .28, 1.3, poolBounds.maxZ - poolBounds.minZ, revetment);
    }
    if (end > 464) {
      // The sloped backing joins the terrace silhouette to the pool's east bank.
      group.add(slab(Math.max(start, 464), end, 31, poolBounds.minZ,
        (x, z) => z === 31 ? terraceHeight(x) : flatBank, stone));
    }
    for (const [x0, x1, minZ, maxZ, wet] of ditches) {
      if (x0 < start || x0 >= end) continue;
      views.box((x0 + x1) / 2, .10, (minZ + maxZ) / 2, x1 - x0, .12, maxZ - minZ, wet ? 0x608986 : 0x8e805e);
      for (const x of [x0, x1]) views.box(x, .57, (minZ + maxZ) / 2, .10, 1.14, maxZ - minZ, 0x9a906e);
    }
    for (const road of primaryRoads) {
      for (let segment = 1; segment < road.points.length; segment += 1) {
        const [a, za] = road.points[segment - 1];
        const [b, zb] = road.points[segment];
        const x0 = Math.max(a, start), x1 = Math.min(b, end, 464);
        if (x1 <= x0 || !outsideCore) continue;
        const clip = (x) => za + (zb - za) * (x - a) / (b - a);
        let cursor = x0;
        function lay(to) {
          if (to > cursor) group.add(roadPiece([cursor, clip(cursor)], [to, clip(to)], road));
        }
        for (const [cutStart, cutEnd, minZ, maxZ] of ditches) {
          if (cutEnd <= cursor || cutStart >= x1 || za < minZ || za > maxZ) continue;
          lay(cutStart);
          cursor = Math.max(cursor, cutEnd);
        }
        lay(x1);
      }
    }
    group.add(views.finish('Embankment and outer tree line'));
    cells.push({ id: 'land-' + i, centerX: (start + end) / 2, halfSpan: (end - start) / 2, group });
  }
  return {
    cells,
    setStyle(style) {
      soil.color.set(style === 'l2' ? 0xa5a176 : 0xb0aa82);
      const blend = style === 'l2' ? 1 : .92;
      vergePavement.color.setScalar(blend);
      for (const [id, material] of Object.entries(pavement)) material.color.set(roadColors[id]).multiplyScalar(blend);
    },
  };
}
