import * as THREE from 'three';

const TAU = 2 * Math.PI;

function clamp01(value) {
  return Math.max(0, Math.min(1, value));
}

function ease(value) {
  const t = clamp01(value);
  return t * t * (3 - 2 * t);
}

function bump(distance, radius) {
  const normalized = distance / radius;
  return Math.exp(-normalized * normalized);
}

export function groundY(x, z) {
  const approach = 9.43 * ease((z + 33) / 51) - 0.12;
  const hillside = ease((z + 46) / 42);
  const sides = 1.54 * bump(x + 28, 15) + 1.07 * bump(x - 33, 20);
  const folds = 0.33 * Math.sin(x * 0.115) * Math.cos((z + 6) * 0.1);
  return approach + hillside * (sides + folds) + 0.2 * Math.cos(x * 0.083 + z * 0.09) - 0.14;
}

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

function addGround(scene) {
  const positions = [], indices = [], colors = [];
  const swale = new THREE.Color(0x283e45);
  const openSoil = new THREE.Color(0x485468);
  const stone = new THREE.Color(0x43435c);
  const color = new THREE.Color();
  const columns = 109;
  const rows = 107;

  for (let j = 0; j < rows; j += 1) {
    const z = -163 + 2.49 * j;
    for (let i = 0; i < columns; i += 1) {
      const x = -135 + 2.5 * i;
      positions.push(x, groundY(x, z), z);
      const folds = 0.5 + 0.25 * Math.sin(x * 0.21 + z * 0.071) + 0.25 * Math.cos(x * 0.147 - z * 0.123);
      const grain = 0.5 + 0.5 * Math.sin(19.37 * i + 43.27 * j);
      color.copy(swale).lerp(openSoil, 0.17 + 0.53 * folds).lerp(stone, 0.21 * grain);
      colors.push(color.r, color.g, color.b);
      if (i < columns - 1 && j < rows - 1) addGridFace(indices, j * columns + i, columns);
    }
  }

  addMesh(scene, 'Hillside proxy', gridGeometry(positions, indices, colors), new THREE.MeshLambertMaterial({ vertexColors: true }));
}

function roadX(z) {
  // Keep the start and village approach connected by one graded strip.
  const turn = (z - 16) / 22;
  return (2.2 * Math.sin(turn) - 1.6 * Math.sin(2.3 * turn)) * ease((z + 64) / 15);
}

function addPath(scene) {
  const positions = [], indices = [], colors = [];
  const edge = new THREE.Color(0x3c4c5b);
  const center = new THREE.Color(0x606075);
  const coolRut = new THREE.Color(0x55506d);
  const color = new THREE.Color();
  const bands = [-1, -0.78, -0.42, 0, 0.44, 0.8, 1];

  for (let i = 0; i <= 144; i += 1) {
    const z = -76 + i * 0.75;
    const halfWidth = 1.12 + 0.65 * ease((-z - 9) / 32) + 0.07 * Math.sin(z * 0.45);
    for (let j = 0; j < bands.length; j += 1) {
      const offset = bands[j];
      const x = roadX(z) + offset * (halfWidth + 0.05 * Math.sin(z * 0.9 + j));
      const fade = ease(Math.min((z + 76) / 3, (32 - z) / 3));
      positions.push(x, groundY(x, z) + 0.07 + 0.034 * (1 - offset * offset), z);
      color.copy(edge).lerp(center, 0.65 * (1 - Math.abs(offset)) * fade).lerp(coolRut, 0.18 * (1 + Math.sin(z * 0.81 + j * 2.1)));
      colors.push(color.r, color.g, color.b);
      if (i < 144 && j < bands.length - 1) addGridFace(indices, i * bands.length + j, bands.length);
    }
  }

  addMesh(scene, 'Downhill path proxy', gridGeometry(positions, indices, colors), new THREE.MeshLambertMaterial({ vertexColors: true, polygonOffset: true, polygonOffsetFactor: -2 }));
}

