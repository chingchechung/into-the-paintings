import {
  BoxGeometry, BufferGeometry, Color, DoubleSide, Float32BufferAttribute, Group,
  InstancedMesh, Mesh, MeshLambertMaterial, Object3D, Vector3,
} from 'three';
import { createProxyBatch } from './greybox-parts.js';
import { timberBridge, timberHeight } from './handscroll-layout.js';

const { x: timberX, halfWidth: timberHalfWidth, landing: timberLanding, rampInner: timberFlatHalfLength } = timberBridge;
const stone = 0xb4a78b;
const stoneDark = 0x8e8874;
const vermilion = 0xaa583c;
const jade = 0x4e7567;
const gold = 0xc79d58;
const oldWood = 0x71513a;
const woodDeck = [0xa28054, 0xa98a60, 0xb29770];
const beamGeometry = new BoxGeometry(1, 1, 1);
const beamMaterial = new MeshLambertMaterial();
const faceMaterial = new MeshLambertMaterial({ vertexColors: true, side: DoubleSide });

function formatLandmark(id, region, x, y, z, w, h, d, role, yaw = 0, spatial = {}) {
  const position = [x, y, z];
  return { id, region, position, pivot: position, size: [w, h, d], yaw, role, ...spatial };
}

function footprint(footprints, id, x, z, w, d, minY, maxY, yaw = 0) {
  footprints.push({ id, x, z, halfWidth: w / 2, halfDepth: d / 2, minY, maxY, yaw });
}

function coloredFaces(name, build) {
  const coordinates = [];
  const colors = [];
  const tint = new Color();
  function quad(a, b, c, d, color) {
    tint.set(color);
    for (const vertex of [a, b, c, a, c, d]) {
      coordinates.push(...vertex);
      colors.push(tint.r, tint.g, tint.b);
    }
  }
  build(quad);
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(coordinates, 3));
  geometry.setAttribute('color', new Float32BufferAttribute(colors, 3));
  geometry.computeVertexNormals();
  const mesh = new Mesh(geometry, faceMaterial);
  mesh.name = name;
  return mesh;
}

function timberMembers(name, members) {
  const mesh = new InstancedMesh(beamGeometry, beamMaterial, members.length);
  const pose = new Object3D();
  const start = new Vector3();
  const end = new Vector3();
  const direction = new Vector3();
  const up = new Vector3(0, 1, 0);
  const tint = new Color();
  for (const [index, { from, to, width, color }] of members.entries()) {
    start.fromArray(from);
    end.fromArray(to);
    direction.subVectors(end, start);
    const length = direction.length();
    pose.position.lerpVectors(start, end, .5);
    pose.quaternion.setFromUnitVectors(up, direction.divideScalar(length));
    pose.scale.set(width, length, width);
    pose.updateMatrix();
    mesh.setMatrixAt(index, pose.matrix);
    mesh.setColorAt(index, tint.set(color));
  }
  mesh.instanceMatrix.needsUpdate = true;
  mesh.instanceColor.needsUpdate = true;
  mesh.name = name;
  mesh.computeBoundingSphere();
  return mesh;
}

