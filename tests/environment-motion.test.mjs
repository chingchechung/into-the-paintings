import assert from 'node:assert/strict';
import test from 'node:test';
import { Group, Mesh, MeshStandardMaterial, PlaneGeometry, Texture } from 'three';
import { createEnvironmentMotion, sampleWind, windWeights } from '../src/world/environment-motion.js';
import { addLandscape, landscapeColliders } from '../src/world/landscape.js';

test('the motion clock depends on elapsed time and pauses without discarding its pose', async () => {
  const sparse = await createEnvironmentMotion();
  const frequent = await createEnvironmentMotion();
  for (let index = 0; index < 10; index += 1) sparse.advance(.1, 'review');
  for (let index = 0; index < 100; index += 1) frequent.advance(.01, 'low');
  assert(Math.abs(sparse.time - frequent.time) < 1e-12);
  frequent.setPlaying(false);
  const paused = frequent.time;
  frequent.advance(12, 'review');
  assert.equal(frequent.time, paused);
  frequent.setPlaying(true);
  frequent.advance(.5, 'low');
  assert.equal(frequent.time, paused + .5);
  frequent.setTime(4);
  frequent.advance(.25, 'review');
  assert.equal(frequent.time, 4);
  assert.equal(frequent.state().playing, false);
  assert.equal((await createEnvironmentMotion({ playing: false })).state().playing, false);
});

test('roots, trunk, apex and stone stay stationary while nearby vegetation moves subtly', () => {
  const kinds = ['grass', 'flowers', 'poppy', 'lavender', 'rosemary', 'wheat', 'olive', 'cypress', 'foreground'];
  const heights = [.47, .40, .62, .51, .34, .68, 3.18, .96, 6];
  for (const [index, kind] of kinds.entries()) {
    const weights = windWeights(kind, heights[index]);
    const root = windWeights(kind, 0);
    const review = sampleWind(weights, 0, 0, 2, 2, 1.4, 'review');
    const low = sampleWind(weights, 0, 0, 2, 2, 1.4, 'low');
    assert.deepEqual(sampleWind(root, 0, 0, 2, 2, 1.4), [0, 0], kind);
    assert.deepEqual(sampleWind(weights, 0, 0, 2, 2, 0), [0, 0], kind);
    assert.deepEqual(sampleWind(weights, 0, 0, 300, 0, 1.4), [0, 0], kind);
    assert(Math.hypot(...review) <= weights[0] && Math.hypot(...review) > 0);
    assert(Math.hypot(...low) <= weights[1] && Math.hypot(...low) > 0);
    assert(Math.hypot(...low) < Math.hypot(...review));
    assert.notDeepEqual(review, sampleWind(weights, 4, -3, 2, 2, 1.4, 'review'));
  }
  assert.equal(windWeights('foreground', 1.96)[0], 0);
  assert.equal(windWeights('foreground', 12.25)[0], 0);
  assert.equal(windWeights('cypress', .97, true)[0], 0);
  assert.equal(windWeights('olive', 3.05, true)[0], 0);
  assert.deepEqual(windWeights('stone', .08), [0, 0, 0]);
});

test('animation adds bounded vertex data without modifying accepted placements or colliders', async () => {
  const staticGroup = new Group();
  const animatedGroup = new Group();
  const motion = await createEnvironmentMotion();
  const original = addLandscape(staticGroup);
  const updated = addLandscape(animatedGroup, motion);
  const plantBatches = (group) => group.children.filter(({ name }) => name.startsWith('Plants '));
  const originals = plantBatches(staticGroup);
  const animated = plantBatches(animatedGroup);

  assert.equal(animated.length, originals.length);
  for (const [index, mesh] of animated.entries()) {
    const baseline = originals[index];
    assert.equal(mesh.name, baseline.name);
    assert.deepEqual(mesh.geometry.attributes.position.array, baseline.geometry.attributes.position.array);
    assert.deepEqual(mesh.instanceMatrix.array, baseline.instanceMatrix.array);
    assert.equal(mesh.geometry.attributes.environmentWind.count, mesh.geometry.attributes.position.count);
    assert(mesh.boundingSphere.radius >= baseline.boundingSphere.radius);
    assert(mesh.boundingSphere.radius - baseline.boundingSphere.radius <= .045001);
  }
  const matrices = animated.map((mesh) => mesh.instanceMatrix.version);
  motion.advance(1, 'review');
  assert.deepEqual(animated.map((mesh) => mesh.instanceMatrix.version), matrices);
  assert.deepEqual(updated.state().vegetation, original.state().vegetation);
  updated.setQuality('low');
  assert.equal(updated.state().vegetation.visible, 418);
  assert.equal(updated.state().vegetation.colliders, landscapeColliders.length);
});

test('the TSL material keeps original GLB maps and values while adding position-only animation', async () => {
  const motion = await createEnvironmentMotion({ useTSL: true });
  const group = new Group();
  addLandscape(group, motion);
  for (const batch of group.children.filter((object) => object.name.startsWith('Plants '))) {
    assert.equal(batch.windOrigin.count, batch.count);
    for (let index = 0; index < batch.count; index += 1) {
      assert.equal(batch.windOrigin.getX(index), batch.instanceMatrix.array[index * 16 + 12]);
      assert.equal(batch.windOrigin.getY(index), batch.instanceMatrix.array[index * 16 + 14]);
    }
  }

  const map = new Texture();
  const normalMap = new Texture();
  const original = new MeshStandardMaterial({ name: 'Cypress scale foliage', map, normalMap, roughness: .88, vertexColors: true });
  const mesh = new Mesh(new PlaneGeometry(1, 6), original);
  motion.attach(mesh, 'foreground');
  assert.equal(mesh.material.name, original.name);
  assert.equal(mesh.material.map, map);
  assert.equal(mesh.material.normalMap, normalMap);
  assert.equal(mesh.material.roughness, .88);
  assert.equal(mesh.material.vertexColors, true);
  assert.equal(mesh.material.positionNode.isNode, true);
  assert.equal(mesh.material.normalNode, null);
});