function ridgeHeight(angle, layer) {
  const front = 0.5 + 0.5 * Math.cos(angle);
  const right = bump(Math.sin(angle) - 0.53 - layer * 0.06, 0.21 + 0.035 * layer) * ease((Math.cos(angle) + 0.1) / 0.8);
  const notch = Math.sin(angle * 6 + 0.8 * layer) + 0.52 * Math.cos(angle * 13 - 1.1 * layer);
  const crags = Math.sin(angle * 21 + 1.31 * layer) * Math.cos(angle * 7) * (0.34 + 0.45 * right);
  return 5.6 + layer * 2.3 + 4.8 * front + (12 + layer * 1.8) * right + (1.42 + layer * 0.46) * notch + crags;
}

function addRidges(scene) {
  const ridgeStops = [
    { radius: 106, foot: 0x283548, crown: 0x344668, layer: 0 },
    { radius: 135, foot: 0x2c3b59, crown: 0x425587, layer: 1 },
    { radius: 164, foot: 0x33466b, crown: 0x4b5f94, layer: 2 },
  ];
  const columns = 211;
  const radialSteps = [-17, -10, -4.5, 0, 8];
  const rises = [0, 0.31, 0.61, 1, 0.32];
  const material = new THREE.MeshBasicMaterial({ vertexColors: true, fog: false, side: THREE.DoubleSide });

  for (const { radius, foot, crown, layer } of ridgeStops) {
    const positions = [], indices = [], colors = [];
    const baseColor = new THREE.Color(foot);
    const rimColor = new THREE.Color(crown);
    const color = new THREE.Color();

    for (let row = 0; row < radialSteps.length; row += 1) {
      for (let i = 0; i < columns; i += 1) {
        const angle = TAU * i / (columns - 1);
        const distance = radius + radialSteps[row] + 5 * Math.cos(angle * 4 + layer);
        const x = distance * Math.sin(angle);
        const z = -distance * Math.cos(angle);
        const footY = Math.max(groundY(x, z) - 0.7, -0.4);
        const contour = 0.5 + 0.5 * Math.sin(24 * angle + row + 0.5 * layer);
        const y = THREE.MathUtils.lerp(footY, ridgeHeight(angle, layer), rises[row]);
        positions.push(x, y, z);
        color.copy(baseColor).lerp(rimColor, 0.72 * rises[row] + 0.25 * contour);
        colors.push(color.r, color.g, color.b);
        if (i < columns - 1 && row < radialSteps.length - 1) addGridFace(indices, row * columns + i, columns);
      }
    }

    addMesh(scene, `Distance ridge ${layer + 1}`, gridGeometry(positions, indices, colors), material);
  }
}

