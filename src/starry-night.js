import { Group, PerspectiveCamera, Scene, Vector2 } from 'three';
import { createArchitecture } from './architecture.js';
import { CAMERA_MODE, createCameraView } from './camera-view.js';
import { createLearning } from './education/learning.js';
import { createQuestionMarkers } from './education/markers.js';
import { createEnvironmentAudio } from './environment-audio.js';
import { createGpuTimer, percentile, summarizeIntervals } from './measure.js';
import { createNavigation } from './navigation.js';
import { createFrameSizer, openWebGL, qualityOptions } from './render-viewport.js';
import { createWorld, walkingSurface } from './scene.js';
import { createSky } from './sky/index.js';
import { panoramaUrl } from './sky/panorama.js';
import { viewpoints } from './viewpoints.js';
import { createWorldControls } from './world-controls.js';
import { PAINTING_CAMERA, PLAYER, WALKING_CAMERA } from './world/config.js';
import { createEnvironmentMotion } from './world/environment-motion.js';
import { defaultLighting, lightingPresets } from './world/lighting.js';
import { groundY } from './world/terrain.js';

const $ = (id) => document.getElementById(id);
const stage = $('stage');
const canvas = $('world');
const params = new URLSearchParams(location.search);
const requestedBackend = params.get('backend');
const useTSL = requestedBackend === 'webgpu' || requestedBackend === 'tsl-webgl';
const review = params.get('review') === '1';
const started = performance.now();
const modes = useTSL ? ['C'] : ['A', 'B', 'C'];
const requestedMode = review ? params.get('sky') : null;
const initialMode = modes.includes(requestedMode) ? requestedMode : 'C';
async function openRenderer() {
  if (!useTSL) return openWebGL(canvas);
  const { WebGPURenderer } = await import('three/webgpu');
  const renderer = new WebGPURenderer({ canvas, antialias: true, alpha: false, trackTimestamp: false,
    forceWebGL: requestedBackend === 'tsl-webgl' });
  await renderer.init();
  const backend = renderer.backend.isWebGPUBackend ? 'Native WebGPU' : 'WebGL 2 (TSL)';
  return { renderer, backend, context: renderer.backend.gl };
}

function adapterLabel(context, renderer) {
  const debug = context?.getExtension('WEBGL_debug_renderer_info');
  if (debug) return context.getParameter(debug.UNMASKED_RENDERER_WEBGL);
  const info = renderer.backend?.device?.adapterInfo;
  return info ? [info.vendor, info.architecture, info.description].filter(Boolean).join(' ') : 'Unavailable';
}

