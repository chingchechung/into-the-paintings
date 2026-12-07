import assert from 'node:assert/strict';
import test from 'node:test';
import { PerspectiveCamera } from 'three';
import { CAMERA_MODE, createCameraView } from '../src/camera-view.js';
import { PAINTING_CAMERA, WALKING_CAMERA } from '../src/world/config.js';

const { PAINTING_VIEW, TRANSITIONING, WALKING_VIEW } = CAMERA_MODE;
const duration = WALKING_CAMERA.transitionSeconds;

function setup() {
  const camera = new PerspectiveCamera(PAINTING_CAMERA.fov, 5 / 4, 0.08, 3600);
  return { camera, view: createCameraView(camera, PAINTING_CAMERA, WALKING_CAMERA) };
}

function assertState(view, cameraMode, cameraProgress) {
  const state = view.state();
  assert.equal(state.cameraMode, cameraMode);
  assert(Math.abs(state.cameraProgress - cameraProgress) < 1e-10);
}

test('the painting lens holds without a movement command and the first command has no lens jump', () => {
  const { camera, view } = setup();
  view.update(duration * 2, false, false);
  assertState(view, PAINTING_VIEW, 0);
  assert.equal(camera.fov, PAINTING_CAMERA.fov);
  view.update(1 / 20, true, false);
  assertState(view, TRANSITIONING, 0);
  assert.equal(camera.fov, PAINTING_CAMERA.fov);
});

test('camera progress depends on elapsed time and continues when movement stops', () => {
  const midpointFov = (PAINTING_CAMERA.fov + WALKING_CAMERA.fov) / 2;
  const runs = [
    Array(45).fill(duration / 90),
    Array(15).fill(duration / 30),
    [duration / 9, duration / 6, 2 * duration / 9],
  ];
  for (const frames of runs) {
    const { camera, view } = setup();
    view.update(0, true, false);
    for (const seconds of frames) view.update(seconds, false, false);
    assertState(view, TRANSITIONING, 0.5);
    assert(Math.abs(camera.fov - midpointFov) < 1e-10);
    view.update(duration / 2 + 0.001, false, false);
    assertState(view, WALKING_VIEW, 1);
    assert.equal(camera.fov, WALKING_CAMERA.fov);
  }
});

test('smoothstep changes only field of view and preserves manual look and aspect changes', () => {
  const { camera, view } = setup();
  camera.position.set(1, 3, 8);
  camera.rotation.set(0.3, 0.2, 0, 'YXZ');
  view.update(0, true, false);
  view.update(duration / 4, true, false);
  assertState(view, TRANSITIONING, 0.25);
  const easedQuarter = 0.15625;
  assert.equal(camera.fov, PAINTING_CAMERA.fov + (WALKING_CAMERA.fov - PAINTING_CAMERA.fov) * easedQuarter);
  camera.rotation.set(-0.2, 0.45, 0, 'YXZ');
  camera.aspect = 16 / 9;
  camera.updateProjectionMatrix();
  const projection = camera.projectionMatrix.clone();
  view.update(duration / 2, true, false);
  assertState(view, TRANSITIONING, 0.75);
  assert.deepEqual(camera.position.toArray(), [1, 3, 8]);
  assert.deepEqual(camera.rotation.toArray(), [-0.2, 0.45, 0, 'YXZ']);
  assert.equal(camera.aspect, 16 / 9);
  assert.notDeepEqual(camera.projectionMatrix.elements, projection.elements);
});

test('reset interrupts and restarts a transition or restores from a walking preset', () => {
  const { camera, view } = setup();
  for (const step of [duration / 3, duration]) {
    view.update(0, true, false);
    view.update(step, true, false);
    view.reset();
    view.update(duration, false, false);
    assertState(view, PAINTING_VIEW, 0);
    assert.equal(camera.fov, PAINTING_CAMERA.fov);
  }
  view.reset(false);
  assertState(view, WALKING_VIEW, 1);
  assert.equal(camera.fov, WALKING_CAMERA.fov);
  view.reset();
  assertState(view, PAINTING_VIEW, 0);
});

test('reduced motion changes the lens immediately only after deliberate movement', () => {
  const { camera, view } = setup();
  view.update(0, false, true);
  assertState(view, PAINTING_VIEW, 0);
  view.update(0, true, true);
  assertState(view, WALKING_VIEW, 1);
  assert.equal(camera.fov, WALKING_CAMERA.fov);
  view.reset();
  view.update(0, true, false);
  view.update(duration / 3, true, true);
  assertState(view, WALKING_VIEW, 1);
});
