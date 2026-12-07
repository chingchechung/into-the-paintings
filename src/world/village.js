import {
  BoxGeometry, BufferGeometry, Color, ConeGeometry, Float32BufferAttribute,
  InstancedBufferAttribute, InstancedMesh, MeshBasicMaterial, MeshLambertMaterial, Object3D, Shape, ShapeGeometry,
} from 'three';
import { createBuildingMaterials } from './building-materials.js';

const eastFacing = Math.PI / 2;
const westFacing = -Math.PI / 2;

// Coordinates and dimensions are in metres. Local +Z is the front facade.
// Each house row is id, x, z, width, depth, yaw, wall height, roof rise and roof type.
const streetHouses = [
  ['approach-west-house', -18, -16.5, 8.2, 6.7, .45, 5.5, 2.5, 'gable'],
  ['approach-east-house', 17, -18.5, 6.6, 7.6, -.37, 4.0, 2.3, 'hip'],
  ['west-branch-house', -30.0, -41.1, 8.5, 7.4, eastFacing - .17, 5.8, 2.0, 'gable'],
  ['east-branch-house', 30.7, -40.6, 7.5, 7.9, westFacing + .09, 6.4, 2.15, 'hip'],
  ['fork-west-house', -8.1, -39.5, 6.3, 6.9, westFacing + .38, 4.7, 1.65, 'hip'],
  ['fork-east-house', 8.1, -40.3, 5.9, 6.6, eastFacing - .28, 5.25, 2.0, 'gable'],
  ['first-cross-house', -12.1, -58.2, 8.3, 7.1, .13, 6.9, 2.05, 'gable'],
  ['west-lane-house', -30.9, -55.7, 8.8, 7.9, eastFacing + .03, 6.35, 2.3, 'hip'],
  ['east-lane-house', 29.6, -55.0, 7.0, 6.9, westFacing - .17, 5.0, 1.84, 'gable'],
  ['west-mid-house', -30.5, -69.5, 8.4, 6.8, eastFacing - .09, 5.7, 2.05, 'gable'],
  ['east-mid-house', 30.9, -69.0, 9.1, 8.3, westFacing + .06, 6.9, 2.1, 'hip'],
  ['forecourt-house', -12.6, -71.1, 7.7, 7.5, westFacing + .13, 5.35, 1.85, 'hip'],
  ['second-cross-house', -11.9, -90.8, 8.0, 6.8, -.12, 6.5, 2.35, 'gable'],
  ['cross-east-house', 11.1, -90.1, 7.9, 7.2, .15, 6.0, 2.10, 'hip'],
  ['west-end-house', -30.9, -92.2, 8.4, 7.3, eastFacing + .18, 5.35, 1.8, 'hip'],
  ['east-end-house', 31.3, -92, 9.0, 7.8, westFacing - .06, 6.4, 2.2, 'gable'],
  ['west-far-house', -30.3, -104.9, 7.0, 6.9, eastFacing - .14, 4.95, 1.8, 'gable'],
  ['east-far-house', 30.7, -106.5, 7.4, 7.05, westFacing + .15, 4.6, 1.95, 'hip'],
];

const backgroundHouses = [
  ['west-back-1', -42.6, -50.0, 8.0, 6.2, -.16, 5.5, 1.9, 'hip'],
  ['west-back-2', -44.9, -64.8, 7.3, 7.1, .26, 6.2, 2.1, 'gable'],
  ['west-back-3', -41.8, -81.5, 7.4, 8.0, .34, 5.7, 2.25, 'gable'],
  ['west-back-4', -43.6, -96.7, 8.1, 7.3, -.39, 4.8, 1.9, 'hip'],
  ['east-back-1', 50, -40, 7.5, 8.0, .28, 6.2, 2.4, 'gable'],
  ['east-back-2', 49.5, -56, 8.7, 7.6, -.23, 5.25, 2.3, 'hip'],
  ['east-back-3', 41.4, -80.5, 7.3, 7.7, .47, 6.3, 1.9, 'gable'],
  ['east-back-4', 44.2, -96.1, 7.6, 7.3, -.35, 4.85, 1.65, 'hip'],
  ['ridge-back-1', -10.6, -103.6, 6.9, 6.9, -.06, 5.3, 2.0, 'gable'],
  ['ridge-back-2', 4.4, -106.9, 8.1, 7.0, .32, 5.6, 2.25, 'hip'],
  ['ridge-back-3', 15.5, -117.3, 6.5, 6.2, -.27, 4.65, 2.05, 'gable'],
  ['ridge-back-4', -29.0, -118.7, 6.9, 6.6, .07, 4.65, 1.8, 'hip'],
];

