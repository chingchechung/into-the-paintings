import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { Group } from 'three';
import { splitGlb } from '../scripts/architecture/inspect-glb.mjs';
import { walkingSurface } from '../src/scene.js';
import { PLAYER } from '../src/world/config.js';
import { addLandscape, landscapeColliders } from '../src/world/landscape.js';
import {
  canDress, environmentLayout, fieldWalls, foregroundCrownColliders, foregroundCypress, landscapeLayout, landscapeSeed, landscapeZones, openAreas, roadGap,
} from '../src/world/landscape-layout.js';
import { roadNodes, routes } from '../src/world/roads.js';
import { createPlantLibrary } from '../src/world/plant-geometry.js';
import { bounds, groundY } from '../src/world/terrain.js';
import { buildingAnchors, buildingColliders } from '../src/world/village.js';
import { createWalkingSurface, walkingDelta } from '../src/world/walking.js';

const gapToRectangle = (x, z, { x: centreX, z: centreZ, yaw, halfWidth, halfDepth }) => {
  const dx = x - centreX;
  const dz = z - centreZ;
  const c = Math.cos(yaw);
  const s = Math.sin(yaw);
  return Math.hypot(Math.max(0, Math.abs(dx * c - dz * s) - halfWidth), Math.max(0, Math.abs(dx * s + dz * c) - halfDepth));
};

function follow(surface, startX, startZ, delta, frames) {
  let x = startX;
  let z = startZ;
  let y = groundY(x, z) + PLAYER.eyeHeight;
  for (let index = 0; index < frames; index += 1) [x, y, z] = surface.move(x, z, ...delta);
  return [x, y, z];
}

test('the authored landscape repeats at the configured seed while a different seed varies the undergrowth', () => {
  const first = landscapeLayout(landscapeSeed);
  const second = landscapeLayout(landscapeSeed + 1);
  assert.deepEqual(first, environmentLayout);
  assert.notDeepEqual(second.plants.filter(({ kind }) => kind === 'grass'), first.plants.filter(({ kind }) => kind === 'grass'));
  assert.deepEqual(second.colliders, first.colliders, 'The explicit terrain obstacles stay put');
  const ids = new Set(first.plants.map(({ id }) => id));
  assert.equal(ids.size, first.plants.length);
  assert.deepEqual(new Set(first.plants.map(({ zone }) => zone)), new Set(Object.keys(landscapeZones)));
});

test('plants sit on the sampled terrain and leave access to the pavement, buildings and approaches', () => {
  for (const { id, x, y, z, footprint, legacy } of environmentLayout.plants) {
    assert.equal(y, groundY(x, z), `${id} height samples the authoritative terrain`);
    if (legacy) continue;
    assert(canDress(x, z, footprint), `${id} passes the live placement rule`);
    assert(roadGap(x, z) >= footprint + PLAYER.radius + .08, `${id} clears the pavement`);
    for (const collider of buildingColliders) {
      assert(gapToRectangle(x, z, collider) >= footprint + .13, `${id} clears ${collider.id}`);
    }
    for (const { id: anchorId, x: centreX, z: centreZ, yaw, width, depth } of buildingAnchors) {
      const dx = x - centreX;
      const dz = z - centreZ;
      const localX = dx * Math.cos(yaw) - dz * Math.sin(yaw);
      const localZ = dx * Math.sin(yaw) + dz * Math.cos(yaw);
      const nearDoor = Math.abs(localX) < width * .31 && localZ > depth / 2 && localZ < depth / 2 + 1.7;
      assert(!nearDoor, `${id} leaves the ${anchorId} doorway clear`);
    }
  }
  for (const { x, z } of openAreas) assert(walkingSurface.canStand(x, z));
  const { x, z, height, breadth, radius } = foregroundCypress;
  assert.deepEqual([x, z, height, breadth, radius], [-4.95, 68, 12.25, 1.57, .3925]);
  assert(Number.isFinite(groundY(x, z)) && roadGap(x, z) > breadth + PLAYER.radius);
});