function createTimberBridge(footprints) {
  const lower = timberX - timberHalfWidth;
  const upper = timberX + timberHalfWidth;
  // Every profile change is a board edge, keeping the visible top and walk height identical.
  const rails = [-timberLanding, -19, -17, -15, -timberFlatHalfLength, -10, -7, -3.5,
    0, 3.5, 7, 10, timberFlatHalfLength, 15, 17, 19, timberLanding];
  const boards = [-timberLanding];
  for (const [a, b] of [[-timberLanding, -timberFlatHalfLength],
    [-timberFlatHalfLength, timberFlatHalfLength], [timberFlatHalfLength, timberLanding]]) {
    const count = Math.ceil((b - a) / .61);
    for (let i = 1; i <= count; i += 1) boards.push(a + (b - a) * (i / count));
  }
  const deck = coloredFaces('Large wooden bridge deck', (quad) => {
    for (let i = 1; i < boards.length; i += 1) {
      const a = boards[i - 1], b = boards[i];
      const ya = timberHeight(a), yb = timberHeight(b);
      quad([lower, ya, a], [lower, yb, b], [upper, yb, b], [upper, ya, a], woodDeck[i % woodDeck.length]);
      quad([lower, ya - .26, a], [upper, ya - .26, a], [upper, yb - .26, b], [lower, yb - .26, b], oldWood);
      for (const x of [lower, upper]) {
        quad([x, ya - .26, a], [x, ya, a], [x, yb, b], [x, yb - .26, b], oldWood);
      }
    }
  });
  const members = [];
  const beam = (from, to, width, color = oldWood) => members.push({ from, to, width, color });
  for (const side of [-1, 1]) {
    const x = timberX + side * (timberHalfWidth - .13);
    for (let i = 0; i < rails.length; i += 1) {
      const z = rails[i], y = timberHeight(z);
      beam([x, y - .05, z], [x, y + 1.16, z], .18);
      if (i === 0) continue;
      const previous = rails[i - 1], priorY = timberHeight(previous);
      for (const level of [.34, .70, 1.05]) {
        beam([x, priorY + level, previous], [x, y + level, z], level === 1.05 ? .145 : .095);
      }
    }
    for (const z of [-15, -9.8, 9.8, 15]) {
      const pileX = x - side * .48;
      const underside = timberHeight(z) - .33;
      beam([pileX, -.72, z], [pileX, underside, z], .39);
      beam([pileX, Math.max(.1, underside - 1.80), z],
        [pileX, underside, z - Math.sign(z) * 2.1], .19);
    }
    const stringerY = timberBridge.deckHeight - .35;
    beam([x, stringerY, -timberFlatHalfLength], [x, stringerY, timberFlatHalfLength], .21);
    footprint(footprints, 'timber-side-railing', x, 0, .19, 2 * timberLanding + .18,
      (_, z) => timberHeight(z) - .05, (_, z) => timberHeight(z) + 1.16);
  }
  for (const z of [-15, -9.8, 9.8, 15]) {
    const underside = timberHeight(z) - .38;
    beam([lower + .45, underside, z], [upper - .45, underside, z], .30);
    beam([lower + .58, underside - 1.35, z], [lower + 2.5, underside, z], .18);
    beam([upper - .58, underside - 1.35, z], [upper - 2.5, underside, z], .18);
  }
  return [deck, timberMembers('Timber rails, trestles and diagonal braces', members)];
}

function createMinorCrossing(batch, footprints) {
  const center = 346;
  const minZ = 21, maxZ = 28;
  const arc = (x) => -.16 + 1.10 * Math.sqrt(Math.max(0, 1 - ((x - center) / 2) ** 2));
  const deck = coloredFaces('Working waterfront low masonry crossing', (quad) => {
    for (let i = 0; i < 12; i += 1) {
      const a = center - 2 + i / 3, b = center - 2 + (i + 1) / 3;
      quad([a, 1.2, maxZ], [b, 1.2, maxZ], [b, 1.2, minZ], [a, 1.2, minZ], i % 2 ? stone : 0xbcb49b);
      for (const z of [minZ, maxZ]) {
        quad([a, arc(a), z], [b, arc(b), z], [b, 1.2, z], [a, 1.2, z], stoneDark);
      }
      quad([a, arc(a), minZ], [b, arc(b), minZ], [b, arc(b), maxZ], [a, arc(a), maxZ], stoneDark);
    }
  });
  for (const z of [minZ + .14, maxZ - .14]) {
    batch.box(center, 1.62, z, 4.02, .84, .30, stone);
    batch.box(center, 2.01, z, 4.10, .13, .40, 0xc4b99b);
    footprint(footprints, 'low-arch-parapet', center, z, 4.10, .40, 1.2, 2.08);
  }
  return deck;
}

