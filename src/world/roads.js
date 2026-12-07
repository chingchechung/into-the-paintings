import * as THREE from 'three';
import { HILLSIDE_START, VILLAGE_ENTRY } from './config.js';
import { groundY, terrainGrid, terrainTint } from './terrain.js';

const point = (x, z) => Object.freeze([x, z]);

export const roadNodes = Object.freeze({
  start: point(HILLSIDE_START.x, HILLSIDE_START.z),
  entry: point(VILLAGE_ENTRY.x, VILLAGE_ENTRY.z),
  leftCross1: point(-22, -49),
  rightCross1: point(22, -49),
  leftCross2: point(-22, -82),
  rightCross2: point(22, -82),
  leftEnd: point(-22, -108),
  rightEnd: point(22, -108),
});

function descentPoints() {
  const intervals = 67;
  return [roadNodes.start, ...Array.from({ length: intervals - 1 }, (_, index) => {
    const t = (index + 1) / intervals;
    const drift = Math.sin(Math.PI * t) ** 2 * (4.4 * Math.sin(2.45 * Math.PI * t - 0.67) + 1.25);
    // A smooth shoulder-side arc moves the nearest pavement toward the right of the opening frame.
    const vergeProgress = Math.min(1, t / 0.32);
    const vergeCurve = 3.55 * 6.75 * vergeProgress * (1 - vergeProgress) ** 2;
    const x = THREE.MathUtils.lerp(roadNodes.start[0], roadNodes.entry[0], t) + drift + vergeCurve;
    return point(x, roadNodes.start[1] + t * (roadNodes.entry[1] - roadNodes.start[1]));
  }), roadNodes.entry];
}

function branchPoints(firstCross, secondCross, end) {
  const bends = Array.from({ length: 10 }, (_, index) => {
    const t = (index + 1) / 10;
    const eased = t * t * (3 - 2 * t);
    return point(
      THREE.MathUtils.lerp(roadNodes.entry[0], firstCross[0], eased),
      THREE.MathUtils.lerp(roadNodes.entry[1], firstCross[1] + 6, t),
    );
  });
  return [roadNodes.entry, ...bends, firstCross, secondCross, end];
}

function road(width, points) {
  return Object.freeze({ width, points: Object.freeze(points) });
}

export const routes = Object.freeze({
  descent: road(3.4, descentPoints()),
  left: road(3.4, branchPoints(roadNodes.leftCross1, roadNodes.leftCross2, roadNodes.leftEnd)),
  right: road(3.4, branchPoints(roadNodes.rightCross1, roadNodes.rightCross2, roadNodes.rightEnd)),
  cross1: road(3.2, [roadNodes.leftCross1, roadNodes.rightCross1]),
  cross2: road(3.2, [roadNodes.leftCross2, roadNodes.rightCross2]),
});

const edge = (route, from, to) => Object.freeze({ route, from, to });
export const roadEdges = Object.freeze([
  edge('descent', 'start', 'entry'),
  edge('left', 'entry', 'leftCross1'),
  edge('left', 'leftCross1', 'leftCross2'),
  edge('left', 'leftCross2', 'leftEnd'),
  edge('right', 'entry', 'rightCross1'),
  edge('right', 'rightCross1', 'rightCross2'),
  edge('right', 'rightCross2', 'rightEnd'),
  edge('cross1', 'leftCross1', 'rightCross1'),
  edge('cross2', 'leftCross2', 'rightCross2'),
]);

const { minX, minZ, step, cellsX, cellsZ } = terrainGrid;
const subdivision = 4;
const roadStep = step / subdivision;
export const roadLift = 0.04;

function roadCells() {
  const cells = new Map();
  for (const { points, width } of Object.values(routes)) {
    const radius = width / 2;
    const margin = radius + step;
    for (let i = 1; i < points.length; i += 1) {
      const [x, z] = points[i - 1];
      const [endX, endZ] = points[i];
      const dx = endX - x;
      const dz = endZ - z;
      const lengthSquared = dx * dx + dz * dz;
      const segment = { x, z, dx, dz, lengthSquared, radius };
      const firstColumn = Math.max(0, Math.floor((Math.min(x, endX) - margin - minX) / step));
      const lastColumn = Math.min(cellsX - 1, Math.floor((Math.max(x, endX) + margin - minX) / step));
      const firstRow = Math.max(0, Math.floor((Math.min(z, endZ) - margin - minZ) / step));
      const lastRow = Math.min(cellsZ - 1, Math.floor((Math.max(z, endZ) + margin - minZ) / step));
      for (let row = firstRow; row <= lastRow; row += 1) {
        for (let column = firstColumn; column <= lastColumn; column += 1) {
          const key = row * cellsX + column;
          let cell = cells.get(key);
          if (!cell) {
            cell = { x: minX + column * step, z: minZ + row * step, segments: [] };
            cells.set(key, cell);
          }
          cell.segments.push(segment);
        }
      }
    }
  }
  return cells.values();
}

