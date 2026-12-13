import { BufferGeometry, Color, DoubleSide, Float32BufferAttribute, Mesh, MeshLambertMaterial, SphereGeometry } from 'three';
import { createProxyBatch } from './greybox-parts.js';
import { PLAYER } from '../../player-config.js';

export const cityGate = Object.freeze({
  x: 111, z: -24, floorY: 1.2, depth: 7.2, openingWidth: 5.6, springY: 4, crownY: 6.1, wallTop: 8.8,
});
export const cityCrossing = Object.freeze({
  minX: 93, maxX: 99, minZ: -28, maxZ: -21, deckY: 1.2,
});
const colors = Object.freeze({
  stone: 0x78827d, base: 0xa4a18a, trim: 0x9d9e89, stoneDark: 0x656e67, cap: 0x888e82,
  wood: 0x70433b, beam: 0x506260, tile: 0x4c625a, wall: 0xc7ad7f, red: 0x956749,
});
const sideStreet = Object.freeze({
  id: 'city-side-street-loop', region: 'R3', points: [[142, -24], [142, -40], [231, -40], [231, -24]],
  width: 4.5, role: 'Connected commercial detour and courtyards',
});
const courtyardApproach = Object.freeze({
  id: 'city-courtyard-approach', region: 'R3', points: [[231, -40], [243, -40], [243, -44]],
  width: 3.4, role: 'Courtyard approach from the side street',
});
const citySideRoads = [sideStreet, courtyardApproach];

function addFootprint(footprints, id, x, y, z, width, height, depth) {
  footprints.push({ id, x, z, halfWidth: width / 2, halfDepth: depth / 2, yaw: 0, minY: y, maxY: y + height });
}

function addCrossing(batch, footprints) {
  const { minX, maxX, minZ, maxZ, deckY } = cityCrossing;
  const x = (minX + maxX) / 2;
  const z = (minZ + maxZ) / 2;
  const width = maxX - minX;
  const depth = maxZ - minZ;
  batch.box(x, deckY - .25, z, width, .50, depth, colors.base);
  for (const end of [minX + .25, maxX - .25]) {
    batch.box(end, deckY - .85, z, .5, 1.7, depth, colors.stone);
  }
  for (const railZ of [minZ + .14, maxZ - .14]) {
    batch.box(x, deckY + .48, railZ, width, .20, .20, colors.stone);
    batch.box(x, deckY + .89, railZ, width, .18, .25, colors.trim);
    for (const postX of [minX + .18, x, maxX - .18]) {
      batch.box(postX, deckY + .51, railZ, .33, 1.02, .34, colors.stone);
    }
    addFootprint(footprints, 'city-short-crossing-parapet', x, deckY, railZ, width, 1.02, .34);
  }
}

function createColoredMasonry() {
  const positions = [];
  const colors = [];
  const color = new Color();
  function append(tint, ...vertices) {
    color.set(tint);
    for (const vertex of vertices) {
      positions.push(...vertex);
      colors.push(color.r, color.g, color.b);
    }
  }
  const triangle = (a, b, c, tint) => append(tint, a, b, c);
  const face = (a, b, c, d, tint) => append(tint, a, b, c, a, c, d);
  function mesh(name) {
    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
    geometry.setAttribute('color', new Float32BufferAttribute(colors, 3));
    geometry.computeVertexNormals();
    const result = new Mesh(geometry, new MeshLambertMaterial({ side: DoubleSide, vertexColors: true }));
    result.name = name;
    return result;
  }
  return { face, mesh, triangle };
}

const archStations = Array.from({ length: 21 }, (_, index) => {
  const theta = index * Math.PI / 20;
  return {
    z: cityGate.z - Math.cos(theta) * cityGate.openingWidth / 2,
    y: cityGate.springY + Math.sin(theta) * (cityGate.crownY - cityGate.springY),
  };
});

function conservativeSoffit(_x, z) {
  const edge = cityGate.z + Math.abs(z - cityGate.z) + PLAYER.radius;
  for (let i = 1; i < archStations.length; i += 1) {
    const a = archStations[i - 1];
    const b = archStations[i];
    if (edge <= b.z) return a.y + (b.y - a.y) * (edge - a.z) / (b.z - a.z);
  }
  return cityGate.springY;
}

