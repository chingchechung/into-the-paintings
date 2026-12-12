import assert from 'node:assert/strict';
import test from 'node:test';
import { Scene } from 'three';
import { PLAYER } from '../src/player-config.js';
import { walkingDelta, walkingSpeed } from '../src/world/walking.js';
import { createRiversideArchitecture } from '../src/worlds/qingming-riverside/architecture-prototype.js';
import { createRainbowBridge } from '../src/worlds/qingming-riverside/bridge-prototype.js';
import { createCityReach } from '../src/worlds/qingming-riverside/handscroll-city.js';
import { createEastReach } from '../src/worlds/qingming-riverside/handscroll-east.js';
import {
  createHandscrollWalkingSurface, primaryRoads, questionSites, regionAt, regions, routePoints, routeStation, timberHeight,
} from '../src/worlds/qingming-riverside/handscroll-layout.js';
import { coreHalfWidth } from '../src/worlds/qingming-riverside/handscroll-terrain.js';
import { createWestReach } from '../src/worlds/qingming-riverside/handscroll-west.js';
import { createRiversideLandscape, groundY } from '../src/worlds/qingming-riverside/landscape-prototype.js';
import { cameraCandidates } from '../src/worlds/qingming-riverside/visual-prototype.js';
import { createQingmingMarkerOptions } from '../src/worlds/qingming-riverside/walking-markers.js';

const architecture = createRiversideArchitecture();
const bridge = createRainbowBridge(architecture.createMarketStalls);
const landscape = createRiversideLandscape(new Scene(), { width: coreHalfWidth * 2 });
const reaches = [createWestReach({ groundY }), createCityReach({ groundY }), createEastReach({ groundY })];
const newSolver = () => createHandscrollWalkingSurface({ architecture, bridge, landscape, reaches });

function walk(solver, points, support, accelerated = false) {
  let [x, z] = points[0];
  const start = solver.place(x, z, support);
  assert.notEqual(start, null, 'Standable route origin ' + points[0].join(','));
  let distance = 0;
  let previousHeight = start;
  let maximumResidual = 0;
  const visits = [support];
  for (const [toX, toZ] of points.slice(1)) {
    const length = Math.hypot(toX - x, toZ - z);
    if (length < 1e-8) continue;
    const heading = Math.atan2(x - toX, z - toZ);
    const frames = Math.ceil(length / (walkingSpeed(accelerated) * .1));
    const [dx, dz] = walkingDelta(heading, 1, 0, length / (frames * walkingSpeed(accelerated)), accelerated);
    for (let i = 0; i < frames; i += 1) {
      const [nextX, eyeY, nextZ] = solver.move(x, z, dx, dz);
      const moved = Math.hypot(nextX - x, nextZ - z);
      const foot = eyeY - PLAYER.eyeHeight;
      maximumResidual = Math.max(maximumResidual, Math.abs(foot - previousHeight) - moved * PLAYER.maxGrade);
      distance += moved;
      previousHeight = foot;
      [x, z] = [nextX, nextZ];
      const { supportId, footY } = solver.state(x, z);
      assert(Math.abs(foot - footY) < 1e-10);
      if (visits.at(-1) !== supportId) visits.push(supportId);
    }
    assert(Math.hypot(x - toX, z - toZ) < .001, `Reach ${toX},${toZ}; stopped at ${x},${z}`);
  }
  return { distance, visits, maximumResidual, state: solver.state(x, z) };
}

