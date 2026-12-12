import { BufferGeometry, Float32BufferAttribute, Group, Mesh, MeshLambertMaterial } from 'three';
import { createProxyBatch } from './greybox-parts.js';
import {
  flatBank, handscrollLimits, handscrollSupports, poolBounds, primaryRoads, riverReach, terraceHeight,
} from './handscroll-layout.js';

export const coreHalfWidth = 86;
const soil = new MeshLambertMaterial({ color: 0xa5a176 });
const stone = new MeshLambertMaterial({ color: 0x998d73 });
const revetment = 0x998d73;
const roadColors = { R1: 0xab9268, R2a: 0xbcaa7c, R2b: 0xbfac88, R3: 0xbeb092, R4: 0xbfac88, R5: 0xc4ae86 };
const pavement = Object.fromEntries(Object.entries(roadColors).map(([id, color]) => [id, new MeshLambertMaterial({ color })]));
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

function roadPiece(start, end, width, material, height) {
  const [x0, z0] = start, [x1, z1] = end;
  const length = Math.hypot(x1 - x0, z1 - z0);
  const offsetX = (z1 - z0) * width / (2 * length);
  const offsetZ = -(x1 - x0) * width / (2 * length);
  const positions = [
    [x0 + offsetX, z0 + offsetZ], [x1 + offsetX, z1 + offsetZ],
    [x1 - offsetX, z1 - offsetZ], [x0 - offsetX, z0 - offsetZ],
  ].flatMap(([x, z]) => [x, height(x, z) + .025, z]);
  const geo = new BufferGeometry();
  geo.setAttribute('position', new Float32BufferAttribute(positions, 3));
  geo.setIndex([0, 2, 1, 0, 3, 2]);
  geo.computeVertexNormals();
  return new Mesh(geo, material);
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
          || patch.id === 'garden-terrace' ? stone : soil));
      }
      for (const side of [-1, 1]) {
        const endOfQuay = Math.min(end, riverReach.maxX);
        if (endOfQuay > start) views.box((start + endOfQuay) / 2, .275, side * 13.53,
          endOfQuay - start, 1.85, 1.1, 0x998d73);
        group.add(slab(start, end, side > 0 ? (start < 370 ? 51 : 70) : -80,
          side > 0 ? 86 : -51, () => 1.18, extended));
        for (let x = start + 5; x < end; x += 12) {
          const z = side * (side > 0 && start >= 370 ? 73 : 52.5);
          views.tree(x, 1.18, 4.8 + Math.sin(x) * 1.25, 0x809062);
        }
      }
    }
    if (start >= riverReach.maxX || end > riverReach.maxX) {
      group.add(slab(Math.max(start, riverReach.maxX), end, -13, 13, () => .0, extended));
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
          if (to > cursor) group.add(roadPiece([cursor, clip(cursor)], [to, clip(to)],
            road.width, pavement[road.region], () => flatBank));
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
      for (const [id, material] of Object.entries(pavement)) material.color.set(roadColors[id]).multiplyScalar(blend);
    },
  };
}
