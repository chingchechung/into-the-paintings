import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { Group } from 'three';
import { measureClearance, rectangleGap, toLocal, toWorld } from '../scripts/architecture/building-clearance.mjs';
import { inspectGlb } from '../scripts/architecture/inspect-glb.mjs';
import { detailedBuildingIds, modelUrl } from '../src/architecture.js';
import { createWorld, walkingSurface } from '../src/scene.js';
import { PLAYER } from '../src/world/config.js';
import { groundY } from '../src/world/terrain.js';
import { buildingAnchors, buildingFoundation } from '../src/world/village.js';
import { walkingSpeed } from '../src/world/walking.js';

const close = (value, target, tolerance = 1e-5) => assert(Math.abs(value - target) < tolerance, `${value} ≈ ${target}`);

for (const id of detailedBuildingIds) {
  test(`${id} GLB has the approved ground pivot, facade and solid footprint`, async () => {
    const anchor = buildingAnchors.find((item) => item.id === id);
    assert(anchor.replacementCandidate);
    const foundation = buildingFoundation(anchor, groundY);
    const plinth = foundation.top - foundation.bottom;
    const model = inspectGlb(await readFile(modelUrl(id)), plinth + PLAYER.eyeHeight + PLAYER.radius);
    assert.equal(model.anchor.anchorId, id);
    assert.equal(model.anchor.frontAxis, '+Z');
    model.anchor.pivot.forEach((coordinate) => close(coordinate, 0));
    close(model.anchor.footprintWidth, anchor.width);
    close(model.anchor.footprintDepth, anchor.depth);
    close(model.anchor.foundationDepth, plinth);
    close(model.front[1], plinth);
    close(model.front[2], anchor.depth / 2);
    close(model.bounds.min[1], 0);
    close(foundation.bottom + model.bounds.min[1], foundation.bottom);
    assert(foundation.bottom < groundY(anchor.x, anchor.z) && foundation.top > groundY(anchor.x, anchor.z));
    const overhang = .35;
    assert(model.bounds.size[0] >= anchor.width - .015 && model.bounds.size[0] <= anchor.width + 2 * overhang);
    assert(model.bounds.size[2] >= anchor.depth - .015 && model.bounds.size[2] <= anchor.depth + 2 * overhang);
    const clearance = measureClearance(anchor, foundation, model);
    assert(clearance.minCenterGap > .1, 'Low sills and thresholds leave a positive separation to the player centre.');
    assert(clearance.closestRoad.lowerBound > 0, 'Low geometry and player radius clear the nearest sampled road.');
    assert(clearance.footingBelowLowestSample > 0 && clearance.wallBaseAboveHighestSample > 0, 'The footing spans the sampled site heights.');
    if (id === 'church') {
      close(foundation.bottom + model.bounds.max[1], foundation.top + anchor.towerHeight + anchor.spireHeight - .10, .01);
    } else {
      assert(model.bounds.max[1] > plinth + anchor.wallHeight + anchor.roofRise - .06);
      assert(model.bounds.max[1] < plinth + anchor.wallHeight + anchor.roofRise + .90);
    }
    assert(model.materials.some((material) => material.hasAlbedo && material.hasNormal));
    assert(model.materials.some(({ emissiveFactor }) => emissiveFactor?.some((value) => value > 0)));
    assert(model.images.every(({ width, height }) => width === 128 && height === 128));
  });

  test(`${id} exterior stops straight and diagonal approach at both paces`, () => {
    const anchor = buildingAnchors.find((item) => item.id === id);
    for (const accelerated of [false, true]) {
      for (const diagonal of [false, true]) {
        const halfWidth = anchor.width / 2;
        const halfDepth = anchor.depth / 2;
        const start = toWorld(anchor, diagonal ? halfWidth + 1 : 0, halfDepth + 1.15);
        assert(walkingSurface.canStand(...start), `${id}: clear exterior approach`);
        const target = toWorld(anchor, diagonal ? halfWidth - 1 : 0, halfDepth - 1.25);
        const distance = Math.hypot(target[0] - start[0], target[1] - start[1]);
        const perFrame = walkingSpeed(accelerated) * PLAYER.maxDelta;
        const steps = Math.ceil(distance / perFrame);
        const dx = (target[0] - start[0]) * perFrame / distance;
        const dz = (target[1] - start[1]) * perFrame / distance;
        let [x, z] = start;
        for (let step = 0; step < steps; step += 1) {
          const [nextX, y, nextZ] = walkingSurface.move(x, z, dx, dz);
          close(y, groundY(nextX, nextZ) + PLAYER.eyeHeight);
          [x, z] = [nextX, nextZ];
        }
        const gap = rectangleGap(...toLocal(anchor, x, z), halfWidth, halfDepth);
        assert(gap >= PLAYER.radius - 1e-6 && gap < PLAYER.radius + .16, `${id}: stops at exterior, gap ${gap}`);
      }
    }
  });
}

test('only the five detailed placements can be replaced, leaving 26 simplified houses', () => {
  const world = createWorld(new Group());
  const proxies = () => new Set(world.children.filter((object) => object.visible)
    .flatMap((object) => object.userData.proxyIds ?? []));
  assert.deepEqual(detailedBuildingIds, ['church', 'west-branch-house', 'east-branch-house', 'first-cross-house', 'second-cross-house']);
  assert.equal(proxies().size, 31);
  const expected = proxies();
  for (const id of detailedBuildingIds) {
    expected.delete(id);
    world.hideBuildingProxy(id);
    assert.deepEqual(proxies(), expected);
  }
  assert.equal(world.getObjectByName('Pointed church steeple').visible, false);
  assert.equal(proxies().size, 26);
});