const replacementIds = new Set(['west-branch-house', 'east-branch-house', 'first-cross-house', 'second-cross-house']);

function houseAnchor([id, x, z, width, depth, yaw, wallHeight, roofRise, roof], kind) {
  return { id, x, z, width, depth, yaw, wallHeight, roofRise, roof, kind, replacementCandidate: replacementIds.has(id) };
}

export const buildingAnchors = [
  { id: 'church', x: 12, z: -64, width: 8.8, depth: 14, yaw: -.035, wallHeight: 7.0, roofRise: 2.6, roof: 'gable', towerHeight: 13.3, spireHeight: 7.0, kind: 'church', replacementCandidate: true },
  ...streetHouses.map((row) => houseAnchor(row, 'house')),
  ...backgroundHouses.map((row) => houseAnchor(row, 'background')),
];

export const buildingColliders = buildingAnchors.map(({ id, x, z, width, depth, yaw }) => ({
  id, x, z, halfWidth: width / 2, halfDepth: depth / 2, yaw,
}));

const walls = [0x6f7088, 0x887b88, 0x687c87, 0x887d72, 0x757895, 0x7d747d, 0x6f7781];
const roofTints = [0x514953, 0x625366, 0x444b68, 0x5f4b58, 0x484f65, 0x67555a];
const lightTints = [0xf5aa5a, 0xf1ba70, 0xe1a66c, 0xffcc7e];
const trimStone = 0x71758b;
const darkTimber = 0x35384c;
const wallFinishes = ['plaster', 'plaster_weathered', 'plaster_ochre', 'limestone', 'plaster_weathered', 'plaster'];
const shutterFinishes = ['shutter', 'shutter_blue', 'shutter_oxblood', 'shutter_charcoal'];
const wallShades = [0xf4f0ec, 0xe6eaee, 0xfffbf0, 0xede8e7, 0xf5f6fa];
const tileShades = [0xf6eee8, 0xe5dfdc, 0xf2dbc9, 0xe0d9da, 0xfff2df, 0xf0e6e8];

function surfacesFor(index) {
  return { wall: wallFinishes[index % wallFinishes.length], roof: 'roof_tile', shutter: shutterFinishes[index % shutterFinishes.length] };
}

function addMetricAxes(geometry, u, v) {
  geometry.setAttribute('buildingU', new Float32BufferAttribute(u, 3));
  geometry.setAttribute('buildingV', new Float32BufferAttribute(v, 3));
  // The node material aliases this input when replacing the default UV attribute.
  geometry.setAttribute('buildingUv', geometry.getAttribute('uv'));
  return geometry;
}

function metricBox() {
  const geometry = new BoxGeometry(1, 1, 1);
  const normals = geometry.getAttribute('normal');
  const u = [];
  const v = [];
  for (let i = 0; i < normals.count; i += 1) {
    u.push(...(normals.getX(i) ? [0, 0, 1] : [1, 0, 0]));
    v.push(...(normals.getY(i) ? [0, 0, 1] : [0, 1, 0]));
  }
  return addMetricAxes(geometry, u, v);
}

