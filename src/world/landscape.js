import * as THREE from 'three';
import { groundY } from './terrain.js';

const TAU = 2 * Math.PI;

function addMesh(scene, name, geometry, material) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.name = name;
  scene.add(mesh);
  return mesh;
}

function gridGeometry(positions, indices, colors) {
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

function addGridFace(indices, index, stride) {
  indices.push(index, index + stride, index + 1, index + 1, index + stride, index + stride + 1);
}

function instanceBatch(scene, name, geometry, material, parts) {
  const mesh = new THREE.InstancedMesh(geometry, material, parts.length);
  mesh.name = name;
  const shape = new THREE.Object3D();
  const color = new THREE.Color();
  parts.forEach(({ position, turn, scale, tint }, index) => {
    shape.position.set(...position);
    shape.rotation.set(0, turn, 0);
    shape.scale.set(...scale);
    shape.updateMatrix();
    mesh.setMatrixAt(index, shape.matrix);
    mesh.setColorAt(index, color.setHex(tint));
  });
  mesh.computeBoundingSphere();
  scene.add(mesh);
}

function cypressGeometry(height, breadth, bend, phase) {
  const positions = [], colors = [], indices = [];
  const rows = [0, .06, .15, .27, .4, .54, .65, .76, .85, .92, .97, 1];
  const radii = [.25, .63, .96, 1, .88, .68, .50, .35, .23, .15, .09, 0];
  const columns = 17;
  const shadow = new THREE.Color(0x162635);
  const pine = new THREE.Color(0x283f48);
  const accent = new THREE.Color(0x49675e);
  const color = new THREE.Color();

  rows.forEach((rise, row) => {
    for (let i = 0; i < columns; i += 1) {
      const angle = TAU * i / (columns - 1);
      const offset = Math.sin(3 * angle + 8 * rise + phase) * .19 + Math.cos(7 * angle - 6.7 * rise) * .08;
      const radius = breadth * radii[row] * (1 + offset);
      const x = Math.cos(angle) * radius + bend * rise + 0.79 * Math.sin(rise * 6.5 + phase) * rise * (1 - rise);
      const z = Math.sin(angle) * radius * .71;
      const y = rise * height + .24 * Math.sin(4 * angle + phase) * radii[row];
      positions.push(x, y, z);
      const facets = .5 + .5 * Math.cos(3 * angle + 2.5 * rise + phase);
      color.copy(shadow).lerp(pine, .32 + .64 * facets).lerp(accent, .24 * Math.max(0, Math.sin(angle * 4 + 6 * rise)));
      colors.push(color.r, color.g, color.b);
      if (i < columns - 1 && row < rows.length - 1) addGridFace(indices, row * columns + i, columns);
    }
  });

  return gridGeometry(positions, indices, colors).toNonIndexed();
}

function addCypress(scene, x, z, height, breadth, seed, name) {
  const y = groundY(x, z);
  const trunk = addMesh(scene, `${name} trunk`, new THREE.CylinderGeometry(breadth * .13, breadth * .25, height * .41, 7), new THREE.MeshLambertMaterial({ color: 0x292839 }));
  trunk.position.set(x, y + height * .19, z);
  const foliage = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, flatShading: true });
  const clumps = [
    { x: 0, y: .037, z: 0, size: .963, width: .77, bend: -.16 },
    { x: -.49, y: .046, z: -.04, size: .79, width: .60, bend: -.22 },
    { x: .50, y: .042, z: .25, size: .65, width: .73, bend: .26 },
    { x: .09, y: .018, z: .52, size: .77, width: .64, bend: -.03 },
  ];

  clumps.forEach((clump, index) => {
    const leaves = addMesh(scene, `${name} crown ${index + 1}`,
      cypressGeometry(height * clump.size, breadth * clump.width, clump.bend, seed + index * 1.47), foliage);
    leaves.position.set(x + breadth * clump.x, y + height * clump.y, z + breadth * clump.z);
  });
}

const cypresses = [
  [-5.55, 101.8, 12.1, 1.85, 0.35, 'Foreground cypress'],
  [16.5, 64, 7.1, 0.91, 1.68, 'East cypress'],
  [-36, -24, 6.5, 0.85, 0.85, 'West cypress'],
  [31, -86, 7.4, 0.88, 4.82, 'Outskirts cypress'],
];

