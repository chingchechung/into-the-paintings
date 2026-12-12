import assert from 'node:assert/strict';
import test from 'node:test';
import { Scene } from 'three';
import { findNearestMarker, markerRange } from '../src/education/marker-display.js';
import { PLAYER } from '../src/player-config.js';
import { createRiversideArchitecture } from '../src/worlds/qingming-riverside/architecture-prototype.js';
import { createRainbowBridge } from '../src/worlds/qingming-riverside/bridge-prototype.js';
import { createRiversideLandscape } from '../src/worlds/qingming-riverside/landscape-prototype.js';
import { createRiversideWalkingSurface } from '../src/worlds/qingming-riverside/walking-layout.js';
import { createQingmingMarkerOptions } from '../src/worlds/qingming-riverside/walking-markers.js';
import { stackedSupports } from './fixtures/phase-11a-stacked-surfaces.mjs';

function stand(surface, x, z, supportId) {
  const footY = surface.place(x, z, supportId);
  assert(Number.isFinite(footY), `Expected a clear position on ${supportId} at ${x}, ${z}`);
  return { x, y: footY + PLAYER.eyeHeight, z };
}

const nearest = (position, anchors, canReachMarker) =>
  findNearestMarker(position, anchors, undefined, undefined, canReachMarker);
const reachability = (surface) => (position, anchor) => surface.reaches(position.x, position.z, anchor);

test('coincident upper and lower arrows only qualify on the occupied support', () => {
  const surface = stackedSupports();
  const sites = [
    { id: 'Q01', x: 0, z: 0, supportId: 'upper' },
    { id: 'Q02', x: 0, z: 0, supportId: 'lower' },
  ];
  const lower = stand(surface, 0, 0, 'lower');
  assert.equal(nearest(lower, sites.slice(0, 1), reachability(surface)), null);
  assert.equal(nearest(lower, sites, reachability(surface)), 'Q02');
  const upper = stand(surface, 0, 0, 'upper');
  assert.equal(nearest(upper, sites.slice(1), reachability(surface)), null);
  assert.equal(nearest(upper, sites, reachability(surface)), 'Q01');
  surface.clear();
  assert.equal(nearest(upper, sites, reachability(surface)), null);
});

test('a marker across a clear ramp seam qualifies without transferring the player', () => {
  const surface = stackedSupports();
  const position = stand(surface, 2.6, 0, 'upper');
  const before = surface.state(position.x, position.z);
  const sites = [{ id: 'Q01', x: 3.4, z: 0, supportId: 'ramp' }];
  assert.equal(nearest(position, sites, reachability(surface)), 'Q01');
  assert.deepEqual(surface.state(position.x, position.z), before);
});

test('a wall blocks the direct marker path so another reachable question can qualify', () => {
  const surface = stackedSupports();
  const position = stand(surface, .7, 2.4, 'upper');
  const blocked = { id: 'Q01', x: 2.1, z: 2.4, supportId: 'upper' };
  const accessible = { id: 'Q02', x: -.9, z: 2.4, supportId: 'upper' };
  assert.equal(nearest(position, [blocked], reachability(surface)), null);
  assert.equal(nearest(position, [blocked, accessible], reachability(surface)), 'Q02');
});

test('each temporary Qingming question sits on a reachable site with deterministic range and ordering', () => {
  const architecture = createRiversideArchitecture();
  const bridge = createRainbowBridge(architecture.createMarketStalls);
  const landscape = createRiversideLandscape(new Scene());
  const surface = createRiversideWalkingSurface({ architecture, bridge, landscape });
  const { markerAnchors, canReachMarker } = createQingmingMarkerOptions(surface);
  assert.deepEqual(markerAnchors.map(({ supportId }) => supportId),
    ['near-west-quay', 'near-approach', 'bridge-deck', 'far-bank', 'far-bank']);
  for (const anchor of markerAnchors) {
    const position = stand(surface, anchor.x, anchor.z + 2, anchor.supportId);
    assert.equal(anchor.y, surface.sampleHeight(anchor.supportId, anchor.x, anchor.z));
    assert.equal(nearest(position, markerAnchors, canReachMarker), anchor.id);
  }
  const midpoint = stand(surface, 0, -26.5, 'far-bank');
  assert.equal(nearest(midpoint, markerAnchors.toReversed(), canReachMarker), 'Q04');
  const fifth = markerAnchors.at(-1);
  const justInside = stand(surface, fifth.x, fifth.z - markerRange + .01, fifth.supportId);
  assert.equal(nearest(justInside, markerAnchors, canReachMarker), 'Q05');
  assert.equal(nearest(justInside, markerAnchors.slice(0, 4), canReachMarker), null);
  const justOutside = stand(surface, fifth.x, fifth.z - markerRange - .01, fifth.supportId);
  assert.equal(nearest(justOutside, markerAnchors, canReachMarker), null);
});