export async function mountWorld({ lifecycle, setStatus }) {
  const { renderer, backend, context } = await openRenderer();
  if (!lifecycle.active) return;
  renderer.info.autoReset = false;
  const initialized = performance.now();
  const scene = new Scene();
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const motion = await createEnvironmentMotion({ useTSL, playing: !reducedMotion.matches && params.get('environment-motion') !== 'off' });
  if (!lifecycle.active) return;
  const audio = createEnvironmentAudio();
  const requestedLight = params.get('lighting');
  const lighting = review && Object.hasOwn(lightingPresets, requestedLight) ? requestedLight : defaultLighting;
  const ground = createWorld(new Group(), { lighting, motion });
  scene.fog = ground.fog;
  scene.add(ground);
  const architecture = createArchitecture(ground, ground.hideBuildingProxy, started);
  const camera = new PerspectiveCamera(PAINTING_CAMERA.fov, 1, 0.08, 3600);
  const navigation = createNavigation(camera, canvas, walkingSurface, groundY);
  const cameraView = createCameraView(camera, PAINTING_CAMERA, WALKING_CAMERA);
  const markers = createQuestionMarkers(scene, walkingSurface);
  const learning = createLearning({ canvas, setInputEnabled: navigation.setEnabled, onMarkers: markers.setAttempt });
  let animationFrame;
  lifecycle.onStop(() => {
    cancelAnimationFrame(animationFrame);
    learning.stop();
    void audio.setSuspended(true);
  });
  const sky = await createSky(scene, { useTSL, initialMode });
  if (!lifecycle.active) return;
  if (review && params.get('sky-art') === 'study') sky.setArt('study');
  const assetReady = performance.now();
  const gpu = adapterLabel(context, renderer);
  const bufferSize = new Vector2();
  let composition = params.get('frame') === 'painting';
  let quality = Object.hasOwn(qualityOptions, params.get('quality')) ? params.get('quality') : 'review';
  let playing = params.get('motion') !== 'off' && !reducedMotion.matches;
  let speed = 1;
  let seconds = 0;
  let lastFrame = null;
  let nextLowFrame = null;
  let lastDiagnostics = 0;
  let firstRender;
  let environmentReadyMs = null;
  let contextLost = false;
  let manualCamera = false;
  let measurement;
  let userMotionChoice = params.get('environment-motion') === 'off' ? false : null;

  const resize = createFrameSizer(renderer, camera, stage, $('viewport'));
  const sizeFrame = () => resize(composition, quality);

  function setView(id) {
    if (!Object.hasOwn(viewpoints, id)) return;
    navigation.setPose(viewpoints[id]);
    cameraView.reset(id === 'canonical');
    manualCamera = false;
  }

  async function selectReviewMode(mode) {
    if (!modes.includes(mode) && mode !== 'solid') return false;
    const selected = await sky.setMode(mode);
    if (selected) stage.dataset.sky = sky.mode;
    return selected;
  }

  function setPlaying(value) {
    playing = value;
    $('animate').checked = value;
  }

  function setFrozen(time) {
    seconds = time;
    setPlaying(false);
  }

  function refreshMotion() {
    const active = userMotionChoice ?? !reducedMotion.matches;
    motion.setPlaying(active);
    $('environment-motion').checked = active;
  }

  function setEnvironmentMotion(active) {
    userMotionChoice = Boolean(active);
    refreshMotion();
  }

  function setEnvironmentTime(time) {
    setEnvironmentMotion(false);
    motion.setTime(time);
  }

  function setLighting(preset) {
    const valid = ground.lighting.setPreset(preset);
    if (valid) $('lighting').value = preset;
    return valid;
  }

  function setSkyArt(art) {
    const valid = sky.setArt(art);
    if (valid) $('sky-art').value = art;
    return valid;
  }

  function readState() {
    const stats = renderer.info.render;
    const [textureWidth, textureHeight] = sky.textureSize;
    const usesTexture = sky.mode === 'A' || sky.mode === 'C';
    const resource = performance.getEntriesByName(panoramaUrl.href).at(-1);
    renderer.getDrawingBufferSize(bufferSize);
    return {
      learning: learning.state(), markers: markers.state(),
      backend, gpu, mode: sky.mode, skyArt: sky.art, playing, speed, time: seconds, quality, composition,
      ...cameraView.state(),
      ...architecture.state(),
      lighting: ground.lighting.state(), audio: audio.state(),
      environment: { readyMs: environmentReadyMs, materials: ground.buildingMaterials.state(), motion: motion.state(),
        ground: ground.groundMaterials.state(), ...ground.landscape.state() },
      pose: navigation.pose(), walkSpeed: navigation.speed(), fov: camera.fov, aspect: camera.aspect,
      res: bufferSize.toArray(), pixelRatio: renderer.getPixelRatio(),
      drawCalls: stats.drawCalls ?? stats.calls, triangles: stats.triangles,
      textureSize: usesTexture ? [textureWidth, textureHeight] : [0, 0],
      textureMiB: usesTexture ? textureWidth * textureHeight * 4 * 4 / 3 / 2 ** 20 : 0,
      assetBodyBytes: usesTexture ? resource?.encodedBodySize ?? null : 0,
      assetTransferBytes: usesTexture ? resource?.transferSize ?? null : 0,
      initMs: initialized - started, assetsReadyMs: assetReady - started,
      firstRenderMs: firstRender ? firstRender.at - started : null,
      firstSubmitMs: firstRender?.submit ?? null, contextLost,
      gpuTimerAvailable: Boolean(context?.getExtension('EXT_disjoint_timer_query_webgl2')),
    };
  }

  function measure({ durationMs = 30000, sweep = true } = {}) {
    if (measurement) throw new Error('A measurement is already in progress.');
    return new Promise((resolve) => {
      measurement = {
        durationMs, sweep, pose: navigation.pose(), start: null, previous: null,
        intervals: [], submit: [], timer: createGpuTimer(context), resolve,
      };
    });
  }

  function frame(now) {
    if (contextLost || !lifecycle.active) return;
    animationFrame = requestAnimationFrame(frame);
    const preset = qualityOptions[quality];
    if (preset.interval) {
      nextLowFrame ??= now;
      if (now + 1 < nextLowFrame) return;
      nextLowFrame = Math.max(nextLowFrame + preset.interval, now);
    } else {
      nextLowFrame = null;
    }
    const elapsed = (now - (lastFrame ?? now)) / 1000;
    const delta = Math.min(PLAYER.maxDelta, elapsed);
    lastFrame = now;
    if (playing) seconds += delta * speed;
    const moving = navigation.update(delta);
    if (!manualCamera) cameraView.update(elapsed, moving, reducedMotion.matches);
    if (!document.hidden) motion.advance(elapsed, quality);
    ground.lighting.update(motion.time, motion.time > 0);
    const probe = measurement;
    if (probe) {
      probe.start ??= now;
      if (probe.previous !== null) probe.intervals.push(now - probe.previous);
      probe.previous = now;
      if (probe.sweep) {
        const phase = Math.min(1, (now - probe.start) / probe.durationMs) * Math.PI * 2;
        navigation.orient(probe.pose.yaw + phase, probe.pose.pitch + 0.47 * Math.sin(phase));
      }
      probe.timer?.begin();
    }
    const cameraMode = cameraView.state().cameraMode;
    const walkingMarkers = !controls.clean && learning.walkingMarkers && cameraMode !== CAMERA_MODE.PAINTING_VIEW;
    const nearest = markers.update({ camera, walking: walkingMarkers, reducedMotion: reducedMotion.matches, delta,
      environmentTime: motion.time, quality });
    learning.setNearest(cameraMode === CAMERA_MODE.WALKING_VIEW ? nearest : null);
    sky.update(camera, seconds, preset.detail);
    renderer.info.reset();
    const before = performance.now();
    renderer.render(scene, camera);
    const after = performance.now();
    if (!firstRender) {
      firstRender = { at: after, submit: after - before };
      stage.dataset.ready = 'true';
      void learning.start();
      void architecture.load();
      void Promise.allSettled([ground.buildingMaterials.load({ useTSL }), ground.groundMaterials.load({ useTSL }), ground.landscape.load()]).then(() => {
        if (lifecycle.active) environmentReadyMs = performance.now() - started;
      });
      setStatus(useTSL && requestedBackend === 'webgpu' && backend !== 'Native WebGPU'
        ? 'Native WebGPU is unavailable. This C preview is using the TSL WebGL 2 backend.' : '');
    }
    if (probe) {
      probe.timer?.end();
      probe.submit.push(after - before);
      if (now - probe.start >= probe.durationMs) {
        const timing = probe.timer?.finalize() ?? { gpuMedianMs: null, gpuSamples: 0, gpuDisjoint: false };
        probe.resolve({ ...readState(), durationMs: now - probe.start, ...summarizeIntervals(probe.intervals),
          cpuSubmitMedianMs: percentile(probe.submit, 0.5), ...timing });
        navigation.setPose(probe.pose, { grounded: false });
        measurement = null;
      }
    }
    if (controls.showDiagnostics && now - lastDiagnostics > 330) {
      const { drawCalls, triangles, res, textureMiB, pose, walkSpeed, architecture: buildings, environment, lighting, audio } = readState();
      const [x, y, z] = pose.position;
      const modelStatus = buildings.map(({ id, status, reason }) => `${id}: ${status}${reason ? ` (${reason})` : ''}`).join('\n');
      $('diagnostics').textContent = `${backend} · ${res.join(' × ')}\n${drawCalls} draws · ${triangles.toLocaleString()} tris\nSky textures · ${textureMiB.toFixed(1)} MiB est.\nGround · ${(y - PLAYER.eyeHeight).toFixed(1)} m\nX ${x.toFixed(1)} · Z ${z.toFixed(1)} m\nWalk · ${walkSpeed.toFixed(1)} m/s\nLocal lights · ${lighting.activeLocalLights}\nSound · ${audio.status}\nHouse materials · ${environment.materials.status}\nGround materials · ${environment.ground.status}\nForeground cypress · ${environment.cypress.status}\n${modelStatus}`;
      lastDiagnostics = now;
    }
  }

  $('animate').addEventListener('change', (event) => setPlaying(event.target.checked));
  $('speed').addEventListener('input', (event) => {
    speed = Number(event.target.value);
    $('speed-value').value = `${speed}×`;
  });
  $('freeze').addEventListener('click', () => setFrozen(0));
  refreshMotion();
  reducedMotion.addEventListener('change', refreshMotion);
  $('environment-motion').addEventListener('change', (event) => setEnvironmentMotion(event.target.checked));
  $('art-review-controls').hidden = !review;
  $('lighting').value = lighting;
  $('sky-art').value = sky.art;
  $('lighting').addEventListener('change', (event) => setLighting(event.target.value));
  $('sky-art').addEventListener('change', (event) => setSkyArt(event.target.value));
  $('sound').addEventListener('change', async (event) => {
    await audio.setEnabled(event.target.checked);
    if (!lifecycle.active) return;
    const { enabled, status } = audio.state();
    $('sound').checked = enabled;
    $('sound-status').hidden = status !== 'unavailable';
    $('sound-status').textContent = status === 'unavailable' ? 'Sound is unavailable in this browser session.' : '';
  });
  $('volume').addEventListener('input', (event) => {
    const volume = Number(event.target.value);
    audio.setVolume(volume / 100);
    $('volume-value').value = `${volume}%`;
  });
  function updateVisibility() {
    audio.setVisible(!document.hidden);
    lastFrame = nextLowFrame = null;
  }
  updateVisibility();
  document.addEventListener('visibilitychange', updateVisibility);
  $('quality').value = quality;
  ground.landscape.setQuality(quality);
  $('quality').addEventListener('change', (event) => { quality = event.target.value; ground.landscape.setQuality(quality); sizeFrame(); });
  $('composition').checked = composition;
  $('composition').addEventListener('change', (event) => { composition = event.target.checked; sizeFrame(); });
  const controls = createWorldControls({ stage, canvas, sizeFrame, learning, setStatus,
    restore: () => setView('canonical') });
  function graphicsStopped() {
    if (!lifecycle.active) return;
    contextLost = true;
    void audio.setSuspended(true);
    if (measurement) {
      measurement.resolve({ ...readState(), ...summarizeIntervals(measurement.intervals) });
      measurement = null;
    }
    setStatus('The graphics context stopped. Reload to restart the study.', true);
  }
  canvas.addEventListener('webglcontextlost', graphicsStopped);
  renderer.backend?.device?.lost.then(graphicsStopped);
  window.addEventListener('resize', sizeFrame);
  if (useTSL) {
    $('backend-link').textContent = 'Back to WebGL 2';
    $('backend-link').href = '?painting=starry-night';
  }

  const requestedView = review ? params.get('view') : null;
  setView(Object.hasOwn(viewpoints, requestedView) ? requestedView : 'canonical');
  setPlaying(playing);
  stage.dataset.sky = sky.mode;
  sizeFrame();
  if (review) {
    window.__skyReview = {
      state: readState, setMode: selectReviewMode, setView,
      setPose: (pose) => navigation.setPose(pose, { grounded: false }),
      setLighting, setSkyArt, setEnvironmentMotion, setEnvironmentTime,
      setCircleStyle: markers.setCircleStyle,
      orient: navigation.orient, walk: navigation.walk,
      stepCamera: (seconds, forward = 0, right = 0, accelerated = false) => {
        manualCamera = true;
        const moving = navigation.walk(seconds, forward, right, accelerated);
        cameraView.update(seconds, moving, reducedMotion.matches);
      },
      resumeCamera: () => { manualCamera = false; },
      renderedArchitecture: () => {
        const proxies = new Set();
        const details = [];
        for (const object of ground.children) {
          if (!object.visible) continue;
          for (const id of object.userData.proxyIds ?? []) proxies.add(id);
          if (object.name.startsWith('Detailed ')) details.push(object.name.slice(9));
        }
        return { details, proxies: [...proxies] };
      },
      worldTransforms: () => {
        ground.updateWorldMatrix(true, true);
        const transforms = [];
        ground.traverse((object) => {
          transforms.push([object.name, object.matrixWorld.toArray(), object.instanceMatrix?.version ?? null]);
        });
        return transforms;
      },
      setTime: setFrozen, measure, showGround: (visible) => { ground.visible = visible; },
      showSky: (visible) => sky.setVisible(visible), setCapture: controls.setCapture,
    };
  }
  stage.dataset.backend = backend;
  animationFrame = requestAnimationFrame(frame);
}
