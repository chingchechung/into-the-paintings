import assert from 'node:assert/strict';
import test from 'node:test';
import { createGpuTimer } from '../src/measure.js';
import { PLAYER } from '../src/player-config.js';
import { createRiversideArchitecture } from '../src/worlds/qingming-riverside/architecture-prototype.js';
import {
  archClearance, bridgeDimensions, createRainbowBridge, deckHeight,
} from '../src/worlds/qingming-riverside/bridge-prototype.js';
import {
  createRiversideLandscape, groundY,
} from '../src/worlds/qingming-riverside/landscape-prototype.js';
import { prototypeBoatClearance, prototypeBoatPoses } from '../src/worlds/qingming-riverside/river-prototype.js';
import { cameraCandidates, recommendedPrototype } from '../src/worlds/qingming-riverside/visual-prototype.js';
import { createRiversideWalkingSurface } from '../src/worlds/qingming-riverside/walking-layout.js';
import { Scene } from 'three';

test('Qingming camera candidates are inside the supported bank and have ordinary eye height', () => {
  const architecture = createRiversideArchitecture();
  const landscape = createRiversideLandscape(new Scene());
  const bridge = createRainbowBridge(architecture.createMarketStalls);
  const walking = createRiversideWalkingSurface({ bridge, landscape, architecture });
  for (const camera of Object.values(cameraCandidates)) {
    const [x, y, z] = camera.position;
    assert.equal(walking.place(x, z, camera.supportId), groundY(x, z));
    assert.equal(y, groundY(x, z) + PLAYER.eyeHeight);
    const moved = walking.move(x, z, -.1 * Math.sin(camera.yaw), -.1 * Math.cos(camera.yaw));
    assert(Math.hypot(moved[0] - x, moved[2] - z) > .09);
  }
  assert(Object.hasOwn(cameraCandidates, recommendedPrototype.camera));
  assert(!walking.canStand(-20, 13, 'near-west-quay'), 'River edge');
  assert(walking.canStand(0, 20, 'near-approach'), 'Connected bridge approach');
  assert(!walking.canStand(-101, 28, 'near-bank'), 'World extent');
});

test('bridge crown and cargo envelope fit the one-opening prototype within the bank and dock allowances', () => {
  assert.equal(deckHeight(0), 6.45);
  assert.equal(deckHeight(bridgeDimensions.halfLength), 1.2);
  assert.equal(archClearance(0), 5.3);
  for (const key of ['arch', 'cargoBank', 'skiffBank', 'vessels', 'endBank']) {
    assert(prototypeBoatClearance()[key] > 0, key);
  }
  for (let time = 0; time < 320; time += .25) {
    const [cargo, skiff] = prototypeBoatPoses(time);
    assert(Math.abs(cargo.z) + prototypeBoatClearance().cargoEnvelope.halfWidth < bridgeDimensions.waterHalfWidth);
    assert(Math.abs(skiff.z) < bridgeDimensions.waterHalfWidth);
    assert(Math.abs(cargo.x) < 83);
  }
  assert.equal(prototypeBoatPoses(15.2)[0].speed, .96);
});

test('GPU timing tails are opt-in and retain the earlier Starry Night result shape', () => {
  function mockTimer() {
    let sample = 0;
    const extension = { TIME_ELAPSED_EXT: 1, GPU_DISJOINT_EXT: 2 };
    const gl = {
      getExtension: () => extension,
      getParameter: () => false,
      createQuery: () => ({ sample: ++sample }),
      beginQuery() {},
      endQuery() {},
      getQueryParameter(query, key) { return key === 'available' ? true : query.sample * 1e6; },
      QUERY_RESULT_AVAILABLE: 'available',
      QUERY_RESULT: 'time',
      deleteQuery() {},
    };
    const timer = createGpuTimer(gl);
    for (let i = 0; i < 20; i += 1) {
      timer.begin();
      timer.end();
    }
    return timer;
  }
  assert.deepEqual(mockTimer().finalize(), { gpuMedianMs: 10, gpuSamples: 20, gpuDisjoint: false });
  assert.deepEqual(mockTimer().finalize({ tails: true }), {
    gpuMedianMs: 10, gpuSamples: 20, gpuDisjoint: false, gpuP95Ms: 19, gpuP99Ms: 20,
  });
});