function roadDepth(x, z, segments) {
  let best = -step;
  for (const segment of segments) {
    const offsetX = x - segment.x;
    const offsetZ = z - segment.z;
    const fraction = THREE.MathUtils.clamp((offsetX * segment.dx + offsetZ * segment.dz) / segment.lengthSquared, 0, 1);
    const distance = Math.hypot(offsetX - segment.dx * fraction, offsetZ - segment.dz * fraction);
    best = Math.max(best, segment.radius - distance);
  }
  return best;
}

// A signed-distance clip at the road edge joins all routes into one surface.
function clipToRoad(triangle) {
  const polygon = [];
  for (let i = 0; i < triangle.length; i += 1) {
    const a = triangle[i];
    const b = triangle[(i + 1) % triangle.length];
    if (a.depth >= 0) polygon.push(a);
    if ((a.depth > 0 && b.depth < 0) || (a.depth < 0 && b.depth > 0)) {
      const fraction = a.depth / (a.depth - b.depth);
      polygon.push({ x: a.x + (b.x - a.x) * fraction, z: a.z + (b.z - a.z) * fraction, depth: 0 });
    }
  }
  return polygon;
}

const packedEarth = new THREE.Color(0x786b70);
const gravel = new THREE.Color(0x625b69);

function gravelTexture() {
  const size = 128;
  const pixels = new Uint8Array(size * size * 4);
  let seed = 624193;
  for (let row = 0; row < size; row += 1) {
    const v = 2 * Math.PI * row / size;
    for (let column = 0; column < size; column += 1) {
      const u = 2 * Math.PI * column / size;
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      const grit = seed / 4294967296;
      const patches = Math.sin(3 * u + 5 * v) * Math.cos(7 * u - 2 * v);
      const granules = Math.sin(27 * u + 29 * v) * Math.sin(31 * u - 19 * v);
      const shade = Math.min(252, Math.round(213 + 9 * patches + 17 * granules + 22 * grit - (grit < 0.10 ? 28 : 0)));
      pixels.set([shade + 3, shade, shade - 3, 255], 4 * (row * size + column));
    }
  }
  const texture = new THREE.DataTexture(pixels, size, size);
  texture.name = 'Generated packed gravel grain';
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.magFilter = THREE.LinearFilter;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.needsUpdate = true;
  return texture;
}

export function addRoads(group, groundHeight = groundY) {
  const positions = [];
  const colors = [];
  const uv = [];
  const edgeDepths = [];
  const edgeColor = new THREE.Color();
  const roadColor = new THREE.Color();

  function addTriangle(a, b, c) {
    const area = (b.x - a.x) * (c.z - a.z) - (b.z - a.z) * (c.x - a.x);
    if (Math.abs(area) < 0.000001) return;
    for (const { x, z, depth } of [a, b, c]) {
      const mottling = 0.50 + 0.23 * Math.sin(1.91 * x + 0.73 * z) * Math.cos(0.94 * z)
        + 0.18 * Math.sin(0.61 * z - 1.33 * x);
      const wear = THREE.MathUtils.smoothstep(depth, 0, 0.64);
      const color = terrainTint(x, z, edgeColor).lerp(roadColor.copy(gravel).lerp(packedEarth, mottling), 0.15 + 0.85 * wear);
      positions.push(x, groundHeight(x, z) + roadLift, z);
      colors.push(color.r, color.g, color.b);
      uv.push(x / 4, z / 4);
      edgeDepths.push(depth);
    }
  }

  const stride = subdivision + 1;
  for (const { x: cellX, z: cellZ, segments } of roadCells()) {
    const samples = [];
    for (let row = 0; row <= subdivision; row += 1) {
      for (let column = 0; column <= subdivision; column += 1) {
        const x = cellX + column * roadStep;
        const z = cellZ + row * roadStep;
        samples.push({ x, z, depth: roadDepth(x, z, segments) });
      }
    }

    // Subdividing along the terrain's diagonal keeps each road triangle
    // inside one terrain triangle, even where the surface changes grade.
    for (let row = 0; row < subdivision; row += 1) {
      for (let column = 0; column < subdivision; column += 1) {
        const index = row * stride + column;
        const a = samples[index];
        const b = samples[index + stride];
        const c = samples[index + 1];
        const d = samples[index + stride + 1];
        for (const triangle of [[a, b, c], [c, b, d]]) {
          const polygon = clipToRoad(triangle);
          for (let i = 2; i < polygon.length; i += 1) addTriangle(polygon[0], polygon[i - 1], polygon[i]);
        }
      }
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geometry.setAttribute('groundEdge', new THREE.Float32BufferAttribute(edgeDepths, 1));
  geometry.computeVertexNormals();
  const roads = new THREE.Mesh(geometry, new THREE.MeshLambertMaterial({ vertexColors: true, map: gravelTexture() }));
  roads.name = 'Packed-earth descent and village streets';
  group.add(roads);
  return roads;
}
