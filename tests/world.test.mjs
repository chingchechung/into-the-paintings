import assert from 'node:assert/strict';
import test from 'node:test';
import { Group, Raycaster, Vector3 } from 'three';
import { walkingSurface } from '../src/scene.js';
import { HILLSIDE_START, PLAYER, VILLAGE_ENTRY } from '../src/world/config.js';
import { addRoads, roadEdges, roadLift, roadNodes, routes } from '../src/world/roads.js';
import { addTerrain, bounds, groundY, terrainGrid } from '../src/world/terrain.js';
import { buildingColliders } from '../src/world/village.js';
import { createWalkingSurface, walkingDelta } from '../src/world/walking.js';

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