function shoreDock(batch, footprints) {
  const minZ = 9.4, maxZ = 13, center = 300;
  for (let i = 0; i < 9; i += 1) {
    batch.box(center, 1.09, minZ + (i + .5) * .4, 4, .22, .4, woodDeck[i % woodDeck.length]);
  }
  for (const x of [298.17, 301.83]) {
    for (const z of [9.66, 11.18, 12.72]) batch.box(x, .72, z, .20, 2.08, .20, oldWood);
    batch.box(x, 1.69, (minZ + maxZ) / 2, .13, .13, maxZ - minZ, oldWood);
    footprint(footprints, 'waterfront-dock-rail', x, (minZ + maxZ) / 2, .2, maxZ - minZ, 1.2, 1.79);
  }
  batch.box(center, 1.55, minZ + .13, 4, .15, .16, oldWood);
  footprint(footprints, 'waterfront-dock-end', center, minZ + .13, 4, .18, 1.2, 1.67);
}

function workingBuildings(batch, footprints, landmark, groundY, hall) {
  const buildings = [
    ['songzhu-hall-candidate', 288, -37, 14.0, 4.6, 8.8, 'Songzhu Hall candidate envelope'],
    ['working-bank-storehouse', 280, -15.9, 10.4, 3.15, 4.4, 'Riverside timber storehouse'],
    ['working-bank-shop', 303.4, -15.85, 9.0, 2.85, 4.25, 'Waterfront workshop'],
    ['waterside-school-candidate', 334, -38, 12.0, 4.35, 8.1, 'School candidate envelope'],
    ['bank-bathhouse-candidate', 337, 35.3, 9.5, 3.6, 8.8, 'Bathhouse candidate envelope'],
    ['waterfront-yard', 357, 36, 11.1, 3.5, 7.2, 'Yard and storage building'],
    ['eastern-bank-shop', 360, -18.0, 9.9, 3.25, 6.8, 'End of commercial waterfront'],
    ['overbank-timber-house', 346, -37.4, 10.6, 3.7, 7.8, 'Work dwelling and shop envelope'],
  ];
  for (const [id, x, z, w, h, d, role] of buildings) {
    const y = groundY(x, z);
    const owner = id === 'songzhu-hall-candidate' ? hall : batch;
    owner.tag(id);
    owner.building(x, y, z, w, h, d, { wall: 0xe0caa5, tile: 0x657470, timber: oldWood });
    owner.tag(null);
    footprint(footprints, id, x, z, w + .36, d + .36, y, y + h);
    landmark(id, 'R4', x, y, z, w + 1, h * 1.19 + 1, d + 1.14, role);
  }
  for (const [x, z] of [[281.2, 17.5], [285, 18.5], [294, 19.1], [339, 17], [356, 18], [358, 18.5]]) {
    batch.box(x, 1.53, z, .85, .66, .68, 0xa7845a);
    batch.box(x + .61, 1.44, z + .3, .72, .48, .55, 0xbb9a63);
    footprint(footprints, 'waterfront-cargo', x + .25, z + .12, 1.5, .93, 1.2, 1.87);
  }
  for (const [x, z, h] of [
    [276, -47, 7.2], [301, -41, 6], [309, -44, 7.5], [324.5, -46, 5.4],
    [341, -48, 7.2], [358, -40, 7.7], [282, 47, 7], [303, 37, 5.5], [311, 42, 7.6],
    [333, 43, 6.8], [354, 44, 8.5], [363, 33, 7],
  ]) {
    const y = groundY(x, z);
    batch.tree(x, y, z, h, 0x7d8d58);
    footprints.push({ id: 'waterfront-tree', x, z, radius: h * .048, minY: y, maxY: y + h });
  }
}

function mooredCraft(batch, x, z, length, width, deckTint, roofTint) {
  // Low hull, upturned ends and contrasting cloth remain simple shoreline proxies.
  batch.crown(x, .25, z, length, .80, width, 0x795437);
  batch.box(x, .46, z, length * .76, .28, width * .78, deckTint);
  batch.box(x - length * .44, .64, z, length * .12, .23, width * .47, oldWood);
  batch.box(x + length * .44, .64, z, length * .12, .23, width * .47, oldWood);
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      batch.column(x + sx * length * .22, 1.02, z + sz * width * .32, .11, .98, oldWood);
    }
  }
  batch.roof(x, 1.53, z, length * .55, .29, width * .86, roofTint);
}

