import assert from 'node:assert/strict';
import { test } from 'node:test';
import { PLAYER } from '../src/player-config.js';
import { walkingDelta } from '../src/world/walking.js';
import { createLayeredWalkingSurface, walkingBodyHeight } from '../src/worlds/qingming-riverside/walking-surfaces.js';
import { stackedLayout, stackedSupports } from './fixtures/phase-11a-stacked-surfaces.mjs';

const near = (actual, expected, tolerance = 1e-6) => assert(Math.abs(actual - expected) <= tolerance, `${actual} != ${expected}`);
const supportAt = (surface, [x, , z]) => surface.state(x, z).supportId;
const walk = (surface, [x, , z], dx, dz) => surface.move(x, z, dx, dz);

test('placement samples each sheet and keeps its explicit support until a valid transition or reset', () => {
  const surface = stackedSupports();
  assert.equal(surface.sampleHeight('lower', 0, 0), 0);
  assert.equal(surface.sampleHeight('upper', 0, 0), 2.4);
  assert.equal(surface.sampleHeight('ramp', 0, 0), null);
  assert.equal(surface.sampleHeight('missing', 0, 0), null);
  assert.equal(surface.place(8, 0, 'lower'), null);
  assert.equal(surface.place(0, 0, 'missing'), null);
  assert.equal(surface.place(0, 0), null, 'overlapping supported feet need an explicit identity');
  assert.equal(surface.place(0, 0, 'upper'), 2.4);
  assert.equal(surface.place(0, 0, 'missing'), null);
  assert.equal(surface.state(0, 0).supportId, 'upper', 'invalid reset is transactional');
  assert.equal(surface.place(0, 0, 'lower'), 0);
  assert.equal(surface.state(0, 0).eyeY, PLAYER.eyeHeight);
  assert.equal(surface.state(0, 0).bodyHeight, walkingBodyHeight);
  assert.equal(surface.state(0, 0).grade, 0);
  surface.clear();
  assert.equal(surface.state(0, 0).supportId, null);
  assert.throws(() => surface.move(0, 0, 1, 0), /initialized support/);
  const groundedHeight = surface.place(7, 0);
  near(groundedHeight, .8);
  assert.throws(() => surface.move(7, 0, Infinity, 0), /finite movement/);
});

test('lower and upper overlap in X/Z without a snap, fall, or marker interaction through the floor', () => {
  const surface = stackedSupports();
  for (const [id, footY, other] of [['lower', 0, 'upper'], ['upper', 2.4, 'lower']]) {
    assert.equal(surface.place(0, 0, id), footY);
    const [x, eyeY, z] = surface.move(0, 0, .85, .65);
    near(x, .85);
    near(z, .65);
    near(eyeY, footY + PLAYER.eyeHeight);
    assert.equal(surface.state(x, z).supportId, id);
    assert.equal(surface.reaches(x, z, { x, z, supportId: other }), false);
    assert.equal(surface.reaches(x, z, { x, z, supportId: id }), true);
    assert.equal(surface.state(x, z).transitionCount, 0);
  }
});

test('the same solver repeats connected ramp traversal in both directions at both speeds and low frame rate', () => {
  const surface = stackedSupports();
  const lift = surface.place(0, 0, 'upper');
  let position = [0, lift + PLAYER.eyeHeight, 0];
  const rampNames = ['upper', 'ramp', 'landing', 'ramp', 'upper'];
  let worstGrade = 0;
  for (let loop = 0; loop < 10; loop += 1) {
    const accelerated = loop % 2 !== 0;
    const seconds = loop % 3 === 0 ? .145 : 1 / 60;
    const sequence = ['upper'];
    for (const destination of [10.4, 0]) {
      const direction = Math.sign(destination - position[0]);
      const [dx, dz] = walkingDelta(0, 0, direction, seconds, accelerated);
      while ((destination - position[0]) * direction > 1e-8) {
        const distance = direction * Math.min(Math.abs(dx), Math.abs(destination - position[0]));
        const previous = position;
        position = walk(surface, position, distance, dz);
        const support = supportAt(surface, position);
        if (sequence.at(-1) !== support) sequence.push(support);
        const horizontal = Math.abs(position[0] - previous[0]);
        assert(horizontal > 0, 'the connected route makes uninterrupted progress');
        worstGrade = Math.max(worstGrade, Math.abs(position[1] - previous[1]) / horizontal);
      }
      // A walking update can stop on the ramp or its landing without changing support.
      assert.deepEqual(walk(surface, position, 0, 0), position);
    }
    assert.deepEqual(sequence, rampNames);
  }
  assert(worstGrade < PLAYER.maxGrade);
  near(worstGrade, .4, 1e-5);
  assert.equal(surface.state(0, 0).transitionCount, 40);
  assert.equal(surface.state(0, 0).rejectedSteps, 0);
});

test('a short interaction may use a connected portal but leaves the real support and counters untouched', () => {
  const surface = stackedSupports();
  assert.equal(surface.place(2.6, 0, 'upper'), 2.4);
  const before = surface.state(2.6, 0);
  assert.deepEqual(before.transitions, ['ramp']);
  assert(surface.reaches(2.6, 0, { x: 3.4, z: 0, supportId: 'ramp' }));
  assert(!surface.reaches(2.6, 0, { x: 3.4, z: 0, supportId: 'missing' }));
  assert.deepEqual(surface.state(2.6, 0), before);
  assert.equal(surface.place(.7, 2.4, 'upper'), 2.4);
  assert(!surface.reaches(.7, 2.4, { x: 2.1, z: 2.4, supportId: 'upper' }), 'stall wall occludes the interaction');
});

