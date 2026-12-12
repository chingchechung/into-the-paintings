import {
  BoxGeometry, BufferGeometry, Color, DoubleSide, Float32BufferAttribute, Group, Mesh, MeshLambertMaterial,
  PlaneGeometry, Quaternion, Vector3,
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const bridgeDimensions = Object.freeze({
  halfWidth: 4.3, halfLength: 21, halfOpening: 10, waterHalfWidth: 13, aisleWidth: 3.6,
});

export function deckHeight(z) {
  const distance = Math.min(1, Math.abs(z) / bridgeDimensions.halfLength);
  return 1.2 + 2.625 * (1 + Math.cos(Math.PI * distance));
}

export function archClearance(z) {
  return Math.abs(z) < bridgeDimensions.halfOpening
    ? -.5 + 5.8 * Math.sqrt(1 - (z / bridgeDimensions.halfOpening) ** 2) : -.5;
}

export const bridgeApproachObstacles = Object.freeze([
  { x: 0, z: 17.05, halfWidth: 4.55, halfDepth: 4.15, yaw: 0 },
]);

function bridgeBody() {
  const { halfLength, halfWidth, halfOpening } = bridgeDimensions;
  const positions = [];
  const colors = [];
  const indices = [];
  const tint = new Color();
  const stations = [-halfLength, -17, -14, -12];
  // Angular subdivisions preserve the steep springing lines at both ends of the opening.
  for (let i = 0; i <= 36; i += 1) stations.push(halfOpening * Math.sin(-Math.PI / 2 + i * Math.PI / 36));
  stations.push(12, 14, 17, halfLength);
  for (let i = 1; i < stations.length; i += 1) {
    const a = stations[i - 1];
    const b = stations[i];
    const rail = [
      [-halfWidth, archClearance(a), a], [halfWidth, archClearance(a), a],
      [halfWidth, deckHeight(a), a], [-halfWidth, deckHeight(a), a],
    ];
    const next = [
      [-halfWidth, archClearance(b), b], [halfWidth, archClearance(b), b],
      [halfWidth, deckHeight(b), b], [-halfWidth, deckHeight(b), b],
    ];
    const courseTone = .88 + .11 * (.5 + .5 * Math.sin(i * 7.21));
    for (let edge = 0; edge < 4; edge += 1) {
      const start = positions.length / 3;
      const other = (edge + 1) % 4;
      positions.push(...rail[edge], ...rail[other], ...next[other], ...next[edge]);
      const faceTone = edge === 2 ? 1 : edge === 0 ? .83 : courseTone;
      tint.setRGB(faceTone, faceTone, faceTone);
      for (let corner = 0; corner < 4; corner += 1) colors.push(tint.r, tint.g, tint.b);
      indices.push(start, start + 1, start + 2, start, start + 2, start + 3);
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
  geometry.setAttribute('color', new Float32BufferAttribute(colors, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

function archRibbon(side, offset, height) {
  const vertices = [];
  const indices = [];
  for (let i = 0; i <= 54; i += 1) {
    const angle = -Math.PI / 2 + i * Math.PI / 54;
    const z = (10 + offset) * Math.sin(angle);
    const y = -.48 + (5.8 + offset) * Math.cos(angle);
    vertices.push(side * (4.32 + offset * .08), y, z, side * (4.32 + offset * .08),
      y + height * Math.cos(angle), z + height * Math.sin(angle));
    if (i) {
      const next = i * 2;
      indices.push(next - 2, next - 1, next + 1, next - 2, next + 1, next);
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(vertices, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

function masonryJoints(side) {
  const vertices = [];
  const x = side * 4.302;
  const course = .58;
  const inset = .018;
  function line(y1, y2, z1, z2) {
    vertices.push(x, y1, z1, x, y2, z1, x, y2, z2, x, y1, z1, x, y2, z2, x, y1, z2);
  }
  function visible(y, z) {
    const edge = Math.abs(z);
    return edge < 20.8 && y < deckHeight(z) - .10
      && (edge >= 11 || y > -.5 + 6.85 * Math.sqrt(Math.max(0, 1 - (z / 11) ** 2)));
  }
  for (let row = 0; row < 12; row += 1) {
    const y = .12 + row * course;
    for (let z = -20.5; z < 20.4; z += .25) {
      if (visible(y, z) && visible(y, z + .25)) line(y, y + inset, z, z + .25);
    }
    for (let z = -20.3 + (row % 2) * .68; z < 20.5; z += 1.36) {
      if (visible(y, z) && visible(y + course, z)) line(y, y + course, z, z + inset);
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(vertices, 3));
  geometry.computeVertexNormals();
  return geometry;
}

export function createRainbowBridge(createMarketStalls) {
  const group = new Group();
  group.name = 'Single-opening Rainbow Bridge';
  const stone = new MeshLambertMaterial({ vertexColors: true, side: DoubleSide });
  const recess = new MeshLambertMaterial({ side: DoubleSide });
  const trim = new MeshLambertMaterial({ side: DoubleSide });
  const grooves = new MeshLambertMaterial({ side: DoubleSide });
  const timber = new MeshLambertMaterial();
  const pole = new MeshLambertMaterial();
  const bannerMaterial = new MeshLambertMaterial({ side: DoubleSide });
  group.add(new Mesh(bridgeBody(), stone));
  const faces = [-1, 1].map(masonryJoints);
  group.add(new Mesh(mergeGeometries(faces), grooves));
  faces.forEach((geometry) => geometry.dispose());
  const bands = [];
  const joints = [];
  const rails = [];
  const flags = [];
  const direction = new Vector3();
  const up = new Vector3(0, 1, 0);
  const rotation = new Quaternion();

  function beam(start, end, width, depth) {
    const [x1, y1, z1] = start;
    const [x2, y2, z2] = end;
    direction.set(x2 - x1, y2 - y1, z2 - z1);
    const geometry = new BoxGeometry(width, direction.length(), depth);
    rotation.setFromUnitVectors(up, direction.normalize());
    return geometry.applyQuaternion(rotation).translate((x1 + x2) / 2, (y1 + y2) / 2, (z1 + z2) / 2);
  }

  for (const side of [-1, 1]) {
    for (const offset of [.05, .38, .74]) bands.push(archRibbon(side, offset, .16));
    for (const offset of [.24, .60]) joints.push(archRibbon(side, offset, .07));
    const x = side * 4.22;
    for (let z = -20; z <= 20; z += 2) {
      const y = deckHeight(z);
      rails.push(beam([x, y - .02, z], [x, y + 1.04, z], .16, .16));
      if (z === 20) continue;
      for (const level of [.31, .90]) {
        rails.push(beam([x, y + level, z], [x, deckHeight(z + 2) + level, z + 2], .095, .09));
      }
      if (z % 4 === 0) {
        rails.push(beam([x, y + .32, z], [x, deckHeight(z + 2) + .89, z + 2], .065, .06));
      }
    }
  }
  for (const x of [-3.9, -1.3, 1.3, 3.9]) {
    rails.push(beam([x, 1.18, 21.18], [x, 2.2, 21.18], .14, .14));
  }
  for (const y of [1.55, 2.08]) rails.push(beam([-4.03, y, 21.18], [4.03, y, 21.18], .11, .12));
  for (const [pieces, material] of [[bands, trim], [joints, recess], [rails, timber]]) {
    group.add(new Mesh(mergeGeometries(pieces), material));
    pieces.forEach((item) => item.dispose());
  }

  const stalls = [];
  for (const [side, bias] of [[-1, 0], [1, 1.35]]) {
    for (let i = 0; i < 9; i += 1) {
      const z = -16 + i * 3.65 + bias;
      stalls.push({ x: side * 2.87, y: deckHeight(z), z, yaw: side === 1 ? Math.PI : 0,
        variant: i + (side > 0 ? 2 : 0) });
    }
  }
  group.add(createMarketStalls(stalls));
  for (const [x, z] of [[-3.8, -7], [3.8, 11], [-5.4, 25]]) {
    const base = Math.abs(x) < 4.3 ? deckHeight(z) : 1.2;
    const staff = new Mesh(new BoxGeometry(.08, 3.55, .08), pole);
    staff.position.set(x, base + 1.76, z);
    const geometry = new PlaneGeometry(.78, 1.18, 6, 5);
    geometry.translate(.39, -.59, 0);
    const flag = new Mesh(geometry, bannerMaterial);
    flag.position.set(x, base + 3.50, z);
    flag.rotation.y = .72;
    group.add(staff, flag);
    flags.push(flag.geometry.attributes.position);
  }

  return {
    group,
    setStyle(id) {
      const rich = id === 'l2';
      stone.color.set(rich ? 0xc8b697 : 0xbfb295);
      recess.color.set(rich ? 0x8b795d : 0x91816e);
      trim.color.set(rich ? 0xdeceb1 : 0xcfbea0);
      grooves.color.set(rich ? 0xb8a582 : 0xada083);
      timber.color.set(rich ? 0x574737 : 0x665745);
      pole.color.copy(timber.color);
      bannerMaterial.color.set(rich ? 0xa14939 : 0x8e5948);
    },
    update(time) {
      for (const [index, positions] of flags.entries()) {
        for (let vertex = 0; vertex < positions.count; vertex += 1) {
          const x = positions.getX(vertex);
          positions.setZ(vertex, x * (.17 * Math.sin(time * 2.1 + x * 5 + index) + .07 * Math.sin(time + positions.getY(vertex) * 3)));
        }
        positions.needsUpdate = true;
      }
    },
  };
}
