import { BufferGeometry, Color, Float32BufferAttribute, LineBasicMaterial, LineSegments, PerspectiveCamera, Scene, Vector2 } from 'three';
import { CAMERA_MODE, createCameraView } from '../../camera-view.js';
import { createLearning } from '../../education/learning.js';
import { createMarkerDisplay } from '../../education/marker-display.js';
import { createGpuTimer, percentile, summarizeIntervals } from '../../measure.js';
import { createNavigation } from '../../navigation.js';
import { PLAYER } from '../../player-config.js';
import { createFrameSizer, openWebGL, qualityOptions } from '../../render-viewport.js';
import { createWorldControls } from '../../world-controls.js';
import { createRiversideArchitecture } from './architecture-prototype.js';
import { createLandmarkAssets, modes } from './landmark-assets.js';
import { Vector3 } from 'three';
import { bands, anticipation } from './modular-building-policy.js';
import { loadFar } from './modular-building-far.js';
import { structures } from './architecture-catalog.js';
import { createBuildingAssets } from './modular-building-assets.js';
import { addBuildingReview } from './modular-building-review.js';
import { landmarks } from './landmark-registry.js';
import { bridgeModes, createBridgeAsset } from './bridge-asset.js';
import { createRainbowBridge, deckHeight } from './bridge-prototype.js';
import { createProxyBatch } from './greybox-parts.js';
import { createHandscrollOverview } from './handscroll-overview.js';
import { createHandscrollCells } from './handscroll-cells.js';
import { createCityReach } from './handscroll-city.js';
import { createEastReach } from './handscroll-east.js';
import { createHandscrollWalkingSurface, poolBounds, questionSites, regionAt, regionalTracks, riverReach, routeStation } from './handscroll-layout.js';
import { coreHalfWidth, createHandscrollTerrain } from './handscroll-terrain.js';
import {createGarden} from './garden-scene.js';
import {createWaterfront} from './waterfront-scene.js';
import {createCityScenes} from './city-scenes.js';
import { createMarketScene } from './market-scene.js';
import { createWestReach } from './handscroll-west.js';
import { createRiversideLandscape, groundY } from './landscape-prototype.js';
import { createPopulationPrototype } from './population-prototype.js';
import { createRiverPrototype } from './river-prototype.js';
import { createQingmingMarkerOptions } from './walking-markers.js';
import { ruyiMarkerStyle } from './ground-motif.js';

export function bankPose(x, z, [targetX, targetY, targetZ]) {
  const y = groundY(x, z) + PLAYER.eyeHeight;
  return {
    position: [x, y, z],
    yaw: Math.atan2(x - targetX, z - targetZ),
    pitch: Math.atan2(targetY - y, Math.hypot(x - targetX, z - targetZ)),
  };
}

export const cameraCandidates = Object.freeze({
  c1: { ...bankPose(-19.2, 16.2, [.2, 3.65, 2.1]), supportId: 'near-west-quay' },
  c2: { ...bankPose(-23.0, 21.4, [1.1, 3.75, 1.7]), supportId: 'near-bank' },
  c3: { ...bankPose(22.0, 22.6, [-.5, 3.7, .0]), supportId: 'near-bank' },
  'c2-refined': { ...bankPose(-22.6, 23.4, [.2, 2.35, 1.4]), supportId: 'near-bank' },
});

export const recommendedPrototype = Object.freeze({
  camera: 'c2-refined', fov: 50, style: 'l2', water: 'b', population: 'medium', technique: 'batched', time: 6,
});
const reviewOptions = {
  camera: ['c1', 'c2', 'c3', 'c2-refined'], fov: [44, 50, 56], style: ['l1', 'l2'],
  water: ['a', 'b'], population: ['sparse', 'medium', 'dense'], technique: ['batched', 'individual'],
};
const reviewLabels = {
  camera: ['C1 · Low bank', 'C2 · Raised bank', 'C3 · Opposite angle', 'C2 refinement · Lower framing'],
  fov: ['44°', '50°', '56°'],
  style: ['L1 · Qing Court', 'L2 · Natural daylight'],
  water: ['A · Procedural river', 'B · Selective reflection'],
  population: ['Sparse · 20', 'Medium · 40', 'Dense · 80'],
  technique: ['Batched', 'Individual'],
};
const controlLabels = { camera: 'Composition', fov: 'Vertical field of view', style: 'Daylight',
  water: 'Water', population: 'Population', technique: 'Actors' };