function addGate(batch, footprints, north, south) {
  const { x, z, floorY, depth, openingWidth, springY, wallTop } = cityGate;
  const left = x - depth / 2;
  const right = x + depth / 2;
  const lower = z - openingWidth / 2;
  const upper = z + openingWidth / 2;
  const masonry = createColoredMasonry();
  for (const [start, end] of [[-51, lower], [upper, -13]]) {
    const length = end - start;
    const middle = (start + end) / 2;
    // Only the visual flank is split. The two continuous solid volumes stay authoritative.
    const joint = z + (middle < z ? -7.25 : 7.25);
    const runs = middle < z ? [[north, start, joint], [batch, joint, end]]
      : [[batch, start, joint], [south, joint, end]];
    for (const [owner, from, to] of runs) {
      const cz = (from + to) / 2;
      owner.box(x, (wallTop + floorY) / 2, cz, depth, wallTop - floorY, to - from, colors.stone);
      owner.box(x, floorY + .55, cz, depth + .14, 1.1, to - from, colors.base);
      for (const y of [2.8, 4.3, 5.8, 7.3, 8.72]) {
        owner.box(x, y, cz, depth + .05, .09, to - from, colors.cap);
      }
    }
    addFootprint(footprints, 'city-wall', x, floorY, middle, depth, wallTop - floorY, length);
  }
  for (const faceX of [left, right]) {
    for (let i = 0; i <= 17; i += 1) {
      const center = -50.2 + 2.13 * i;
      const owner = center < z - 7.25 ? north : center > z + 7.25 ? south : batch;
      owner.box(faceX + (faceX === left ? .20 : -.20), wallTop + .31, center, .56, .62, 1.28, colors.cap);
    }
  }
  for (let i = 1; i < archStations.length; i += 1) {
    const a = archStations[i - 1];
    const b = archStations[i];
    masonry.face([left, a.y, a.z], [right, a.y, a.z], [right, b.y, b.z], [left, b.y, b.z], colors.stoneDark);
    masonry.face([left, wallTop, b.z], [right, wallTop, b.z], [right, wallTop, a.z], [left, wallTop, a.z], colors.cap);
    for (const faceX of [left, right]) {
      masonry.face([faceX, a.y, a.z], [faceX, b.y, b.z], [faceX, wallTop, b.z], [faceX, wallTop, a.z], colors.stone);
      const rimX = faceX === left ? faceX - .025 : faceX + .025;
      const outer = (point) => [rimX, springY + (point.y - springY) * 1.18, z + (point.z - z) * 1.13];
      masonry.face([rimX, a.y, a.z], [rimX, b.y, b.z], outer(b), outer(a), i % 2 ? colors.trim : colors.cap);
    }
  }
  footprints.push({
    id: 'city-gate-vault', x, z, halfWidth: depth / 2, halfDepth: openingWidth / 2, yaw: 0,
    minY: conservativeSoffit, maxY: wallTop,
  });
  for (const sign of [-1, 1]) {
    const leafZ = z + sign * (openingWidth / 2 - .10);
    batch.box(left + 1.27, (floorY + springY) / 2, leafZ, 2.28, springY - floorY, .18, 0x665149);
    addFootprint(footprints, 'city-gate-open-leaf', left + 1.27, floorY, leafZ, 2.28, springY - floorY, .18);
    for (const y of [1.52, 1.97, 2.42, 2.87, 3.32, 3.77]) {
      for (const offset of [.35, .90, 1.47, 2.02]) {
        batch.box(left + offset, y, leafZ - sign * .102, .10, .11, .065, 0x3e443e);
      }
    }
  }

  const facade = (storyY, storyW, storyD, storyHeight, roofHeight) => {
    const yaw = Math.PI / 2;
    batch.building(x, storyY, z, storyW, storyHeight, storyD, {
      wall: colors.wall, timber: colors.red, tile: colors.tile, yaw,
    });
    for (const faceX of [x - storyD / 2, x + storyD / 2]) {
      batch.box(faceX, storyY + storyHeight - .24, z, .36, .53, storyW + .58, colors.beam);
      batch.box(faceX, storyY + .38, z, .34, .28, storyW + .54, colors.wood);
      for (const offset of [-.46, -.25, -.08, .08, .25, .46]) {
        batch.column(faceX, storyY + storyHeight / 2, z + offset * storyW, .37, storyHeight, colors.red);
      }
    }
    batch.roof(x, storyY + storyHeight + .25, z, storyW + 1.6, roofHeight, storyD + 1.68, colors.tile, yaw);
  };
  batch.box(x, wallTop + .14, z, 8.20, .28, 14.50, colors.trim);
  facade(9.0, 12.5, 7.0, 2.85, 1.65);
  facade(13.1, 9.1, 5.5, 2.25, 2.15);
  return masonry.mesh('Barrel-vaulted city gate and masonry arch');
}