function ceremonialGateway(batch, footprints, landmark) {
  const x = 386, z = 24, y = 1.2;
  const columns = [-6.1, -3.12, 3.12, 6.1];
  for (const offset of columns) {
    const height = Math.abs(offset) < 4 ? 5.0 : 3.85;
    const columnZ = z + offset;
    batch.box(x, y + .26, columnZ, .98, .52, .98, stone);
    batch.column(x, y + .48 + height * .5, columnZ, .32, height, vermilion);
    batch.box(x, y + .45 + height, columnZ, .64, .25, .65, jade);
    footprint(footprints, 'ceremonial-gate-column', x, columnZ, .98, .98, y, y + height + .53);
    const braceZ = columnZ + Math.sign(offset) * .58;
    for (const a of [-.92, .92]) {
      batch.box(x + a, y + .13, braceZ, .46, .26, .43, stoneDark);
      footprint(footprints, 'ceremonial-gate-brace', x + a, braceZ, .46, .43, y, y + .86);
    }
  }
  batch.box(x, y + 4.68, z, 1.20, .47, 6.95, vermilion);
  batch.box(x, y + 4.92, z, 1.26, .13, 7.07, jade);
  batch.box(x, y + 5.14, z, 1.0, .37, 3.72, gold);
  batch.roof(x, y + 5.32, z, 8.32, 1.40, 3.98, 0x536f69, Math.PI / 2);
  for (const side of [-1, 1]) {
    const wing = z + side * 4.62;
    batch.box(x, y + 3.96, wing, .88, .54, 3.4, vermilion);
    batch.box(x, y + 4.2, wing, 1.03, .12, 3.48, jade);
    batch.roof(x, y + 4.25, wing, 4.5, .95, 3.23, 0x59766a, Math.PI / 2);
    footprint(footprints, 'ceremonial-gate-wing-overhead', x, wing, .88, 3.40, y + 3.69, y + 4.47);
  }
  footprint(footprints, 'ceremonial-gate-overhead', x, z, 1.20, 6.95, y + 4.44, y + 6.72);
  const braces = [];
  for (const offset of columns) {
    const outward = Math.sign(offset) * .58;
    for (const a of [-.92, .92]) braces.push({ from: [x + a, y + .26, z + offset + outward],
      to: [x, y + (Math.abs(offset) < 4 ? 4.05 : 3.0), z + offset], width: .15, color: vermilion });
  }
  landmark('jinming-ceremonial-gate', 'R5', x, y, z, 4.0, 6.72, 14.0,
    'Red-column ceremonial gateway with open central bay', Math.PI / 2, {
      entries: [[x - 2, y, z], [x + 2, y, z]], portalWidth: 5.26, portalHeight: 4.44,
      collision: 'Column plinths, exterior braces and overhead members',
    });
  return timberMembers('Ceremonial gateway braces', braces);
}

function gardenWall(batch, footprints, landmark) {
  for (const [a, b] of [[390, 410], [414, 434]]) {
    const x = (a + b) / 2, z = 17.9, width = b - a;
    batch.box(x, 1.55, z, width, .70, 1.18, stoneDark);
    batch.box(x, 2.64, z, width, 1.50, .75, 0xd6b281);
    batch.roof(x, 3.37, z, width + .15, .38, 1.39, 0xb89252);
    footprint(footprints, 'jinming-wall', x, z, width, 1.18, 1.2, 3.55);
    landmark('jinming-wall-' + a, 'R5', x, 1.2, z, width, 2.55, 1.39,
      'Warm long wall with tiled coping beside the land route');
  }
}

