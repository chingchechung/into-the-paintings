import * as THREE from 'three';
import { groundY } from './terrain.js';
import { environmentLayout, fieldWalls, foregroundCypress } from './landscape-layout.js';
import { createPlantLibrary } from './plant-geometry.js';
import { foregroundCypressUrl, loadForegroundTree } from './foreground-tree.js';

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
  return mesh;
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

function addCypress(scene, x, z, height, breadth, seed, name, motion) {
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
    motion?.attach(leaves, 'proxy');
  });
}

export const landscapeColliders = environmentLayout.colliders;

function addWalls(group) {
  const masonry = [];
  for (const wall of fieldWalls) {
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

function addPlants(group, motion) {
  const library = createPlantLibrary();
  const cells = new Map();
  for (const plant of environmentLayout.plants) {
    // The tree and undergrowth cells are separately frustum-culled without per-plant draws.
    const size = 56;
    const key = `${plant.kind}/${Math.floor(plant.x / size)}/${Math.floor(plant.z / size)}`;
    if (!cells.has(key)) cells.set(key, []);
    cells.get(key).push(plant);
  }
  const chunks = [];
  for (const [key, items] of cells) {
    const { geometry, material } = library[items[0].kind];
    const itemsByDensity = items.toSorted((a, b) => Number(b.low) - Number(a.low));
    const parts = itemsByDensity.map(({ x, y, z, yaw, scale, tone }) => ({
      position: [x, y, z], turn: yaw, scale, tint: tone < .35 ? 0xdddfe2 : tone < .72 ? 0xffffff : 0xeceae1,
    }));
    const mesh = instanceBatch(group, `Plants ${key}`, geometry, material, parts);
    motion?.attach(mesh, items[0].kind);
    chunks.push({ mesh, count: items.length, low: items.filter((item) => item.low).length, triangles: geometry.getAttribute('position').count / 3 });
  }
  return { chunks, materialCount: new Set(Object.values(library).map(({ material }) => material)).size };
}

export function addLandscape(group, motion) {
  const proxy = new THREE.Group();
  proxy.name = 'Foreground cypress fallback';
  const { x, z, height, breadth, id } = foregroundCypress;
  addCypress(proxy, x, z, height, breadth, .35, id, motion);
  group.add(proxy);
  const { chunks, materialCount } = addPlants(group, motion);
  addWalls(group);
  const countBy = (property) => Object.fromEntries([...Map.groupBy(environmentLayout.plants, (plant) => plant[property])]
    .map(([key, items]) => [key, items.length]));
  const categories = { ...countBy('kind'), 'foreground-cypress': 1 };
  const regions = countBy('zone');
  regions.A = (regions.A ?? 0) + 1;
  const cypress = { status: 'proxy', triangles: 1436 };
  let quality = 'review';
  let promise;

  function load() {
    if (promise) return promise;
    cypress.status = 'loading';
    const started = performance.now();
    promise = loadForegroundTree().then(({ scene, triangles }) => {
      scene.name = 'Refined foreground cypress';
      scene.position.set(x, groundY(x, z), z);
      if (motion) scene.traverse((mesh) => {
        if (mesh.isMesh && mesh.material.name === 'Cypress scale foliage') motion.attach(mesh, 'foreground');
      });
      group.add(scene);
      proxy.visible = false;
      Object.assign(cypress, { status: 'detailed', triangles });
    }).catch((error) => {
      cypress.status = 'proxy';
      cypress.reason = error.response?.status ? `HTTP ${error.response.status}` : error.message;
      console.warn(`Foreground cypress: using proxy. ${cypress.reason}`);
    }).finally(() => {
      cypress.elapsedMs = performance.now() - started;
      const resource = performance.getEntriesByName(foregroundCypressUrl.href).at(-1);
      cypress.bodyBytes = resource?.encodedBodySize ?? null;
      cypress.transferBytes = resource?.transferSize ?? null;
    });
    return promise;
  }

  function setQuality(preset) {
    if (quality === preset) return;
    quality = preset;
    for (const { mesh, count, low } of chunks) mesh.count = quality === 'low' ? low : count;
  }

  return { load, setQuality, state: () => ({ cypress: { ...cypress }, vegetation: {
    quality, categories, regions, materialCount, total: environmentLayout.plants.length + 1,
    visible: 1 + chunks.reduce((sum, { mesh }) => sum + mesh.count, 0),
    batches: chunks.filter(({ mesh }) => mesh.count > 0).length,
    triangles: cypress.triangles + chunks.reduce((sum, { mesh, triangles }) => sum + mesh.count * triangles, 0),
    colliders: landscapeColliders.length,
  } }) };
}
