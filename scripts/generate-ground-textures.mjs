import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { deflateSync } from 'node:zlib';
import { coverBounds, sampleGroundCover } from '../src/world/ground-cover.js';

const { values, positionals } = parseArgs({ options: { 'cover-size': { type: 'string', default: '512' } }, allowPositionals: true });
const coverSize = Number(values['cover-size']);
if (![256, 512, 1024].includes(coverSize) || (coverSize !== 512 && !positionals[0]) || positionals.length > 1) {
  throw new Error('Use a separate output directory for a 256, 512 or 1024 pixel comparison.');
}
const output = positionals[0] ? resolve(positionals[0]) : fileURLToPath(new URL('../assets/materials/ground/', import.meta.url));
const tau = 2 * Math.PI;
const clamp = (value) => Math.min(1, Math.max(0, value));
const mix = (a, b, t) => a + (b - a) * t;
const smooth = (value) => { const t = clamp(value); return t * t * (3 - 2 * t); };
const fade = (start, end, value) => smooth((value - start) / (end - start));
const byte = (value) => Math.round(Math.max(0, Math.min(255, value)));

function hash(x, y, seed, columns, rows = columns) {
  const ix = ((x % columns) + columns) % columns;
  const iy = ((y % rows) + rows) % rows;
  let v = Math.imul(ix, 0x9e3779b1) ^ Math.imul(iy, 0x85ebca77) ^ seed;
  v = Math.imul(v ^ (v >>> 16), 0x7feb352d);
  v = Math.imul(v ^ (v >>> 15), 0x846ca68b);
  return ((v ^ (v >>> 16)) >>> 0) / 0xffffffff;
}

function noise(u, v, cells, seed) {
  const dx = u * cells;
  const dy = v * cells;
  const x = Math.floor(dx);
  const y = Math.floor(dy);
  const t = smooth(dx - x);
  const k = smooth(dy - y);
  const north = mix(hash(x, y, seed, cells), hash(x + 1, y, seed, cells), t);
  const south = mix(hash(x, y + 1, seed, cells), hash(x + 1, y + 1, seed, cells), t);
  return mix(north, south, k);
}

function cellsAt(u, v, columns, rows, seed) {
  const x = u * columns;
  const y = v * rows;
  const left = Math.floor(x);
  const top = Math.floor(y);
  let nearest = Infinity;
  let second = Infinity;
  let stone = .5;
  for (let j = top - 1; j <= top + 1; j += 1) {
    for (let i = left - 1; i <= left + 1; i += 1) {
      const cx = i + .18 + .64 * hash(i, j, seed, columns, rows);
      const cy = j + .18 + .64 * hash(i, j, seed + 7, columns, rows);
      const distance = Math.hypot(x - cx, y - cy);
      if (distance < nearest) {
        second = nearest;
        nearest = distance;
        stone = hash(i, j, seed + 17, columns, rows);
      } else if (distance < second) second = distance;
    }
  }
  return { nearest, joint: second - nearest, stone };
}

function strokeRelief(u, v) {
  const cells = 19;
  const x = u * cells;
  const y = v * cells;
  const left = Math.floor(x);
  const top = Math.floor(y);
  let relief = 0;
  for (let j = top - 1; j <= top + 1; j += 1) {
    for (let i = left - 1; i <= left + 1; i += 1) {
      // Each cell draws a tapering blade, with variable length and azimuth.
      const angle = tau * hash(i, j, 43929, cells);
      const cx = x - i - .17 - .66 * hash(i, j, 15539, cells);
      const cy = y - j - .17 - .66 * hash(i, j, 8641, cells);
      const length = .34 + .58 * hash(i, j, 13457, cells);
      const tip = (cx * Math.cos(angle) + cy * Math.sin(angle)) / length;
      if (tip < 0 || tip > 1) continue;
      const width = .14 - tip * .098;
      const across = cy * Math.cos(angle) - cx * Math.sin(angle) + Math.sin(Math.PI * tip) * .06;
      const edge = 1 - fade(width * .44, width, Math.abs(across));
      relief = Math.max(relief, edge * fade(0, .25, tip) * (1 - .45 * tip));
    }
  }
  return relief;
}