function pavilion(batch, footprints, x, y, z, w, d, id, grand = false) {
  const columnHeight = grand ? 3.55 : 2.75;
  for (const dx of [-w * .39, w * .39]) {
    for (const dz of [-d * .37, d * .37]) {
      const px = x + dx, pz = z + dz;
      batch.box(px, y + .12, pz, .48, .24, .48, stone);
      batch.column(px, y + .23 + columnHeight * .5, pz, .25, columnHeight, vermilion);
      footprint(footprints, id + '-post', px, pz, .48, .48, y, y + columnHeight + .33);
    }
  }
  const eave = y + columnHeight + .22;
  batch.box(x, eave, z, w, .23, d, jade);
  batch.roof(x, eave + .13, z, w + .64, grand ? .95 : 1.12, d + .85, grand ? gold : 0x597366);
  if (grand) {
    batch.box(x, eave + .86, z, w * .68, .37, d * .66, vermilion);
    batch.roof(x, eave + 1.05, z, w * .89, 1.73, d * .83, 0x5a7865);
    batch.column(x, eave + 2.89, z, .39, .39, gold);
  }
  footprint(footprints, id + '-canopy', x, z, w, d, eave - .115, eave + 1);
}

function gardenCauseway(batch, footprints, landmark, shelter) {
  const center = 439;
  batch.box(center, .48, 38.5, 4, 1.44, 9, stone);
  batch.box(center, 1.07, 47, 12, .26, 8, 0xbcb38f);
  batch.box(center, .41, 47, 12, 1.06, 8, stoneDark);
  for (const x of [437.15, 440.85]) {
    batch.box(x, 1.77, 38.5, .18, .18, 9, vermilion);
    for (const z of [34.25, 36.38, 38.5, 40.62, 42.75]) {
      batch.box(x, 1.58, z, .21, .76, .22, vermilion);
    }
    footprint(footprints, 'pool-causeway-railing', x, 38.5, .21, 8.95, 1.2, 1.96);
  }
  for (const x of [433.22, 444.78]) {
    batch.box(x, 1.53, 47, .30, .66, 8, stone);
    footprint(footprints, 'pool-island-rail', x, 47, .30, 8, 1.2, 1.86);
  }
  for (const [x, z, w] of [[439, 50.82, 12], [434.96, 43.15, 3.9], [443.04, 43.15, 3.9]]) {
    batch.box(x, 1.53, z, w, .66, .30, stone);
    footprint(footprints, 'pool-island-rail', x, z, w, .30, 1.2, 1.86);
  }
  pavilion(shelter, footprints, center, 1.2, 47.1, 6.2, 5.2, 'island-pavilion', false);
  landmark('jinming-garden-crossing', 'R5', center, 1.2, 38.5, 4, .76, 9, 'Walkable stone pool causeway', 0, {
    entries: [[center, 1.2, 34], [center, 1.2, 43]], protectedWidth: 3.49, adjacent: ['garden-bank', 'pool-island'],
  });
  landmark('jinming-island-pavilion', 'R5', center, 1.2, 47.1, 6.84, 4.22, 6.05,
    'Open island pavilion accessible from the garden causeway');
}

function outlook(batch, footprints, landmark, shelter) {
  const y = 2.8;
  pavilion(shelter, footprints, 480, y, 24.7, 10.6, 8.4, 'outlook-pavilion', true);
  for (const z of [20.24, 30.76]) {
    batch.box(481.5, y + .42, z, 17, .84, .30, stone);
    batch.box(481.5, y + .79, z, 17, .13, .40, 0xc4b99b);
    footprint(footprints, 'outlook-terrace-parapet', 481.5, z, 17, .40, y, y + .86);
  }
  batch.box(489.8, y + .42, 25.5, .40, .84, 11, stone);
  footprint(footprints, 'outlook-end-rail', 489.8, 25.5, .40, 11, y, y + .84);
  landmark('garden-final-outlook', 'R5', 481.5, y, 25.5, 17, .86, 11, 'Walkable final terrace and path outlook', 0, {
    entries: [[473, y, 24]], adjacent: ['garden-ramp'], viewTarget: [458, 2.3, 56],
  });
  landmark('garden-outlook-pavilion', 'R5', 480, y, 24.7, 11.24, 7.10, 9.25, 'Open two-tier pavilion');
}