function roofGeometry(ridgeEnd, metric = false) {
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute([
    -.5, 0, -.5,  .5, 0, -.5,  -.5, 0, .5,  .5, 0, .5,  0, 1, -ridgeEnd,  0, 1, ridgeEnd,
  ], 3));
  geometry.setIndex([
    0, 4, 1, 2, 3, 5,
    0, 2, 5, 0, 5, 4,
    4, 5, 1, 5, 3, 1,
    0, 1, 3, 0, 3, 2,
  ]);
  const faces = geometry.toNonIndexed();
  faces.computeVertexNormals();
  if (!metric) return faces;

  const positions = faces.getAttribute('position');
  const normals = faces.getAttribute('normal');
  const uv = [];
  const u = [];
  const v = [];
  for (let i = 0; i < positions.count; i += 1) {
    const x = positions.getX(i);
    const y = positions.getY(i);
    const z = positions.getZ(i);
    const nx = normals.getX(i);
    const nz = normals.getZ(i);
    if (nx) {
      uv.push(.5 - Math.sign(nx) * z, y);
      u.push(0, 0, 1);
      v.push(.5, 1, 0);
    } else if (nz) {
      uv.push(.5 + Math.sign(nz) * x, y);
      u.push(1, 0, 0);
      v.push(0, 1, .5 - ridgeEnd);
    } else {
      uv.push(.5 + x, .5 + z);
      u.push(1, 0, 0);
      v.push(0, 0, 1);
    }
  }
  faces.setAttribute('uv', new Float32BufferAttribute(uv, 2));
  return addMetricAxes(faces, u, v);
}

function archedDoorGeometry() {
  const arch = new Shape();
  arch.moveTo(-.5, 0);
  arch.lineTo(.5, 0);
  arch.lineTo(.5, .76);
  arch.quadraticCurveTo(.5, 1, 0, 1);
  arch.quadraticCurveTo(-.5, 1, -.5, .76);
  arch.closePath();
  return new ShapeGeometry(arch, 4);
}

function addBatch(group, name, geometry, material, records, role) {
  let size;
  if (role && geometry.hasAttribute('buildingU')) {
    const batchGeometry = new BufferGeometry();
    batchGeometry.setIndex(geometry.index);
    Object.entries(geometry.attributes).forEach(([name, attribute]) => batchGeometry.setAttribute(name, attribute));
    size = new InstancedBufferAttribute(new Float32Array(records.length * 3), 3);
    batchGeometry.setAttribute('buildingSize', size);
    geometry = batchGeometry;
  }
  const mesh = new InstancedMesh(geometry, material, records.length);
  mesh.name = name;
  const transform = new Object3D();
  const color = new Color();
  function showProxies(excluded) {
    let index = 0;
    for (const { anchorId, x, y, z, yaw, scale, tint } of records) {
      if (excluded.has(anchorId)) continue;
      transform.position.set(x, y, z);
      transform.rotation.y = yaw;
      transform.scale.set(...scale);
      transform.updateMatrix();
      mesh.setMatrixAt(index, transform.matrix);
      const applyTint = !role || role === 'roof_tile' || wallFinishes.includes(role);
      mesh.setColorAt(index, color.setHex(applyTint ? tint : 0xffffff));
      size?.setXYZ(index, ...scale);
      index += 1;
    }
    mesh.count = index;
    mesh.visible = index > 0;
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    if (size) size.needsUpdate = true;
    mesh.computeBoundingSphere();
    mesh.userData.proxyIds = [...new Set(records.filter((part) => !excluded.has(part.anchorId)).map((part) => part.anchorId))];
  }
  showProxies(new Set());
  group.add(mesh);
  return { mesh, showProxies };
}

function footprintPosition(anchor, dx, dz) {
  const { x, z, yaw } = anchor;
  const cos = Math.cos(yaw);
  const sin = Math.sin(yaw);
  return [x + dx * cos + dz * sin, z - dx * sin + dz * cos];
}

export function buildingFoundation(anchor, groundY) {
  const { width, depth } = anchor;
  const heights = [-.5, 0, .5].flatMap((u) => [-.5, 0, .5].map((v) =>
    groundY(...footprintPosition(anchor, u * width, v * depth))));
  return { bottom: Math.min(...heights) - .21, top: Math.max(...heights) + .12 };
}

function placeParts(anchor, groundY, solids) {
  const { id: anchorId, yaw, width, depth } = anchor;
  const { bottom: footingBottom, top: base } = buildingFoundation(anchor, groundY);

  const add = (list, dx, dy, dz, sx, sy, sz, tint, turn = 0, role) => {
    const [worldX, worldZ] = footprintPosition(anchor, dx, dz);
    list.push({ anchorId, x: worldX, y: base + dy, z: worldZ, yaw: yaw + turn, scale: [sx, sy, sz], tint, role });
  };
  add(solids, 0, (footingBottom - base) / 2, 0, width, base - footingBottom, depth, anchor.replacementCandidate ? 0x666979 : 0xf0eeea, 0, 'limestone');
  return add;
}

