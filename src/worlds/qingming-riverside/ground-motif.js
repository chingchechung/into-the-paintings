import {
  BufferGeometry, CanvasTexture, Float32BufferAttribute, Mesh, MeshBasicMaterial, SRGBColorSpace, Vector3,
} from 'three';
import { primaryRoads } from './handscroll-layout.js';

export const motifRadius = .92;
const lift = .006;
const tile = 384;

// Original fourfold cloud collar. The large inward points leave the centre open.
// All strokes use ordinary daylight colours, including the fine rim on each curl.
const crown = 'M 0 -43 C -9 -57 -18 -51 -32 -58 C -50 -66 -40 -89 -19 -84 ' +
  'C -15 -104 15 -104 19 -84 C 40 -89 50 -66 32 -58 C 18 -51 9 -57 0 -43 Z';
const heart = 'M 0 -57 C -5 -65 -15 -62 -15 -72 C -15 -79 -7 -80 -7 -87 ' +
  'C -1 -94 8 -90 8 -83 C 8 -77 1 -76 -1 -80 C -4 -75 1 -71 7 -73 C 11 -73 13 -77 14 -78 ' +
  'C 20 -65 6 -66 0 -57 Z';
const tendril = 'M 0 -49 C -5 -59 -20 -56 -28 -62 C -40 -71 -30 -84 -21 -76 ' +
  'C -16 -71 -21 -65 -26 -69';
const wisp = 'M 29 -47 C 50 -44 39 -74 61 -72 C 73 -71 76 -57 67 -52 ' +
  'C 60 -48 53 -54 56 -60 C 58 -64 63 -63 63 -60';
const tail = 'M 70 -45 C 52 -41 51 -30 38 -32 C 52 -34 52 -48 47 -54';

export function paintRuyi(ctx, passed) {
  const ink = passed ? '#193b34' : '#49311f';
  const body = passed ? '#439376' : '#d9a750';
  const fine = passed ? '#b0ddaf' : '#ffe2a0';
  ctx.lineJoin = ctx.lineCap = 'round';
  function stroke(path, color, width) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke(path);
  }
  function fill(path, color) {
    ctx.fillStyle = color;
    ctx.fill(path);
  }
  for (const [radius, width] of [[118, 3], [108, 6]]) {
    const rim = new Path2D();
    rim.arc(0, 0, radius, 0, 2 * Math.PI);
    stroke(rim, ink, width + 3);
    stroke(rim, radius === 118 ? fine : body, width);
  }
  const cap = new Path2D(crown), bud = new Path2D(heart), turn = new Path2D(tendril);
  const curl = new Path2D(wisp), leaf = new Path2D(tail);
  for (let i = 0; i < 4; i++) {
    stroke(cap, ink, 6);
    fill(cap, body);
    stroke(cap, fine, 1.6);
    fill(bud, ink);
    stroke(bud, fine, 1.5);
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.scale(side, 1);
      stroke(turn, ink, 3.5);
      ctx.restore();
    }
    stroke(leaf, ink, 3);
    fill(leaf, body);
    stroke(curl, ink, 10);
    stroke(curl, body, 6);
    stroke(curl, fine, 1.5);
    ctx.rotate(Math.PI / 2);
  }
}

function makeAtlas() {
  const canvas = document.createElement('canvas');
  canvas.width = 2 * tile;
  canvas.height = tile;
  const ctx = canvas.getContext('2d');
  for (const passed of [false, true]) {
    ctx.save();
    ctx.translate((passed ? 1.5 : .5) * tile, tile / 2);
    ctx.scale(tile / 256, tile / 256);
    paintRuyi(ctx, passed);
    ctx.restore();
  }
  const map = new CanvasTexture(canvas);
  map.colorSpace = SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}

// Keep the actual inclined paving facets at the quay. The analytical walking
// height alone omits the stone and differs from its triangle interpolation.
function clip(points, axis, limit, sign) {
  const result = [];
  let a = points.at(-1);
  for (const b of points) {
    const inside = sign * (b[axis] - limit) >= 0;
    if (inside !== (sign * (a[axis] - limit) >= 0)) {
      result.push(a.clone().lerp(b, (limit - a[axis]) / (b[axis] - a[axis])));
    }
    if (inside) result.push(b);
    a = b;
  }
  return result;
}