const grove = [
  [-14, 76], [-22, 75], [-30, 72], [-37, 71], [-19, 63], [-29, 61], [-38, 59],
  [25, 48], [35, 45], [44, 44], [29, 36], [38, 35], [47, 33],
  [-39, -11], [-49, -11], [-43, -19], [-53, -20], [48, -31], [56, -33],
  [-46, -118], [-33, -119], [-18, -120], [15, -119], [32, -123],
];

const walls = [
  { id: 'upper-field-wall', x: 13, z: 81, halfWidth: 0.31, halfDepth: 9, yaw: 0.10 },
  { id: 'lower-field-wall', x: -13.5, z: 26, halfWidth: 0.3, halfDepth: 6.5, yaw: -0.16 },
];

export const landscapeColliders = [
  ...cypresses.map(([x, z, , breadth, , id]) => ({ id, x, z, radius: breadth * 0.25 })),
  ...grove.map(([x, z], i) => ({ id: `olive-${i + 1}`, x, z, radius: 0.33 })),
  ...walls,
];

function addOlives(group) {
  const trunks = [], crowns = [];
  const palette = [0x687f70, 0x526960, 0x425d59];
  grove.forEach(([x, z], index) => {
    const y = groundY(x, z);
    const turn = index * 2.399963;
    const size = 0.85 + 0.34 * (index % 6) / 5;
    trunks.push({ position: [x, y + 1.05 * size, z], turn, scale: [size, size, size], tint: 0x594e56 });
    for (let lobe = 0; lobe < 4; lobe += 1) {
      const angle = turn + lobe * 1.75;
      crowns.push({ position: [x + Math.cos(angle) * size, y + (2.02 + lobe * 0.20) * size, z + Math.sin(angle) * size],
        turn: angle, scale: [1.16 * size, (0.67 + lobe * 0.07) * size, 0.95 * size], tint: palette[(index + lobe) % palette.length] });
    }
  });
  const material = new THREE.MeshLambertMaterial({ flatShading: true });
  instanceBatch(group, 'Olive trunks', new THREE.CylinderGeometry(0.19, 0.32, 2.13, 6), material, trunks);
  instanceBatch(group, 'Olive crowns', new THREE.IcosahedronGeometry(1, 1), material, crowns);
}

function addWalls(group) {
  const masonry = [];
  for (const wall of walls) {
    const count = Math.ceil(wall.halfDepth * 2 / 0.85);
    const spacing = wall.halfDepth * 2 / count;
    for (let index = 0; index < count; index += 1) {
      const along = (index + 0.5) * spacing - wall.halfDepth;
      const x = wall.x + Math.sin(wall.yaw) * along;
      const z = wall.z + Math.cos(wall.yaw) * along;
      const height = 0.77 + 0.07 * Math.sin(index * 3.4);
      for (let course = 0; course < 2; course += 1) {
        masonry.push({ position: [x, groundY(x, z) + height * (0.22 + 0.47 * course), z],
          turn: wall.yaw, scale: [2 * wall.halfWidth - course * 0.09, height * 0.53, spacing],
          tint: [0x606179, 0x555a70, 0x727087][(index + course) % 3] });
      }
    }
  }
  instanceBatch(group, 'Low field boundaries', new THREE.BoxGeometry(), new THREE.MeshLambertMaterial(), masonry);
}

function addFieldMargins(group) {
  const parts = [];
  const patches = [[-10, 111], [8, 108], [-12, 87], [12, 55], [-16, 41], [17, 10], [-31, -28], [32, -26], [-51, -58], [50, -76], [-85, 30], [78, 4]];
  patches.forEach(([cx, cz], patch) => {
    for (let i = 0; i < 17; i += 1) {
      const spin = i * 2.399963 + patch * 0.73;
      const radius = 4 * Math.sqrt(i / 17);
      const x = cx + radius * Math.cos(spin);
      const z = cz + radius * Math.sin(spin);
      const scale = 0.13 + 0.25 * (i % 7) / 6;
      parts.push({ position: [x, groundY(x, z) + scale * 0.28, z], turn: spin,
        scale: [scale, scale * 0.68, scale * 1.28], tint: [0x60716e, 0x526068, 0x677265][(i + patch) % 3] });
    }
  });
  instanceBatch(group, 'Field-edge brush', new THREE.IcosahedronGeometry(1, 0), new THREE.MeshLambertMaterial({ flatShading: true }), parts);
}

export function addLandscape(group) {
  cypresses.forEach((args) => addCypress(group, ...args));
  addOlives(group);
  addWalls(group);
  addFieldMargins(group);
}
