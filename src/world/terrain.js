import * as THREE from 'three';
import { VILLAGE_ENTRY } from './config.js';

export const bounds = Object.freeze({ minX: -150, maxX: 150, minZ: -175, maxZ: 170 });

// A visual verge continues beyond each walk boundary. One meter is one unit.
const step = 2.5;
const minX = bounds.minX - 20;
const minZ = bounds.minZ - 20;
const cellsX = (bounds.maxX + 20 - minX) / step;
const cellsZ = (bounds.maxZ + 20 - minZ) / step;
const stride = cellsX + 1;
export const terrainGrid = Object.freeze({ minX, minZ, step, cellsX, cellsZ });

const clamp = (value, low, high) => Math.max(low, Math.min(high, value));

function smooth(value) {
  const t = clamp(value, 0, 1);
  return t * t * (3 - 2 * t);
}

function mound(x, z, centerX, centerZ, radiusX, radiusZ) {
  const dx = (x - centerX) / radiusX;
  const dz = (z - centerZ) / radiusZ;
  return Math.exp(-(dx * dx + dz * dz));
}

// Keep the authored crest fixed as viewpoints move along the hill.
const crestZ = 116;

// Integrate a slope with easy transitions and a steady grade through the middle.
function hillsideRise(z) {
  const length = crestZ - VILLAGE_ENTRY.z;
  const transition = 17;
  const distance = clamp(z - VILLAGE_ENTRY.z, 0, length);
  const remaining = length - distance;
  const total = length - transition;
  const ratio = 16.2 / total;
  if (distance < transition) return ratio * distance ** 2 / (2 * transition);
  if (remaining < transition) return ratio * (total - remaining ** 2 / (2 * transition));
  return ratio * (distance - transition / 2);
}

function authoredHeight(x, z) {
  const village = (0.22 * Math.sin(0.055 * x + 0.028 * z) + 0.18 * Math.cos(0.075 * z))
    * (1 - smooth((z + 6) / 58));
  const sides = smooth((Math.abs(x) - 10) / 33);
  const foreground = sides * (
    7.3 * mound(x, z, -62, 48, 49, 53) + 6.4 * mound(x, z, 62, 64, 44, 55)
    - 2.6 * mound(x, z, -46, 10, 37, 28)
  );
  const countryside = smooth((Math.abs(x) - 32) / 40) * (
    7.9 * mound(x, z, -105, -65, 46, 46) + 6.1 * mound(x, z, 107, -91, 48, 61)
    - 2.7 * mound(x, z, 85, -13, 31, 62)
  );
  const folds = sides * (0.42 + 0.45 * smooth((z + 37) / 80)) * (
    Math.sin(0.102 * x + 0.065 * z) * Math.cos(0.073 * z - 0.021 * x)
    + 0.28 * Math.sin(0.218 * x - 0.121 * z)
  );
  const verge = 4.1 * smooth((Math.abs(x) - 117) / 45) * (0.72 + 0.28 * Math.cos(0.038 * z) ** 2)
    + 4.0 * smooth((z - 140) / 41) + 3.7 * smooth((-z - 139) / 47);
  return hillsideRise(z) + village + foreground + countryside + folds + verge;
}

// The renderer and the height query both use these quantized vertex elevations.
const heights = new Float32Array(stride * (cellsZ + 1));
for (let row = 0; row <= cellsZ; row += 1) {
  const z = minZ + row * step;
  for (let column = 0; column <= cellsX; column += 1) {
    heights[row * stride + column] = authoredHeight(minX + column * step, z);
  }
}

export function groundY(x, z) {
  const gx = clamp((x - minX) / step, 0, cellsX);
  const gz = clamp((z - minZ) / step, 0, cellsZ);
  const column = Math.min(Math.floor(gx), cellsX - 1);
  const row = Math.min(Math.floor(gz), cellsZ - 1);
  const u = gx - column;
  const v = gz - row;
  const index = row * stride + column;
  const right = heights[index + 1];
  const down = heights[index + stride];
  if (u + v <= 1) {
    const corner = heights[index];
    return corner + u * (right - corner) + v * (down - corner);
  }
  const corner = heights[index + stride + 1];
  return corner + (1 - u) * (down - corner) + (1 - v) * (right - corner);
}

const meadow = new THREE.Color(0x2c454f);
const highGrass = new THREE.Color(0x4a5a58);
const slate = new THREE.Color(0x495468);
const soil = new THREE.Color(0x605961);

export function terrainTint(x, z, color) {
  const variations = 0.50 + 0.24 * Math.sin(0.122 * x + 0.043 * z) + 0.22 * Math.cos(0.083 * x - 0.107 * z);
  const grain = 0.50 + 0.5 * Math.sin(0.91 * x + 0.39 * z) * Math.cos(1.10 * z - 0.28 * x);
  const pasture = mound(x, z, -46, 45, 34, 32) + 0.76 * mound(x, z, 59, 51, 38, 33);
  const fields = mound(x, z, -64, -30, 29, 49) + mound(x, z, 73, -45, 38, 49);
  const fieldRows = 0.50 + 0.5 * Math.sin(0.56 * x + 0.11 * z + 0.42 * Math.sin(z * 0.09));
  return color.copy(meadow)
    .lerp(highGrass, 0.25 * variations + 0.37 * pasture)
    .lerp(slate, 0.19 * grain + 0.16 * (1 - variations))
    .lerp(soil, 0.26 * fields * (0.42 + 0.58 * fieldRows));
}

export function addTerrain(group) {
  const positions = new Float32Array(heights.length * 3);
  const colors = new Float32Array(positions.length);
  const indices = [];
  const color = new THREE.Color();

  for (let row = 0; row <= cellsZ; row += 1) {
    const z = minZ + row * step;
    for (let column = 0; column <= cellsX; column += 1) {
      const x = minX + column * step;
      const index = row * stride + column;
      positions.set([x, heights[index], z], index * 3);
      terrainTint(x, z, color).toArray(colors, index * 3);
      if (row < cellsZ && column < cellsX) {
        indices.push(index, index + stride, index + 1, index + 1, index + stride, index + stride + 1);
      }
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  const terrain = new THREE.Mesh(geometry, new THREE.MeshLambertMaterial({ vertexColors: true }));
  terrain.name = 'Playable hillside and fields';
  group.add(terrain);
  return terrain;
}
