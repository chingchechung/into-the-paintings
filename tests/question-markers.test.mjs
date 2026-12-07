import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Group, PerspectiveCamera } from 'three';
import { createQuestionMarkers, markerAnchors, markerRange, nearestEligibleMarker } from '../src/education/markers.js';
import { walkingSurface } from '../src/scene.js';
import { PLAYER } from '../src/world/config.js';
import { environmentLayout, openAreas } from '../src/world/landscape-layout.js';
import { bounds, groundY } from '../src/world/terrain.js';
import { createWalkingSurface, walkingSpeed } from '../src/world/walking.js';
import { markerWalkRoutes } from './marker-route.mjs';

const standing = (x, z) => ({ x, y: groundY(x, z) + PLAYER.eyeHeight, z });

test('five markers preserve the original reservations, collision inventory and start access', () => {
  assert.deepEqual(markerAnchors.map(({ id }) => id), ['Q01', 'Q02', 'Q03', 'Q04', 'Q05']);
  assert.equal(environmentLayout.colliders.length, 45);
  markerAnchors.forEach(({ x, y, z }, index) => {
    const area = openAreas[index];
    assert(Math.hypot(x - area.x, z - area.z) < area.radius);
    assert.equal(y, groundY(x, z));
    assert(walkingSurface.canStand(x, z));
  });
  assert.equal(nearestEligibleMarker(standing(0, 82), markerAnchors, walkingSurface), 'Q01');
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
