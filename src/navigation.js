import { PLAYER } from './world/config.js';
import { walkingDelta } from './world/walking.js';

const walkingKeys = new Set(['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowLeft', 'ArrowDown', 'ArrowRight']);
const pitchLimit = Math.PI / 2 - 0.0005;
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

export function createNavigation(camera, canvas, walkingSurface, groundY) {
  const keys = new Set();
  let yaw = 0;
  let pitch = 0;
  let pointer = null;

  function orient(nextYaw, nextPitch) {
    yaw = nextYaw;
    pitch = clamp(nextPitch, -pitchLimit, pitchLimit);
    camera.rotation.set(pitch, yaw, 0, 'YXZ');
  }

  function clearInput() {
    keys.clear();
    if (pointer && canvas.hasPointerCapture(pointer.id)) canvas.releasePointerCapture(pointer.id);
    pointer = null;
  }

  function setPose(pose, { grounded = true } = {}) {
    const [x, y, z] = pose.position;
    if (grounded && !walkingSurface.canStand(x, z)) throw new RangeError('The viewpoint must have ground and clearance.');
    clearInput();
    camera.position.set(x, grounded ? groundY(x, z) + PLAYER.eyeHeight : y, z);
    orient(pose.yaw, pose.pitch);
  }

  function held(...codes) { return codes.some((code) => keys.has(code)); }

  function walk(delta, forward, right) {
    if (!forward && !right) return;
    const [dx, dz] = walkingDelta(yaw, forward, right, delta);
    camera.position.fromArray(walkingSurface.move(camera.position.x, camera.position.z, dx, dz));
  }

  function update(delta) {
    const forward = Number(held('KeyW', 'ArrowUp')) - Number(held('KeyS', 'ArrowDown'));
    const right = Number(held('KeyD', 'ArrowRight')) - Number(held('KeyA', 'ArrowLeft'));
    walk(delta, forward, right);
  }

  window.addEventListener('keydown', (event) => {
    if (!walkingKeys.has(event.code) || event.altKey || event.ctrlKey || event.metaKey) return;
    if (document.activeElement !== canvas && document.activeElement !== document.body) return;
    event.preventDefault();
    if (!event.repeat) keys.add(event.code);
  });
  window.addEventListener('keyup', (event) => keys.delete(event.code));
  window.addEventListener('blur', clearInput);
  canvas.addEventListener('blur', () => keys.clear());
  document.addEventListener('visibilitychange', () => { if (document.hidden) keys.clear(); });

  canvas.addEventListener('pointerdown', (event) => {
    if (event.button !== 0 || !event.isPrimary) return;
    canvas.focus({ preventScroll: true });
    canvas.setPointerCapture(event.pointerId);
    pointer = { id: event.pointerId, x: event.clientX, y: event.clientY };
  });
  canvas.addEventListener('pointermove', (event) => {
    if (pointer?.id !== event.pointerId) return;
    orient(yaw - (event.clientX - pointer.x) * 0.003, pitch - (event.clientY - pointer.y) * 0.003);
    pointer.x = event.clientX;
    pointer.y = event.clientY;
  });
  canvas.addEventListener('lostpointercapture', () => { pointer = null; });

  return { setPose, orient, update, walk, pose: () => ({ position: camera.position.toArray(), yaw, pitch }) };
}