function gableRoof() {
  const vertices = [
    -0.5, 0, -0.5, 0.5, 0, -0.5, 0, 1, -0.5,
    -0.5, 0, 0.5, 0.5, 0, 0.5, 0, 1, 0.5,
  ];
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  geometry.setIndex([0, 2, 1, 3, 4, 5, 0, 3, 5, 0, 5, 2, 2, 5, 1, 5, 4, 1, 0, 1, 4, 0, 4, 3]);
  const flat = geometry.toNonIndexed();
  flat.computeVertexNormals();
  return flat;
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

const houses = [
  [-9, -34, 4.8, 4.4, 4.7, -.18], [-17, -43, 5.4, 5.4, 5.1, -.3], [-27, -49, 6.7, 5.4, 5.0, -.26],
  [-20, -55, 6, 6, 4.8, .18], [-13, -50, 5.6, 6.4, 6.3, .09], [-7, -44, 4.5, 4.6, 4.8, .16],
  [-4, -54, 5.5, 6.1, 5.9, -.12], [-15, -62, 7.8, 6.4, 4.1, -.17], [-8, -62, 4.9, 5.5, 4.3, .23],
  [7, -36, 6.3, 5.2, 4.2, .12], [14, -44, 5.8, 6.6, 5.4, .20], [22, -47, 5.9, 5.1, 4.8, -.22],
  [19, -55, 6.7, 5.7, 4.4, .1], [13, -61, 5.8, 6.2, 6.1, -.16], [28, -60, 7.5, 5, 4.8, .14],
];

function addVillage(scene) {
  const walls = [], roofs = [], panes = [], trim = [], spires = [];
  const wallColors = [0x58627f, 0x716b8a, 0x576779, 0x797181, 0x67678b];
  const roofColors = [0x45466b, 0x494462, 0x374b6b, 0x62536b];
  const glowColors = [0xf0ac62, 0xf6ba70, 0xe2a36a, 0xffcb82];

  function addWindow(place, x, y, z, warm, slender = false) {
    const width = slender ? 0.40 : 0.59;
    const height = slender ? 1.15 : 0.84;
    place(trim, x, y, z, width + 0.16, height + 0.13, 0.12, 0x30384b);
    place(warm ? panes : trim, x, y, z + 0.069, width, height, 0.035, warm || 0x485772);
    place(trim, x, y - height * 0.14, z + 0.105, width, 0.05, 0.03, 0x4e3d49);
    place(trim, x, y, z + 0.106, 0.055, height, 0.032, 0x4e3d49);
    place(walls, x, y - height * 0.58, z + 0.065, width + 0.25, 0.074, 0.18, 0x737989);
  }

  function placeAt(x, z, y, turn) {
    const sin = Math.sin(turn), cos = Math.cos(turn);
    return (list, dx, dy, dz, sx, sy, sz, tint) => {
      list.push({ position: [x + dx * cos + dz * sin, y + dy, z - dx * sin + dz * cos], scale: [sx, sy, sz], turn, tint });
    };
  }

  houses.forEach(([x, z, width, depth, height, turn], index) => {
    const place = placeAt(x, z, groundY(x, z) - 0.13, turn);
    const roofTint = roofColors[(index * 7 + 1) % roofColors.length];
    const roofHeight = width * (0.25 + 0.033 * (index % 3));
    place(walls, 0, height * 0.5, 0, width, height, depth, wallColors[(index * 3 + 1) % wallColors.length]);
    place(trim, 0, height - 0.05, 0, width + .22, .11, depth + .18, 0x4e526a);
    place(roofs, 0, height, 0, width + 0.35, roofHeight, depth + 0.33, roofTint);
    place(trim, width * .25, height + roofHeight * .58, -depth * .14, .54, 1.18, .61, 0x555271);
    place(trim, width * .25, height + roofHeight * .58 + .54, -depth * .14, .67, .14, .70, 0x434563);
    const facade = depth * .5 + .025;
    place(trim, width * .1, 1.05, facade, 1.01, 2.09, .18, 0x373e52);
    place(walls, width * .1, .11, facade + .13, 1.2, .19, .48, 0x67728a);
    addWindow(place, -width * .25, height * .75, facade, glowColors[index % glowColors.length]);
    addWindow(place, width * .26, height * .75, facade, index % 4 === 0 ? 0 : glowColors[(index + 2) % glowColors.length]);
    if (index % 3 !== 1) addWindow(place, -width * .29, 1.66, facade, index % 2 ? 0 : 0xe39255);

    // Side windows use another local frame so their trim projects outward from the wall.
    const side = placeAt(x + Math.cos(turn) * width / 2, z - Math.sin(turn) * width / 2, groundY(x, z) - 0.13, turn + Math.PI / 2);
    addWindow(side, 0, height * .61, 0.02, index % 2 ? glowColors[(index + 1) % glowColors.length] : 0);
  });

  const churchX = 6.0, churchZ = -56.8, foundation = groundY(churchX, churchZ) - 0.15;
  const church = placeAt(churchX, churchZ, foundation, 0.025);
  church(walls, 0, 2.84, -5.9, 7.4, 5.68, 10.9, 0x737997);
  church(roofs, 0, 5.68, -5.92, 7.69, 2.74, 11.18, 0x424c77);
  church(trim, 0, 5.44, -5.9, 7.48, .10, 10.95, 0x5b6383);
  church(walls, 0, 5.35, 0, 2.58, 10.7, 2.7, 0x737a99);
  for (const y of [4.9, 8.2, 10.55]) {
    church(trim, 0, y, 0, 2.76, .14, 2.9, 0x4f587e);
  }
  church(trim, 0, 1.27, 1.38, 1.16, 2.48, .19, 0x37415d);
  church(walls, 0, .10, 1.63, 1.78, .17, .54, 0x737f95);
  addWindow(church, 0, 9.35, 1.35, 0xda9b55, true);
  addWindow(church, 0, 6.0, 1.35, 0xefb368, true);
  const eastFace = placeAt(churchX + 1.31, churchZ, foundation, Math.PI / 2 + 0.025);
  addWindow(eastFace, 0, 9.35, 0, 0xd7965c, true);
  addWindow(eastFace, 0, 6.0, 0, 0xefb368, true);
  const naveSide = placeAt(churchX + 3.71, churchZ - 5.9, foundation, Math.PI / 2 + 0.025);
  addWindow(naveSide, -3.15, 3.6, 0, 0xc5875b, true);
  addWindow(naveSide, 0, 3.6, 0, 0xe1a36d, true);
  addWindow(naveSide, 3.15, 3.6, 0, 0xd79a5c, true);
  church(spires, 0, 12.945, 0, 3.69, 4.62, 3.69, 0x3c476b);

  const solid = new THREE.MeshLambertMaterial();
  const box = new THREE.BoxGeometry(1, 1, 1);
  instanceBatch(scene, 'Village walls', box, solid, walls);
  instanceBatch(scene, 'Village window frames and doors', box, solid, trim);
  instanceBatch(scene, 'Warm window panes', box, new THREE.MeshBasicMaterial(), panes);
  instanceBatch(scene, 'Village roofs', gableRoof(), solid, roofs);
  instanceBatch(scene, 'Pointed church steeple', new THREE.ConeGeometry(0.5, 1, 4).rotateY(Math.PI / 4), solid, spires);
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

function addScrub(scene) {
  const shrubs = [], stones = [];
  const rocks = [0x51536b, 0x414b62, 0x57627a, 0x3f475d];
  const leaves = [0x263b46, 0x304954, 0x3b505b, 0x485268];
  const clusters = [
    [-4.0, 11, 7, 2.5], [4.8, 10.4, 8, 3.5], [-9, 0, 16, 6], [8, -9, 15, 6],
    [-16, -23, 14, 5], [19, -26, 12, 6], [-31, -37, 9, 8], [35, -53, 13, 10],
    [-17, 34, 19, 12], [21, 30, 19, 10], [-35, 13, 13, 10],
  ];
  clusters.forEach(([originX, originZ, count, spread], group) => {
    for (let index = 0; index < count; index += 1) {
      const angle = (index * 2.399963 + group * .81) % TAU;
      const radius = spread * Math.sqrt(index / count);
      const x = originX + radius * Math.cos(angle);
      const z = originZ + radius * Math.sin(angle) * 1.4;
      if (Math.abs(x - roadX(z)) < 2.0) continue;
      const y = groundY(x, z);
      const scale = .15 + .53 * (.5 + .5 * Math.sin(index * 9.32 + group * 4.12));
      const palette = (index + 2 * group) % 4;
      if ((index + group) % 3) {
        shrubs.push({ position: [x, y + .26 * scale, z], scale: [1.34 * scale, .82 * scale, scale], turn: angle, tint: leaves[palette] });
      } else {
        stones.push({ position: [x, y + .06 * scale, z], scale: [scale, .42 * scale, .71 * scale], turn: angle, tint: rocks[palette] });
      }
    }
  });

  const facets = new THREE.MeshLambertMaterial({ flatShading: true });
  instanceBatch(scene, 'Scrub and field cover proxies', new THREE.IcosahedronGeometry(1, 0), facets, shrubs);
  instanceBatch(scene, 'Loose stone proxies', new THREE.DodecahedronGeometry(1, 0), facets, stones);
}

export function createProxyScene(scene) {
  scene.fog = new THREE.FogExp2(0x3a4d76, 0.0051);
  const moonlight = new THREE.DirectionalLight(0xc0d2ff, 1.65);
  moonlight.name = 'Cool moonlight';
  moonlight.position.set(38, 46, -25);
  const fill = new THREE.DirectionalLight(0xb7c7f5, 0.44);
  fill.position.set(-8, 8, 21);
  scene.add(new THREE.HemisphereLight(0xa8b9f4, 0x6b5d82, 1.96), moonlight, fill);

  addGround(scene);
  addPath(scene);
  addRidges(scene);
  addVillage(scene);
  addCypress(scene, -4.82, 3.0, 11.76, 2.05, 0.35, 'Foreground cypress');
  addCypress(scene, -21.8, -31.5, 5.70, .70, 1.68, 'West cypress');
  addCypress(scene, 24.0, -28.8, 5.82, .74, 4.82, 'East cypress');
  addCypress(scene, 10.3, -60.6, 4.85, .60, 2.31, 'Churchyard cypress');
  addScrub(scene);
  return scene;
}
