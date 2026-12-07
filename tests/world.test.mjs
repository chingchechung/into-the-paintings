import assert from 'node:assert/strict';
import test from 'node:test';
import { Group, Raycaster, Vector3 } from 'three';
import { walkingSurface } from '../src/scene.js';
import { HILLSIDE_START, PLAYER, VILLAGE_ENTRY } from '../src/world/config.js';
import { landscapeColliders } from '../src/world/landscape.js';
import { addRoads, roadEdges, roadLift, roadNodes, routes } from '../src/world/roads.js';
import { addTerrain, bounds, groundY, terrainGrid } from '../src/world/terrain.js';
import { buildingAnchors, buildingColliders } from '../src/world/village.js';
import { createWalkingSurface, walkingDelta, walkingSpeed } from '../src/world/walking.js';

const close = (actual, expected, tolerance = 1e-6) => assert.ok(Math.abs(actual - expected) < tolerance, `${actual} ≈ ${expected}`);

test('ground sampling matches the actual mesh on shared edges, triangles and the perimeter', () => {
  const mesh = addTerrain(new Group());
  mesh.updateMatrixWorld(true);
  const ray = new Raycaster(new Vector3(), new Vector3(0, -1, 0));
  const { minX, minZ, step, cellsX, cellsZ } = terrainGrid;
  for (const [u, v] of [[0, 0], [10, 16.4], [11.25, 24.5], [11.7, 24.3], [70.5, 68], [78.1, 47.95], [cellsX - 0.001, cellsZ - 0.01]]) {
    const x = minX + u * step;
    const z = minZ + v * step;
    ray.ray.origin.set(x, 150, z);
    const result = ray.intersectObject(mesh)[0];
    assert.ok(result);
    close(result.point.y, groundY(x, z), 5e-5);
    close(groundY(x + 1e-7, z), groundY(x - 1e-7, z));
  }
});

test('road surfaces follow the terrain triangles at interior points and intersections', () => {
  const road = addRoads(new Group(), groundY);
  const { index, attributes: { position } } = road.geometry;
  const vertex = (offset) => index ? index.getX(offset) : offset;
  for (let triangle = 0; triangle < (index?.count ?? position.count); triangle += 3) {
    const a = vertex(triangle), b = vertex(triangle + 1), c = vertex(triangle + 2);
    const x = (position.getX(a) + position.getX(b) + position.getX(c)) / 3;
    const y = (position.getY(a) + position.getY(b) + position.getY(c)) / 3;
    const z = (position.getZ(a) + position.getZ(b) + position.getZ(c)) / 3;
    close(y, groundY(x, z) + roadLift, 5e-5);
  }
  const ray = new Raycaster(new Vector3(), new Vector3(0, -1, 0));
  for (const [x, z] of Object.values(roadNodes)) {
    ray.ray.origin.set(x, 120, z);
    assert(ray.intersectObject(road).length, `Paved surface at ${x},${z}`);
  }
});

test('the road graph is connected with two branches and exactly two transverse streets', () => {
  assert.deepEqual(Object.keys(routes), ['descent', 'left', 'right', 'cross1', 'cross2']);
  assert.deepEqual(roadNodes.start, [HILLSIDE_START.x, HILLSIDE_START.z]);
  assert.deepEqual(roadNodes.entry, [VILLAGE_ENTRY.x, VILLAGE_ENTRY.z]);
  assert.deepEqual(roadEdges.filter(({ route }) => route.startsWith('cross')).map(({ from, to }) => [from, to]), [
    ['leftCross1', 'rightCross1'], ['leftCross2', 'rightCross2'],
  ]);
  assert.deepEqual(roadEdges.filter(({ from }) => from === 'entry').map(({ route }) => route), ['left', 'right']);
  const connected = new Set(['start']);
  for (let pass = 0; pass < roadEdges.length; pass += 1) {
    for (const { from, to } of roadEdges) if (connected.has(from)) connected.add(to);
  }
  assert.equal(connected.size, Object.keys(roadNodes).length);
  assert.equal(roadEdges.length, 9);
});

test('the composition preserves five replacement candidates and clear road shoulders', () => {
  assert.equal(buildingAnchors.length, 31);
  assert.deepEqual(buildingAnchors.filter((anchor) => anchor.replacementCandidate).map((anchor) => anchor.id).sort(), [
    'church', 'east-branch-house', 'first-cross-house', 'second-cross-house', 'west-branch-house',
  ]);
  for (const [name, { points, width }] of Object.entries(routes)) {
    const shoulder = width / 2 - PLAYER.radius;
    for (let index = 1; index < points.length; index += 1) {
      const [x, z] = points[index - 1];
      const [nextX, nextZ] = points[index];
      const dx = nextX - x;
      const dz = nextZ - z;
      const length = Math.hypot(dx, dz);
      const samples = Math.max(1, Math.ceil(length / 0.5));
      for (let sample = 0; sample <= samples; sample += 1) {
        const fraction = sample / samples;
        for (const offset of [-shoulder, shoulder]) {
          const sampleX = x + fraction * dx + offset * dz / length;
          const sampleZ = z + fraction * dz - offset * dx / length;
          assert(walkingSurface.canStand(sampleX, sampleZ), `${name} shoulder at ${sampleX},${sampleZ}`);
        }
      }
    }
  }
});