test('the graph and geometric 840 m main route connect all six regions', () => {
  const solver = newSolver();
  assert.deepEqual(regions.map(({ id }) => id), ['R1', 'R2a', 'R2b', 'R3', 'R4', 'R5']);
  assert.deepEqual(primaryRoads.map(({ points }) => regionAt(points[0][0]).id), regions.map(({ id }) => id));
  const known = new Set(['near-bank']);
  for (let pass = 0; pass < solver.supports.length; pass += 1) {
    for (const { from, to } of solver.transitions) {
      if (known.has(from) || known.has(to)) { known.add(from); known.add(to); }
    }
  }
  assert.equal(known.size, solver.supports.length);
  const forward = walk(solver, routePoints, 'rural-bank');
  const reverse = walk(solver, routePoints.toReversed(), 'garden-terrace', true);
  assert.deepEqual(forward.visits, ['rural-bank', 'rural-crossing', 'near-bank', 'near-approach',
    'bridge-deck', 'far-approach', 'far-bank', 'gate-crossing', 'city-bank', 'timber-far-ramp',
    'timber-deck', 'timber-near-ramp', 'near-bank', 'waterfront-crossing',
    'garden-bank', 'garden-ramp', 'garden-terrace']);
  assert.deepEqual(reverse.visits, forward.visits.toReversed());
  assert(Math.abs(forward.distance - 840) < 2);
  assert(Math.abs(forward.distance - reverse.distance) < .001);
  assert(Math.abs(routeStation(487, 24) - forward.distance) < .001);
  assert(forward.maximumResidual < 1e-6 && reverse.maximumResidual < 1e-6);
  assert.equal(forward.state.rejectedSteps + reverse.state.rejectedSteps, 0);
});

test('the city side street, dock and pool island each have physical connections', () => {
  const solver = newSolver();
  const side = walk(solver, [[142, -24], [142, -40], [231, -40], [231, -24]], 'city-bank');
  assert(Math.abs(side.distance - 121) < .001);
  const dock = walk(solver, [[-113, 24], [-113, 9]], 'near-bank');
  assert.deepEqual(dock.visits, ['near-bank', 'near-west-quay', 'west-dock']);
  const eastDock = walk(solver, [[300, 24], [300, 10.6]], 'near-bank');
  assert.deepEqual(eastDock.visits, ['near-bank', 'near-east-quay', 'waterfront-dock']);
  const garden = walk(solver, [[439, 24], [439, 46]], 'garden-bank');
  assert.deepEqual(garden.visits, ['garden-bank', 'pool-causeway', 'pool-island']);
  assert.equal(walk(solver, [[439, 46], [439, 24]], 'pool-island').state.supportId, 'garden-bank');
});

test('water, wooden rails, city wall and garden ramp enforce physical clearance', () => {
  const solver = newSolver();
  assert.equal(solver.place(200, 0), null, 'River is outside the support graph');
  assert.equal(solver.place(425, 48), null, 'Pool is outside the support graph');
  assert.equal(solver.place(320, 0, 'timber-deck'), timberHeight(0));
  assert(solver.move(320, 0, 12, 0)[0] < 324.2);
  assert(solver.place(105, -31, 'city-bank') !== null);
  assert(solver.move(105, -31, 12, 0)[0] < 111, 'City wall guards the side of the opening');
  const ramp = walk(solver, [[460, 24], [478, 24]], 'garden-bank', true);
  assert.deepEqual(ramp.visits, ['garden-bank', 'garden-ramp', 'garden-terrace']);
  assert.equal(ramp.state.footY, 2.8);
});

test('all expanded question sites and canonical return use deliberate support placement', () => {
  const solver = newSolver();
  const { markerAnchors } = createQingmingMarkerOptions(solver, questionSites);
  const origins = [[-19.4, 20.1], [-192, 24], [175, -24], [328, 25], [481, 24]];
  for (const [i, marker] of markerAnchors.entries()) {
    const [x, z] = origins[i];
    assert.notEqual(solver.place(x, z, marker.supportId), null, marker.id);
    assert(solver.reaches(x, z, marker), marker.id);
  }
  const c2 = cameraCandidates.c2;
  const [x, y, z] = c2.position;
  assert.equal(solver.place(x, z, c2.supportId) + PLAYER.eyeHeight, y);
  assert.equal(solver.state(x, z).supportId, 'near-bank');
});