function face(add, faceX, faceZ, yaw = 0) {
  const cos = Math.cos(yaw);
  const sin = Math.sin(yaw);
  return (list, offset, y, projection, width, height, thickness, tint, role) => add(
    list, faceX + offset * cos + projection * sin, y, faceZ - offset * sin + projection * cos,
    width, height, thickness, tint, yaw, role,
  );
}

function addWindow(parts, wall, x, y, width, height, light, shutters = false, shutterRole = 'shutter') {
  wall(parts.solids, x, y, .029, width + .13, height + .12, .076, darkTimber, 'timber');
  wall(light ? parts.panes : parts.solids, x, y, .075, width, height, .025, light || 0x535b72, light ? 'glow' : 'glass');
  wall(parts.solids, x, y, .095, .045, height, .022, darkTimber, 'dark');
  wall(parts.solids, x, y - height * .13, .096, width, .045, .022, darkTimber, 'dark');
  wall(parts.solids, x, y - height / 2 - .09, .074, width + .23, .079, .18, trimStone, 'stone_trim');
  if (shutters) {
    const side = width * .69;
    wall(parts.solids, x - side, y, .035, width * .36, height + .065, .068, 0x4a565f, shutterRole);
    wall(parts.solids, x + side, y, .035, width * .36, height + .065, .068, 0x525764, shutterRole);
  }
}

function addHouse(parts, anchor, index, groundY) {
  const { width, depth, wallHeight, roofRise, roof, kind } = anchor;
  const add = placeParts(anchor, groundY, parts.solids);
  const simpler = kind === 'background';
  const wallPalette = anchor.replacementCandidate ? walls : wallShades;
  const roofPalette = anchor.replacementCandidate ? roofTints : tileShades;
  const wallTint = wallPalette[index % wallPalette.length];
  const roofTint = roofPalette[(index * 5 + 2) % roofPalette.length];
  const surfaces = surfacesFor(index);
  const roofPieces = roof === 'hip' ? parts.hips : parts.gables;
  const front = face(add, 0, depth / 2);
  const side = face(add, width / 2, 0, eastFacing);
  const streetWindow = lightTints[index % lightTints.length];
  const spareWindow = lightTints[(index + 2) % lightTints.length];
  const doorX = (index % 2 ? .13 : -.13) * width;

  add(parts.solids, 0, wallHeight / 2, 0, width, wallHeight, depth, wallTint, 0, surfaces.wall);
  add(roofPieces, 0, wallHeight, 0, width + .36, roofRise, depth + .33, roofTint, 0, surfaces.roof);
  add(parts.solids, 0, wallHeight - .045, 0, width + .25, .13, depth + .22, roofTint, 0, surfaces.roof);
  addWindow(parts, front, -width * .24, wallHeight * .77, .64, .94, streetWindow, !simpler && width > 7.9, surfaces.shutter);
  addWindow(parts, side, depth * .11, wallHeight * .7, .60, .94, spareWindow);

  if (!simpler) {
    front(parts.solids, doorX, 1.15, .039, 1.21, 2.30, .08, trimStone, 'stone_trim');
    front(parts.solids, doorX, 1.075, .086, .98, 2.15, .027, darkTimber, 'timber');
    addWindow(parts, front, width * .24, wallHeight * .77, .62, .91, index % 5 ? spareWindow : 0);
    if (wallHeight > 4.5) {
      addWindow(parts, front, -doorX * 2.05, 1.67, .60, .89, index % 3 ? 0 : spareWindow, index % 4 === 0, surfaces.shutter);
    }
    add(parts.solids, width * .22, wallHeight + roofRise * .61, -depth * .15, .6, 1.26, .64, wallTint, 0, surfaces.wall);
    add(parts.solids, width * .22, wallHeight + roofRise * .61 + .63, -depth * .15, .73, .13, .77, roofTint, 0, surfaces.roof);
  }
}