function addShop(batch, footprints, groundY, [x, z, width, depth, height, tint], index) {
  const y = groundY(x, z);
  batch.tag(z===-46 ? 'side-shop-'+x : x===166 ? 'city-inn-proxy' : 'city-shop-'+x);
  const front = z < -24 ? 1 : -1;
  const frontZ = z + front * depth / 2;
  batch.building(x, y, z, width, height, depth, { wall: tint, tile: index % 3 ? 0x53615a : 0x465653 });
  addFootprint(footprints, 'city-shop', x, y, z, width + .25, height, depth + .25);
  batch.box(x, y + .12, frontZ + .23 * front, width * .82, .24, .62, colors.base);
  if (index % 3 === 1) {
    const awning = width >= 12 ? 0x7e7355 : 0x9c7254;
    batch.box(x, y + 2.34, frontZ + .62 * front, width * .82, .16, 1.27, awning);
    for (const sign of [-1, 1]) {
      const postX = x + sign * width * .38;
      const postZ = frontZ + .99 * front;
      batch.column(postX, y + 1.16, postZ, .19, 2.32, colors.wood);
      footprints.push({ id: 'city-awning-post', x: postX, z: postZ, radius: .095, minY: y, maxY: y + 2.32 });
    }
  }
  if (index % 3 !== 2) {
    batch.box(x, y + height * .63, frontZ + .045 * front, width * .30, .36, .11, 0xb18d5c);
  }
  batch.tag(null);
}

function buildSideStreet(batch, footprints, groundY, minX, maxX) {
  for (const { points, width } of citySideRoads) {
    for (let i = 1; i < points.length; i += 1) {
      const [fromX, fromZ] = points[i - 1], [toX, toZ] = points[i];
      const x = (fromX + toX) / 2, z = (fromZ + toZ) / 2;
      if (x < minX || x >= maxX) continue;
      batch.box(x, groundY(x, z) + .008, z, Math.hypot(toX - fromX, toZ - fromZ), .022, width,
        0xb4a487, Math.atan2(fromZ - toZ, toX - fromX));
    }
  }
  for (const entry of [
    [151, -46, 9, 6, 3.6, 0xcdc2a7], [166, -46, 9.1, 6.5, 4.5, 0xc2b69b],
    [181, -46, 9, 6.4, 3.8, 0xd1b88f], [207, -46, 10, 6.4, 3.7, 0xcdc3a7], [222, -46, 8.5, 5.4, 3.6, 0xc3b596],
  ]) {
    if (entry[0] >= minX && entry[0] < maxX) addShop(batch, footprints, groundY, entry, 2);
  }
}

function addCourtyard(batch, footprints, groundY) {
  const x = 243;
  const z = -46;
  const y = groundY(x, z);
  const plaster = 0xc4b89f;
  const length = 6.8;
  const width = 13;
  const wall = (cx, cz, w, d) => {
    batch.box(cx, y + 1.02, cz, w, 2.04, d, plaster);
    batch.roof(cx, y + 1.93, cz, w + .20, .27, d + .26, colors.tile);
    addFootprint(footprints, 'city-courtyard-wall', cx, y, cz, w, 2.04, d);
  };
  batch.box(x, y + .014, z, width, .028, length, 0xb9a887);
  for (const sign of [-1, 1]) {
    wall(x + sign * (width / 2), z, .39, length);
    wall(x + sign * 4.36, z + length / 2, 4.3, .39);
  }
  wall(x, z - length / 2, width, .39);
  batch.building(x, y, z - 1.80, 7.8, 2.55, 2.35, { wall: 0xbdae92, tile: colors.tile });
  addFootprint(footprints, 'city-courtyard-rear-hall', x, y, z - 1.80, 8.05, 2.55, 2.60);
  for (const offset of [-2.42, 2.42]) {
    const columnX = x + offset;
    const columnZ = z + length / 2;
    batch.column(columnX, y + 1.04, columnZ, .33, 2.08, colors.wood);
    footprints.push({ id: 'city-courtyard-post', x: columnX, z: columnZ, radius: .165, minY: y, maxY: y + 2.08 });
  }
}

