import {
  AdditiveBlending, BufferAttribute, BufferGeometry, CanvasTexture, Color, DynamicDrawUsage, Mesh, MeshBasicMaterial, SRGBColorSpace,
} from 'three';
import { roadGap } from '../world/landscape-layout.js';
import { roadLift } from '../world/roads.js';
import { groundY } from '../world/terrain.js';

export const circleRadius = .93;
export const circleLift = .012;
export const circleDivisions = 8;
export const circleStyles = Object.freeze(['compass', 'rosette']);
export const defaultCircleStyle = 'rosette';
const atlasWidth = 256;
const atlasHeight = 128;
const accentAngles = [.65, 2.20, 3.86, 5.31];
const gridStride = circleDivisions + 1;
const gridVertexCount = gridStride * gridStride;
const floorTriangleCount = 2 * circleDivisions ** 2;
const slotSize = gridVertexCount + 4 * accentAngles.length;

export function createCircleSurface(anchor) {
  // Each audited site is entirely on the same surface, including the square's corners.
  const pavement = roadGap(anchor.x, anchor.z) < 0;
  return { pavement, height: (x, z) => groundY(x, z) + (pavement ? roadLift : 0) + circleLift };
}

function polar(radius, angle) {
  return [radius * Math.cos(angle), radius * Math.sin(angle)];
}

function stroke(context, width, alpha, shape) {
  context.globalAlpha = alpha;
  context.lineWidth = width;
  context.beginPath();
  shape();
  context.stroke();
}

function drawMotif(context, style) {
  const ring = (radius) => { context.moveTo(radius, 0); context.arc(0, 0, radius, 0, Math.PI * 2); };
  const polygon = (count, radius, angle) => {
    context.moveTo(...polar(radius, angle));
    for (let i = 1; i < count; i += 1) context.lineTo(...polar(radius, angle + i * 2 * Math.PI / count));
    context.closePath();
  };
  const border = () => { ring(54); ring(style === 'compass' ? 43 : 47); };
  stroke(context, 9, .09, border);
  stroke(context, 5, .24, border);
  stroke(context, 1.75, .90, border);
  if (style === 'compass') {
    stroke(context, 1.7, .73, () => {
      polygon(4, 34, 0);
      polygon(4, 28, Math.PI / 4);
      polygon(4, 9, 0);
    });
  } else {
    stroke(context, 2, .82, () => {
      ring(38);
      polygon(6, 12, Math.PI / 6);
      for (let i = 0; i < 6; i += 1) {
        const angle = i * Math.PI / 3;
        context.moveTo(...polar(11, angle));
        context.quadraticCurveTo(...polar(31, angle - .42), ...polar(35, angle));
        context.quadraticCurveTo(...polar(31, angle + .42), ...polar(11, angle));
      }
    });
  }
  stroke(context, 1.45, .72, () => {
    for (let i = 0; i < 12; i += 1) {
      const angle = i * Math.PI / 6;
      context.moveTo(...polar(49, angle - .045));
      context.lineTo(...polar(51, angle));
      context.lineTo(...polar(49, angle + .045));
      context.lineTo(...polar(46.5, angle));
      context.closePath();
    }
  });
}

function paintAtlas(canvas, style) {
  const context = canvas.getContext('2d');
  context.clearRect(0, 0, atlasWidth, atlasHeight);
  context.save();
  context.translate(64, 64);
  context.strokeStyle = '#fff';
  context.lineJoin = 'round';
  drawMotif(context, style);
  context.restore();

  const glow = context.createRadialGradient(192, 64, 0, 192, 64, 53);
  glow.addColorStop(0, 'rgba(255,255,255,.88)');
  glow.addColorStop(.34, 'rgba(255,255,255,.22)');
  glow.addColorStop(1, 'rgba(255,255,255,0)');
  context.fillStyle = glow;
  context.fillRect(137, 9, 110, 110);
  context.fillStyle = 'white';
  context.beginPath();
  [[0, -36], [5, -5], [33, 0], [5, 5], [0, 36], [-5, 5], [-33, 0], [-5, -5]].forEach(([x, y], index) => {
    if (!index) context.moveTo(192 + x, 64 + y);
    else context.lineTo(192 + x, 64 + y);
  });
  context.closePath();
  context.fill();
}

