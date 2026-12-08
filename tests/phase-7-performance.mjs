import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { cpus, release, version as osVersion } from 'node:os';
import { join, relative, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { chromium } from 'playwright-core';
import { serveSite } from '../scripts/serve.mjs';
import { demoAssignments } from '../src/education/demo.js';
import { viewpoints } from '../src/viewpoints.js';
import { PLAYER } from '../src/world/config.js';
import { roadNodes, routes } from '../src/world/roads.js';
import { groundY } from '../src/world/terrain.js';

const { values: options } = parseArgs({ options: {
  root: { type: 'string', default: '.review-output/phase-7/baseline/dist' },
  output: { type: 'string', default: '.review-output/phase-7/performance' },
  revision: { type: 'string', default: '64eaf585e0d5ad5baf97590a851a8cb657c799af' },
  stage: { type: 'string', default: 'baseline' },
  browser: { type: 'string' }, headed: { type: 'boolean' },
  'moving-seconds': { type: 'string', default: '30' },
  'moving-repeats': { type: 'string', default: '3' },
  'diagnostic-ms': { type: 'string', default: '2300' },
  'diagnostic-repeats': { type: 'string', default: '2' },
  'startup-repeats': { type: 'string', default: '3' },
  cases: { type: 'string' },
} });
const root = resolve(options.root);
const output = resolve(options.output);
const mount = '/course/digital-electronics/into-the-paintings/';
const desktop = { width: 1920, height: 1080 };
const fixedFrame = { width: 1250, height: 1000 };
const warmupMs = 450;
const skyTime = 8;
const channels = options.browser ? [options.browser] : ['chrome', 'msedge'];
const wantedCases = options.cases ? new Set(options.cases.split(',')) : null;
assert(channels.every((channel) => ['chrome', 'msedge'].includes(channel)));
assert(/^[a-z][a-z0-9-]*$/.test(options.stage), 'Use a simple evidence label for the stage.');
assert(/^[0-9a-f]{7,40}$/.test(options.revision), 'Identify the source Git revision.');

function integer(key, min, max) {
  const value = Number(options[key]);
  assert(Number.isInteger(value) && value >= min && value <= max, `${key} must be an integer from ${min} to ${max}`);
  return value;
}

const movingMs = integer('moving-seconds', 6, 60) * 1000;
const movingRepeats = integer('moving-repeats', 1, 5);
const diagnosticMs = integer('diagnostic-ms', 1000, 15000);
const diagnosticRepeats = integer('diagnostic-repeats', 1, 5);
const startupRepeats = integer('startup-repeats', 1, 7);

function at(x, z, targetX, targetZ, targetHeight) {
  const eye = groundY(x, z) + PLAYER.eyeHeight;
  return { position: [x, eye, z], yaw: Math.atan2(x - targetX, z - targetZ),
    pitch: Math.atan2(groundY(targetX, targetZ) + targetHeight - eye, Math.hypot(x - targetX, z - targetZ)) };
}

const church = at(12.6, -50.7, 12, -57, 2.35);
const olive = at(-13, 81, -19, 76, 1.7);

function routeLeg(name, points, accelerated = false) {
  const [x, z] = points[0];
  const start = { position: [x, groundY(x, z) + PLAYER.eyeHeight, z], yaw: 0, pitch: .15 };
  const segments = points.slice(1).map(([toX, toZ], index) => {
    const [fromX, fromZ] = points[index];
    return { length: Math.hypot(toX - fromX, toZ - fromZ), yaw: Math.atan2(fromX - toX, fromZ - toZ), toX, toZ };
  });
  return { name, start, segments, accelerated };
}

const itinerary = [
  routeLeg('opening-downhill', routes.descent.points),
  routeLeg('village-entry-right-branch', routes.right.points, true),
  routeLeg('first-transverse', [...routes.cross1.points].reverse(), true),
  routeLeg('left-branch', [roadNodes.leftCross1, roadNodes.leftCross2], true),
  routeLeg('second-transverse', routes.cross2.points, true),
];

const moving = ['review', 'low'].map((quality) => ({ name: `tour-${quality}`, quality, tour: true, motion: true }));
const diagnostic = [
  { name: 'painting-fixed', view: 'canonical', fixed: true },
  { name: 'painting-desktop', view: 'canonical' },
  { name: 'downhill', view: 'path' },
  { name: 'village-entry', view: 'entry' },
  { name: 'left-road', view: 'left' },
  { name: 'right-road', view: 'right' },
  { name: 'first-transverse', view: 'cross1' },
  { name: 'second-transverse', view: 'cross2' },
  { name: 'church-warm', pose: church },
  { name: 'church-warm-low', pose: church, quality: 'low' },
  { name: 'church-subtle', pose: church, light: 'l1' },
  { name: 'olive-still', pose: olive },
  { name: 'olive-motion', pose: olive, motion: true },
  { name: 'olive-motion-sound', pose: olive, motion: true, sound: true },
  { name: 'village-sweep-360', view: 'cross1', sweep: true },
  { name: 'four-questions', demo: 'four' },
  { name: 'five-questions', demo: 'five' },
  { name: 'question-dialog', demo: 'five', dialog: true },
  { name: 'five-completed', demo: 'five', complete: true },
];
const validCases = new Set(['startup', 'graphics-audit', ...moving.map(({ name }) => name), ...diagnostic.map(({ name }) => name)]);
if (wantedCases) for (const name of wantedCases) assert(validCases.has(name), `Unknown workload ${name}`);
const enabled = (name) => !wantedCases || wantedCases.has(name);

async function inventory() {
  assert.deepEqual(await readdir(join(root, 'assignments')), ['manifest.json'], 'Use an isolated build with an empty assignment directory.');
  const manifest = await readFile(join(root, 'assignments', 'manifest.json'), 'utf8');
  assert(/^\s*\{\s*"schemaVersion"\s*:\s*1\s*,\s*"units"\s*:\s*\[\s*\]\s*\}\s*$/.test(manifest),
    'Use the empty bootstrap manifest in a clean verification build.');
  const entries = await readdir(root, { recursive: true, withFileTypes: true });
  assert(entries.every((entry) => entry.isDirectory() || entry.isFile()), 'Unexpected link or special filesystem entry in runtime.');
  const files = await Promise.all(entries.filter((entry) => entry.isFile()).map(async (entry) => {
    const path = join(entry.parentPath, entry.name);
    const bytes = await readFile(path);
    return { path: relative(root, path).replaceAll('\\', '/'), bytes: bytes.length, sha256: createHash('sha256').update(bytes).digest('hex') };
  }));
  files.sort((first, second) => first.path.localeCompare(second.path, 'en'));
  return { files, totalBytes: files.reduce((total, file) => total + file.bytes, 0) };
}

// Used only by the separate diagnostic visit. These wrappers do not run in timed cases.
function instrumentGraphics() {
  const prototype = WebGL2RenderingContext.prototype;
  const buffers = new Map(), textures = new Map(), boundBuffers = new Map(), boundTextures = new Map();
  let activeTexture = 0;
  const bytesPerPixel = new Map([[0x8058, 4], [0x8c43, 4], [0x8051, 3], [0x8229, 1], [0x822b, 2],
    [0x881a, 8], [0x8814, 16], [0x81a5, 2], [0x81a6, 4], [0x88f0, 4], [0x8cac, 4], [0x8cad, 8]]);
  const compile = {};
  function wrap(name, after) {
    const original = prototype[name];
    if (original) prototype[name] = function (...args) {
      const value = original.apply(this, args);
      after(args, value);
      return value;
    };
  }
  function timed(name) {
    const original = prototype[name];
    const stat = compile[name] = { calls: 0, cumulativeMs: 0, maxMs: 0 };
    prototype[name] = function (...args) {
      const begin = performance.now();
      const result = original.apply(this, args);
      const elapsed = performance.now() - begin;
      stat.calls += 1;
      stat.cumulativeMs += elapsed;
      stat.maxMs = Math.max(stat.maxMs, elapsed);
      return result;
    };
  }
  for (const name of ['compileShader', 'linkProgram', 'getProgramParameter', 'getProgramInfoLog', 'getShaderInfoLog', 'texSubImage2D']) timed(name);
  wrap('createBuffer', (_, value) => { if (value) buffers.set(value, 0); });
  wrap('deleteBuffer', ([value]) => buffers.delete(value));
  wrap('bindBuffer', ([target, buffer]) => boundBuffers.set(target, buffer));
  wrap('bufferData', ([target, source, , offset, length]) => {
    const buffer = boundBuffers.get(target);
    if (!buffer || !buffers.has(buffer)) return;
    const stride = source?.BYTES_PER_ELEMENT ?? 1;
    const bytes = Number.isInteger(source) ? source : length > 0
      ? length * stride : source?.byteLength - (offset ?? 0) * stride;
    if (Number.isFinite(bytes)) buffers.set(buffer, bytes);
  });
  wrap('activeTexture', ([unit]) => { activeTexture = unit; });
  wrap('createTexture', (_, value) => { if (value) textures.set(value, 0); });
  wrap('deleteTexture', ([value]) => textures.delete(value));
  wrap('bindTexture', ([target, texture]) => boundTextures.set(`${activeTexture}:${target}`, texture));
  wrap('texStorage2D', ([target, levels, format, width, height]) => {
    const texture = boundTextures.get(`${activeTexture}:${target}`);
    const stride = bytesPerPixel.get(format);
    if (!stride || !textures.has(texture)) return;
    let pixels = 0;
    for (let level = 0; level < levels; level += 1) pixels += Math.max(1, width >> level) * Math.max(1, height >> level);
    textures.set(texture, pixels * stride * (target === 0x8513 ? 6 : 1));
  });
  window.__phase7Graphics = () => ({
    webglApiWallTime: compile,
    liveTextureObjects: textures.size,
    estimated2DTextureBytes: [...textures.values()].reduce((total, bytes) => total + bytes, 0),
    texturesWithEstimatedAllocation: [...textures.values()].filter(Boolean).length,
    liveBufferObjects: buffers.size,
    estimatedBufferStorageBytes: [...buffers.values()].reduce((total, bytes) => total + bytes, 0),
  });
}

function watchFirstFrame() {
  const watcher = new MutationObserver(() => {
    if (document.querySelector('#stage[data-ready="true"]')) {
      watcher.disconnect();
      window.__phase7FirstFrame = { readyMarkMs: performance.now() };
      requestAnimationFrame(() => { window.__phase7FirstFrame.nextRafMs = performance.now(); });
    }
  });
  watcher.observe(document, { attributes: true, attributeFilter: ['data-ready'], subtree: true });
}

async function createPage(browser, url, viewport = desktop, instrument = false) {
  const context = await browser.newContext({ viewport, deviceScaleFactor: 1, reducedMotion: 'no-preference', serviceWorkers: 'block' });
  await context.addInitScript(watchFirstFrame);
  if (instrument) await context.addInitScript(instrumentGraphics);
  const page = await context.newPage();
  const issues = [];
  const origin = new URL(url).origin;
  const checkUrl = (address) => address.startsWith(url) || address.startsWith('data:') || address.startsWith(`blob:${origin}/`);
  page.on('pageerror', (error) => issues.push(error.message));
  page.on('console', (message) => { if (message.type() === 'error') issues.push(message.text()); });
  page.on('request', (request) => { if (!checkUrl(request.url())) issues.push(`Unexpected request ${request.url()}`); });
  page.on('response', (response) => { if (response.status() >= 400) issues.push(`HTTP ${response.status()} ${response.url()}`); });
  return { context, page, issues };
}

const state = (page) => page.evaluate(() => window.__skyReview.state());
const settled = (page) => page.waitForFunction(() => {
  const current = window.__skyReview?.state();
  return Number.isFinite(current?.architectureReadyMs) && Number.isFinite(current.environment.readyMs)
    && current.learning.listStatus === 'empty';
}, null, { timeout: 25000 });

async function navigate(page, url, params = {}) {
  const query = new URLSearchParams({ review: '1', sky: 'C', motion: 'off', 'environment-motion': 'off', ...params });
  const response = await page.goto(`${url}?${query}`, { waitUntil: 'commit' });
  assert(response?.ok());
  await page.locator('#stage[data-ready="true"]').waitFor({ timeout: 25000, state: 'attached' });
}

function frameInfo(sample) {
  const { backend, gpu, res, pixelRatio, firstRenderMs, firstSubmitMs, initMs, assetsReadyMs, architectureReadyMs,
    environment, cameraMode, pose, fov, mode, skyArt, lighting, audio, markers, learning, drawCalls, triangles, textureMiB,
    quality, contextLost, gpuTimerAvailable } = sample;
  return { backend, gpu, res, pixelRatio, firstRenderMs, firstSubmitMs, initMs, assetsReadyMs, architectureReadyMs,
    environmentReadyMs: environment.readyMs, cameraMode, pose, fov, mode, skyArt, lighting: lighting.preset,
    localLights: lighting.activeLocalLights, audio: { playing: audio.playing, startupMs: audio.startupMs, pcmBytes: audio.generatedPCMBytes },
    marks: markers.visibleIds.length, passed: learning.passedCount, dialog: learning.modalOpen,
    circles: markers.circles, drawCalls, triangles, panoramaMiB: textureMiB,
    motion: environment.motion, quality, contextLost, gpuTimerAvailable };
}

async function webVitals(page) {
  return page.evaluate(() => {
    const navigation = performance.getEntriesByType('navigation')[0];
    const resources = performance.getEntriesByType('resource').filter((item) => item.name.startsWith(location.origin));
    const rows = [navigation, ...resources].filter(Boolean);
    return { browserPaint: performance.getEntriesByType('paint').map(({ name, startTime }) => ({ name, startTime })),
      navigation: navigation?.toJSON(), requests: rows.length,
      transferredBytes: rows.reduce((sum, value) => sum + value.transferSize, 0),
      encodedBytes: rows.reduce((sum, value) => sum + value.encodedBodySize, 0),
      cacheHits: rows.filter((row) => row.transferSize === 0 && row.encodedBodySize > 0).length,
      firstWorldFrame: window.__phase7FirstFrame,
      lastResources: resources.toSorted((a, b) => b.responseEnd - a.responseEnd).slice(0, 5)
        .map(({ name, responseEnd, duration, transferSize }) => ({ path: new URL(name).pathname, responseEnd, duration, transferSize })) };
  });
}

async function startup(browser, url) {
  const runs = [];
  for (let index = 0; index < startupRepeats; index += 1) {
    const { context, page, issues } = await createPage(browser, url);
    try {
      for (const visit of ['cold', 'warm']) {
        await navigate(page, url, { visit });
        await page.waitForFunction(() => Number.isFinite(window.__phase7FirstFrame?.nextRafMs));
        const opening = frameInfo(await state(page));
        assert.equal(opening.cameraMode, 'PAINTING_VIEW');
        await page.evaluate(() => document.querySelector('#world').focus());
        const inputSentAtMs = await page.evaluate(() => performance.now());
        await page.keyboard.down('w');
        try {
          await page.waitForFunction(() => window.__skyReview.state().cameraMode !== 'PAINTING_VIEW');
        } finally { await page.keyboard.up('w'); }
        const firstMovementAtMs = await page.evaluate(() => performance.now());
        assert(Math.hypot(...(await state(page)).pose.position.map((axis, coordinate) => axis - opening.pose.position[coordinate])) > 0);
        await settled(page);
        const ending = frameInfo(await state(page));
        assert.equal(ending.contextLost, false);
        runs.push({ repeat: index + 1, visit, viewport: desktop, dpr: 1, opening, ending, inputSentAtMs,
          firstMovementAtMs, inputToObservedMovementMs: firstMovementAtMs - inputSentAtMs, resources: await webVitals(page) });
      }
      assert.deepEqual(issues, []);
    } finally { await context.close(); }
  }
  return runs;
}

async function openQuestion(page, questionId) {
  await page.waitForFunction((id) => window.__skyReview.state().markers.nearestId === id, questionId);
  await page.locator('#question-prompt').click();
  await page.waitForFunction((id) => window.__skyReview.state().learning.questionId === id, questionId);
}

async function prepare(page, test) {
  await page.evaluate(({ pose, lighting, skyTime }) => {
    const review = window.__skyReview;
    review.setTime(skyTime);
    review.setEnvironmentTime(0);
    if (pose) review.setPose(pose);
    if (lighting) review.setLighting(lighting);
  }, { pose: test.pose, lighting: test.light, skyTime });
  if (test.demo) {
    await page.locator('#learning > summary').click();
    await page.locator('#learning-demo > summary').click();
    await page.locator(`[data-demo="${test.demo}"]`).click();
    await page.waitForFunction(() => window.__skyReview.state().learning.demo);
    const { markers } = await state(page);
    const questions = demoAssignments[test.demo].questions;
    const visit = test.complete ? questions : [questions[0]];
    for (const question of visit) {
      const { x, y, z } = markers.anchors.find(({ id }) => id === question.id);
      await page.evaluate(({ position }) => {
        const review = window.__skyReview;
        review.setView('path');
        review.setPose({ position, yaw: 0, pitch: -0.08 });
      }, { position: [x, y + PLAYER.eyeHeight, z] });
      if (!test.complete && !test.dialog) break;
      await openQuestion(page, question.id);
      if (!test.complete) break;
      const answer = question.correctOption ?? question.correctOptions[0];
      await page.locator(`#question-options input[value="${answer}"]`).check();
      await page.locator('#question-submit').click();
      await page.waitForFunction((id) => window.__skyReview.state().learning.passedIds.includes(id), question.id);
      await page.locator('#question-close').click();
      await page.waitForFunction(() => !window.__skyReview.state().learning.modalOpen);
    }
    const { x, z } = markers.anchors[0];
    await page.evaluate(({ position, modal }) => {
      const review = window.__skyReview;
      review.setPose({ position, yaw: 0, pitch: -0.08 });
      if (!modal) document.getElementById('learning').open = false;
    }, { position: [x, groundY(x, z + 2) + PLAYER.eyeHeight, z + 2], modal: Boolean(test.dialog) });
  }
  if (test.sound) {
    await page.locator('#settings > summary').click();
    await page.locator('#sound').check();
    await page.waitForFunction(() => window.__skyReview.state().audio.playing);
    await page.locator('#settings > summary').click();
  }
  if (test.motion) await page.evaluate(() => window.__skyReview.setEnvironmentMotion(true));
  await page.evaluate(() => window.__skyReview.setCapture(true));
  await page.waitForTimeout(warmupMs);
}

function timedTour({ route, durationMs, speed, sprint, maxDelta }) {
  const review = window.__skyReview;
  review.setView('canonical');
  const sectionMs = durationMs / route.length;
  const legs = [];
  let index = -1, segmentIndex = 0, progressed = 0, travelled = 0, begin, previous, endPose;
  const capture = () => {
    const snapshot = review.state();
    return { name: route[index].name, metres: travelled, start: legs[index].start, end: snapshot.pose.position,
      cameraMode: snapshot.cameraMode, drawCalls: snapshot.drawCalls, triangles: snapshot.triangles };
  };
  const measured = review.measure({ durationMs, sweep: false });
  const drive = new Promise((done) => {
    const frame = (now) => {
      begin ??= now;
      previous ??= now;
      const elapsed = now - begin;
      if (elapsed >= durationMs) {
        // The measurement resets its camera when it resolves. Preserve the last observed travel position.
        if (index >= 0) legs[index] = { ...legs[index], ...endPose };
        done(legs);
        return;
      }
      const next = Math.min(route.length - 1, Math.floor(elapsed / sectionMs));
      if (next !== index) {
        if (index >= 0) legs[index] = capture();
        index = next;
        segmentIndex = 0;
        progressed = 0;
        travelled = 0;
        if (index > 0) review.setPose(route[index].start);
        legs.push({ start: review.state().pose.position });
      }
      const { segments, accelerated } = route[index];
      const pace = speed * (accelerated ? sprint : 1);
      let distance = Math.min(maxDelta, (now - previous) / 1000) * pace;
      while (distance > 0.000001 && segmentIndex < segments.length) {
        const { yaw, length } = segments[segmentIndex];
        const advance = Math.min(distance, length - progressed);
        if (advance > 0) {
          review.orient(yaw, .15);
          if (index === 0) review.stepCamera(advance / pace, 1, 0, accelerated);
          else review.walk(advance / pace, 1, 0, accelerated);
          progressed += advance;
          travelled += advance;
          distance -= advance;
        }
        if (length - progressed < 0.000001) {
          progressed = 0;
          segmentIndex += 1;
        }
      }
      previous = now;
      if (elapsed >= durationMs - 150) endPose = capture();
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  });
  return Promise.all([measured, drive]);
}

function metrics(sample) {
  const { samples, durationMs, medianMs, p95Ms, p99Ms, lowOnePercentFps, over33msPercent, cpuSubmitMedianMs,
    gpuMedianMs, gpuSamples, gpuDisjoint } = sample;
  assert.equal(sample.contextLost, false);
  assert(samples > 10, 'Rendered enough frames for a diagnostic sample.');
  return { samples, durationMs, medianMs, p95Ms, p99Ms, fpsFromMedian: 1000 / medianMs, lowOnePercentFps,
    over33msPercent, cpuSubmitMedianMs, gpuMedianMs, gpuSamples, gpuDisjoint, end: frameInfo(sample) };
}

async function measureCase(browser, url, test) {
  const viewport = test.fixed ? fixedFrame : desktop;
  const { context, page, issues } = await createPage(browser, url, viewport);
  try {
    const quality = test.quality ?? 'review';
    await navigate(page, url, { quality, view: test.view ?? (test.tour ? 'canonical' : 'path'), ...(test.fixed ? { frame: 'painting' } : {}) });
    await settled(page);
    await prepare(page, test);
    const begin = frameInfo(await state(page));
    assert.equal(begin.backend, 'WebGL 2');
    assert.equal(begin.lighting, test.light ?? 'l2');
    assert.equal(begin.quality, quality);
    assert.equal(begin.audio.playing, Boolean(test.sound));
    assert.equal(begin.marks, test.demo ? demoAssignments[test.demo].questions.length : 0);
    assert.equal(begin.passed, test.complete ? demoAssignments[test.demo].questions.length : 0);
    assert.equal(begin.dialog, Boolean(test.dialog));
    const trials = [];
    for (let trial = 0; trial < (test.tour ? movingRepeats : diagnosticRepeats); trial += 1) {
      if (test.tour) {
        const [result, legs] = await page.evaluate(timedTour, { route: itinerary, durationMs: movingMs,
          speed: PLAYER.walkSpeed, sprint: PLAYER.sprintMultiplier, maxDelta: PLAYER.maxDelta });
        assert.equal(legs.length, itinerary.length);
        const observed = legs.map((leg) => {
          const [x, y, z] = leg.end;
          const distance = Math.hypot(x - leg.start[0], z - leg.start[2]);
          assert(distance > movingMs / 1000 / itinerary.length * 1.25, `${leg.name} stayed walkable through real frame steps`);
          assert(Math.abs(y - groundY(x, z) - PLAYER.eyeHeight) < 1e-6);
          return { ...leg, straightDistanceMetres: distance };
        });
        assert.notEqual(legs[0].cameraMode, 'PAINTING_VIEW');
        if (movingMs / itinerary.length >= 2000) assert.equal(legs[0].cameraMode, 'WALKING_VIEW');
        trials.push({ ...metrics(result), legs: observed });
      } else {
        const result = await page.evaluate(({ durationMs, sweep }) => window.__skyReview.measure({ durationMs, sweep }),
          { durationMs: diagnosticMs, sweep: Boolean(test.sweep) });
        trials.push(metrics(result));
      }
    }
    assert.deepEqual(issues, []);
    return { ...test, intendedSweepDegrees: test.sweep ? 360 : 0, viewport, dpr: 1, begin, trials, issues };
  } finally { await context.close(); }
}

async function graphicsAudit(browser, url) {
  const { context, page, issues } = await createPage(browser, url, desktop, true);
  const cdp = await context.newCDPSession(page);
  try {
    await cdp.send('Performance.enable');
    await cdp.send('Profiler.enable');
    await cdp.send('Profiler.start');
    await navigate(page, url);
    await settled(page);
    const { profile } = await cdp.send('Profiler.stop');
    const frames = new Map(profile.nodes.map(({ id, callFrame }) => [id, callFrame]));
    const self = new Map();
    for (const [index, id] of (profile.samples ?? []).entries()) {
      const { functionName, url: address } = frames.get(id);
      const path = address.startsWith(url) ? new URL(address).pathname.slice(mount.length) : '';
      const key = `${path || '(browser or unbound)'} · ${functionName || '(anonymous)'}`;
      self.set(key, (self.get(key) ?? 0) + (profile.timeDeltas[index] ?? 0) / 1000);
    }
    const read = async () => {
      const { metrics: values } = await cdp.send('Performance.getMetrics');
      return { graphics: await page.evaluate(() => window.__phase7Graphics()),
        browser: Object.fromEntries(values.filter(({ name }) => ['JSHeapUsedSize', 'JSHeapTotalSize', 'Nodes', 'Documents'].includes(name))
          .map(({ name, value }) => [name, value])) };
    };
    const atReady = await read();
    await prepare(page, { demo: 'five', complete: true });
    const fiveCompleted = await read();
    assert.deepEqual(issues, []);
    return { atReady, fiveCompleted, cpuProfileTopSelfMs: [...self].toSorted((a, b) => b[1] - a[1]).slice(0, 14) };
  } finally { await context.close(); }
}

await mkdir(output, { recursive: true });
const build = await inventory();
const lock = JSON.parse(await readFile(new URL('../package-lock.json', import.meta.url), 'utf8'));
const npm = spawnSync('npm --version', { encoding: 'utf8', shell: true });
const runtime = { node: process.version, npm: npm.status === 0 ? npm.stdout.trim() : null,
  three: lock.packages['node_modules/three'].version, playwrightCore: lock.packages['node_modules/playwright-core'].version };
const prefix = `performance-${options.stage}`;
const { server, url } = await serveSite({ port: 0, mount, root });
// Declared only for measurements so a same-context warm revisit can reuse static assets.
server.prependListener('request', (_, response) => {
  const writeHead = response.writeHead.bind(response);
  response.writeHead = (code, headers) => writeHead(code, { ...headers, 'Cache-Control': code === 200 ? 'public, max-age=600' : 'no-cache' });
});
const write = (name, value) => writeFile(join(output, `${name}.json`), `${JSON.stringify(value, null, 2)}\n`);
try {
  await write(`${prefix}-inventory`, { revision: options.revision, runtime, ...build });
  for (const channel of channels) {
    const browser = await chromium.launch({ channel, headless: !options.headed, args: ['--disable-background-networking',
      '--no-proxy-server', '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost, EXCLUDE 127.0.0.1'] });
    try {
      const cdp = await browser.newBrowserCDPSession();
      const { gpu } = await cdp.send('SystemInfo.getInfo');
      await cdp.detach();
      const data = { stage: options.stage, revision: options.revision, capturedAt: new Date().toISOString(),
        channel, browser: browser.version(), headed: Boolean(options.headed), runtime, viewport: desktop, dpr: 1,
        hardware: { os: osVersion(), release: release(), cpu: cpus()[0]?.model, chromeRenderer: gpu.auxAttributes.glRenderer,
          gpuCompositing: gpu.featureStatus.gpu_compositing,
          devices: gpu.devices.map(({ deviceString, driverVendor, driverVersion }) => ({ deviceString, driverVendor, driverVersion })) },
        build: { files: build.files.length, bytes: build.totalBytes }, movingMs, movingRepeats,
        diagnosticMs, diagnosticRepeats, startupRepeats, warmupMs, startup: [], cases: [] };
      const flush = () => write(`${prefix}-${channel}`, data);
      if (enabled('startup')) {
        data.startup = await startup(browser, url);
        await flush();
        console.log(`${channel} ${options.stage} startup: ${data.startup.length} visits`);
      }
      for (const test of [...moving, ...diagnostic].filter(({ name }) => enabled(name))) {
        const result = await measureCase(browser, url, test);
        data.cases.push(result);
        await flush();
        console.log(`${channel} ${options.stage} ${test.name}: ${result.trials.map(({ medianMs }) => medianMs.toFixed(2)).join(' / ')} ms`);
      }
      if (enabled('graphics-audit')) {
        data.graphicsAudit = await graphicsAudit(browser, url);
        await flush();
      }
    } finally { await browser.close(); }
  }
} finally { await new Promise((done) => server.close(done)); }