test('vertical clearance distinguishes body height from eye height and leaves a higher canopy walkable', () => {
  const surface = stackedSupports();
  assert(PLAYER.eyeHeight < 1.72 && 1.72 < walkingBodyHeight);
  assert.equal(surface.place(-.70, 0, 'lower'), 0);
  const blocked = surface.move(-.7, 0, -2, 0);
  assert(blocked[0] >= -.921 && blocked[0] < -.7);
  assert.equal(surface.state(blocked[0], blocked[2]).lastRejection, 'low-soffit');
  assert.equal(surface.place(-.70, 2, 'lower'), 0);
  near(surface.move(-.7, 2, -1.7, 0)[0], -2.4);
  assert.equal(surface.place(-.70, 0, 'upper'), 2.4);
  near(surface.move(-.7, 0, -1.7, 0)[0], -2.4, 1e-6);
});

test('radius, water, an invalid gap and a disconnected overlap reject movement deterministically', () => {
  const surface = stackedSupports();
  assert.equal(surface.place(1.8, 3.5, 'lower'), 0);
  assert(!surface.canStand(0, 3.9, 'lower'), 'center fits but the player extends beyond the edge');
  const first = surface.move(1.8, 3.5, 2, 1.2);
  assert(first[0] <= 3 - PLAYER.radius + 1e-6 && first[2] <= 4 - PLAYER.radius + 1e-6);
  assert.equal(supportAt(surface, first), 'lower');
  assert.equal(surface.place(1.8, 3.5, 'lower'), 0);
  assert.deepEqual(surface.move(1.8, 3.5, 2, 1.2), first);
  assert.equal(surface.place(2.6, 0, 'lower'), 0);
  const atRamp = surface.move(2.6, 0, 2, 0);
  assert(atRamp[0] <= 3 - PLAYER.radius + 1e-6);
  assert.equal(supportAt(surface, atRamp), 'lower');
  assert.equal(surface.place(0, -2.01, 'lower'), null);
  assert.equal(surface.place(3.09, 3, 'isolated'), null);
  assert.equal(surface.place(4, 3, 'isolated'), 0, 'the test island only supports deliberate placement');
});

test('direct and sprint-diagonal movement cannot bypass the upper rail or aperture endpoint', () => {
  const surface = stackedSupports();
  assert.equal(surface.place(0, -1.2, 'upper'), 2.4);
  const direct = surface.move(0, -1.2, 0, -1);
  assert(direct[2] >= -1.8 + .06 + PLAYER.radius - 1e-6);
  assert.equal(surface.state(direct[0], direct[2]).lastRejection, 'upper-rail');
  const [dx, dz] = walkingDelta(0, 1, 1, PLAYER.maxDelta, true);
  near(Math.hypot(dx, dz), .57);
  let position = direct;
  for (let i = 0; i < 12; i += 1) position = walk(surface, position, dx, dz);
  assert(position[2] >= -1.8 + .06 + PLAYER.radius - 1e-6);
  assert(position[0] <= 3 - PLAYER.radius + 1e-6);
  assert.equal(supportAt(surface, position), 'upper');
  assert.equal(surface.place(2.4, .85, 'upper'), 2.4);
  const outsideOpening = surface.move(2.4, .85, 1, 0);
  assert(outsideOpening[0] <= 3 - PLAYER.radius + 1e-6);
  assert.equal(supportAt(surface, outsideOpening), 'upper');
});

test('an over-grade branch and a mismatched seam reject crossing', () => {
  const surface = stackedSupports();
  assert.equal(surface.place(9.9, .4, 'landing'), 0);
  const steep = surface.move(9.9, .4, 0, 1.5);
  assert(steep[2] <= 1 + 1e-6);
  assert.equal(surface.state(steep[0], steep[2]).lastRejection, 'grade');
  assert(!surface.state(steep[0], steep[2]).transitions.includes('steep'));
  assert.equal(supportAt(surface, steep), 'landing');

  const mismatched = createLayeredWalkingSurface({
    ...stackedLayout,
    supports: stackedLayout.supports.map((patch) => patch.id === 'ramp'
      ? { ...patch, heightAt: (x, z) => patch.heightAt(x, z) + .02 } : patch),
  });
  assert.equal(mismatched.place(2.3, 0, 'upper'), 2.4);
  const blocked = mismatched.move(2.3, 0, 1.3, 0);
  assert(blocked[0] <= 3 - PLAYER.radius + 1e-6, 'the required radius cannot overhang a height discontinuity');
  assert.equal(supportAt(mismatched, blocked), 'upper');
  assert.throws(() => createLayeredWalkingSurface({
    ...stackedLayout,
    transitions: [...stackedLayout.transitions, { from: 'lower', to: 'isolated', axis: 'x', at: 3, min: 2, max: 4 }],
  }), /exact shared edge/);
});

test('an obstacle just beyond a seam blocks its portal before the player center crosses', () => {
  const surface = createLayeredWalkingSurface({
    ...stackedLayout,
    supports: stackedLayout.supports.map((patch) => patch.id === 'ramp'
      ? { ...patch, obstacles: [{ id: 'portal-post', x: 3.06, z: 0, radius: .15, minY: 2.3, maxY: 3.5 }] } : patch),
  });
  assert.equal(surface.place(2.3, 0, 'upper'), 2.4);
  const blocked = surface.move(2.3, 0, 1, 0);
  assert(blocked[0] <= 3.06 - .15 - PLAYER.radius + 1e-6);
  assert.equal(supportAt(surface, blocked), 'upper');
});