function quayFaces(paving, bounds, emit) {
  const { x0, x1, z0, z1 } = bounds;
  const vertices = paving.attributes.position;
  const points = [new Vector3(), new Vector3(), new Vector3()];
  for (let i = 0; i < paving.index.count; i += 3) {
    for (let j = 0; j < 3; j++) points[j].fromBufferAttribute(vertices, paving.index.getX(i+j));
    if (points.every(p => p.x < x0) || points.every(p => p.x > x1) ||
        points.every(p => p.z < z0) || points.every(p => p.z > z1)) continue;
    const px = clip(clip(points, 'x', x0, 1), 'x', x1, -1);
    const poly = clip(clip(px, 'z', z0, 1), 'z', z1, -1);
    if (poly.length >= 3) emit(poly);
  }
}

function buildBatch(anchors, surface, paving) {
  const xyz = [], uv = [], indices = [];
  const patches = [];
  for (const {id, x, z, supportId} of anchors) {
    const x0 = x - motifRadius, x1 = x + motifRadius;
    const z0 = z - motifRadius, z1 = z + motifRadius;
    const first = indices.length;
    function emit(points) {
      for (let i = 1; i < points.length - 1; i++) {
        for (const point of [points[0], points[i], points[i+1]]) {
          const height = surface.sampleHeight(supportId, point.x, point.z);
          if (!Number.isFinite(height) || Math.abs(point.y - height) > .08) {
            throw new RangeError('Invalid marker surface at ' + id);
          }
          indices.push(xyz.length / 3);
          xyz.push(point.x, point.y + lift, point.z);
          uv.push((point.x - x0) / (4 * motifRadius), (z1 - point.z) / (2 * motifRadius));
        }
      }
    }
    function strip(start, end, rise, endRise = rise) {
      const at = (a, b, offset) => new Vector3(a, surface.sampleHeight(supportId, a, b) + offset, b);
      emit([at(x0,start,rise), at(x0,end,endRise), at(x1,end,endRise), at(x1,start,rise)]);
    }
    if (supportId === 'near-west-quay') {
      quayFaces(paving, { x0, x1, z0, z1 }, emit);
    } else if (supportId === 'garden-terrace') {
      strip(z0, z1, 0);
    } else {
      // The handscroll road mesh is 25 mm above its support. Q02 extends
      // past the rural road's outer edge. Split there instead of bridging it.
      const road = primaryRoads.find(r => r.id === 'rural-road');
      const edge = road.points[0][1] + road.width / 2;
      if (x >= road.points[0][0] && x <= road.points.at(-1)[0] && z0 < edge && edge < z1) {
        strip(z0, edge, .025);
        strip(edge, edge, .025, 0); // Carry the pattern down the vertical lip.
        strip(edge, z1, 0);
      } else strip(z0, z1, .025);
    }
    if (indices.length === first) throw new RangeError('Missing marker surface at ' + id);
    patches.push({id, first, end: indices.length});
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(xyz, 3));
  const coords = new Float32BufferAttribute(uv, 2);
  geometry.setAttribute('uv', coords);
  geometry.setIndex(indices);
  geometry.setDrawRange(0, 0);

  // The shared display calls this only for a change of attempt or status.
  function setAttempt(active, completed) {
    let count = 0;
    for (const {id, first, end} of patches) {
      if (!active.includes(id)) continue;
      const offset = completed.has(id) ? .5 : 0;
      for (let i = first; i < end; i++) {
        geometry.index.setX(count++, i);
        coords.setX(i, uv[i * 2] + offset);
      }
    }
    geometry.setDrawRange(0, count);
    coords.needsUpdate = geometry.index.needsUpdate = true;
  }
  return {geometry, setAttempt};
}

export function ruyiMarkerStyle(surface, paving, lifecycle) {
  return {
    defaultCircleStyle: 'ruyi',
    createCircles(group, anchors) {
      const {geometry, setAttempt} = buildBatch(anchors, surface, paving);
      const map = makeAtlas();
      const material = new MeshBasicMaterial({
        map, transparent: true, depthTest: true, depthWrite: false, toneMapped: false,
        polygonOffset: true, polygonOffsetUnits: -1,
      });
      const mesh = new Mesh(geometry, material);
      mesh.name = 'Qingming · auspicious clouds and ruyi';
      group.add(mesh);
      lifecycle.onStop(() => {
        group.remove(mesh);
        geometry.dispose();
        material.dispose();
        map.dispose();
      });
      return {
        setAttempt,
        update() {}, // Static in both quality presets and motion modes.
        state: () => ({ triangles: geometry.drawRange.count / 3, textureBytes: tile * tile * 8 }),
      };
    },
  };
}
