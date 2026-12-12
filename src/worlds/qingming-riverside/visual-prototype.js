import { PerspectiveCamera, Scene, Vector2 } from 'three';
import { CAMERA_MODE, createCameraView } from '../../camera-view.js';
import { createLearning } from '../../education/learning.js';
import { createMarkerDisplay } from '../../education/marker-display.js';
import { createGpuTimer, percentile, summarizeIntervals } from '../../measure.js';
import { createNavigation } from '../../navigation.js';
import { PLAYER } from '../../player-config.js';
import { createFrameSizer, openWebGL, qualityOptions } from '../../render-viewport.js';
import { createWorldControls } from '../../world-controls.js';
import { createWalkingSurface } from '../../world/walking.js';
import { createRiversideArchitecture } from './architecture-prototype.js';
import { bridgeApproachObstacles, createRainbowBridge, deckHeight } from './bridge-prototype.js';
import { createRiversideLandscape, groundY, walkBounds } from './landscape-prototype.js';
import { createPopulationPrototype } from './population-prototype.js';
import { createRiverPrototype } from './river-prototype.js';

export function bankPose(x, z, [targetX, targetY, targetZ]) {
  const y = groundY(x, z) + PLAYER.eyeHeight;
  return {
    position: [x, y, z],
    yaw: Math.atan2(x - targetX, z - targetZ),
    pitch: Math.atan2(targetY - y, Math.hypot(x - targetX, z - targetZ)),
  };
}

export const cameraCandidates = Object.freeze({
  c1: bankPose(-19.2, 16.2, [.2, 3.65, 2.1]),
  c2: bankPose(-23.0, 21.4, [1.1, 3.75, 1.7]),
  c3: bankPose(22.0, 22.6, [-.5, 3.7, .0]),
});

export const recommendedPrototype = Object.freeze({
  camera: 'c2', fov: 50, style: 'l2', water: 'b', population: 'medium', technique: 'batched', time: 6,
});
const markerAnchors = [[-19.4, 18.5], [-12.9, 19.1], [8.6, 18.7], [16.8, 20.6], [23.2, 18.6]]
  .map(([x, z], index) => ({ id: 'Q0' + (index + 1), x, y: groundY(x, z), z }));
const reviewOptions = {
  camera: ['c1', 'c2', 'c3'], fov: [44, 50, 56], style: ['l1', 'l2'],
  water: ['a', 'b'], population: ['sparse', 'medium', 'dense'], technique: ['batched', 'individual'],
};
const reviewLabels = {
  camera: ['C1 · Low bank', 'C2 · Raised bank', 'C3 · Opposite angle'],
  fov: ['44°', '50°', '56°'],
  style: ['L1 · Qing Court', 'L2 · Natural daylight'],
  water: ['A · Procedural river', 'B · Selective reflection'],
  population: ['Sparse · 20', 'Medium · 40', 'Dense · 80'],
  technique: ['Batched', 'Individual'],
};
const controlLabels = { camera: 'Composition', fov: 'Vertical field of view', style: 'Daylight',
  water: 'Water', population: 'Population', technique: 'Actors' };
const elapsedDelta = (now, previous) => (now - (previous ?? now)) / 1000;

function rendererAdapter(context) {
  const debug = context.getExtension('WEBGL_debug_renderer_info');
  return debug ? context.getParameter(debug.UNMASKED_RENDERER_WEBGL) : context.getParameter(context.RENDERER);
}

