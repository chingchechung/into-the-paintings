import {
  BoxGeometry, BufferGeometry, Color, CylinderGeometry, Float32BufferAttribute, Group, IcosahedronGeometry,
  InstancedMesh, MeshLambertMaterial, Object3D,
} from 'three';

function roofProfile() {
  const geometry = new BufferGeometry();
  const points = [[-.5, .05], [-.38, .09], [-.24, .33], [0, 1], [.24, .33], [.38, .09], [.5, .05]];
  const positions = [];
  const triangle = (...vertices) => positions.push(...vertices.flat());
  for (let i = 1; i < points.length; i += 1) {
    const [za, ya] = points[i - 1], [zb, yb] = points[i];
    const a = [-.5, ya, za], b = [.5, ya, za], c = [-.5, yb, zb], d = [.5, yb, zb];
    triangle(a, c, b);
    triangle(b, c, d);
    triangle(a, [-.5, 0, za], c);
    triangle(c, [-.5, 0, za], [-.5, 0, zb]);
    triangle(b, d, [.5, 0, za]);
    triangle(d, [.5, 0, zb], [.5, 0, za]);
  }
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
  geometry.computeVertexNormals();
  return geometry;
}

const geometry = {
  box: new BoxGeometry(1, 1, 1),
  roof: roofProfile(),
  column: new CylinderGeometry(.43, .5, 1, 8),
  crown: new IcosahedronGeometry(.5, 1),
};
const material = new MeshLambertMaterial();

export function createProxyBatch() {
  const entries = new Map();
  let owner = null;
  const pose = new Object3D();
  const color = new Color();
  function place(kind, x, y, z, w, h, d, tint, yaw) {
    if (!entries.has(kind)) entries.set(kind, []);
    entries.get(kind).push([x, y, z, w, h, d, tint, yaw, owner]);
  }
  const box = (x, y, z, w, h, d, tint, yaw = 0) => place('box', x, y, z, w, h, d, tint, yaw);
  const roof = (x, y, z, w, h, d, tint, yaw = 0) => place('roof', x, y, z, w, h, d, tint, yaw);
  const column = (x, y, z, w, h, tint) => place('column', x, y, z, w, h, w, tint, 0);
  const crown = (x, y, z, w, h, d, tint, yaw = 0) => place('crown', x, y, z, w, h, d, tint, yaw);
  function building(x, y, z, w, h, d, { wall = 0xd5bf94, tile = 0x465955, timber = 0x734734, yaw = 0 } = {}) {
    const xAt = (a, b) => x + Math.cos(yaw) * a + Math.sin(yaw) * b;
    const zAt = (a, b) => z - Math.sin(yaw) * a + Math.cos(yaw) * b;
    box(x, y + .14, z, w + .25, .28, d + .25, 0x9c937c, yaw);
    box(x, y + h / 2, z, w, h, d, wall, yaw);
    roof(x, y + h, z, w + 1, 1.0 + h * .19, d + 1.14, tile, yaw);
    for (const side of [-1, 1]) {
      const face = side * (d / 2 + .02);
      box(xAt(0, face), y + h * .48, zAt(0, face), w * .80, h * .45, .08, 0x4b392c, yaw);
      box(xAt(0, face), y + h * .94, zAt(0, face), w + .33, .15, .22, timber, yaw);
      for (const a of [-.48, -.28, 0, .28, .48]) {
        box(xAt(w * a, face), y + h * .52, zAt(w * a, face), .15, h * .9, .17, timber, yaw);
      }
    }
  }
  function tree(x, y, z, h, foliage = 0x738557) {
    column(x, y + h * .35, z, h * .075, h * .70, 0x766449);
    crown(x, y + h * .76, z, h * .72, h * .66, h * .66, foliage, .65);
    crown(x + h * .18, y + h * .65, z + h * .14, h * .50, h * .48, h * .48, foliage, 1.3);
  }
  function finish(name) {
    const group = new Group();
    group.name = name;
    for (const [kind, rows] of entries) {
      const batch = new InstancedMesh(geometry[kind], material, rows.length);
      for (const [index, [x, y, z, w, h, d, tint, yaw]] of rows.entries()) {
        pose.position.set(x, y, z);
        pose.scale.set(w, h, d);
        pose.rotation.set(0, yaw, 0);
        pose.updateMatrix();
        batch.setMatrixAt(index, pose.matrix);
        batch.setColorAt(index, color.set(tint));
      }
      batch.instanceMatrix.needsUpdate = true;
      batch.computeBoundingSphere();
      if (rows.some(row=>row[8])) batch.userData.owners = rows.map(row=>row[8]);
      group.add(batch);
    }
    return group;
  }
  return { tag(id) { owner = id; }, box, column, crown, roof, building, tree, finish };
}
