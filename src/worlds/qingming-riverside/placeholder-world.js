import {
  BoxGeometry, Color, Fog, HemisphereLight, Mesh, MeshLambertMaterial, PerspectiveCamera, Scene,
  DirectionalLight, Vector2,
} from 'three';
import { CAMERA_MODE, createCameraView } from '../../camera-view.js';
import { createLearning } from '../../education/learning.js';
import { createMarkerDisplay } from '../../education/marker-display.js';
import { createNavigation } from '../../navigation.js';
import { PLAYER } from '../../player-config.js';
import { createFrameSizer, openWebGL, qualityOptions } from '../../render-viewport.js';
import { createWorldControls } from '../../world-controls.js';
import { createWalkingSurface } from '../../world/walking.js';

const groundY = () => 0;
const bounds = { minX: -19, maxX: 19, minZ: -24, maxZ: 16 };
const canonical = { position: [0, PLAYER.eyeHeight, 12], yaw: 0, pitch: -0.06 };
const paintingView = { fov: 50 };
const walkingView = { fov: 62, transitionSeconds: 1.5 };
const markerAnchors = [[0, 7], [-6, 0], [5, -5], [-4, -12], [3, -18]].map(([x, z], index) =>
  ({ id: 'Q0' + (index + 1), x, y: groundY(), z }));
const obstacles = [
  { x: -9, z: 5, width: 3, depth: 3, height: 1.6, color: 0xb76c4e },
  { x: 8, z: -1, width: 4, depth: 4, height: 2.6, color: 0xb29067 },
  { x: -9, z: -9, width: 5, depth: 3, height: 2.2, color: 0x758677 },
  { x: 7, z: -16, width: 4, depth: 3, height: 1.9, color: 0x91634e },
];

function createScene() {
  const scene = new Scene();
  scene.background = new Color(0xaad2dc);
  scene.fog = new Fog(0xaad2dc, 42, 84);
  scene.add(new HemisphereLight(0xfff4dc, 0x75826c, 2));
  const sun = new DirectionalLight(0xffe5bd, 1.4);
  sun.position.set(-10, 14, 3);
  scene.add(sun);

  function block(x, y, z, width, height, depth, color) {
    const mesh = new Mesh(new BoxGeometry(width, height, depth), new MeshLambertMaterial({ color }));
    mesh.position.set(x, y, z);
    scene.add(mesh);
  }

  block(0, -0.25, -4, 38, .50, 40, 0x839265);
  block(0, -0.04, -4, 4.2, .09, 40, 0xc0a276);
  block(0, -0.04, -7, 32, .09, 3, 0xc0a276);
  block(0, -0.18, -27, 52, .28, 6, 0x739a97);
  for (const { x, z, width, depth, height, color } of obstacles) {
    block(x, height / 2, z, width, height, depth, color);
    block(x, height + .14, z, width + .25, .28, depth + .25, 0x536e60);
  }
  for (const x of [-16, -12, -8, 8, 12, 16]) {
    block(x, 1.15, -23.55, .45, 2.3, .45, 0x7c6550);
    block(x, 2.65, -23.55, 1.6, 1, 1.15, 0x667d59);
  }
  return scene;
}