const elapsedDelta = (now, previous) => (now - (previous ?? now)) / 1000;

function createCompositionBackdrop() {
  const batch = createProxyBatch();
  batch.building(16, 1.2, -54, 8.2, 4.1, 5.8, { yaw: -.09, wall: 0xb5ae8e });
  batch.building(28, 1.2, -57, 7.1, 3.6, 5.4, { yaw: .17, wall: 0xbdb497 });
  for (const [x, z, height] of [[8, -55, 7.4], [20, -57, 8.5], [24, -54, 6.8], [34, -56, 7.9]]) {
    batch.tree(x, 1.2, z, height, 0x798c69);
  }
  const backdrop = batch.finish('Review composition roofs and willow silhouettes');
  backdrop.visible = false;
  return backdrop;
}

function rendererAdapter(context) {
  const debug = context.getExtension('WEBGL_debug_renderer_info');
  return debug ? context.getParameter(debug.UNMASKED_RENDERER_WEBGL) : context.getParameter(context.RENDERER);
}

function summarizeTiming(samples) {
  return {
    p50Ms: percentile(samples, .5), p95Ms: percentile(samples, .95), p99Ms: percentile(samples, .99),
    maxMs: samples.length ? samples.reduce((max, value) => Math.max(max, value), 0) : null,
    samples: samples.length,
  };
}