test('the player can walk every route in both directions, grounded throughout each traverse', () => {
  for (const [name, { points }] of Object.entries(routes)) {
    for (const reverse of [false, true]) {
      const sequence = reverse ? points.toReversed() : points;
      let [x, z] = sequence[0];
      assert(walkingSurface.canStand(x, z));
      for (const [targetX, targetZ] of sequence.slice(1)) {
        const dx = targetX - x, dz = targetZ - z;
        const steps = Math.max(1, Math.ceil(Math.hypot(dx, dz) / (PLAYER.walkSpeed * PLAYER.maxDelta)));
        for (let step = 0; step < steps; step += 1) {
          const before = groundY(x, z);
          const [nextX, y, nextZ] = walkingSurface.move(x, z, dx / steps, dz / steps);
          close(nextX, x + dx / steps);
          close(nextZ, z + dz / steps);
          close(y, groundY(nextX, nextZ) + PLAYER.eyeHeight);
          if (name === 'descent') assert((y - PLAYER.eyeHeight - before) * (reverse ? -1 : 1) <= 1e-6);
          x = nextX;
          z = nextZ;
        }
      }
    }
  }
});

test('solid church and roadside house walls stop the circle while leaving walk space outside', () => {
  for (const id of ['church', 'west-branch-house', 'east-branch-house']) {
    const building = buildingColliders.find((candidate) => candidate.id === id);
    assert(building, id);
    const { x, z, yaw, halfDepth } = building;
    const side = [Math.sin(yaw), Math.cos(yaw)];
    const startX = x + side[0] * (halfDepth + 1.12);
    const startZ = z + side[1] * (halfDepth + 1.12);
    assert(walkingSurface.canStand(startX, startZ), `${id} exterior`);
    const [finalX, y, finalZ] = walkingSurface.move(startX, startZ, -side[0] * 3.4, -side[1] * 3.4);
    const depth = (finalX - x) * side[0] + (finalZ - z) * side[1];
    assert(depth >= halfDepth + PLAYER.radius - 1e-6 && depth < halfDepth + 0.6, `${id} stop at wall`);
    close(y, groundY(finalX, finalZ) + PLAYER.eyeHeight);
  }
});

test('diagonal speed, world edges, and maximum climb stay constrained', () => {
  const horizontal = walkingDelta(0.6, 1, 0, 0.1);
  const diagonal = walkingDelta(0.6, 1, 1, 0.1);
  close(Math.hypot(...horizontal), Math.hypot(...diagonal));
  const flat = createWalkingSurface(() => 0, bounds, []);
  const edge = flat.move(bounds.maxX - 0.5, bounds.maxZ - 0.5, 1, 1);
  close(edge[0], bounds.maxX - PLAYER.radius);
  close(edge[2], bounds.maxZ - PLAYER.radius);
  const steep = createWalkingSurface((x) => x * 0.8, bounds, []);
  const blocked = steep.move(0, 0, 0.5, 0.2);
  close(blocked[0], 0);
  close(blocked[2], 0.2);
});

test('ordinary and Shift paces normalize diagonals and give the expected descent times', () => {
  const points = routes.descent.points;
  const length = points.slice(1).reduce((sum, [x, z], index) =>
    sum + Math.hypot(x - points[index][0], z - points[index][1]), 0);
  for (const [accelerated, speed, seconds] of [[false, 3.8, 26.8], [true, 5.7, 17.9]]) {
    close(walkingSpeed(accelerated), speed);
    for (const right of [0, 1]) {
      close(Math.hypot(...walkingDelta(0.6, 1, right, 0.1, accelerated)), speed * 0.1);
    }
    assert(walkingDelta(0.6, 0, 0, 0.1, accelerated).every((axis) => axis === 0));
    assert.equal(Number((length / speed).toFixed(1)), seconds);
  }
});

test('maximum accelerated travel uses 0.10 m collision substeps and respects the slope limit', () => {
  assert.equal(PLAYER.maxStep, 0.10);
  const [dx, dz] = walkingDelta(0, 0, 1, PLAYER.maxDelta, true);
  const samples = [];
  const grade = createWalkingSurface((x) => {
    samples.push(x);
    return 0.40 * x;
  }, bounds, []);
  const [x, y] = grade.move(0, 0, dx, dz);
  close(x, 0.57);
  close(y, 0.40 * x + PLAYER.eyeHeight);
  assert.equal(samples.length, 13, 'Six collision substeps plus final ground sample');
  for (let index = 1; index < samples.length; index += 2) {
    assert(Math.abs(samples[index] - samples[index - 1]) <= PLAYER.maxStep);
  }
  const steep = createWalkingSurface((x) => 0.80 * x, bounds, []);
  assert.deepEqual(steep.move(0, 0, dx, dz), [0, PLAYER.eyeHeight, 0]);
});

test('accelerated movement still stops at a cypress trunk and a stone field wall', () => {
  for (const id of ['East cypress', 'upper-field-wall']) {
    const obstacle = landscapeColliders.find((item) => item.id === id);
    assert(obstacle, id);
    const { x, z, yaw = 0 } = obstacle;
    const [outX, outZ] = [Math.cos(yaw), -Math.sin(yaw)];
    const rim = (obstacle.radius ?? obstacle.halfWidth) + PLAYER.radius;
    const start = rim + 1.5;
    let position = [x + outX * start, 0, z + outZ * start];
    assert(walkingSurface.canStand(position[0], position[2]), `${id}: approach is clear`);
    const [dx, dz] = walkingDelta(Math.atan2(outX, outZ), 1, 0, PLAYER.maxDelta, true);
    for (let step = 0; step < 8; step += 1) {
      position = walkingSurface.move(position[0], position[2], dx, dz);
    }
    const gap = (position[0] - x) * outX + (position[2] - z) * outZ;
    assert(gap >= rim - 1e-6 && gap < rim + PLAYER.maxStep, `${id}: stops at the blocker`);
    close(position[1], groundY(position[0], position[2]) + PLAYER.eyeHeight);
  }
});
