import { PLAYER } from './player-config.js';
import { walkingDelta, walkingSpeed } from './world/walking.js';

const walkingKeys = new Set(['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowLeft', 'ArrowDown', 'ArrowRight']);
const shiftKeys = ['ShiftLeft', 'ShiftRight'];
const pitchLimit = Math.PI / 2 - 0.0005;
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

export function createNavigation(camera, canvas, walkingSurface, groundY) {
  const keys = new Set();
  let yaw = 0;
  let pitch = 0;
  let pointer = null;
  let enabled = true;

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

  function accelerating() { return held(...shiftKeys); }

  function walk(delta, forward, right, accelerated = false) {
    if (!enabled || (!forward && !right)) return false;
    const [dx, dz] = walkingDelta(yaw, forward, right, delta, accelerated);
    camera.position.fromArray(walkingSurface.move(camera.position.x, camera.position.z, dx, dz));
    return true;
  }

  function update(delta) {
    const forward = Number(held('KeyW', 'ArrowUp')) - Number(held('KeyS', 'ArrowDown'));
    const right = Number(held('KeyD', 'ArrowRight')) - Number(held('KeyA', 'ArrowLeft'));
    return walk(delta, forward, right, accelerating());
  }

  window.addEventListener('keydown', (event) => {
    if (!enabled) return;
    const isWalkingKey = walkingKeys.has(event.code);
    if ((!isWalkingKey && !shiftKeys.includes(event.code)) || event.altKey || event.ctrlKey || event.metaKey) return;
    if (document.hidden) return;
    if (document.activeElement !== canvas && document.activeElement !== document.body) return;
    if (isWalkingKey) event.preventDefault();
    if (!event.repeat) keys.add(event.code);
  });
  window.addEventListener('keyup', (event) => keys.delete(event.code));
  window.addEventListener('blur', clearInput);
  canvas.addEventListener('blur', clearInput);
  document.addEventListener('visibilitychange', clearInput);

  canvas.addEventListener('pointerdown', (event) => {
    if (!enabled || event.button !== 0 || !event.isPrimary) return;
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

  return {
    setPose, orient, update, walk,
    setEnabled(value) { enabled = value; if (!enabled) clearInput(); },
    speed: () => walkingSpeed(accelerating()),
    pose: () => ({ position: camera.position.toArray(), yaw, pitch }),
  };
}