function createSupportOverlay(walkingSurface) {
  const positions = [];
  const colors = [];
  const color = new Color();
  function line(id, x0, z0, x1, z1, tint, lift) {
    const count = Math.max(1, Math.ceil(Math.hypot(x1 - x0, z1 - z0) / 1.5));
    color.set(tint);
    for (let i = 0; i < count; i += 1) {
      for (const t of [i / count, (i + 1) / count]) {
        const x = t === 1 ? x1 : x0 + (x1 - x0) * t;
        const z = t === 1 ? z1 : z0 + (z1 - z0) * t;
        positions.push(x, walkingSurface.sampleHeight(id, x, z) + lift, z);
        colors.push(color.r, color.g, color.b);
      }
    }
  }
  for (const { id, minX, maxX, minZ, maxZ } of walkingSurface.supports) {
    const tint = id.startsWith('near-') ? 0x43c9ff : id.startsWith('far-') ? 0xf3a763 : 0xee83fc;
    line(id, minX, minZ, maxX, minZ, tint, .09);
    line(id, maxX, minZ, maxX, maxZ, tint, .09);
    line(id, maxX, maxZ, minX, maxZ, tint, .09);
    line(id, minX, maxZ, minX, minZ, tint, .09);
  }
  for (const { from, axis, at, min, max } of walkingSurface.transitions) {
    if (axis === 'x') line(from, at, min, at, max, 0x9cfc8f, .13);
    else line(from, min, at, max, at, 0x9cfc8f, .13);
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
  geometry.setAttribute('color', new Float32BufferAttribute(colors, 3));
  return new LineSegments(geometry, new LineBasicMaterial({ vertexColors: true }));
}

// Arrows and the ground ornament share the existing view and input gate.
export function updatePracticeMarkers(markers, learning, clean, cameraMode, camera, reducedMotion, delta, quality) {
  const walking = !clean && learning.walkingMarkers && cameraMode !== CAMERA_MODE.PAINTING_VIEW;
  const nearest = markers.update({ camera, walking, reducedMotion, delta, quality });
  learning.setNearest(cameraMode === CAMERA_MODE.WALKING_VIEW ? nearest : null);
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
  const landscape = createRiversideLandscape(scene, { width: coreHalfWidth * 2 });
  const architecture = createRiversideArchitecture();
  const bridge = createRainbowBridge(architecture.createMarketStalls);
  const river = createRiverPrototype({ reach: riverReach, pool: poolBounds });
  const population = createPopulationPrototype({ deckHeight, groundY, regionalTracks });
  const reaches = [createWestReach({ groundY }), createCityReach({ groundY }), createEastReach({ groundY })];
  const terrain = createHandscrollTerrain();
  // Keep the market's stalls, banners, quays and trees on the original core.
  const marketCell = terrain.cells.find(c=>c.id==='land-4');
  for (const site of architecture.shopsBySite) marketCell.group.add(site.proxy);
  const west = reaches[0];
  const firstId = [west.rural.state(), west.riverside.state()].reduce((n, s) => n + s.static + s.semi, 0);
  const market = createMarketScene({cell: marketCell, library: west.library, boats: river.boats,
    bridge, architecture, firstId});
  architecture.footprints.push(...market.footprints);
  const {updateCavalry,...city} = createCityScenes(reaches[1],west.library,firstId+market.state().static+market.state().semi);
  const waterfront=createWaterfront(reaches[2],west.library,
    firstId+market.state().static+market.state().semi+city.dynamic+city.static+city.semi);
  const garden=createGarden(reaches[2],west.library,
    firstId+market.state().static+market.state().semi+city.dynamic+city.static+city.semi+
    waterfront.state.static+waterfront.state.semi);
  const rainbow = [landscape.group, architecture.group, bridge.group];
  const cells = createHandscrollCells([...terrain.cells, ...reaches.flatMap((reach) => reach.cells)], rainbow);
  scene.add(...rainbow, river.group, population.group, cells.group);
  for (const light of scene.children.filter((child) => child.isLight)) light.layers.enable(2);
  for (const object of [...landscape.reflectionObjects, architecture.group, bridge.group]) {
    object.traverse((child) => { if (child.isMesh) child.layers.enable(2); });
  }
  const walkingSurface = createHandscrollWalkingSurface({ bridge, landscape, architecture, reaches });
  const requested = { ...recommendedPrototype };
  const camera = new PerspectiveCamera(requested.fov, 1, .08, 180);
  let grounded = false;
  let measurement;
  let walkingTrace;
  let supportOverlay;
  const navigation = createNavigation(camera, canvas, {
    move(x, z, dx, dz) {
      if (!grounded) return camera.position.toArray();
      if (!measurement) return walkingSurface.move(x, z, dx, dz);
      const started = performance.now();
      const next = walkingSurface.move(x, z, dx, dz);
      measurement.supportTimes.push(performance.now() - started);
      return next;
    },
  });
  const cameraView = createCameraView(camera, requested, { fov: 62, transitionSeconds: 1.5 });
  const markers = createMarkerDisplay(scene, {
    ...createQingmingMarkerOptions(walkingSurface, questionSites),
    ...ruyiMarkerStyle(walkingSurface, landscape.nearPaving, lifecycle),
  });
  const learning = createLearning({ canvas, setInputEnabled: navigation.setEnabled, onMarkers: markers.setAttempt });
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const resize = createFrameSizer(renderer, camera, stage, $('viewport'));
  const bufferSize = new Vector2();
  const review = params.get('review') === '1';
  const bridgeAsset = createBridgeAsset(bridge, {
    lifecycle,
    initialMode: review ? params.get('bridge') : 'auto',
    onChange({ status, activeLod }) {
      stage.dataset.bridgeState = status;
      stage.dataset.bridgeLod = activeLod ?? '';
    },
  });
  const models = createLandmarkAssets({ lifecycle, cells,
    proxies: Object.assign({}, ...reaches.map(reach => reach.proxies)) });
  const forward = new Vector3();
  const buildings = createBuildingAssets({lifecycle,cells,reaches:[...reaches,terrain],catalog:structures,policy:{bands,anticipation,loadFar},
    initialPolicy:review ? params.get('building-lod') : undefined});
  let buildingReview, diagnosticTimer;
  let refreshLandmarks, lastInspection = -Infinity;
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
  const reviewFields = new Map();
  const compositionBackdrop = createCompositionBackdrop();
  landscape.group.add(compositionBackdrop);

  function setPlayerPose(pose, requireGround) {
    const [x, y, z] = pose.position;
    const foot = walkingSurface.place(x, z, pose.supportId);
    if (foot === null && (requireGround || pose.supportId)) {
      throw new RangeError('The viewpoint must have a valid walking support and clearance.');
    }
    grounded = foot !== null && (requireGround || Math.abs(y - foot - PLAYER.eyeHeight) <= .15);
    if (!grounded) walkingSurface.clear();
    navigation.setPose({
      ...pose,
      position: [x, requireGround ? foot + PLAYER.eyeHeight : y, z],
    }, { grounded: false });
  }

  function restore() {
    setPlayerPose(cameraCandidates[requested.camera], true);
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
      terrain.setStyle(requested.style);
      architecture.setStyle(requested.style.toUpperCase());
      bridge.setStyle(requested.style);
      river.setStyle(requested.style);
    }
    if (values.water !== undefined) river.setMode(requested.water);
    if (values.population !== undefined) population.setDensity(requested.population);
    if (values.technique !== undefined) population.setTechnique(requested.technique);
    if (reviewOptions.camera.includes(values.camera) || reviewOptions.fov.includes(values.fov)) {
      const refined = requested.camera === 'c2-refined';
      population.setCompositionRefinement(refined);
      compositionBackdrop.visible = refined;
      restore();
    }
  }
  function stepCamera(seconds, forward = 0, right = 0, accelerated = false) {
    manualCamera = true;
    const moving = navigation.walk(seconds, forward, right, accelerated);
    cameraView.update(seconds, moving, reducedMotion.matches);
  }
  const overview = createHandscrollOverview({ stage, canvas, lifecycle });
  const controls = createWorldControls({ stage, canvas, sizeFrame, learning, setStatus, restore });

  function readState() {
    renderer.getDrawingBufferSize(bufferSize);
    return {
      ...cameraView.state(), backend, gpu, quality, composition, contextLost,
      pose: navigation.pose(), walkSpeed: navigation.speed(), fov: camera.fov, res: bufferSize.toArray(),
      support: walkingSurface.state(camera.position.x, camera.position.z),
      handscroll: { region: regionAt(camera.position.x).id, routeStation: routeStation(camera.position.x, camera.position.z),
        ...cells.state() },
      supportOverlay: supportOverlay?.visible ?? false,
      prototype: { ...requested, time, motion: motionActive() },
      learning: learning.state(), markers: markers.state(), audio: { enabled: false, playing: false, status: 'unsupported' },
      drawCalls: renderer.info.render.calls, triangles: renderer.info.render.triangles,
      allocations: { geometries: renderer.info.memory.geometries, textures: renderer.info.memory.textures },
      bridge: bridgeAsset.state(), landmarks: models.state(), buildings: buildings.state(),
      river: river.state(), population: population.state(), rural: reaches[0].rural.state(),
      riverside: reaches[0].riverside.state(), market: market.state(), city, waterfront: waterfront.state, garden:garden.state,
      firstRenderMs: firstRender?.at ?? null, firstSubmitMs: firstRender?.submit ?? null, assetReadyMs: assetReady,
    };
  }

  function measure(durationMs, { gpu: timeGpu = true, raw = false } = {}) {
    if (measurement) throw new Error('A prototype measurement is already running.');
    if (!Number.isFinite(durationMs) || durationMs < 500) throw new RangeError('Supply a measurement duration in milliseconds.');
    return new Promise((resolve) => {
      const longTasks = [];
      const longTaskSupported = PerformanceObserver.supportedEntryTypes.includes('longtask');
      const collectLongTasks = (entries) => {
        for (const { startTime, duration } of entries) longTasks.push({ startTime, duration });
      };
      const observer = longTaskSupported ? new PerformanceObserver((list) => collectLongTasks(list.getEntries())) : null;
      observer?.observe({ type: 'longtask' });
      measurement = { durationMs, raw, timer: timeGpu ? createGpuTimer(context) : null, first: null, previous: null,
        lastCallback: null, callbacks: [], movementDeltas: [], hiddenCallbacks: 0, skipped: 0, visibility: [],
        longTasks, observer, collectLongTasks, memoryStart: performance.memory?.usedJSHeapSize ?? null,
        intervals: [], submit: [], actors: [], draws: [], triangles: [], reflection: [],
        reflectionDraws: [], reflectionTriangles: [], mainDraws: [], mainTriangles: [], walkingTimes: [], supportTimes: [], resolve };
    });
  }

  function finishMeasurement(probe, now) {
    if (probe.observer) {
      probe.collectLongTasks(probe.observer.takeRecords());
      probe.observer.disconnect();
    }
    const overMs = Object.fromEntries([33, 50, 100, 250].map((limit) =>
      [limit, probe.intervals.filter((sample) => sample > limit).length]));
    probe.resolve({
      ...readState(), ...summarizeIntervals(probe.intervals), durationMs: now - probe.first,
      cpuSubmitMedianMs: percentile(probe.submit, .5), actorMedianMs: percentile(probe.actors, .5),
      drawCallMedian: percentile(probe.draws, .5), triangleMedian: percentile(probe.triangles, .5),
      walkingSamples: probe.walkingTimes.length,
      walkingP50Ms: percentile(probe.walkingTimes, .5), walkingP95Ms: percentile(probe.walkingTimes, .95),
      supportP50Ms: percentile(probe.supportTimes, .5), supportP95Ms: percentile(probe.supportTimes, .95),
      reflectionPassesTotal: probe.reflection.reduce((sum, value) => sum + value, 0),
      ...(probe.timer?.finalize({ tails: true }) ?? { gpuMedianMs: null, gpuP95Ms: null, gpuP99Ms: null, gpuSamples: 0 }),
      timing: {
        callbackIntervals: summarizeTiming(probe.callbacks), submittedIntervals: summarizeTiming(probe.intervals),
        movementDeltas: summarizeTiming(probe.movementDeltas), intentionalSkips: probe.skipped,
        hiddenCallbacks: probe.hiddenCallbacks, visibility: probe.visibility, overMs,
        cpuSubmit: summarizeTiming(probe.submit), actorUpdate: summarizeTiming(probe.actors),
        movementUpdate: summarizeTiming(probe.walkingTimes), supportResolution: summarizeTiming(probe.supportTimes),
        mainDrawsMedian: percentile(probe.mainDraws, .5),
        mainTrianglesMedian: percentile(probe.mainTriangles, .5),
        reflectionDrawsMedian: percentile(probe.reflectionDraws, .5),
        reflectionTrianglesMedian: percentile(probe.reflectionTriangles, .5),
        longTasks: probe.observer ? probe.longTasks : null,
        jsHeapStartBytes: probe.memoryStart, jsHeapEndBytes: performance.memory?.usedJSHeapSize ?? null,
        ...(probe.raw ? { raw: { callbackMs: probe.callbacks, submittedMs: probe.intervals,
          movementDeltaMs: probe.movementDeltas } } : {}),
      },
    });
    measurement = undefined;
  }

  function frame(now) {
    if (!lifecycle.active || contextLost) return;
    animationFrame = requestAnimationFrame(frame);
    const probe = measurement;
    if (probe) {
      if (probe.lastCallback !== null) probe.callbacks.push(now - probe.lastCallback);
      probe.lastCallback = now;
    }
    if (document.hidden) {
      if (probe) probe.hiddenCallbacks += 1;
      return;
    }
    const { interval } = qualityOptions[quality];
    if (interval) {
      nextLowFrame ??= now;
      if (now + 1 < nextLowFrame) {
        if (probe) probe.skipped += 1;
        return;
      }
      nextLowFrame = Math.max(nextLowFrame + interval, now);
    } else {
      nextLowFrame = null;
    }
    const elapsed = elapsedDelta(now, lastFrame);
    lastFrame = now;
    const delta = Math.min(PLAYER.maxDelta, elapsed);
    if (motionActive()) time += delta;
    const walkingStarted = probe ? performance.now() : 0;
    const moving = navigation.update(delta);
    if (probe) {
      probe.movementDeltas.push(delta * 1000);
      if (moving) probe.walkingTimes.push(performance.now() - walkingStarted);
    }
    if (walkingTrace && moving) {
      const { x, y, z } = camera.position;
      const { supportId, footY, lastRejection, rejectedSteps } = walkingSurface.state(x, z);
      walkingTrace.push({ time: now, delta, x, y, z, footY, supportId, region: regionAt(x).id, lastRejection, rejectedSteps });
    }
    if (!manualCamera) cameraView.update(elapsed, moving, reducedMotion.matches);
    const { cameraMode } = cameraView.state();
    updatePracticeMarkers(markers, learning, controls.clean, cameraMode, camera, reducedMotion.matches, delta, quality);
    overview.update(camera.position.x, camera.position.z);
    cells.update(camera.position.x, camera.position.z);
    models.update(camera.position);
    buildings.update(camera.position,camera.getWorldDirection(forward));
    const actorStart = performance.now();
    population.update(time, camera, quality);
    reaches[0].rural.update(time, camera.position.x);
    reaches[0].riverside.update(time);
    market.update(time);
    updateCavalry(time, camera.position);
    waterfront.update(time);
    garden.update(time);
    const actorElapsed = performance.now() - actorStart;
    river.update(time);
    if (bridge.group.visible) {
      bridgeAsset.update(camera.position);
      architecture.update(time);
      bridge.update(time);
    }
    renderer.info.reset();
    // A live diagnostics sample never overlaps the scripted measurement.
    if (review && controls.showDiagnostics && !probe) diagnosticTimer ??= createGpuTimer(context);
    const timer = probe ? probe.timer : diagnosticTimer;
    timer?.begin();
    const submit = performance.now();
    river.renderReflection({ renderer, scene, camera, quality, render: cells.render });
    if (probe) {
      probe.reflectionDraws.push(renderer.info.render.calls);
      probe.reflectionTriangles.push(renderer.info.render.triangles);
    }
    cells.render(renderer, scene, camera);
    const submitElapsed = performance.now() - submit;
    timer?.end();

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
      probe.mainDraws.push(renderer.info.render.calls - probe.reflectionDraws.at(-1));
      probe.mainTriangles.push(renderer.info.render.triangles - probe.reflectionTriangles.at(-1));
      probe.reflection.push(river.state().reflectionPasses);
      if (now - probe.first >= probe.durationMs) finishMeasurement(probe, now);
    }
    if (review && now - lastInspection > 330) {
      refreshLandmarks();
      lastInspection = now;
    }
    if (diagnosticTimer && !controls.showDiagnostics) {
      diagnosticTimer.finalize();
      diagnosticTimer = null;
    }
    if (controls.showDiagnostics && now - lastDiagnostics > 330) {
      const { res, drawCalls, triangles, support, handscroll } = readState();
      const water = river.state();
      const rows = [backend + ' · ' + res.join(' × '),
        drawCalls + ' draws · ' + triangles.toLocaleString() + ' tris',
        'River ' + water.actualMode.toUpperCase() + ' · ' + water.reflectionPasses + ' reflection passes'];
      if (review) {
        const gpuMs = diagnosticTimer?.finalize().gpuMedianMs;
        diagnosticTimer = null;
        rows.push(...buildingReview.diagnostics(camera),
          'GPU '+(gpuMs==null?'n/a':gpuMs.toFixed(2)+' ms')+' · frame '+(elapsed*1000).toFixed(1)+' ms');
        const { x, y, z } = camera.position;
        const nearest = markers.state();
        const anchor = nearest.anchors.find(({ id }) => id === nearest.nearestId);
        rows.push('Region ' + handscroll.region + ' · route ' + handscroll.routeStation.toFixed(1) + ' m',
          'Cells ' + handscroll.visibleCells.length + '/' + handscroll.totalCells + ' · reflection ' + handscroll.reflectiveCells.length,
          'Support ' + (support.supportId ?? '–') + ' · ' + [x, y, z].map((value) => value.toFixed(2)).join(', '),
          'Foot ' + (support.footY?.toFixed(2) ?? '–') + ' · eye ' + y.toFixed(2) + ' · grade ' + (support.grade?.toFixed(3) ?? '–'),
          'Nearby transitions ' + (support.transitions.join(', ') || '–'),
          'Eligible marker ' + (anchor ? anchor.id + ' · ' + anchor.supportId : '–'),
          'Last rejection ' + (support.lastRejection ?? '–'));
      }
      $('diagnostics').textContent = rows.join('\n');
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
  document.addEventListener('visibilitychange', () => {
    lastFrame = nextLowFrame = null;
    measurement?.visibility.push({ atMs: performance.now(), hidden: document.hidden });
  });
  canvas.addEventListener('webglcontextlost', () => {
    if (!lifecycle.active) return;
    contextLost = true;
    navigation.setEnabled(false);
    setStatus('The graphics context stopped. Reload to restart the painting.', true);
  });
  lifecycle.onStop(() => {
    cancelAnimationFrame(animationFrame);
    diagnosticTimer?.finalize();
    learning.stop();
    reaches[0].rural.dispose();
    river.dispose();
  });

  if (review) {
    const panel = $('qingming-review');
    const legend = document.createElement('legend');
    legend.textContent = 'Qingming comparison';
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
    const bridgeLabel = document.createElement('label');
    bridgeLabel.htmlFor = 'qingming-bridge';
    bridgeLabel.textContent = 'Rainbow Bridge';
    const bridgeSelect = document.createElement('select');
    bridgeSelect.id = bridgeLabel.htmlFor;
    const bridgeLabels = ['Procedural proxy', 'Production bridge · Automatic LOD', 'Force LOD0', 'Force LOD1', 'Force LOD2'];
    bridgeSelect.append(...bridgeModes.map((mode, index) => new Option(bridgeLabels[index], mode)));
    bridgeSelect.value = bridgeAsset.state().mode;
    const setBridgeMode = (mode) => {
      bridgeAsset.setMode(mode);
      bridgeSelect.value = bridgeAsset.state().mode;
    };
    bridgeSelect.addEventListener('change', () => setBridgeMode(bridgeSelect.value));
    panel.append(bridgeLabel, bridgeSelect);
    const target = document.createElement('select'), detail = document.createElement('select');
    target.id = 'qingming-landmark';
    detail.id = 'qingming-landmark-lod';
    target.append(...landmarks.map(({id}) => new Option(id, id)));
    detail.append(...modes.map(mode => new Option(mode,mode)));
    const inspect = document.createElement('button');
    inspect.type = 'button';
    inspect.textContent = 'Inspect landmark';
    inspect.onclick = () => {
      const {pivot:[x,y,z], yaw, size} = landmarks.find(s => s.id === target.value);
      const d = Math.max(...size) * 1.36;
      const angle = target.value === 'south' ? Math.PI : target.value === 'timber' ? -1.22 : yaw + .24;
      setPlayerPose({position:[x+d*Math.sin(angle),y+size[1]*.67,z+d*Math.cos(angle)],
        yaw:angle,pitch:-Math.atan2(size[1]*.24,d)}, false);
    };
    const info = document.createElement('output');
    info.style.gridColumn = '1 / -1';
    refreshLandmarks = () => {
      buildingReview.refresh();
      const {placements,cache,pending} = models.state();
      const item = placements[target.value];
      detail.value = item.mode;
      const label = [item.status, item.activeLod === null ? 'proxy' : 'LOD'+item.activeLod,
        cache.uniqueTextures + ' textures', pending + ' pending'].join(' · ');
      if (info.textContent !== label) info.textContent = label;
    };
    target.onchange = refreshLandmarks;
    detail.onchange = () => models.setMode(target.value,detail.value);
    target.setAttribute('aria-label','Landmark');
    detail.setAttribute('aria-label','Landmark detail');
    panel.append(inspect,target,detail,info);
    buildingReview = addBuildingReview(panel,buildings,setPlayerPose);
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
    const supportLabel = document.createElement('label');
    const supportToggle = document.createElement('input');
    supportToggle.type = 'checkbox';
    supportToggle.id = 'qingming-support-overlay';
    supportToggle.addEventListener('change', () => {
      if (!supportOverlay) {
        supportOverlay = createSupportOverlay(walkingSurface);
        scene.add(supportOverlay);
      }
      supportOverlay.visible = supportToggle.checked;
    });
    supportLabel.append(supportToggle, ' Walking support boundaries');
    panel.append(timeLabel, input, reset, supportLabel);
    panel.hidden = false;
    window.__skyReview = {
      state: readState, setPrototype, setTime, setEnvironmentMotion, measure, canStand: walkingSurface.canStand,
      setBridgeMode, setLandmarkMode: models.setMode,
      setBuildingPolicy: buildings.setPolicy, setBuildingMode: buildings.setMode, setBuildingStrategy: buildings.setStrategy,
      buildingReport: buildings.report,
      setPose: (pose) => setPlayerPose(pose, false), setGroundedPose: (pose) => setPlayerPose(pose, true),
      setReflectionAvailable: river.setReflectionAvailable,
      walk: navigation.walk, orient: navigation.orient, stepCamera,
      startWalkingTrace: () => { walkingTrace = []; },
      stopWalkingTrace: () => { const trace = walkingTrace; walkingTrace = undefined; return trace; },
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
