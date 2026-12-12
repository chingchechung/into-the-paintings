import {
  BoxGeometry, BufferGeometry, CylinderGeometry, DoubleSide, Euler, Float32BufferAttribute,
  Group, IcosahedronGeometry, LatheGeometry, Matrix3, Matrix4, Mesh, MeshLambertMaterial,
  Quaternion, Vector2, Vector3,
} from 'three';

const bankHeight = 1.2;
const palette = {
  roof: [0x686d64, 0x56666a],
  tile: [0x828578, 0x738285],
  eave: [0x51584f, 0x405052],
  plaster: [0xd2c5a3, 0xe1d1ae],
  timber: [0x6b5040, 0x684334],
  lattice: [0x9d7c52, 0xb1804e],
  inset: [0x48453a, 0x45352d],
  jade: [0x5d7468, 0x487969],
  ochre: [0xbe9c66, 0xca9f58],
  cloth: [0xc6b38d, 0xe1c599],
  rust: [0xa36853, 0xaf5f4a],
  stone: [0x959284, 0xa39d87],
  stoneLight: [0xa9a391, 0xb4ad98],
  stoneDark: [0x77786a, 0x807e70],
  bark: [0x74604a, 0x785c42],
  leaf: [0x737f5a, 0x63864b],
  leafLight: [0x8b916d, 0x8c9f64],
};

const box = new BoxGeometry(1, 1, 1).toNonIndexed();
const pole = new CylinderGeometry(.5, .5, 1, 6).toNonIndexed();
const foliage = new IcosahedronGeometry(1, 1);
const jar = new LatheGeometry([
  new Vector2(.02, 0), new Vector2(.13, .02), new Vector2(.20, .16), new Vector2(.17, .27),
  new Vector2(.105, .32), new Vector2(.12, .355), new Vector2(.095, .355), new Vector2(.08, .30),
], 8).toNonIndexed();

function createBatches(materials) {
  const batches = new Map();
  const position = new Vector3();
  const direction = new Vector3();
  const up = new Vector3(0, 1, 0);
  const normal = new Vector3();
  const scale = new Vector3();
  const rotation = new Quaternion();
  const angle = new Euler();
  const matrix = new Matrix4();
  const normalMatrix = new Matrix3();

  function batch(material) {
    if (!batches.has(material)) batches.set(material, { points: [], normals: [] });
    return batches.get(material);
  }

  function append(geometry, material, transform) {
    const { points, normals } = batch(material);
    const sourcePositions = geometry.getAttribute('position');
    const sourceNormals = geometry.getAttribute('normal');
    normalMatrix.getNormalMatrix(transform);
    for (let index = 0; index < sourcePositions.count; index += 1) {
      position.fromBufferAttribute(sourcePositions, index).applyMatrix4(transform);
      normal.fromBufferAttribute(sourceNormals, index).applyNormalMatrix(normalMatrix);
      points.push(position.x, position.y, position.z);
      normals.push(normal.x, normal.y, normal.z);
    }
  }

  function solid(geometry, material, x, y, z, sx, sy, sz, yaw = 0) {
    angle.set(0, yaw, 0);
    matrix.compose(position.set(x, y, z), rotation.setFromEuler(angle), scale.set(sx, sy, sz));
    append(geometry, material, matrix);
  }

  function block(material, x, y, z, width, height, depth, yaw = 0) {
    solid(box, material, x, y, z, width, height, depth, yaw);
  }

  function beam(material, from, to, width, geometry = box) {
    direction.fromArray(to).sub(position.fromArray(from));
    const height = direction.length();
    rotation.setFromUnitVectors(up, direction.divideScalar(height));
    position.lerp(new Vector3(...to), .5);
    matrix.compose(position, rotation, scale.set(width, height, width));
    append(geometry, material, matrix);
  }

  function face(material, a, b, c, d) {
    const { points, normals } = batch(material);
    for (const triangle of d ? [[a, b, c], [a, c, d]] : [[a, b, c]]) {
      normal.fromArray(triangle[1]).sub(position.fromArray(triangle[0]));
      direction.fromArray(triangle[2]).sub(position);
      normal.cross(direction).normalize();
      for (const vertex of triangle) {
        points.push(...vertex);
        normals.push(normal.x, normal.y, normal.z);
      }
    }
  }

  function finish(name) {
    const group = new Group();
    group.name = name;
    for (const [material, { points, normals }] of batches) {
      const geometry = new BufferGeometry();
      geometry.setAttribute('position', new Float32BufferAttribute(points, 3));
      geometry.setAttribute('normal', new Float32BufferAttribute(normals, 3));
      geometry.computeBoundingSphere();
      const mesh = new Mesh(geometry, materials[material]);
      mesh.name = material;
      mesh.receiveShadow = true;
      group.add(mesh);
    }
    return group;
  }

  return { append, block, beam, face, finish, solid };
}

