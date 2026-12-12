import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { PerspectiveCamera, Scene } from 'three';
import { PLAYER } from '../src/player-config.js';
import { createRiversideArchitecture } from '../src/worlds/qingming-riverside/architecture-prototype.js';
import { createRainbowBridge, deckHeight } from '../src/worlds/qingming-riverside/bridge-prototype.js';
import { createCityReach } from '../src/worlds/qingming-riverside/handscroll-city.js';
import { createEastReach } from '../src/worlds/qingming-riverside/handscroll-east.js';
import { createHandscrollWalkingSurface, regionalTracks } from '../src/worlds/qingming-riverside/handscroll-layout.js';
import { coreHalfWidth } from '../src/worlds/qingming-riverside/handscroll-terrain.js';
import { createWestReach } from '../src/worlds/qingming-riverside/handscroll-west.js';
import { createRiversideLandscape, groundY } from '../src/worlds/qingming-riverside/landscape-prototype.js';
import { createPopulationPrototype } from '../src/worlds/qingming-riverside/population-prototype.js';
import { cameraCandidates, recommendedPrototype } from '../src/worlds/qingming-riverside/visual-prototype.js';

test('accepted C2 Refined is the default and both C2 compositions have a walkable departure', async () => {
  const baseline = JSON.parse(await readFile(new URL('../docs/evidence/phase-11b/world-layout.json', import.meta.url)));
  assert.equal(recommendedPrototype.camera, 'c2-refined');
  assert.equal(recommendedPrototype.fov, baseline.canonicalCamera.fov);
  const { id, fov, position, yaw, pitch, supportId } = baseline.canonicalCamera;
  assert.equal(id, 'c2');
  assert.equal(fov, 50);
  assert.deepEqual(cameraCandidates.c2, { position, yaw, pitch, supportId });

  const architecture = createRiversideArchitecture();
  const walking = createHandscrollWalkingSurface({ architecture, bridge: createRainbowBridge(architecture.createMarketStalls),
    landscape: createRiversideLandscape(new Scene(), { width: coreHalfWidth * 2 }),
    reaches: [createWestReach({ groundY }), createCityReach({ groundY }), createEastReach({ groundY })] });
  for (const key of ['c2', 'c2-refined']) {
    const { position: [x, y, z], yaw, supportId } = cameraCandidates[key];
    const footY = walking.place(x, z, supportId);
    assert(Math.abs(y - footY - PLAYER.eyeHeight) < 1e-10);
    const forward = [-Math.sin(yaw) * 3, -Math.cos(yaw) * 3];
    const [endX, endY, endZ] = walking.move(x, z, ...forward);
    assert(Math.abs(Math.hypot(endX - x, endZ - z) - 3) < 1e-8);
    const result = walking.state(endX, endZ);
    assert.equal(result.rejectedSteps, 0);
    assert(Math.abs(endY - result.footY - PLAYER.eyeHeight) < 1e-10);
  }
});

test('refinement offsets one riverbank porter without modifying the configured population', () => {
  const people = createPopulationPrototype({ deckHeight, groundY, regionalTracks });
  people.setDensity('medium');
  people.setTechnique('individual');
  const camera = new PerspectiveCamera(50, 1.25, .08, 180);
  camera.position.set(...cameraCandidates['c2-refined'].position);
  camera.lookAt(.2, 2.35, 1.4);
  const [actors] = people.group.children;
  const active = () => new Map(actors.children.flatMap((item, index) => item.visible ? [[index, item.position.clone()]] : []));
  people.update(6, camera);
  const before = active();
  people.setCompositionRefinement(true);
  people.update(6, camera);
  const after = active();
  const indexes = new Set([...before.keys(), ...after.keys()]);
  const changed = [...indexes].filter((index) => !before.has(index) || !after.has(index) || !before.get(index).equals(after.get(index)));
  assert.deepEqual(changed, [10]);
  assert(after.get(10).distanceTo(camera.position) > before.get(10).distanceTo(camera.position) + 2);
  assert.equal(people.state().count + people.state().configuredRegional, 117);
  people.setCompositionRefinement(false);
  people.update(6, camera);
  assert.deepEqual(active(), before);
});