export function mountWorld({ lifecycle, params, setStatus }) {
  const started = performance.now();
  const $ = (id) => document.getElementById(id);
  const stage = $('stage');
  const canvas = $('world');
  const { renderer, backend, context } = openWebGL(canvas);
  renderer.info.autoReset = false;
  const gpu = rendererAdapter(context);
  const scene = new Scene();
  const landscape = createRiversideLandscape(scene);
  const architecture = createRiversideArchitecture();
  const bridge = createRainbowBridge(architecture.createMarketStalls);
  const river = createRiverPrototype();
  const population = createPopulationPrototype({ deckHeight, groundY });
  scene.add(landscape.group, architecture.group, bridge.group, river.group, population.group);
  for (const light of scene.children.filter((child) => child.isLight)) light.layers.enable(2);
  for (const object of [...landscape.reflectionObjects, architecture.group, bridge.group]) {
    object.traverse((child) => { if (child.isMesh) child.layers.enable(2); });
  }
  const walkingSurface = createWalkingSurface(groundY, walkBounds, [
    ...landscape.footprints, ...architecture.footprints, ...bridgeApproachObstacles,
  ]);
  const requested = { ...recommendedPrototype };
  const camera = new PerspectiveCamera(requested.fov, 1, .08, 180);
  const navigation = createNavigation(camera, canvas, walkingSurface, groundY);
  const cameraView = createCameraView(camera, requested, { fov: 62, transitionSeconds: 1.5 });
  const markers = createMarkerDisplay(scene, { walkingSurface, groundY, markerAnchors });
  const learning = createLearning({ canvas, setInputEnabled: navigation.setEnabled, onMarkers: markers.setAttempt });
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const resize = createFrameSizer(renderer, camera, stage, $('viewport'));
  const bufferSize = new Vector2();
  const review = params.get('review') === '1';
  const assetReady = performance.now() - started;
  let composition = params.get('frame') === 'painting';
  let quality = params.get('quality') === 'low' ? 'low' : 'review';
  let userMotion = params.get('environment-motion') === 'off' ? false : null;
  let time = recommendedPrototype.time;
  let contextLost = false;
  let lastFrame = null;
  let nextLowFrame = null;
  let lastDiagnostics = 0;
  let animationFrame;
  let firstRender;
  let manualCamera = false;
  let measurement;
  const reviewFields = new Map();

  function restore() {
    navigation.setPose(cameraCandidates[requested.camera]);
    cameraView.reset();
    manualCamera = false;
  }
  function sizeFrame() { resize(composition, quality); }
  function motionActive() { return userMotion ?? !reducedMotion.matches; }
  function refreshMotion() {
    $('environment-motion').checked = motionActive();
    const timeField = $('qingming-time');
    if (timeField) timeField.value = time.toFixed(2);
  }
  function setEnvironmentMotion(enabled) {
    userMotion = Boolean(enabled);
    lastFrame = nextLowFrame = null;
    refreshMotion();
  }
  function setTime(seconds) {
    if (!Number.isFinite(seconds) || seconds < 0) return;
    time = seconds;
    setEnvironmentMotion(false);
  }
  function setPrototype(values) {
    for (const [key, choices] of Object.entries(reviewOptions)) {
      if (!choices.includes(values[key])) continue;
      requested[key] = values[key];
      const field = reviewFields.get(key);
      if (field) field.value = String(values[key]);
    }
    if (values.style !== undefined) {
      landscape.setStyle(requested.style);
      architecture.setStyle(requested.style.toUpperCase());
      bridge.setStyle(requested.style);
      river.setStyle(requested.style);
    }
    if (values.water !== undefined) river.setMode(requested.water);
    if (values.population !== undefined) population.setDensity(requested.population);
    if (values.technique !== undefined) population.setTechnique(requested.technique);
    if (reviewOptions.camera.includes(values.camera) || reviewOptions.fov.includes(values.fov)) restore();
  }
  function stepCamera(seconds, forward = 0, right = 0, accelerated = false) {
    manualCamera = true;
    const moving = navigation.walk(seconds, forward, right, accelerated);
    cameraView.update(seconds, moving, reducedMotion.matches);
  }
  const controls = createWorldControls({ stage, canvas, sizeFrame, learning, setStatus, restore });

  function readState() {
    renderer.getDrawingBufferSize(bufferSize);
    return {
      ...cameraView.state(), backend, gpu, quality, composition, contextLost,
      pose: navigation.pose(), walkSpeed: navigation.speed(), fov: camera.fov, res: bufferSize.toArray(),
      prototype: { ...requested, time, motion: motionActive() },
      learning: learning.state(), markers: markers.state(), audio: { enabled: false, playing: false, status: 'unsupported' },
      drawCalls: renderer.info.render.calls, triangles: renderer.info.render.triangles,
      allocations: { geometries: renderer.info.memory.geometries, textures: renderer.info.memory.textures },
      river: river.state(), population: population.state(),
      firstRenderMs: firstRender?.at ?? null, firstSubmitMs: firstRender?.submit ?? null, assetReadyMs: assetReady,
    };
  }

  function measure(durationMs) {
    if (measurement) throw new Error('A prototype measurement is already running.');
    if (!Number.isFinite(durationMs) || durationMs < 500) throw new RangeError('Supply a measurement duration in milliseconds.');
    return new Promise((resolve) => {
      measurement = { durationMs, timer: createGpuTimer(context), first: null, previous: null,
        intervals: [], submit: [], actors: [], draws: [], triangles: [], reflection: [], resolve };
    });
  }

  function frame(now) {
    if (!lifecycle.active || contextLost) return;
    animationFrame = requestAnimationFrame(frame);
    if (document.hidden) return;
    const { interval } = qualityOptions[quality];
    if (interval) {
      nextLowFrame ??= now;
      if (now + 1 < nextLowFrame) return;
      nextLowFrame = Math.max(nextLowFrame + interval, now);
    } else {
      nextLowFrame = null;
    }
    const elapsed = elapsedDelta(now, lastFrame);
    lastFrame = now;
    const delta = Math.min(PLAYER.maxDelta, elapsed);
    if (motionActive()) time += delta;
    const moving = navigation.update(delta);
    if (!manualCamera) cameraView.update(elapsed, moving, reducedMotion.matches);
    const { cameraMode } = cameraView.state();
    const walking = !controls.clean && learning.walkingMarkers && cameraMode !== CAMERA_MODE.PAINTING_VIEW;
    const nearest = markers.update({ camera, walking, reducedMotion: reducedMotion.matches, delta, quality });
    learning.setNearest(cameraMode === CAMERA_MODE.WALKING_VIEW ? nearest : null);
    const actorStart = performance.now();
    population.update(time, camera, quality);
    const actorElapsed = performance.now() - actorStart;
    river.update(time);
    architecture.update(time);
    bridge.update(time);
    const probe = measurement;
    renderer.info.reset();
    probe?.timer?.begin();
    const submit = performance.now();
    river.renderReflection({ renderer, scene, camera, quality });
    renderer.render(scene, camera);
    const submitElapsed = performance.now() - submit;
    probe?.timer?.end();

    if (!firstRender) {
      firstRender = { at: performance.now() - started, submit: submitElapsed };
      stage.dataset.ready = 'true';
      setStatus('');
      void learning.start();
    }
    if (probe) {
      probe.first ??= now;
      if (probe.previous !== null) probe.intervals.push(now - probe.previous);
      probe.previous = now;
      probe.submit.push(submitElapsed);
      probe.actors.push(actorElapsed);
      probe.draws.push(renderer.info.render.calls);
      probe.triangles.push(renderer.info.render.triangles);
      probe.reflection.push(river.state().reflectionPasses);
      if (now - probe.first >= probe.durationMs) {
        probe.resolve({
          ...readState(), ...summarizeIntervals(probe.intervals), durationMs: now - probe.first,
          cpuSubmitMedianMs: percentile(probe.submit, .5), actorMedianMs: percentile(probe.actors, .5),
          drawCallMedian: percentile(probe.draws, .5), triangleMedian: percentile(probe.triangles, .5),
          reflectionPassesTotal: probe.reflection.reduce((sum, value) => sum + value, 0),
          ...(probe.timer?.finalize({ tails: true }) ?? { gpuMedianMs: null, gpuP95Ms: null, gpuP99Ms: null, gpuSamples: 0 }),
        });
        measurement = undefined;
      }
    }
    if (controls.showDiagnostics && now - lastDiagnostics > 330) {
      const { res, drawCalls, triangles } = readState();
      const water = river.state();
      $('diagnostics').textContent = [backend + ' · ' + res.join(' × '),
        drawCalls + ' draws · ' + triangles.toLocaleString() + ' tris',
        'River ' + water.actualMode.toUpperCase() + ' · ' + water.reflectionPasses + ' reflection passes'].join('\n');
      lastDiagnostics = now;
    }
  }

  $('quality').value = quality;
  $('quality').addEventListener('change', (event) => { quality = event.target.value; sizeFrame(); });
  $('composition').checked = composition;
  $('composition').addEventListener('change', (event) => { composition = event.target.checked; sizeFrame(); });
  $('environment-motion').addEventListener('change', (event) => setEnvironmentMotion(event.target.checked));
  reducedMotion.addEventListener('change', refreshMotion);
  window.addEventListener('resize', sizeFrame);
  document.addEventListener('visibilitychange', () => { lastFrame = nextLowFrame = null; });
  canvas.addEventListener('webglcontextlost', () => {
    if (!lifecycle.active) return;
    contextLost = true;
    navigation.setEnabled(false);
    setStatus('The graphics context stopped. Reload to restart the prototype.', true);
  });
  lifecycle.onStop(() => {
    cancelAnimationFrame(animationFrame);
    learning.stop();
    river.dispose();
  });

  if (review) {
    const panel = $('qingming-review');
    const legend = document.createElement('legend');
    legend.textContent = 'Qingming prototype comparison';
    panel.append(legend);
    for (const [key, choices] of Object.entries(reviewOptions)) {
      const label = document.createElement('label');
      label.htmlFor = 'qingming-' + key;
      label.textContent = controlLabels[key];
      const select = document.createElement('select');
      select.id = label.htmlFor;
      select.append(...choices.map((value, index) => new Option(reviewLabels[key][index], value)));
      select.addEventListener('change', () => setPrototype({ [key]: key === 'fov' ? Number(select.value) : select.value }));
      reviewFields.set(key, select);
      panel.append(label, select);
    }
    const timeLabel = document.createElement('label');
    timeLabel.htmlFor = 'qingming-time';
    timeLabel.textContent = 'Fixed time (seconds)';
    const input = document.createElement('input');
    input.type = 'number';
    input.min = '0';
    input.step = '.25';
    input.id = timeLabel.htmlFor;
    input.addEventListener('change', () => setTime(input.valueAsNumber));
    const reset = document.createElement('button');
    reset.type = 'button';
    reset.textContent = 'Reset comparison';
    reset.addEventListener('click', () => {
      setPrototype(recommendedPrototype);
      setTime(recommendedPrototype.time);
    });
    panel.append(timeLabel, input, reset);
    panel.hidden = false;
    window.__skyReview = {
      state: readState, setPrototype, setTime, setEnvironmentMotion, measure, canStand: walkingSurface.canStand,
      setPose: (pose) => navigation.setPose(pose, { grounded: false }), setReflectionAvailable: river.setReflectionAvailable,
      walk: navigation.walk, orient: navigation.orient, stepCamera,
      resumeCamera: () => { manualCamera = false; }, setCapture: controls.setCapture,
    };
  }
  stage.dataset.backend = backend;
  setPrototype(recommendedPrototype);
  refreshMotion();
  restore();
  sizeFrame();
  animationFrame = requestAnimationFrame(frame);
}