const roofRise = (t) => 1 - t ** .67;

function roof(batch, { x, z, width, depth, y, rise, lift, sheltered = false }) {
  const halfWidth = width / 2;
  const halfDepth = depth / 2;
  const height = (across, t) => y + rise * roofRise(t)
    + lift * t ** 4 * Math.abs((across - x) / halfWidth) ** 5;
  const rows = [0, .14, .32, .54, .74, .90, 1];
  const tileCount = Math.ceil(width / .31);
  const tilePitch = width / tileCount;

  for (const side of [-1, 1]) {
    function strip(material, west, east, raised = 0) {
      for (let row = 1; row < rows.length; row += 1) {
        const t = rows[row - 1];
        const u = rows[row];
        const point = (across, at) => [across, height(across, at) + raised, z + side * halfDepth * at];
        const corners = [point(west, t), point(west, u), point(east, u), point(east, t)];
        if (side < 0) corners.reverse();
        batch.face(material, ...corners);
      }
    }

    for (let tile = 0; tile < tileCount; tile += 1) {
      const west = x - halfWidth + tile * tilePitch;
      const east = west + tilePitch;
      strip(sheltered ? 'eave' : 'roof', west, east);
      strip('tile', west + .015, west + tilePitch * .32, .022);
      const edgeZ = z + side * halfDepth;
      batch.beam('eave', [west, height(west, 1), edgeZ], [east, height(east, 1), edgeZ], .09);
    }
  }
  batch.beam('eave', [x - halfWidth, y + rise + .04, z], [x + halfWidth, y + rise + .04, z], .14);
  for (const sign of [-1, 1]) {
    const edge = x + sign * (halfWidth - .07);
    batch.beam('eave', [edge - .12, y + rise + .08, z],
      [edge + sign * .10, y + rise + .25, z], .13);
    for (let row = 1; row < rows.length; row += 1) {
      const t = rows[row - 1];
      const u = rows[row];
      for (const side of [-1, 1]) {
        batch.beam('eave', [edge, height(edge, t), z + side * halfDepth * t],
          [edge, height(edge, u), z + side * halfDepth * u], .075);
      }
    }
  }
}

function latticeWindow(batch, x, y, z, width, height, front) {
  batch.block('inset', x, y, z, width, height, .075);
  const face = z + front * .045;
  batch.block('lattice', x, y + height / 2, face, width + .10, .095, .085);
  batch.block('lattice', x, y - height / 2, face, width + .10, .095, .085);
  for (let index = 0; index <= 7; index += 1) {
    batch.block('lattice', x + (index / 7 - .5) * width, y, face, .038, height, .05);
  }
  batch.block('lattice', x, y + height * .14, face, width, .041, .05);
}