export function mountWorld({ lifecycle, params, setStatus }) {
  const $ = (id) => document.getElementById(id);
  const stage = $('stage');
  const canvas = $('world');
  const { renderer, backend } = openWebGL(canvas);
  const scene = createScene();
  const camera = new PerspectiveCamera(paintingView.fov, 1, .08, 90);
  const footprints = obstacles.map(({ x, z, width, depth }) =>
    ({ x, z, halfWidth: (width + .25) / 2, halfDepth: (depth + .25) / 2, yaw: 0 }));
  for (const x of [-16, -12, -8, 8, 12, 16]) {
    footprints.push({ x, z: -23.55, halfWidth: .225, halfDepth: .225, yaw: 0 });
  }
  const walkingSurface = createWalkingSurface(groundY, bounds, footprints);
  const navigation = createNavigation(camera, canvas, walkingSurface, groundY);
  const cameraView = createCameraView(camera, paintingView, walkingView);
  const markers = createMarkerDisplay(scene, { walkingSurface, groundY, markerAnchors });
  const learning = createLearning({ canvas, setInputEnabled: navigation.setEnabled, onMarkers: markers.setAttempt });
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const resize = createFrameSizer(renderer, camera, stage, $('viewport'));
  const bufferSize = new Vector2();
  let composition = params.get('frame') === 'painting';
  let quality = params.get('quality') === 'low' ? 'low' : 'review';
  let contextLost = false;
  let lastFrame = null;
  let nextLowFrame = null;
  let lastDiagnostics = 0;
  let animationFrame;
  let ready = false;
  let manualCamera = false;

  function restore() {
    navigation.setPose(canonical);
    cameraView.reset();
    manualCamera = false;
  }

  function sizeFrame() {
    resize(composition, quality);
  }

  const controls = createWorldControls({ stage, canvas, sizeFrame, learning, setStatus, restore });
  function readState() {
    renderer.getDrawingBufferSize(bufferSize);
    return {
      ...cameraView.state(), backend, quality, composition, contextLost,
      pose: navigation.pose(), walkSpeed: navigation.speed(), fov: camera.fov, res: bufferSize.toArray(),
      learning: learning.state(), markers: markers.state(), audio: { enabled: false, playing: false, status: 'unsupported' },
      drawCalls: renderer.info.render.calls, triangles: renderer.info.render.triangles,
    };
  }

  function stepCamera(seconds, forward = 0, right = 0, accelerated = false) {
    manualCamera = true;
    const moving = navigation.walk(seconds, forward, right, accelerated);
    cameraView.update(seconds, moving, reducedMotion.matches);
  }

  function frame(now) {
    if (!lifecycle.active || contextLost) return;
    animationFrame = requestAnimationFrame(frame);
    const { interval } = qualityOptions[quality];
    if (interval) {
      nextLowFrame ??= now;
      if (now + 1 < nextLowFrame) return;
      nextLowFrame = Math.max(nextLowFrame + interval, now);
    } else {
      nextLowFrame = null;
    }
    const elapsed = (now - (lastFrame ?? now)) / 1000;
    lastFrame = now;
    const delta = Math.min(PLAYER.maxDelta, elapsed);
    const moving = navigation.update(delta);
    if (!manualCamera) cameraView.update(elapsed, moving, reducedMotion.matches);
    const { cameraMode } = cameraView.state();
    const walking = !controls.clean && learning.walkingMarkers && cameraMode !== CAMERA_MODE.PAINTING_VIEW;
    const nearest = markers.update({ camera, walking, reducedMotion: reducedMotion.matches, delta, quality });
    learning.setNearest(cameraMode === CAMERA_MODE.WALKING_VIEW ? nearest : null);
    renderer.render(scene, camera);
    if (!ready) {
      ready = true;
      stage.dataset.ready = 'true';
      setStatus('');
      void learning.start();
    }
    if (controls.showDiagnostics && now - lastDiagnostics > 330) {
      const { res, drawCalls, triangles } = readState();
      $('diagnostics').textContent = [backend + ' · ' + res.join(' × '), drawCalls + ' draws · ' + triangles + ' tris'].join('\n');
      lastDiagnostics = now;
    }
  }

  $('quality').value = quality;
  $('quality').addEventListener('change', (event) => { quality = event.target.value; sizeFrame(); });
  $('composition').checked = composition;
  $('composition').addEventListener('change', (event) => { composition = event.target.checked; sizeFrame(); });
  window.addEventListener('resize', sizeFrame);
  document.addEventListener('visibilitychange', () => { lastFrame = nextLowFrame = null; });
  canvas.addEventListener('webglcontextlost', () => {
    if (!lifecycle.active) return;
    contextLost = true;
    navigation.setEnabled(false);
    setStatus('The graphics context stopped. Reload to restart the placeholder.', true);
  });
  lifecycle.onStop(() => {
    cancelAnimationFrame(animationFrame);
    learning.stop();
  });
  if (params.get('review') === '1') {
    window.__skyReview = {
      state: readState, setPose: (pose) => navigation.setPose(pose, { grounded: false }),
      walk: navigation.walk, orient: navigation.orient, stepCamera,
      resumeCamera: () => { manualCamera = false; }, setCapture: controls.setCapture,
    };
  }
  stage.dataset.backend = backend;
  restore();
  sizeFrame();
  animationFrame = requestAnimationFrame(frame);
}
