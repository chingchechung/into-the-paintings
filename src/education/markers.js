import { MathUtils } from 'three';
import { createMarkerDisplay, findNearestMarker } from './marker-display.js';
import { openAreas } from '../world/landscape-layout.js';
import { routes } from '../world/roads.js';
import { groundY } from '../world/terrain.js';
import { circleStyles, createMagicCircles, defaultCircleStyle } from './magic-circles.js';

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

export { markerRange } from './marker-display.js';

export function nearestEligibleMarker(position, activeAnchors, walkingSurface) {
  return findNearestMarker(position, activeAnchors, walkingSurface, groundY);
}

export function createQuestionMarkers(scene, walkingSurface) {
  return createMarkerDisplay(scene, {
    walkingSurface, groundY, markerAnchors, createCircles: createMagicCircles, circleStyles, defaultCircleStyle,
  });
}