function shop(batch, x, z, width, depth, front, { upper = false, rural = false, accent = 'timber' } = {}) {
  const plinth = bankHeight + .27;
  const height = upper ? 5.15 : rural ? 2.35 : 2.75;
  const eave = plinth + height + .02;
  const faceZ = z + front * depth / 2;
  const bays = width > 9 ? 5 : 3;
  const bayWidth = width / bays;
  batch.block('stoneDark', x, bankHeight + .10, z, width + .30, .24, depth + .23);
  batch.block('stoneLight', x, plinth - .045, z, width + .39, .12, depth + .35);
  batch.block('plaster', x, plinth + height / 2, z - front * depth / 2, width, height, .17);
  for (const side of [-1, 1]) {
    const edge = x + side * (width / 2 - .06);
    batch.block('plaster', edge, plinth + height / 2, z, .18, height, depth);
    batch.block('timber', edge, plinth + height * .26, z, .21, .08, depth + .06);
    for (const segment of [-.5, -.19, .19, .5]) {
      batch.block('timber', edge, plinth + height / 2, z + depth * segment, .20, height, .12);
    }
    const braceY = plinth + Math.min(2.74, height * .78);
    const outer = edge + side * .073;
    batch.beam('lattice', [outer, plinth + height * .29, z - depth * .19],
      [outer, braceY, z + depth * .19], .075);
  }

  batch.block('inset', x, plinth + height / 2, faceZ - front * .42, width - .40, height - .10, .12);
  for (let bay = 0; bay <= bays; bay += 1) {
    const edge = x - width / 2 + bay * bayWidth;
    batch.block(accent, edge, plinth + height / 2, faceZ, .14, height + .06, .20);
    if (upper) {
      batch.block('timber', edge, plinth + 2.85, faceZ + front * .72, .10, .81, .10);
    }
    if (bay === bays) continue;
    const center = edge + bayWidth / 2;
    const header = plinth + (upper ? 2.45 : height - .25);
    const headerHeight = upper ? .43 : Math.min(.43, height * .17);
    batch.block('plaster', center, header, faceZ, bayWidth - .15, headerHeight, .14);
    if (bay === Math.floor(bays / 2)) {
      batch.block('timber', center, plinth + 1.05, faceZ + front * .026, bayWidth * .70, 2.1, .08);
      batch.block('lattice', center, plinth + 1.05, faceZ + front * .075, .045, 2.08, .03);
      const doorFace = faceZ + front * .079;
      for (const side of [-1, 1]) {
        batch.block('lattice', center + side * bayWidth * .35, plinth + 1.06, doorFace, .085, 2.15, .065);
        batch.block('rust', center + side * .133, plinth + 1.05, doorFace + front * .057, .055, .10, .051);
      }
      for (const y of [.56, 1.55, 2.08]) {
        batch.block('lattice', center, plinth + y, doorFace, bayWidth * .70, .045, .038);
      }
      batch.block('stoneLight', center, bankHeight + .07, faceZ + front * .32, bayWidth * .78, .14, .65);
    } else {
      batch.block('plaster', center, plinth + .42, faceZ, bayWidth - .135, .84, .16);
      latticeWindow(batch, center, plinth + 1.47, faceZ, bayWidth - .36, .99, front);
      batch.block('plaster', center, plinth + 2.05, faceZ, bayWidth - .15, .28, .14);
    }
    if (upper) {
      batch.block('plaster', center, plinth + 3.98, faceZ - front * .13, bayWidth - .125, 2.29, .14);
      latticeWindow(batch, center, plinth + 4.04, faceZ, bayWidth - .43, 1.08, front);
      batch.block('lattice', center, plinth + 2.72, faceZ + front * .73, bayWidth - .18, .25, .065);
    }
  }
  batch.block('timber', x, eave - .15, faceZ, width + .25, .23, .25);
  if (upper) {
    batch.block('jade', x, plinth + 2.78, faceZ, width + .25, .20, .34);
    batch.block('timber', x, plinth + 2.54, faceZ + front * .37, width + .19, .14, .91);
    batch.block('jade', x, plinth + 3.26, faceZ + front * .73, width + .22, .09, .10);
    batch.block('eave', x, plinth + 2.59, faceZ - front * .10, width + .35, .12, .22);
    roof(batch, { x, z: faceZ, width: width + .7, depth: 2.2, y: plinth + 2.34,
      rise: .36, lift: .12, sheltered: true });
  }
  const rise = rural ? .78 : upper ? 1.84 : 1.21;
  roof(batch, { x, z, width: width + 1.02, depth: depth + 1.13, y: eave, rise, lift: upper ? .35 : .19 });
  for (const side of [-1, 1]) {
    const edge = x + side * (width / 2 - .073);
    const heightAt = (station) => eave + Math.max(.01, rise * roofRise(Math.abs(station * 2 / (depth + 1.13))) - .075);
    for (let row = 0; row < 10; row += 1) {
      const start = depth * (row / 10 - .5);
      const end = start + depth / 10;
      const face = [[edge, eave - .09, z + start], [edge, eave - .09, z + end],
        [edge, heightAt(end), z + end], [edge, heightAt(start), z + start]];
      if (side > 0) face.reverse();
      batch.face('plaster', ...face);
    }
    batch.beam('timber', [edge, eave - .02, z], [edge, eave + rise - .19, z], .08);
  }
}

