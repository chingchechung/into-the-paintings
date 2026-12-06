import assert from 'node:assert/strict';
import test from 'node:test';
import { Group, PerspectiveCamera, Vector3 } from 'three';
import { percentile, summarizeIntervals } from '../src/measure.js';
import { createWorld, walkingSurface } from '../src/scene.js';
import { FRAME, features, frameRay, panoramaPoint } from '../src/sky/directions.js';
import { EYE_HEIGHT, viewpoints } from '../src/viewpoints.js';
import { groundY } from '../src/world/terrain.js';

const close = (actual, expected, tolerance = 1e-9) => assert.ok(Math.abs(actual - expected) < tolerance, `${actual} ≈ ${expected}`);

test('art anchors project into the shared canonical frame after camera translation', () => {
  const camera = new PerspectiveCamera(FRAME.fov, FRAME.width / FRAME.height, 0.08, 3600);
  camera.rotation.set(FRAME.pitch, 0, 0, 'YXZ');
  for (const position of [[0, 11, 16], [12, 3, -42]]) {
    camera.position.fromArray(position);
    camera.updateMatrixWorld();
    const anchors = [features.moon, features.venus, features.swirl, features.eddy, ...features.stars];
    for (const [u, v] of anchors) {
      const ray = frameRay(u, v);
      close(Math.hypot(...ray), 1);
      const target = new Vector3(...ray).multiplyScalar(1000).add(camera.position).project(camera);
      close(target.x, 2 * u - 1);
      close(target.y, 1 - 2 * v);
    }
  }
});

test('panorama convention places the seam behind the view and samples both poles', () => {
  assert.deepEqual(panoramaPoint([0, 0, -1]), [0.5, 0.5]);
  close(panoramaPoint([1e-6, 0, 1])[0], 1, 1e-6);
  close(panoramaPoint([-1e-6, 0, 1])[0], 0, 1e-6);
  close(panoramaPoint([0, 1, -0.01])[1], 0);
  close(panoramaPoint([0, -1, -0.01])[1], 1);
});

test('evaluation views and named 3D occluders share the single walkable scene', () => {
  const world = createWorld(new Group());
  assert.deepEqual(Object.keys(viewpoints), ['canonical', 'path', 'uphill', 'entry', 'left', 'right', 'cross1', 'cross2', 'street', 'church', 'outskirts', 'rear', 'zenith']);
  assert.ok(world.getObjectByName('Foreground cypress crown 1')?.isMesh);
  assert.ok(world.getObjectByName('Pointed church steeple')?.isMesh);
  assert.ok(world.getObjectByName('Distance ridge 1')?.isMesh);
  assert.ok(viewpoints.path.position[1] > viewpoints.street.position[1]);
  for (const view of Object.values(viewpoints)) {
    const [x, y, z] = view.position;
    close(y, groundY(x, z) + EYE_HEIGHT);
    assert(walkingSurface.canStand(x, z), `${view.label} has room to stand`);
  }
});

test('timings use nearest rank and reciprocal mean of the slowest one percent', () => {
  assert.equal(percentile([], 0.5), null);
  const intervals = [...new Array(99).fill(16), 50];
  assert.deepEqual(summarizeIntervals(intervals), {
    samples: 100, medianMs: 16, p95Ms: 16, p99Ms: 16, lowOnePercentFps: 20, over33msPercent: 1,
  });
  assert.equal(summarizeIntervals([]).lowOnePercentFps, null);
});