test('supplemental cover keeps the reviewed placements and adds only grounded decorative instances', async () => {
  const archived = JSON.parse(await readFile(new URL('../docs/evidence/phase-5/placement-inventory.json', import.meta.url), 'utf8'));
  const original = environmentLayout.plants.filter(({ coverage }) => !coverage);
  const supplemental = environmentLayout.plants.filter(({ coverage }) => coverage);
  const addedColliders = new Set(foregroundCrownColliders.map(({ id }) => id));
  const reviewedLayout = { plants: original, colliders: environmentLayout.colliders.filter(({ id }) => !addedColliders.has(id)) };
  const hash = createHash('sha256').update(JSON.stringify(reviewedLayout)).digest('hex');
  assert.equal(hash, archived.layoutSha256, 'The existing Phase 5.3 planting layout replays exactly');
  assert(supplemental.length > 100 && supplemental.length < 260);
  assert.deepEqual(new Set(supplemental.map(({ zone }) => zone)), new Set(Object.keys(landscapeZones)));
  assert(supplemental.every(({ kind }) => ['grass', 'poppy', 'flowers', 'rosemary', 'wheat'].includes(kind)));
  assert(supplemental.some(({ low }) => low) && supplemental.some(({ low }) => !low));
  const sizes = Object.fromEntries(Object.entries(createPlantLibrary()).map(([kind, { geometry }]) => {
    const positions = geometry.getAttribute('position');
    let radius = 0;
    for (let i = 0; i < positions.count; i += 1) radius = Math.max(radius, Math.hypot(positions.getX(i), positions.getZ(i)));
    return [kind, radius];
  }));
  for (const plant of supplemental) {
    assert(!environmentLayout.colliders.some(({ id }) => id === plant.id));
    assert(sizes[plant.kind] * plant.scale[0] <= plant.footprint, `${plant.id}: render geometry fits the clearance envelope`);
    assert(roadGap(plant.x, plant.z) - plant.footprint >= PLAYER.radius + .08);
  }
});

test('both halves of each paving route and the four crossing junctions stay accessible', () => {
  for (const [name, { points, width }] of Object.entries(routes)) {
    for (let index = 1; index < points.length; index += 1) {
      const [aX, aZ] = points[index - 1];
      const [bX, bZ] = points[index];
      const dx = bX - aX;
      const dz = bZ - aZ;
      const length = Math.hypot(dx, dz);
      const samples = Math.ceil(length / .5);
      for (let step = 0; step <= samples; step += 1) {
        const x = aX + dx * step / samples;
        const z = aZ + dz * step / samples;
        for (const offset of [0, width / 2 - PLAYER.radius, PLAYER.radius - width / 2]) {
          assert(walkingSurface.canStand(x + dz / length * offset, z - dx / length * offset), `${name} paved clearance`);
        }
      }
    }
  }
  for (const id of ['leftCross1', 'rightCross1', 'leftCross2', 'rightCross2']) {
    assert(walkingSurface.canStand(...roadNodes[id]), `${id} junction`);
  }
});

test('only tree trunks, the large foreground crown, the field walls and the bench have landscape collisions', () => {
  const obstacles = new Map(landscapeColliders.map((item) => [item.id, item]));
  const treesAndBench = environmentLayout.plants.filter(({ kind }) => ['cypress', 'olive', 'bench'].includes(kind));
  assert.equal(obstacles.size, treesAndBench.length + fieldWalls.length + foregroundCrownColliders.length + 1);
  assert.deepEqual(obstacles.get(foregroundCypress.id), { id: foregroundCypress.id, x: foregroundCypress.x, z: foregroundCypress.z, radius: foregroundCypress.radius });
  for (const collider of foregroundCrownColliders) assert.deepEqual(obstacles.get(collider.id), collider);
  for (const plant of environmentLayout.plants) {
    const { id, kind, scale } = plant;
    const collider = obstacles.get(id);
    if (kind === 'olive') assert.equal(collider.radius, .33);
    else if (kind === 'cypress') assert.equal(collider.radius, scale[0] * .25);
    else if (kind === 'bench') assert(collider.halfWidth > 0 && collider.halfDepth > 0);
    else assert.equal(collider, undefined, `${kind} is decorative`);
  }
  const landscape = addLandscape(new Group());
  const original = landscape.state().vegetation;
  assert.equal(original.visible, environmentLayout.plants.length + 1);
  landscape.setQuality('low');
  const low = landscape.state().vegetation;
  assert.equal(low.visible, environmentLayout.plants.filter(({ low }) => low).length + 1);
  assert(low.visible < original.visible && low.triangles < original.triangles);
  assert(treesAndBench.every(({ low }) => low));
  assert.equal(low.colliders, original.colliders);
  landscape.setQuality('review');
  assert.deepEqual(landscape.state().vegetation, original);
});

test('the lower crown stops eye-level approaches while preserving the start and downhill clearance', () => {
  const circles = [...foregroundCrownColliders, foregroundCypress];
  const gap = (x, z) => Math.min(...circles.map((circle) => Math.hypot(x - circle.x, z - circle.z) - circle.radius));
  assert(foregroundCrownColliders.every(({ x, z, radius }) => roadGap(x, z) - radius - PLAYER.radius > 4));
  for (const yaw of [0, Math.PI / 2, Math.PI, -Math.PI / 2, .68, -2.25]) {
    const x = foregroundCypress.x + Math.sin(yaw) * 3.2;
    const z = foregroundCypress.z + Math.cos(yaw) * 3.2;
    assert(walkingSurface.canStand(x, z));
    for (const accelerated of [false, true]) {
      const [endX, endY, endZ] = follow(walkingSurface, x, z, walkingDelta(yaw, 1, 0, .1, accelerated), 14);
      assert(Math.abs(endY - groundY(endX, endZ) - PLAYER.eyeHeight) < 1e-9);
      assert(gap(endX, endZ) >= PLAYER.radius - 1e-9 && gap(endX, endZ) <= PLAYER.radius + .13);
    }
  }
  assert(walkingSurface.canStand(...roadNodes.start));
});