function stall(batch, variant) {
  const fabrics = ['cloth', 'ochre', 'jade'];
  const fabric = fabrics[variant % fabrics.length];
  for (const x of [-.68, .68]) {
    for (const z of [-.96, .96]) {
      batch.beam('timber', [x, 0, z], [x, x > 0 ? 2.16 : 1.83, z], .075);
    }
  }
  const covers = [[-.86, 1.84], [-.50, 2.00], [0, 2.09], [.51, 2.16], [.90, 2.15]];
  for (let index = 1; index < covers.length; index += 1) {
    const [x0, y0] = covers[index - 1];
    const [x1, y1] = covers[index];
    batch.face(fabric, [x0, y0, -1.16], [x0, y0, 1.16], [x1, y1, 1.16], [x1, y1, -1.16]);
  }
  batch.block(fabric, .86, 2.10, 0, .065, .17, 2.32);
  batch.beam('lattice', [-.82, 1.84, -1.14], [-.82, 1.84, 1.14], .055);
  batch.beam('lattice', [.70, 2.16, -1.14], [.70, 2.16, 1.14], .045);
  batch.block('timber', -.25, .45, 0, .60, .83, 1.66);
  batch.block('lattice', -.22, .92, 0, .82, .105, 1.85);
  for (const z of [-.54, -.12, .37]) {
    batch.solid(z < 0 ? jar : pole, z < 0 ? 'rust' : 'ochre', -.04, z < 0 ? .97 : 1.04, z,
      z < 0 ? .88 : .24, z < 0 ? .76 : .12, z < 0 ? .88 : .24);
  }
  batch.block('lattice', -.54, .23, -1.03, .48, .34, .32);
  batch.block('timber', -.58, .38, -1.03, .52, .055, .37);
}

function dock(batch, x, near) {
  const side = near ? 1 : -1;
  for (let index = 0; index < 14; index += 1) {
    const z = side * (9.46 + index * .29);
    batch.block(index % 4 === 0 ? 'lattice' : 'timber', x, 1.09, z, 2.45, .15, .28);
  }
  for (const offset of [-1.085, 1.085]) {
    batch.block('timber', x + offset, .93, side * 11.33, .19, .22, 4.23);
    for (const z of [9.45, 11.21, 13.29]) {
      batch.beam('eave', [x + offset, -.1, side * z], [x + offset, 1.38, side * z], .17, pole);
    }
  }
}

function quay(batch, side) {
  // Wall courses occupy the river edge beneath the separate walkable bank.
  for (const row of [0, 1, 2]) {
    for (let i = 0; i < 37; i += 1) {
      const x = -54 + i * 3 + (row % 2) * 1.5;
      const front = side * (13.14 - row * .04);
      batch.block(i % 6 === 0 ? 'stoneDark' : 'stone', x, .12 + row * .38, front, 2.97, .35, .43);
    }
  }
  batch.block('stoneLight', .8, 1.09, side * 13.06, 112.72, .21, .66);
}

function trees(batch, x, z, size) {
  const root = [x, bankHeight, z];
  const trunk = [x + size * .21, bankHeight + size * 2.17, z - .11];
  batch.beam('bark', root, trunk, size * .24, pole);
  for (let i = 0; i < 5; i += 1) {
    const angle = i * 2.39 + x;
    const tx = trunk[0] + Math.cos(angle) * size * .78;
    const tz = z + Math.sin(angle) * size * .76;
    const ty = trunk[1] + size * (.33 + (i % 3) * .28);
    batch.beam('bark', [trunk[0], trunk[1] - .45 * size, z], [tx, ty, tz], size * .084, pole);
    batch.solid(foliage, i % 2 ? 'leafLight' : 'leaf', tx, ty + .24 * size, tz,
      size * .89, size * (1.03 + i * .03), size * .87, angle);
  }
}

function createFlags(materials, batch) {
  const locations = [[-12.9, 25.3], [11.03, 29.5], [8.4, -22.2], [21.2, -20.5]];
  const span = 7;
  const positions = new Float32Array(locations.length * span * 2 * 3);
  const triangles = [];
  for (const [index, [x, z]] of locations.entries()) {
    batch.beam('timber', [x, bankHeight, z], [x, bankHeight + 3.22, z], .071, pole);
    const offset = index * span * 2;
    for (let i = 0; i < span - 1; i += 1) {
      const first = offset + i * 2;
      triangles.push(first, first + 3, first + 1, first, first + 2, first + 3);
    }
  }
  const geometry = new BufferGeometry();
  const points = new Float32BufferAttribute(positions, 3);
  geometry.setAttribute('position', points);
  geometry.setIndex(triangles);
  const mesh = new Mesh(geometry, materials.rust);
  mesh.name = 'Four small market banners';

  function update(time) {
    for (const [index, [x, z]] of locations.entries()) {
      for (let i = 0; i < span; i += 1) {
        const t = i / (span - 1);
        const rise = Math.sin(time * 2.07 - t * 3 + index * 1.13) * t * .06;
        const curl = Math.sin(time * 1.42 - t * 4 + index) * t * .14;
        const point = index * span * 2 + i * 2;
        points.setXYZ(point, x + t * .71, bankHeight + 3.12 + rise, z + curl);
        points.setXYZ(point + 1, x + t * .71, bankHeight + 2.63 + rise + t * .07, z + curl);
      }
    }
    points.needsUpdate = true;
    geometry.computeVertexNormals();
  }
  update(0);
  geometry.computeBoundingSphere();
  geometry.boundingSphere.radius += .2;
  return { mesh, update };
}

