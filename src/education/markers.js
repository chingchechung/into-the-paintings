import {
  BufferAttribute, BufferGeometry, CanvasTexture, Color, DynamicDrawUsage, ExtrudeGeometry,
  Group, InstancedMesh, MathUtils, Mesh, MeshBasicMaterial, Object3D, Shape, SRGBColorSpace,
} from 'three';
import { openAreas } from '../world/landscape-layout.js';
import { routes } from '../world/roads.js';
import { groundY } from '../world/terrain.js';
import { circleStyles, createMagicCircles, defaultCircleStyle } from './magic-circles.js';

export const markerRange = 2.65;
const arrowHeight = 1.82;
const labelWidth = .69;
const labelHeight = .27;
const labelBottom = .52;
const tileWidth = 128;
const tileHeight = 52;
const regions = ['Hillside', 'Downhill approach', 'Village entrance', 'Church clearing', 'Second transverse street'];

function pointAlongRoad(points, distance) {
  const last = points.at(-1);
  for (let i = 1; i < points.length; i += 1) {
    const [x, z] = points[i - 1];
    const [endX, endZ] = points[i];
    const length = Math.hypot(endX - x, endZ - z);
    if (distance <= length) return { x: MathUtils.lerp(x, endX, distance / length), z: MathUtils.lerp(z, endZ, distance / length) };
    distance -= length;
  }
  return { x: last[0], z: last[1] };
}

export const q01RoadStation = 10;
export const markerAreas = Object.freeze([
  // This education reserve audits an already-clear spot without affecting landscape placement.
  Object.freeze({ ...pointAlongRoad(routes.descent.points, q01RoadStation), radius: 1.35 }),
  ...openAreas.slice(1),
]);
export const markerAnchors = Object.freeze(markerAreas.map(({ x, z }, index) =>
  Object.freeze({ id: `Q0${index + 1}`, x, y: groundY(x, z), z, region: regions[index] })));

export function nearestEligibleMarker(position, activeAnchors, walkingSurface) {
  let nearest = null;
  let best = markerRange;
  for (const anchor of activeAnchors) {
    const dx = anchor.x - position.x;
    const dz = anchor.z - position.z;
    const distance = Math.hypot(dx, dz);
    if (distance > best || (distance === best && nearest && anchor.id >= nearest)) continue;
    const samples = Math.max(1, Math.ceil(distance / .10));
    let clear = walkingSurface.canStand(position.x, position.z);
    for (let i = 1; clear && i <= samples; i += 1) {
      const fraction = i / samples;
      const x = position.x + dx * fraction;
      const z = position.z + dz * fraction;
      const height = position.y + (anchor.y + arrowHeight - position.y) * fraction;
      clear = walkingSurface.canStand(x, z) && height > groundY(x, z);
    }
    if (clear) {
      nearest = anchor.id;
      best = distance;
    }
  }
  return nearest;
}

function arrowGeometry() {
  const arrow = new Shape();
  arrow.moveTo(-.105, .66);
  arrow.lineTo(.105, .66);
  arrow.lineTo(.105, .31);
  arrow.lineTo(.286, .31);
  arrow.lineTo(0, 0);
  arrow.lineTo(-.286, .31);
  arrow.lineTo(-.105, .31);
  arrow.closePath();
  const geometry = new ExtrudeGeometry(arrow, { depth: .08, bevelSize: .027, bevelThickness: .024, bevelSegments: 1 });
  geometry.translate(0, 0, -.04).scale(.70, .70, .70);
  const position = geometry.getAttribute('position');
  const normal = geometry.getAttribute('normal');
  const colors = new Float32Array(position.count * 3);
  for (let i = 0; i < position.count; i += 1) {
    const value = .42 + .40 * Math.abs(normal.getZ(i)) + .18 * Math.max(0, normal.getY(i));
    colors.set([value, value, value], i * 3);
  }
  geometry.setAttribute('color', new BufferAttribute(colors, 3));
  geometry.clearGroups();
  return geometry;
}

function labelTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = markerAnchors.length * tileWidth;
  canvas.height = 2 * tileHeight;
  const context = canvas.getContext('2d');
  context.font = '700 29px system-ui, sans-serif';
  context.textBaseline = 'middle';
  context.textAlign = 'center';
  context.lineWidth = 2;
  for (const completed of [false, true]) {
    markerAnchors.forEach(({ id }, index) => {
      const x = index * tileWidth;
      const y = completed ? tileHeight : 0;
      const accent = completed ? '#a3e1ba' : '#e8bd73';
      context.beginPath();
      context.roundRect(x + 5, y + 5, tileWidth - 10, tileHeight - 10, 10);
      context.fillStyle = '#151b27';
      context.fill();
      context.strokeStyle = accent;
      context.stroke();
      context.fillStyle = completed ? '#d9f6e4' : '#ffedc8';
      context.fillText(id, x + (completed ? 51 : 64), y + 28);
      if (completed) {
        context.beginPath();
        context.moveTo(x + 87, y + 26);
        context.lineTo(x + 93, y + 32);
        context.lineTo(x + 105, y + 20);
        context.lineWidth = 3;
        context.stroke();
        context.lineWidth = 2;
      }
    });
  }
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