function createDome(batch, footprints, groundY) {
  const x = 193;
  const z = -46;
  const y = groundY(x, z);
  const w = 7.8;
  const d = 5.6;
  const h = 6.8;
  const accent = 0x9a9987;
  batch.box(x, y + h / 2, z, w, h, d, 0xcfccb2);
  batch.box(x, y + h - .36, z, w + .4, .32, d + .35, accent);
  batch.box(x, y + h + .07, z, w - .42, .28, d - .15, 0xc0baa1);
  batch.box(x, y + 1.18, z + d / 2 + .06, 2.02, 2.30, .12, colors.wood);
  for (const offset of [-w * .39, w * .39]) {
    batch.column(x + offset, y + 2.02, z + d / 2 + .14, .31, 3.68, accent);
  }
  batch.box(x, y + .13, z + d / 2 + .38, 4.12, .26, .72, colors.base);
  addFootprint(footprints, 'city-domed-pavilion', x, y, z, w, h, d);
  const geometry = new SphereGeometry(1, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2);
  geometry.scale(2.7, 1.45, 2.34);
  const roof = new Mesh(geometry, new MeshLambertMaterial({ color: 0xa9aaa0 }));
  roof.position.set(x, y + h + .21, z);
  roof.name = 'Pale domed roof';
  const windows = createColoredMasonry();
  const frontZ = z + d / 2 + .022;
  for (const offset of [-1.45, 0, 1.45]) {
    for (let side = 0; side < 16; side += 1) {
      const edge = (i, radius) => [x + offset + radius * Math.cos(i * Math.PI / 8),
        y + 4.7 + radius * Math.sin(i * Math.PI / 8), frontZ];
      windows.face(edge(side, .57), edge(side + 1, .57), edge(side + 1, .41), edge(side, .41), accent);
      const center = [x + offset, y + 4.7, frontZ];
      windows.triangle(center, edge(side, .41), edge(side + 1, .41), 0x545746);
    }
  }
  return [roof, windows.mesh('Round window surrounds and dark recesses')];
}

const shopRows = [
  [123, -33, 9.4, 7.4, 3.8, 0xc7b293], [128, -17.7, 7.7, 5.7, 4.0, 0xc8b79a],
  [153, -34.5, 8.3, 6.9, 3.6, 0xd1bea0], [155, -17.8, 10.4, 5.2, 4.0, 0xc3ad8c],
  [166, -33.6, 12, 7.2, 5.8, 0xc8b494], [174, -17.3, 11.6, 5.2, 4.4, 0xcfb998],
  [182, -33.9, 10.6, 6.8, 3.75, 0xc6b494], [189, -17.7, 11.8, 5.0, 5.3, 0xbfab8d],
  [198, -33.2, 9.5, 7.1, 3.9, 0xd2bb97], [206, -17.5, 12.3, 5.5, 3.7, 0xc5b596],
  [215, -33.5, 10.4, 7.0, 4.65, 0xcebca1], [220, -17.7, 9.6, 5.3, 4.3, 0xd2bb9a],
  [242, -33.25, 9.5, 7.0, 4.5, 0xc6b393], [247, -17.6, 10.7, 5.4, 3.8, 0xbfae94],
  [255, -34.4, 9.6, 7.5, 3.7, 0xc9ba9d], [262, -17.8, 7.8, 5.4, 3.4, 0xc6b492],
  [266, -34, 7.4, 5.8, 3.2, 0xbeb195],
];