export function createRiversideArchitecture() {
  const materials = Object.fromEntries(Object.entries(palette).map(([name, [color]]) =>
    [name, new MeshLambertMaterial({ color, side: DoubleSide })]));
  const templates = [0, 1, 2].map((variant) => {
    const batch = createBatches(materials);
    stall(batch, variant);
    return batch.finish('Market stall template');
  });
  const nearShops = [
    [-34, 34, 9, 6, { rural: true }],
    [-17, 33.5, 8.4, 5.8, { accent: 'jade' }],
    [17, 35, 9.6, 6.7, { upper: true, accent: 'rust' }],
    [30, 34, 7.7, 5.3, { rural: true }],
  ];
  const farShops = [
    [-36, -29, 10.3, 6.7, { rural: true }],
    [-22, -28, 10.1, 6.9, { accent: 'jade' }],
    [-8.6, -32, 8.4, 5.9, {}],
    [10, -29, 11.8, 7, { upper: true, accent: 'rust' }],
    [26.8, -28, 9.4, 6, {}],
    [42, -29, 9.1, 6, { rural: true, accent: 'jade' }],
    [28, -41, 9.3, 6.9, { upper: true, accent: 'jade' }],
  ];
  const nearStalls = [[-12, 25.7], [-6.4, 28.6], [7.5, 26.3], [12.2, 29.6], [25, 25.7]];
  const farStalls = [[-17, -19.4], [-9, -24], [8, -21.5], [21, -20]];
  const closeTrees = [[-40, 24, 1.62], [-32, 19.5, 1.41], [32, 19.9, 1.59], [40, 23.4, 1.8]];
  const farTrees = [[-54, -20, 1.95], [-45, -27, 1.67], [-16, -40, 1.97], [2, -38, 2.12],
    [17, -44, 1.9], [21, -31, 1.79], [46, -22, 1.92], [56, -31, 2.03]];
  const footprints = nearShops.map(([x, z, width, depth]) =>
    ({ x, z: z - .2, halfWidth: width / 2 + .19, halfDepth: depth / 2 + .32, yaw: 0 }));
  footprints.push(...nearStalls.map(([x, z]) =>
    ({ x, z, halfWidth: 1.12, halfDepth: .72, yaw: 0 })));
  footprints.push(...closeTrees.map(([x, z, size]) => ({ x, z, radius: .15 * size })));

  function addStalls(batch, placements) {
    const transform = new Matrix4();
    for (const { x, y, z, yaw = 0, variant = 0 } of placements) {
      transform.makeRotationY(yaw).setPosition(x, y, z);
      for (const mesh of templates[variant % templates.length].children) {
        batch.append(mesh.geometry, mesh.name, transform);
      }
    }
  }

  const batch = createBatches(materials);
  for (const [x, z, w, d, options] of nearShops) shop(batch, x, z, w, d, -1, options);
  for (const [x, z, w, d, options] of farShops) shop(batch, x, z, w, d, 1, options);
  for (const side of [1, -1]) {
    quay(batch, side);
    dock(batch, side === 1 ? 17.4 : -18.9, side === 1);
  }
  for (const [x, z, size] of [...closeTrees, ...farTrees]) trees(batch, x, z, size);
  for (const [stalls, yaw] of [[nearStalls, Math.PI / 2], [farStalls, -Math.PI / 2]]) {
    addStalls(batch, stalls.map(([x, z], variant) => ({ x, y: bankHeight, z, yaw, variant })));
  }
  const flags = createFlags(materials, batch);
  const group = batch.finish('Riverside shopfronts, stalls, trees and working quays');
  group.add(flags.mesh);

  return {
    group,
    footprints,
    setStyle(style) {
      if (style !== 'L1' && style !== 'L2') return false;
      const slot = style === 'L1' ? 0 : 1;
      for (const [name, colors] of Object.entries(palette)) materials[name].color.setHex(colors[slot]);
      return true;
    },
    update: flags.update,
    createMarketStalls(placements) {
      const market = createBatches(materials);
      addStalls(market, placements);
      return market.finish('Bridge market stalls');
    },
  };
}