function palaceBackdrop(proxies, footprints, landmark) {
  for (const [id, x, z, w, d, h] of [
    ['garden-palace-central', 476, 49, 17, 10, 6.0],
    ['garden-palace-wing', 466.8, 59.5, 10.0, 7.0, 4.5],
    ['garden-palace-south-gate', 475, 41.1, 9.5, 4.9, 3.4],
  ]) {
    const y = 1.2;
    const batch = createProxyBatch();
    // Match the accepted rear podium setback even in mixed fallback states.
    // The original collision footprints deliberately remain continuous here.
    for (const [dy, width, height, depth, color] of [
      [.38, w + .82, .76, d + .83, stoneDark], [.60, w + .86, .12, d + .87, 0xbcb094],
    ]) {
      const inset = id === 'garden-palace-central' ? 44.05 - (z - depth / 2) : 0;
      batch.box(x, y + dy, z + inset / 2, width, height, depth - inset, color);
    }
    const setback = id === 'garden-palace-central' ? .45 : 0;
    batch.building(x, y + .76, z + setback / 2, w, h, d - setback, { wall: 0xddbd90, tile: 0x5a7564, timber: vermilion });
    batch.roof(x, y + h + 1.17, z, w + 1.3, 1.3, d + 1.32, 0xc3a36a);
    const key = { 'garden-palace-central': 'palace', 'garden-palace-wing': 'wing', 'garden-palace-south-gate': 'south' }[id];
    proxies[key] = batch.finish(id + ' proxy');
    footprint(footprints, id, x, z, w + .82, d + .83, y, y + h + 1.35);
    landmark(id, 'R5', x, y, z, w + 1.3, h * 1.19 + 1.76, d + 1.32, 'Palace silhouette and stone podium');
  }
}

function gardenPlanting(batchForX, footprints) {
  for (const [x, z, h, blossom] of [
    [373, 35, 5.6], [380, 39, 6.5], [392, 32, 4.9, true], [396, 43, 5.8],
    [403, 30.5, 5.4, true], [418, 29.5, 4.3, true], [426, 31.0, 5.2], [445.8, 31.1, 4.7],
    [452.2, 32.6, 4.1, true], [466.8, 37.4, 4.1], [486.3, 41.7, 5.9, true], [487.4, 55.3, 7.2],
  ]) {
    batchForX(x).tree(x, 1.2, z, h, blossom ? 0xc09898 : 0x698356);
    footprints.push({ id: 'garden-tree', x, z, radius: h * .048, minY: 1.2, maxY: 1.2 + h });
  }
  for (const [x, z, w, h, d, turn] of [
    [399, 29, 2.5, 1.2, 2.1, .3], [406.5, 30.9, 2.8, 1.8, 1.7, -.5],
    [423, 32.45, 3.2, 2.2, 2.3, .64], [449, 31, 3.1, 1.4, 2.1, .55],
    [457, 32.7, 2.4, 1.33, 1.8, .42], [471.7, 36.7, 2.45, 1.48, 1.9, 1.18],
  ]) {
    const batch = batchForX(x);
    batch.crown(x, 1.2 + h / 2, z, w, h, d, 0x899481, turn);
    batch.crown(x + w * .31, 1.2 + h * .22, z - .48, w * .55, h * .55, d * .72, 0x748873, turn + .42);
    footprint(footprints, 'garden-planted-rock', x, z, w * .86, d * .87, 1.2, 1.2 + h, turn);
  }
}

