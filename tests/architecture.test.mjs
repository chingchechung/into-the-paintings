import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { Group } from 'three';
import { inspectGlb } from '../scripts/architecture/inspect-glb.mjs';
import { modelUrl, sampleIds } from '../src/architecture.js';
import { createWorld } from '../src/scene.js';
import { PLAYER } from '../src/world/config.js';
import { groundY } from '../src/world/terrain.js';
import { buildingAnchors, buildingFoundation } from '../src/world/village.js';

const close = (value, target, tolerance = 1e-5) => assert(Math.abs(value - target) < tolerance, `${value} ≈ ${target}`);

for (const id of sampleIds) {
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
    assert(model.nearGroundX <= anchor.width / 2 + .15, 'Walk-height trim stays within the protected footprint margin.');
    assert(model.nearGroundZ <= anchor.depth / 2 + .15, 'The threshold stays within the protected footprint margin.');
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
}

test('the accepted village proxies remain except for successfully replaced sample IDs', () => {
  const world = createWorld(new Group());
  const proxies = () => new Set(world.children.filter((object) => object.visible)
    .flatMap((object) => object.userData.proxyIds ?? []));
  assert.equal(proxies().size, 31);
  world.hideBuildingProxy('church');
  assert(!proxies().has('church'));
  assert(proxies().has('west-branch-house'));
  assert.equal(world.getObjectByName('Pointed church steeple').visible, false);
  world.hideBuildingProxy('west-branch-house');
  assert.equal(proxies().size, 29);
  for (const id of ['east-branch-house', 'first-cross-house', 'second-cross-house']) assert(proxies().has(id), id);
});
