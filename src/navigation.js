import { groundY } from './scene.js';
import { EYE_HEIGHT, viewpoints } from './viewpoints.js';

const walkingKeys = new Set(['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowLeft', 'ArrowDown', 'ArrowRight']);
const pitchLimit = Math.PI / 2 - 0.0005;
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

export function createNavigation(camera, canvas) {
  const keys = new Set();
  let yaw = 0;
  let pitch = 0;
  let pointer = null;

  function orient(nextYaw, nextPitch) {
    yaw = nextYaw;
    pitch = clamp(nextPitch, -pitchLimit, pitchLimit);
    camera.rotation.set(pitch, yaw, 0, 'YXZ');
  }

  function setPose(pose) {
    keys.clear();
    pointer = null;
    camera.position.fromArray(pose.position);
    orient(pose.yaw, pose.pitch);
  }

  function held(...codes) { return codes.some((code) => keys.has(code)); }

  function update(delta) {
    const forward = Number(held('KeyW', 'ArrowUp')) - Number(held('KeyS', 'ArrowDown'));
    const right = Number(held('KeyD', 'ArrowRight')) - Number(held('KeyA', 'ArrowLeft'));
    if (!forward && !right) return;
    const step = delta * 4.5 / Math.hypot(forward, right);
    const dx = (right * Math.cos(yaw) - forward * Math.sin(yaw)) * step;
    const dz = (-right * Math.sin(yaw) - forward * Math.cos(yaw)) * step;
    const x = clamp(camera.position.x + dx, -52, 52);
    const z = clamp(camera.position.z + dz, -96, 44);
    camera.position.set(x, groundY(x, z) + EYE_HEIGHT, z);
  }

  window.addEventListener('keydown', (event) => {
    if (!walkingKeys.has(event.code) || event.altKey || event.ctrlKey || event.metaKey) return;
    if (document.activeElement !== canvas && document.activeElement !== document.body) return;
    event.preventDefault();
    keys.add(event.code);
  });
  window.addEventListener('keyup', (event) => keys.delete(event.code));
  window.addEventListener('blur', () => { keys.clear(); pointer = null; });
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

  setPose(viewpoints.canonical);
  return { setPose, orient, update, pose: () => ({ position: camera.position.toArray(), yaw, pitch }) };
}
