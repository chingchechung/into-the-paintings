import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Group, PerspectiveCamera } from 'three';
import { createQuestionMarkers, markerAnchors, markerAreas, markerRange, nearestEligibleMarker, q01RoadStation } from '../src/education/markers.js';
import { circleDivisions, circleRadius, createCircleSurface } from '../src/education/magic-circles.js';
import { walkingSurface } from '../src/scene.js';
import { PLAYER } from '../src/world/config.js';
import { environmentLayout, openAreas, roadGap } from '../src/world/landscape-layout.js';
import { roadLift } from '../src/world/roads.js';
import { bounds, groundY } from '../src/world/terrain.js';
import { createWalkingSurface, walkingSpeed } from '../src/world/walking.js';
import { markerWalkRoutes } from './marker-route.mjs';

const standing = (x, z) => ({ x, y: groundY(x, z) + PLAYER.eyeHeight, z });

test('Q01 is clear on the downhill road after the opening, with the other four anchors and colliders preserved', () => {
  assert.deepEqual(markerAnchors.map(({ id }) => id), ['Q01', 'Q02', 'Q03', 'Q04', 'Q05']);
  assert.equal(environmentLayout.colliders.length, 45);
  markerAnchors.forEach(({ x, y, z }, index) => {
    const area = markerAreas[index];
    assert(Math.hypot(x - area.x, z - area.z) < area.radius);
    assert.equal(y, groundY(x, z));
    assert(walkingSurface.canStand(x, z));
  });
  assert.deepEqual(markerAreas.slice(1), openAreas.slice(1));
  assert.equal(nearestEligibleMarker(standing(0, 82), markerAnchors, walkingSurface), null);
  const route = markerWalkRoutes[0].points;
  const distance = route.slice(1).reduce((sum, [x, z], i) => sum + Math.hypot(x - route[i][0], z - route[i][1]), 0);
  assert(Math.abs(distance - q01RoadStation) < .00001);
  assert(roadGap(markerAnchors[0].x, markerAnchors[0].z) < -1.69);
  const [q01] = markerAnchors;
  assert(environmentLayout.plants.every(({ x, z, footprint }) =>
    Math.hypot(x - q01.x, z - q01.z) - footprint > markerAreas[0].radius));
  for (let angle = 0; angle < Math.PI * 2; angle += Math.PI / 12) {
    const distance = markerRange - .01;
    const from = standing(q01.x + Math.cos(angle) * distance, q01.z + Math.sin(angle) * distance);
    assert.equal(nearestEligibleMarker(from, [q01], walkingSurface), 'Q01');
  }
});

test('all terrain-conforming circle faces keep clearance over the sampled terrain and lifted road', () => {
  const width = 2 * circleRadius / circleDivisions;
  for (const anchor of markerAnchors) {
    const { height, pavement } = createCircleSurface(anchor);
    for (let row = 0; row < circleDivisions; row += 1) {
      for (let col = 0; col < circleDivisions; col += 1) {
        const x = anchor.x - circleRadius + col * width;
        const z = anchor.z - circleRadius + row * width;
        const a = height(x, z), b = height(x, z + width);
        const c = height(x + width, z), d = height(x + width, z + width);
        for (let j = 0; j <= 8; j += 1) {
          for (let i = 0; i <= 8; i += 1) {
            const u = i / 8, v = j / 8;
            const xx = x + u * width, zz = z + v * width;
            assert.equal(roadGap(xx, zz) < 0, pavement, anchor.id);
            const interpolated = u + v <= 1 ? a * (1 - u - v) + b * v + c * u : d * (u + v - 1) + b * (1 - u) + c * (1 - v);
            const clearance = interpolated - groundY(xx, zz) - (pavement ? roadLift : 0);
            assert(clearance > .01 && clearance < .014, `${anchor.id} circle clearance ${clearance}`);
          }
        }
      }
    }
  }
});

test('the continuous road and clearing route reaches every marker at both accepted paces', () => {
  for (const Shift of [false, true]) {
    const maxFrameStep = walkingSpeed(Shift) / 60;
    let [x, z] = markerWalkRoutes[0].points[0];
    for (const { id, points } of markerWalkRoutes) {
      assert(Math.hypot(x - points[0][0], z - points[0][1]) < 1e-6);
      for (const [targetX, targetZ] of points.slice(1)) {
        const frames = Math.max(1, Math.ceil(Math.hypot(targetX - x, targetZ - z) / maxFrameStep));
        const dx = (targetX - x) / frames;
        const dz = (targetZ - z) / frames;
        for (let frame = 0; frame < frames; frame += 1) [x, , z] = walkingSurface.move(x, z, dx, dz);
        assert(Math.hypot(x - targetX, z - targetZ) < 1e-6, `${id} blocked en route to ${[targetX, targetZ]}`);
      }
      assert.equal(nearestEligibleMarker(standing(x, z), markerAnchors, walkingSurface), id);
    }
  }
});

test('questions beyond range, behind an obstacle and absent from active IDs are ineligible', () => {
  const [anchor] = markerAnchors;
  const approach = standing(anchor.x, anchor.z + 2);
  const wall = createWalkingSurface(groundY, bounds, [{ x: anchor.x, z: anchor.z + 1, halfWidth: .5, halfDepth: .25, yaw: 0 }]);
  assert(wall.canStand(anchor.x, anchor.z));
  assert(wall.canStand(approach.x, approach.z));
  assert.equal(nearestEligibleMarker(approach, [anchor], wall), null);
  assert.equal(nearestEligibleMarker(standing(anchor.x, anchor.z + markerRange + .01), [anchor], walkingSurface), null);
  const fifth = markerAnchors[4];
  assert.equal(nearestEligibleMarker(standing(fifth.x, fifth.z), markerAnchors.slice(0, 4), walkingSurface), null);
  assert.equal(nearestEligibleMarker(standing(fifth.x, fifth.z), markerAnchors, walkingSurface), 'Q05');
  assert.equal(nearestEligibleMarker(approach, [{ ...anchor, id: 'Q02' }, anchor], walkingSurface), 'Q01');
});

test('the stationary painting view allocates no marker texture or draw batches', () => {
  const scene = new Group();
  const camera = new PerspectiveCamera();
  camera.position.set(0, 14.329, 82);
  const markers = createQuestionMarkers(scene, walkingSurface);
  markers.setAttempt(markerAnchors.slice(0, 4).map(({ id }) => id), ['Q01']);
  assert.equal(markers.update({ camera, walking: false, reducedMotion: false, delta: .016 }), null);
  assert.deepEqual(markers.state().visibleIds, []);
  assert.deepEqual(markers.state().completedIds, ['Q01']);
  assert.equal(markers.state().drawCalls, 0);
  assert.equal(scene.children[0].children.length, 0);
});
