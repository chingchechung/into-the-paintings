import { BufferGeometry, Color, DoubleSide, Float32BufferAttribute, Mesh, MeshBasicMaterial } from 'three';
import { alpillesProfile } from './alpilles-profile.js';

export const RIDGE_RADII = [310, 450, 610];
export const RIDGE_SECTOR = 0.67;
const palettes = [[0x293648, 0x3c4d6b], [0x324360, 0x465a7f], [0x3b4e73, 0x53688d]];
const smooth = (value) => { const t = Math.max(0, Math.min(1, value)); return t * t * (3 - 2 * t); };

function sampleProfile(x) {
  const end = alpillesProfile.findIndex(([coordinate]) => coordinate >= x);
  if (end <= 0) return alpillesProfile[end < 0 ? alpillesProfile.length - 1 : 0][1];
  const [left, a] = alpillesProfile[end - 1];
  const [right, b] = alpillesProfile[end];
  return a + (b - a) * (x - left) / (right - left);
}

export function ridgeHeight(angle, layer) {
  const front = 0.5 + 0.5 * Math.cos(angle);
  const taper = 1 - smooth((Math.abs(angle) - 0.48) / (RIDGE_SECTOR - 0.48));
  const composedRise = 12 * Math.exp(-((Math.sin(angle) - 0.47) ** 2) / 0.08) * front;
  const foothills = 13 + layer * 8 + front * (12 + layer * 6) + composedRise
    + 4 * Math.sin(angle * 6 + 0.7 * layer) + 2 * Math.cos(angle * 13 - layer);
  const sideRidge = layer === 0
    ? front * (17 * Math.exp(-((Math.sin(angle) - 0.55) ** 2) / 0.05)
      - 9 * Math.exp(-(Math.sin(angle) ** 2) / 0.065))
    : 0;
  return foothills + sideRidge + (layer === 2 ? taper * (sampleProfile(angle / RIDGE_SECTOR) - 0.33) * 74 : 0);
}

export function addRidges(group) {
  const columns = 181;
  const offsets = [-31, -18, -6, 0, 14];
  const fraction = [0, 0.33, 0.68, 1, 0.45];
  const material = new MeshBasicMaterial({ vertexColors: true, fog: false, side: DoubleSide });

  return RIDGE_RADII.map((radius, layer) => {
    const positions = [], colors = [], indices = [];
    const dark = new Color(palettes[layer][0]), light = new Color(palettes[layer][1]), color = new Color();
    for (let row = 0; row < offsets.length; row += 1) {
      for (let i = 0; i < columns; i += 1) {
        const angle = -Math.PI + 2 * Math.PI * i / (columns - 1);
        const radial = radius + offsets[row] + 7 * Math.cos(4 * angle + layer);
        const y = -14 + fraction[row] * (14 + ridgeHeight(angle, layer));
        positions.push(radial * Math.sin(angle), y, -radial * Math.cos(angle));
        color.copy(dark).lerp(light, 0.57 * fraction[row] + 0.16 * (1 + Math.cos(19 * angle + row)));
        colors.push(color.r, color.g, color.b);
        if (i + 1 < columns && row + 1 < offsets.length) {
          const a = row * columns + i;
          indices.push(a, a + columns, a + 1, a + 1, a + columns, a + columns + 1);
        }
      }
    }
    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
    geometry.setAttribute('color', new Float32BufferAttribute(colors, 3));
    geometry.setIndex(indices);
    const mesh = new Mesh(geometry, material);
    mesh.name = `Distance ridge ${layer + 1}`;
    group.add(mesh);
    return mesh;
  });
}