function addChurch(parts, anchor, groundY) {
  const { width, depth, wallHeight, roofRise, towerHeight, spireHeight } = anchor;
  const add = placeParts(anchor, groundY, parts.solids);
  const towerWidth = 2.86;
  const towerDepth = 2.92;
  const towerZ = (depth - towerDepth) / 2;
  const wallTint = 0x848699;
  const bandTint = 0x656b83;
  const roofTint = 0x454d70;

  add(parts.solids, 0, wallHeight * .5, 0, width, wallHeight, depth, wallTint);
  add(parts.gables, 0, wallHeight, 0, width + .38, roofRise, depth + .37, roofTint);
  add(parts.solids, 0, wallHeight - .18, 0, width + .18, .13, depth + .15, bandTint);
  // The tower rises from the front wall. The nave defines the ground collider.
  add(parts.solids, 0, (towerHeight + wallHeight) / 2, towerZ, towerWidth, towerHeight - wallHeight, towerDepth, wallTint);
  for (const level of [7.15, 10.3, towerHeight - .13]) {
    add(parts.solids, 0, level, towerZ, towerWidth + .21, .17, towerDepth + .21, bandTint);
  }
  add(parts.spires, 0, towerHeight + spireHeight * .5 - .1, towerZ, 4.21, spireHeight, 4.21, roofTint);

  const front = face(add, 0, depth / 2);
  const towerSide = face(add, towerWidth * .5, towerZ, eastFacing);
  front(parts.arches, 0, .06, .091, 1.87, 2.9, 1, bandTint);
  front(parts.arches, 0, .06, .104, 1.49, 2.66, 1, darkTimber);
  addWindow(parts, front, 0, 9.95, .47, .49, 0xebac64);
  addWindow(parts, front, 0, 11.65, .52, 1.38, 0xf2bb70);
  addWindow(parts, towerSide, 0, 11.65, .52, 1.38, 0xe6a864);

  for (const facing of [eastFacing, westFacing]) {
    const naveSide = face(add, Math.sign(facing) * width * .5, 0, facing);
    for (const offset of [-4.12, -.6, 2.95]) {
      addWindow(parts, naveSide, offset, 3.72, .71, 1.8, 0xe4a970);
    }
  }
}

export function addVillage(group, groundY) {
  const proxies = { solids: [], panes: [], gables: [], hips: [], spires: [], arches: [] };
  const houses = { solids: [], panes: [], gables: [], hips: [] };
  const finishes = [];
  buildingAnchors.forEach((anchor, index) => {
    if (anchor.kind === 'church') addChurch(proxies, anchor, groundY);
    else if (anchor.replacementCandidate) addHouse(proxies, anchor, index, groundY);
    else {
      addHouse(houses, anchor, index, groundY);
      finishes.push(surfacesFor(index));
    }
  });

  const masonry = new MeshLambertMaterial();
  const box = new BoxGeometry(1, 1, 1);
  const batches = [
    addBatch(group, 'Village masonry and trim', box, masonry, proxies.solids),
    addBatch(group, 'Warm village windows', box, new MeshBasicMaterial(), proxies.panes),
    addBatch(group, 'Gabled village roofs', roofGeometry(.5), masonry, proxies.gables),
    addBatch(group, 'Hipped village roofs', roofGeometry(.23), masonry, proxies.hips),
    addBatch(group, 'Church portal', archedDoorGeometry(), masonry, proxies.arches),
    addBatch(group, 'Pointed church steeple', new ConeGeometry(.5, 1, 4).rotateY(Math.PI / 4), masonry, proxies.spires),
  ];

  const materials = createBuildingMaterials(finishes);
  const texturedBox = metricBox();
  const geometries = { solids: texturedBox, panes: texturedBox, gables: roofGeometry(.5, true), hips: roofGeometry(.23, true) };
  for (const [shape, records] of Object.entries(houses)) {
    for (const [role, parts] of Map.groupBy(records, ({ role }) => role)) {
      const { mesh } = addBatch(group, `Village ${shape} · ${role}`, geometries[shape], masonry, parts, role);
      materials.bind(role, mesh);
    }
  }

  const excluded = new Set();
  function hideProxy(id) {
    excluded.add(id);
    for (const { showProxies } of batches) showProxies(excluded);
  }
  return { hideProxy, materials };
}