function detail(u, v) {
  const flakes = cellsAt(u, v, 34, 31, 73903);
  const broad = noise(u, v, 21, 8633);
  const grain = noise(u, v, 97, 49009);
  const chalk = flakes.stone > .70 ? (1 - fade(.18, .39, flakes.nearest)) : 0;
  return [255 * (.25 + .34 * broad + .35 * grain), 255 * (.22 + .16 * broad + .54 * strokeRelief(u, v)),
    255 * (.30 + .49 * chalk + .13 * grain), 255];
}

function gravel(u, v) {
  const offsetU = .052 * (noise(u, v, 8, 68177) - .5);
  const offsetV = .047 * (noise(u, v, 9, 21413) - .5);
  const { nearest, stone } = cellsAt(u + offsetU, v + offsetV, 43, 37, 61281);
  const patches = noise(u, v, 7, 8293);
  const grain = noise(u, v, 103, 2017);
  const radius = .19 + .22 * stone;
  const exposure = fade(.27, .88, .67 * stone + .48 * patches);
  const pebbles = (1 - fade(radius * .43, radius, nearest)) * exposure;
  const shade = .76 + .25 * patches + .18 * grain + .15 * pebbles;
  return [109 * shade + 9 * pebbles, 93 * shade + 10 * pebbles, 82 * shade + 13 * pebbles, 255];
}

function paving(u, v) {
  const warp = noise(u, v, 14, 24593) - .5;
  const { joint, stone } = cellsAt(u + warp * .038, v + warp * .018, 11, 9, 91253);
  const edge = fade(.04, .17, joint);
  const erosion = noise(u, v, 36, 1979);
  const grain = noise(u, v, 87, 21587);
  const wear = .80 + .20 * stone + .18 * erosion + .09 * grain;
  const dust = .69 + .28 * erosion;
  return [mix(100 * dust, 137 * wear, edge), mix(92 * dust, 126 * wear, edge), mix(86 * dust, 116 * wear, edge), 255];
}

function cover(u, v) {
  // PNG scanlines run from north on the texture, opposite to renderer UV V.
  const { minX, minZ, width, depth } = coverBounds;
  const { rgb, vegetation } = sampleGroundCover(minX + u * width, minZ + (1 - v) * depth);
  // Keep alpha above zero so decoders preserve the independent colour channels.
  return [...rgb, 128 + 127 * vegetation];
}

const crcTable = Array.from({ length: 256 }, (_, start) => {
  let value = start;
  for (let bit = 0; bit < 8; bit += 1) value = (value >>> 1) ^ (value & 1 ? 0xedb88320 : 0);
  return value >>> 0;
});

function pngChunk(name, data) {
  const label = Buffer.from(name);
  let value = 0xffffffff;
  for (const bytes of [label, data]) for (const component of bytes) value = (value >>> 8) ^ crcTable[(value ^ component) & 255];
  const length = Buffer.alloc(4);
  const crc = Buffer.alloc(4);
  length.writeUInt32BE(data.length);
  crc.writeUInt32BE((value ^ 0xffffffff) >>> 0);
  return Buffer.concat([length, label, data, crc]);
}

function png(size, pixels) {
  const header = Buffer.alloc(13);
  header.writeUInt32BE(size, 0);
  header.writeUInt32BE(size, 4);
  header[8] = 8;
  header[9] = 6;
  const stride = 1 + 4 * size;
  const scanlines = Buffer.alloc(stride * size);
  for (let y = 0; y < size; y += 1) {
    // A reversible left predictor keeps the macro cover especially small.
    scanlines[y * stride] = 1;
    const left = [0, 0, 0, 0];
    for (let x = 0; x < size; x += 1) {
      const rgba = pixels((x + .5) / size, (y + .5) / size).map(byte);
      for (let channel = 0; channel < 4; channel += 1) {
        scanlines[y * stride + 1 + x * 4 + channel] = (rgba[channel] - left[channel] + 256) & 255;
        left[channel] = rgba[channel];
      }
    }
  }
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  return Buffer.concat([signature, pngChunk('IHDR', header), pngChunk('IDAT', deflateSync(scanlines, { level: 9 })), pngChunk('IEND', Buffer.alloc(0))]);
}

await mkdir(output, { recursive: true });
for (const [name, size, sample] of [['ground-cover', coverSize, cover], ['surface-detail', 256, detail], ['packed-earth', 256, gravel], ['limestone-paving', 256, paving]]) {
  const bytes = png(size, sample);
  await writeFile(resolve(output, `${name}.png`), bytes);
  console.log(`${name}.png · ${size} × ${size} · ${bytes.length} bytes`);
}