export function createMagicCircles(group, anchors, initialStyle = defaultCircleStyle) {
  const canvas = document.createElement('canvas');
  canvas.width = atlasWidth;
  canvas.height = atlasHeight;
  let style = initialStyle;
  paintAtlas(canvas, style);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  const material = new MeshBasicMaterial({ map: texture, vertexColors: true, transparent: true,
    blending: AdditiveBlending, depthWrite: false, toneMapped: false });
  const geometry = new BufferGeometry();
  const positions = [], uv = [];
  const colors = new BufferAttribute(new Float32Array(anchors.length * slotSize * 3), 3).setUsage(DynamicDrawUsage);
  const indices = new BufferAttribute(new Uint16Array(3 * anchors.length * (floorTriangleCount + 2 * accentAngles.length)), 1)
    .setUsage(DynamicDrawUsage);
  const pending = new Color('#ffe1a2');
  const completed = new Color('#8ff0b5');
  const sites = new Map();

  anchors.forEach((anchor, slot) => {
    const { height } = createCircleSurface(anchor);
    const start = slot * slotSize;
    const core = [];
    const stars = [];
    for (let row = 0; row <= circleDivisions; row += 1) {
      for (let col = 0; col <= circleDivisions; col += 1) {
        const x = anchor.x + circleRadius * (2 * col / circleDivisions - 1);
        const z = anchor.z + circleRadius * (2 * row / circleDivisions - 1);
        positions.push(x, height(x, z), z);
        uv.push(col / (2 * circleDivisions), 1 - row / circleDivisions);
        if (row === circleDivisions || col === circleDivisions) continue;
        const a = start + row * gridStride + col;
        core.push(a, a + gridStride, a + 1, a + 1, a + gridStride, a + gridStride + 1);
      }
    }
    accentAngles.forEach((angle, index) => {
      const [cx, cz] = polar(.73 - (index % 2) * .10, angle);
      const a = start + gridVertexCount + index * 4;
      const width = index % 2 ? .075 : .094;
      for (const [u, v] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) {
        const x = anchor.x + cx + u * width;
        const z = anchor.z + cz + v * width;
        positions.push(x, height(x, z) + .003, z);
        uv.push(.50 + (u + 1) * .25, (1 - v) * .5);
      }
      stars.push([a, a + 1, a + 2, a + 2, a + 1, a + 3]);
    });
    sites.set(anchor.id, { start, core, stars, color: pending });
  });
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(positions), 3));
  geometry.setAttribute('uv', new BufferAttribute(new Float32Array(uv), 2));
  geometry.setAttribute('color', colors);
  geometry.setIndex(indices);
  geometry.setDrawRange(0, 0);
  const mesh = new Mesh(geometry, material);
  mesh.name = 'Terrain-conforming education magic circles';
  mesh.frustumCulled = false;
  group.add(mesh);

  let active = [];
  let accentCount = 0;
  let layoutDirty = true;
  let time;

  function setAttempt(activeIds, passedIds) {
    active = activeIds.map((id) => {
      const site = sites.get(id);
      site.color = passedIds.has(id) ? completed : pending;
      for (let i = site.start; i < site.start + gridVertexCount; i += 1) colors.setXYZ(i, site.color.r, site.color.g, site.color.b);
      return site;
    });
    layoutDirty = true;
  }

  function update(seconds, quality) {
    const limit = quality === 'low' ? 2 : accentAngles.length;
    const rebuild = layoutDirty || limit !== accentCount;
    if (rebuild) {
      accentCount = limit;
      layoutDirty = false;
      const layout = active.flatMap(({ core, stars }) => [...core, ...stars.slice(0, limit).flat()]);
      indices.array.set(layout);
      indices.needsUpdate = true;
      geometry.setDrawRange(0, layout.length);
    }
    if (!rebuild && time === seconds) return;
    time = seconds;
    material.opacity = .72 + .07 * Math.sin(seconds * 1.1);
    active.forEach(({ start, color }, slot) => {
      for (let i = 0; i < limit; i += 1) {
        const wave = .5 + .5 * Math.sin(seconds * .95 + i * 1.67 + slot * .89);
        const intensity = .26 + .74 * wave ** 3;
        const vertex = start + gridVertexCount + i * 4;
        for (let k = 0; k < 4; k += 1) colors.setXYZ(vertex + k, color.r * intensity, color.g * intensity, color.b * intensity);
      }
    });
    colors.needsUpdate = true;
  }

  return {
    setAttempt, update,
    setStyle(value) {
      if (style === value) return;
      style = value;
      paintAtlas(canvas, style);
      texture.needsUpdate = true;
    },
    state: () => ({ style, time, glow: material.opacity, triangles: active.length * (floorTriangleCount + 2 * accentCount),
      accents: active.length * accentCount, textureBytes: 174764 }),
  };
}
