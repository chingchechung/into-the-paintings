import {
  BoxGeometry, BufferGeometry, CatmullRomCurve3, Color, CylinderGeometry, Float32BufferAttribute, InstancedMesh,
  MeshBasicMaterial, MeshStandardMaterial, Object3D, TubeGeometry, Vector3,
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { buildingAnchors, buildingFoundation } from './village.js';
import { groundY } from './terrain.js';

// Local +Z is the facade normal. Every base is above the pedestrian clearance band.
const mounts = [
  ['approach-west-house', 1.18, 2.79, true],
  ['fork-west-house', -1.32, 2.80, false],
  ['west-branch-house', 1.67, 2.81, true],
  ['east-branch-house', -1.64, 2.83, true],
  ['first-cross-house', 1.92, 2.90, false],
  ['church', 1.63, 3.02, true],
  ['cross-east-house', -1.12, 2.77, true],
];

function worldPosition(id, offset, height, extension) {
  const anchor = buildingAnchors.find((building) => building.id === id);
  const { x, z, depth, yaw } = anchor;
  const front = depth / 2 + extension;
  return [x + Math.cos(yaw) * offset + Math.sin(yaw) * front,
    buildingFoundation(anchor, groundY).top + height,
    z - Math.sin(yaw) * offset + Math.cos(yaw) * front];
}

export const lanternPlacements = Object.freeze(mounts.map(([id, offset, height, illuminate]) => Object.freeze({
  id, offset, height, illuminate,
  yaw: buildingAnchors.find((anchor) => anchor.id === id).yaw,
  position: Object.freeze(worldPosition(id, offset, height, 0.015)),
  // Stand the source slightly forward and below the brightest part of the panel.
  source: Object.freeze(worldPosition(id, offset, height - .18, .81)),
})));

const windowHouse = buildingAnchors.find(({ id }) => id === 'east-lane-house');
export const windowLightPosition = Object.freeze(worldPosition(windowHouse.id, -windowHouse.width * .13 * 2.05, 1.51, .68));

function box(w, h, d, x, y, z) {
  return new BoxGeometry(w, h, d).translate(x, y, z);
}

function square(top, bottom, height, y, z = .39) {
  return new CylinderGeometry(top * Math.SQRT2, bottom * Math.SQRT2, height, 4, 1)
    .rotateY(Math.PI / 4).translate(0, y, z);
}

export function createLanternModel() {
  const iron = [
    box(.115, .36, .080, 0, -.15, 0),
    square(.129, .108, .035, -.187), square(.153, .136, .024, .170),
    square(.066, .167, .098, .227),
    new CylinderGeometry(.026, .038, .058, 6).translate(0, .301, .39),
    new CylinderGeometry(.012, .025, .06, 6).translate(0, .354, .39),
    new TubeGeometry(new CatmullRomCurve3([
      new Vector3(0, -.26, .02), new Vector3(0, -.355, .15), new Vector3(0, -.391, .27),
      new Vector3(0, -.332, .36), new Vector3(0, -.205, .39),
    ]), 10, .019, 6, false),
  ];
  const lower = -.177;
  const upper = .170;
  for (const x of [-1, 1]) for (const z of [-1, 1]) {
    const bottom = new Vector3(x * .111, lower, .39 + z * .111);
    const top = new Vector3(x * .145, upper, .39 + z * .145);
    const axis = top.clone().sub(bottom);
    const rail = new CylinderGeometry(.012, .013, axis.length(), 5);
    rail.applyQuaternion(new Object3D().quaternion.setFromUnitVectors(new Vector3(0, 1, 0), axis.normalize()));
    rail.translate(...bottom.lerp(top, .5).toArray());
    iron.push(rail);
  }
  const frame = mergeGeometries(iron);
  iron.forEach((part) => part.dispose());
  const pane = new BufferGeometry();
  // Four matte glass faces with a graded central flame. Geometry is fully opaque.
  const positions = [];
  const colors = [];
  const edge = new Color(0xb67743);
  const core = new Color(0xffdd9f);
  const haze = new Color(0xd89856);
  const add = ([x, y, z], color) => { positions.push(x, y, z); colors.push(color.r, color.g, color.b); };
  const sides = [[1, 0], [0, 1], [-1, 0], [0, -1]];
  for (const [nx, nz] of sides) {
    const face = (u, v) => {
      const extent = .110 + .034 * v;
      return [nx * extent + nz * u * extent, -.172 + .342 * v, .39 + nz * extent - nx * u * extent];
    };
    const levels = [0, .29, .50, .70, 1];
    const across = [-1, -.36, 0, .36, 1];
    const glow = (col, row) => {
      if (col === 0 || col === 4 || row === 0 || row === 4) return edge;
      if (col === 2 && (row === 1 || row === 2)) return core;
      return haze;
    };
    for (let row = 0; row < 4; row += 1) for (let col = 0; col < 4; col += 1) {
      for (const [dx, dy] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]) {
        add(face(across[col + dx], levels[row + dy]), glow(col + dx, row + dy));
      }
    }
  }
  pane.setAttribute('position', new Float32BufferAttribute(positions, 3));
  pane.setAttribute('color', new Float32BufferAttribute(colors, 3));
  pane.computeBoundingSphere();
  pane.computeBoundingBox();
  frame.computeBoundingBox();
  const ironMaterial = new MeshStandardMaterial({ color: 0x40383b, roughness: .72, metalness: .24 });
  const glassMaterial = new MeshBasicMaterial({ vertexColors: true });
  return { frame, pane, ironMaterial, glassMaterial };
}

export function addLanterns(group) {
  const { frame, pane, ironMaterial, glassMaterial } = createLanternModel();
  const glass = new InstancedMesh(pane, glassMaterial, lanternPlacements.length);
  const iron = new InstancedMesh(frame, ironMaterial, lanternPlacements.length);
  glass.name = 'Village lantern panes';
  iron.name = 'Village lantern frames';
  const transform = new Object3D();
  lanternPlacements.forEach(({ position, yaw }, index) => {
    transform.position.set(...position);
    transform.rotation.y = yaw;
    transform.updateMatrix();
    glass.setMatrixAt(index, transform.matrix);
    iron.setMatrixAt(index, transform.matrix);
  });
  glass.computeBoundingSphere();
  iron.computeBoundingSphere();
  group.add(iron, glass);
  const triangles = lanternPlacements.length * (frame.index.count + pane.attributes.position.count) / 3;
  return {
    triangles,
    setVisible(visible) { iron.visible = glass.visible = visible; },
    setGlow(value) { glassMaterial.color.setRGB(value, value * .984, value * .965); },
  };
}