function createBatches(group) {
  const geometry = arrowGeometry();
  const arrowMaterial = new MeshBasicMaterial({ vertexColors: true, toneMapped: false });
  const arrows = new InstancedMesh(geometry, arrowMaterial, markerAnchors.length);
  arrows.name = 'Floating question arrows';
  arrows.instanceMatrix.setUsage(DynamicDrawUsage);

  const positions = new BufferAttribute(new Float32Array(markerAnchors.length * 4 * 3), 3).setUsage(DynamicDrawUsage);
  const coordinates = new BufferAttribute(new Float32Array(markerAnchors.length * 4 * 2), 2);
  const quads = new BufferGeometry();
  quads.setAttribute('position', positions);
  quads.setAttribute('uv', coordinates);
  quads.setIndex(markerAnchors.flatMap((_, i) => [0, 1, 2, 0, 2, 3].map((corner) => 4 * i + corner)));
  const labelMaterial = new MeshBasicMaterial({ map: labelTexture(), alphaTest: .5, toneMapped: false });
  const labels = new Mesh(quads, labelMaterial);
  labels.name = 'Question labels and completion marks';
  // The two tiny batches span the entire route, with regular world depth tests.
  arrows.frustumCulled = labels.frustumCulled = false;
  group.add(arrows, labels);
  return { arrows, quads, positions, coordinates, trianglesPerMarker: geometry.getAttribute('position').count / 3 + 2 };
}

export function createQuestionMarkers(scene, walkingSurface) {
  const group = new Group();
  group.name = 'Floating Digital Electronics markers';
  group.visible = false;
  scene.add(group);
  const tint = { open: new Color('#e8bd73'), passed: new Color('#82d5a5') };
  const transform = new Object3D();
  let active = [];
  let completed = new Set();
  let batches;
  let circles;
  let circleStyle = defaultCircleStyle;
  let stylesDirty = true;
  let seconds = 0;
  let nearestId = null;

  function setAttempt(activeIds, passedIds) {
    active = markerAnchors.filter(({ id }) => activeIds.includes(id));
    completed = new Set(passedIds);
    stylesDirty = true;
    nearestId = null;
    if (!active.length) group.visible = false;
  }

  function update({ camera, walking, reducedMotion, delta, environmentTime = 0, quality }) {
    group.visible = walking && active.length > 0;
    if (!group.visible) {
      nearestId = null;
      return nearestId;
    }
    batches ??= createBatches(group);
    circles ??= createMagicCircles(group, markerAnchors, circleStyle);
    const { arrows, quads, positions, coordinates } = batches;
    seconds += Number.isFinite(delta) ? Math.max(0, delta) : 0;
    active.forEach((anchor, slot) => {
      const x = camera.position.x - anchor.x;
      const z = camera.position.z - anchor.z;
      const turn = Math.abs(x) + Math.abs(z) < .005 ? camera.rotation.y : Math.atan2(x, z);
      const scale = .68 + .32 * MathUtils.smoothstep(Math.hypot(x, z), .85, 3.4);
      const y = anchor.y + arrowHeight + (reducedMotion ? 0 : .082 * Math.sin(1.85 * seconds + slot * .83));
      transform.position.set(anchor.x, y, anchor.z);
      transform.rotation.y = turn;
      transform.scale.setScalar(scale);
      transform.updateMatrix();
      arrows.setMatrixAt(slot, transform.matrix);

      const acrossX = .5 * labelWidth * scale * Math.cos(turn);
      const acrossZ = -.5 * labelWidth * scale * Math.sin(turn);
      const floor = y + labelBottom * scale;
      const top = floor + labelHeight * scale;
      const start = slot * 4;
      positions.setXYZ(start, anchor.x - acrossX, floor, anchor.z - acrossZ);
      positions.setXYZ(start + 1, anchor.x + acrossX, floor, anchor.z + acrossZ);
      positions.setXYZ(start + 2, anchor.x + acrossX, top, anchor.z + acrossZ);
      positions.setXYZ(start + 3, anchor.x - acrossX, top, anchor.z - acrossZ);

      if (stylesDirty) {
        const passed = completed.has(anchor.id);
        const u = markerAnchors.indexOf(anchor) / markerAnchors.length;
        const uEnd = u + 1 / markerAnchors.length;
        const v = passed ? 0 : .5;
        coordinates.setXY(start, u, v);
        coordinates.setXY(start + 1, uEnd, v);
        coordinates.setXY(start + 2, uEnd, v + .5);
        coordinates.setXY(start + 3, u, v + .5);
        arrows.setColorAt(slot, passed ? tint.passed : tint.open);
      }
    });
    positions.needsUpdate = arrows.instanceMatrix.needsUpdate = true;
    if (stylesDirty) {
      coordinates.needsUpdate = arrows.instanceColor.needsUpdate = true;
      arrows.count = active.length;
      quads.setDrawRange(0, active.length * 6);
      circles.setAttempt(active.map(({ id }) => id), completed);
      stylesDirty = false;
    }
    circles.update(reducedMotion ? 0 : environmentTime, quality);
    nearestId = nearestEligibleMarker(camera.position, active, walkingSurface);
    return nearestId;
  }

  return {
    setAttempt, update,
    setCircleStyle(value) {
      if (!circleStyles.includes(value)) return;
      circleStyle = value;
      circles?.setStyle(value);
    },
    state() {
      const visibleIds = group.visible ? active.map(({ id }) => id) : [];
      const completedIds = active.filter(({ id }) => completed.has(id)).map(({ id }) => id);
      const circle = circles?.state();
      const triangles = group.visible ? circle.triangles : 0;
      return { visibleIds, completedIds, nearestId, anchors: markerAnchors, range: markerRange,
        drawCalls: group.visible ? 3 : 0, triangles: group.visible ? active.length * batches.trianglesPerMarker + triangles : 0,
        circles: { ...circle, visibleIds, completedIds: group.visible ? completedIds : [], style: circleStyle,
          triangles, accents: group.visible ? circle.accents : 0, textureBytes: circle?.textureBytes ?? 0 } };
    },
  };
}
