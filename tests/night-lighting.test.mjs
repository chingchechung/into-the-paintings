import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { Group } from 'three';
import { createWorld, walkingSurface } from '../src/scene.js';
import { PLAYER } from '../src/world/config.js';
import { createLanternModel, lanternPlacements } from '../src/world/lanterns.js';
import { landscapeColliders } from '../src/world/landscape.js';
import { openAreas, roadGap } from '../src/world/landscape-layout.js';
import { defaultLighting, lightingPresets } from '../src/world/lighting.js';
import { groundY } from '../src/world/terrain.js';
import { buildingAnchors } from '../src/world/village.js';

test('all wall lantern render bounds stay above the player and outside road and clearing footprints', () => {
  const { frame, pane } = createLanternModel();
  assert.equal(frame.index.count / 3, 308);
  assert.equal(pane.attributes.position.count / 3, 128);
  assert.equal(landscapeColliders.length, 45);
  for (const { id, offset, position, yaw } of lanternPlacements) {
    const anchor = buildingAnchors.find((candidate) => candidate.id === id);
    const [x, y, z] = position;
    assert(Math.abs(offset) + .17 < anchor.width / 2);
    const positionAt = (u, v) => [x + u * Math.cos(yaw) + v * Math.sin(yaw), z - u * Math.sin(yaw) + v * Math.cos(yaw)];
    for (let ix = 0; ix <= 10; ix += 1) for (let iz = 0; iz <= 10; iz += 1) {
      const [wx, wz] = positionAt(-.168 + .336 * ix / 10, .558 * iz / 10);
      assert(y + frame.boundingBox.min.y - groundY(wx, wz) > PLAYER.eyeHeight + .5, id);
      assert(roadGap(wx, wz) > PLAYER.radius, id);
      assert(openAreas.every((area) => Math.hypot(wx - area.x, wz - area.z) > area.radius + PLAYER.radius), id);
    }
    const [nearX, nearZ] = positionAt(0, .97);
    assert(walkingSurface.canStand(nearX, nearZ), `${id} wall approach stays walkable`);
  }
});

test('night presets share one world and keep a bounded, fixed set of unshadowed sources', () => {
  const world = createWorld(new Group());
  const points = world.children.filter((object) => object.isPointLight);
  const positions = points.map((light) => light.position.toArray());
  const { lighting } = world;
  assert.equal(lighting.state().preset, defaultLighting);
  assert.equal(lighting.state().globalLights, 3);
  assert.equal(lighting.state().totalLights, 9);
  assert.equal(lighting.state().lanterns, 7);
  assert.equal(lighting.state().lanternTriangles, 3052);
  const lamps = world.getObjectByName('Village lanterns');
  for (const [preset, configuration] of Object.entries(lightingPresets)) {
    assert.equal(lighting.setPreset(preset), true);
    const active = configuration.village > 0;
    assert.equal(lighting.state().activeLocalLights, active ? 6 : 0);
    assert.equal(world.fog.density, configuration.fog[1]);
    assert(lamps.children.every(({ visible }) => visible === active));
    assert.deepEqual(points.map((light) => light.position.toArray()), positions);
    assert(points.every(({ castShadow }) => !castShadow));
  }
  assert.equal(lighting.setPreset('invalid'), false);
  lighting.setPreset('l2');
  lighting.update(0, false);
  const staticBrightness = lighting.state().local.map(({ intensity }) => intensity);
  lighting.update(.9, true);
  const flicker = lighting.state().local.map(({ intensity }) => intensity);
  assert.notDeepEqual(flicker, staticBrightness);
  assert(flicker.every((value, i) => Math.abs(value / staticBrightness[i] - 1) <= .042001));
  assert.equal(flicker.at(-1), staticBrightness.at(-1));
  lighting.update(.9, false);
  assert.deepEqual(lighting.state().local.map(({ intensity }) => intensity), staticBrightness);
});

test('the accepted Full cypress sources and ground textures match their Phase 5.4 hashes', async () => {
  const hashes = {
    'assets/vegetation/foreground-cypress.glb': '6d587f0a7c4e893f906bf31f4bef94c7203ab2a52803aa2846a5ffffcded87c5',
    'blender/source/foreground-cypress.blend': '3c4a4f3238a31afb3381f43fd14d2321f7ed1d3b69c25d7879461825cae76959',
    'assets/materials/ground/ground-cover.png': 'aad37ad1eb6a78ee497d5edc71eb3f9c82b83dcf76f5a1b23de2b86cc26394d0',
    'assets/materials/ground/surface-detail.png': '87f6b9a5453e3f308c758245fc0cac3f33399d460ea34d2b9aecb76f72fcec86',
    'assets/materials/ground/packed-earth.png': 'bd3f1b53fc18c7be713246bbd4f02951d9f6fdd7afb5a75b2c5dc68d68fad590',
    'assets/materials/ground/limestone-paving.png': '382e3a26a7348acf09ec7b4b907558ef665dcf670fa53f415497f12fc1ea0f89',
  };
  for (const [file, expected] of Object.entries(hashes)) {
    const bytes = await readFile(new URL(`../${file}`, import.meta.url));
    assert.equal(createHash('sha256').update(bytes).digest('hex'), expected, file);
  }
});