export function createCityReach({ groundY }) {
  const footprints = [];
  const cells = [];
  const proxies = {};
  const landmarks = [
    { id: 'city-short-crossing', region: 'R3', position: [96, 1.2, -24.5], size: [6, 1.02, 7], yaw: 0,
      role: 'Walkable stone crossing before the city wall', entrance: '+/-X', groundContact: 'Ditch banks and level deck' },
    { id: 'city-gate', region: 'R3', position: [111, 1.2, -24], size: [13.1, 16.8, 14.5], yaw: Math.PI / 2,
      role: 'Two-tier tower and walk-through arch', entrance: '+/-X', groundContact: 'Shared far-bank road',
      passage: { width: 5.6, depth: 7.2, springClearance: 2.8, crownClearance: 4.9 } },
    { id: 'city-wall', region: 'R3', position: [111, 1.2, -32], size: [7.2, 8.22, 38], yaw: 0,
      role: 'Stone city wall and battlements flanking the maintained entrance', groundContact: 'Far-bank ground' },
    { id: 'city-domed-pavilion', region: 'R3', position: [193, 1.2, -46], size: [8.2, 8.46, 6.17], yaw: 0,
      role: 'Pale domed roof and round-window variant', groundContact: 'Side-street rear frontage' },
    { id: 'city-residential-courtyard', region: 'R3', position: [243, 1.2, -46], size: [13.6, 4.08, 7.19], yaw: 0,
      role: 'Residential court and rear hall envelope', entrance: '+Z', groundContact: 'Side-street ground' },
  ];
  shopRows.forEach(([x, z, width, depth, height]) => {
    const inn = x === 166;
    landmarks.push({ id: inn ? 'city-inn-proxy' : 'city-shop-' + x, region: 'R3', position: [x, groundY(x, z), z],
      size: [width + 1, 1 + height * 1.19, depth + 1.14], yaw: 0,
      role: inn ? 'Commercial building envelope with sheltered street frontage' : 'Representative commercial frontage',
      groundContact: 'Commercial street shoulder' });
  });
  for (const [minX, maxX, id] of [[52, 127, 'city-gate-approach'], [127, 201, 'city-market'], [201, 272, 'city-east-street']]) {
    const batch = createProxyBatch();
    const extra = [];
    if (id === 'city-gate-approach') {
      addCrossing(batch, footprints);
      const gate = createProxyBatch(), north = createProxyBatch(), wall = createProxyBatch();
      const vault = addGate(gate, footprints, north, wall);
      proxies.gate = gate.finish('City gate proxy');
      proxies.gate.add(vault);
      proxies.north = north.finish('Long city wall proxy');
      proxies.wall = wall.finish('Short city wall proxy');
      extra.push(...Object.values(proxies));
      for (const [x, z, height] of [[79, -34.5, 5.1], [88, -17, 4.1], [101, -31.5, 5.4]]) {
        batch.tree(x, groundY(x, z), z, height, 0x788759);
        footprints.push({ id: 'city-approach-tree', x, z, radius: height * .038, minY: 1.2, maxY: 4.8 });
      }
    }
    shopRows.forEach((entry, index) => {
      if (entry[0] >= minX && entry[0] < maxX) addShop(batch, footprints, groundY, entry, index);
    });
    buildSideStreet(batch, footprints, groundY, minX, maxX);
    if (id === 'city-market') {
      batch.box(145, groundY(145, -29.2) + .018, -29.2, 7.3, .034, 4.4, 0xb19b76);
      batch.box(166, groundY(166, -28.6) + .018, -28.6, 10.8, .034, 3.1, 0xb7a180);
      batch.tag('city-domed-pavilion');
      for (const mesh of createDome(batch, footprints, groundY)) {
        mesh.userData.owner = 'city-domed-pavilion';
        extra.push(mesh);
      }
      batch.tag(null);
    }
    if (id === 'city-east-street') {
      batch.tag('city-residential-courtyard');
      addCourtyard(batch, footprints, groundY);
      batch.tag(null);
    }
    const group = batch.finish(id);
    if (extra.length) group.add(...extra);
    cells.push({ id, centerX: (minX + maxX) / 2, group });
  }
  return { cells, proxies, footprints, landmarks, roads: citySideRoads };
}