export function createEastReach({ groundY }) {
  const footprints = [];
  const landmarks = [];
  const landmark = (...args) => landmarks.push(formatLandmark(...args));

  const waterfront = createProxyBatch();
  const hall = createProxyBatch(), gate = createProxyBatch();
  const island = createProxyBatch(), terrace = createProxyBatch();
  workingBuildings(waterfront, footprints, landmark, groundY, hall);
  const proxies = { songzhu: hall.finish('Waterfront hall proxy') };
  shoreDock(waterfront, footprints);
  mooredCraft(waterfront, 287.2, -9.1, 7.5, 2.25, 0xb59464, 0x719189);
  mooredCraft(waterfront, 295.0, 7.6, 5.4, 1.5, 0xbe9969, 0xc2a46c);
  landmark('large-wooden-bridge', 'R4', timberX, 1.2, 0, 2 * timberHalfWidth, 3.86, 2 * timberLanding,
    'Timber river crossing with sloped approaches and trestles', 0, {
      entries: [[timberX, 1.2, -timberLanding], [timberX, 1.2, timberLanding]],
      adjacent: ['city-bank', 'near-bank'], deckCrownY: timberBridge.deckHeight,
      collision: 'Side rails, bounded deck supports and isolated water below',
    });
  landmark('working-waterfront-dock', 'R4', 300, 1.2, 11.2, 4, .88, 3.6, 'Walkable timber quay deck');
  landmark('working-waterfront-moored-junk', 'R4', 287.2, 0, -9.1, 7.5, 1.82, 2.25, 'Stationary boat envelope clear of main crossing');
  const reach = waterfront.finish('R4 waterfront');
  proxies.timber = new Group();
  proxies.timber.add(...createTimberBridge(footprints));
  reach.add(proxies.timber, proxies.songzhu);

  const threshold = createProxyBatch();
  const lowArch = createMinorCrossing(threshold, footprints);
  const gateBraces = ceremonialGateway(gate, footprints, landmark);
  proxies.gateway = gate.finish('Garden gateway proxy');
  proxies.gateway.add(gateBraces);
  gardenWall(threshold, footprints, landmark);
  landmark('waterfront-low-arch', 'R4', 346, 1.2, 24.5, 4, .88, 7, 'Short masonry crossing over the drainage cut', 0, {
    entries: [[344, 1.2, 24], [348, 1.2, 24]], adjacent: ['near-bank', 'garden-bank'],
  });
  const gardens = createProxyBatch();
  gardenCauseway(gardens, footprints, landmark, island);
  palaceBackdrop(proxies, footprints, landmark);
  gardenPlanting((x) => x < 400 ? threshold : gardens, footprints);
  outlook(gardens, footprints, landmark, terrace);
  for (const z of [33.77, 33.91]) {
    gardens.box(415, 1.09, z, 10, .22, .14, stone);
  }
  mooredCraft(gardens, 449, 55.1, 6.8, 2.0, 0x9f7d53, 0x647e74);
  landmark('jinming-pool-quay', 'R5', 415, 1.2, 33.52, 10, .55, 1.02, 'Low revetment at the independent garden pool');
  landmark('jinming-pool-boat', 'R5', 449, 0, 55.1, 6.8, 1.82, 2.0, 'Stationary ornamental craft');
  const entrance = threshold.finish('R4 low crossing and R5 entrance');
  entrance.add(lowArch, proxies.gateway);
  const poolReach = gardens.finish('R5 pool, island and gardens');

  proxies.island = island.finish('Island pavilion proxy');
  proxies.outlook = terrace.finish('Outlook pavilion proxy');
  poolReach.add(proxies.island, proxies.outlook, proxies.palace, proxies.wing, proxies.south);

  return {
    proxies,
    cells: [
      { id: 'working-waterfront', centerX: 319, halfSpan: 47, group: reach },
      { id: 'jinming-entrance', centerX: 389, halfSpan: 46, group: entrance },
      { id: 'jinming-gardens', centerX: 446, halfSpan: 47, group: poolReach },
    ],
    footprints,
    landmarks,
    roads: [
      { id: 'waterfront-dock-turnout', region: 'R4', points: [[300, 24], [300, 13], [300, 10.7]],
        width: 3, role: 'Optional walk onto the near-bank timber dock' },
      { id: 'garden-pool-causeway', region: 'R5', points: [[439, 24], [439, 34], [439, 43], [439, 47.0]],
        width: 3.1, role: 'Optional causeway from garden path to island pavilion' },
    ],
  };
}