test('the selected GLB retains the tree datum, apex and audited walk-height coverage', async () => {
  const bytes = await readFile(new URL('../assets/vegetation/foreground-cypress.glb', import.meta.url));
  const report = JSON.parse(await readFile(new URL('../docs/evidence/phase-5.4/cypress-model-comparison.json', import.meta.url), 'utf8'));
  const audited = report.models.full;
  assert.equal(createHash('sha256').update(bytes).digest('hex'), audited.sha256);
  const { json } = splitGlb(bytes);
  const pivot = json.nodes[json.scenes[json.scene ?? 0].nodes[0]];
  assert.equal(pivot.extras.anchorId, 'foreground-cypress');
  assert.equal(pivot.extras.frontAxis, '+Z');
  assert.equal(pivot.extras.lowerCrownVariant, 'full');
  assert.deepEqual(pivot.translation ?? [0, 0, 0], [0, 0, 0]);
  assert.deepEqual(pivot.rotation ?? [0, 0, 0, 1], [0, 0, 0, 1]);
  // This batched static export stores the final metre coordinates in its mesh accessors.
  const accessors = json.meshes.flatMap(({ primitives }) => primitives.map(({ attributes }) => json.accessors[attributes.POSITION]));
  assert.equal(Math.max(...accessors.map(({ max }) => max[1])), foregroundCypress.height);
  assert(Math.min(...accessors.map(({ min }) => min[1])) >= -.22);
  assert(accessors.every(({ min, max }) => Math.max(-min[0], max[0], -min[2], max[2]) < 2.15));
  assert.equal(json.images.length, 2);
  assert(json.images.every(({ uri, bufferView }) => uri === undefined && Number.isInteger(bufferView)));
  const fitted = audited.lowBand.collisionEstimate;
  for (const [i, { x, z, radius }] of fitted.roughSuggestion.entries()) {
    assert.equal(foregroundCrownColliders[i].x, foregroundCypress.x + x);
    assert.equal(foregroundCrownColliders[i].z, foregroundCypress.z + z);
    assert.equal(foregroundCrownColliders[i].radius, radius);
  }
  assert(fitted.maxSampleOutsideCircle < .10);
  assert(fitted.minimumPlayerCentreDistanceToSamples > .22);
});

test('new tree and bench stop a diagonal approach at walking and Shift pace', () => {
  for (const id of ['Clearing rear cypress', 'clearing-stone-bench']) {
    const obstacle = landscapeColliders.find((collider) => collider.id === id);
    const without = createWalkingSurface(groundY, bounds, [...buildingColliders, ...landscapeColliders.filter((item) => item.id !== id)]);
    const startX = obstacle.x - .93;
    const startZ = obstacle.z + .93;
    assert(walkingSurface.canStand(startX, startZ), `${id} approach starts in clear ground`);
    for (const shift of [false, true]) {
      const delta = walkingDelta(0, 1, 1, PLAYER.maxDelta, shift);
      const [x, y, z] = follow(walkingSurface, startX, startZ, delta, 3);
      const [freeX, , freeZ] = follow(without, startX, startZ, delta, 3);
      assert(Math.hypot(freeX - x, freeZ - z) > .1, `${id} changes the diagonal travel`);
      assert(walkingSurface.canStand(x, z), `${id} leaves the player outside`);
      assert(!walkingSurface.canStand(freeX, freeZ), `${id} would intersect the unobstructed destination`);
      assert.equal(y, groundY(x, z) + PLAYER.eyeHeight);
    }
  }
  const poppy = environmentLayout.plants.find(({ kind, zone, x, z }) => kind === 'poppy' && zone === 'B' && x === 1 && z === 53.5);
  const [x, , z] = follow(walkingSurface, poppy.x - .38, poppy.z, walkingDelta(0, 0, 1, .1), 2);
  assert(Math.abs(x - poppy.x - .38) < 1e-9 && z === poppy.z, 'Walking through low decorative flowers stays free');
});

test('the five accepted editable buildings and GLBs match the archived Phase 4 hashes', async () => {
  const root = new URL('../', import.meta.url);
  const accepted = JSON.parse(await readFile(new URL('docs/evidence/phase-4-final/model-metrics.json', root), 'utf8'));
  assert.deepEqual(new Set(accepted.map(({ id }) => id)), new Set(buildingAnchors.filter(({ replacementCandidate }) => replacementCandidate).map(({ id }) => id)));
  await Promise.all(accepted.map(async ({ filename, sha256, editableFile, editableSha256 }) => {
    const files = [[filename, sha256], [editableFile, editableSha256]];
    await Promise.all(files.map(async ([path, expected]) => {
      const bytes = await readFile(new URL(path, root));
      assert.equal(createHash('sha256').update(bytes).digest('hex'), expected, path);
    }));
  }));
});
