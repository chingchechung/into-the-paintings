import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { release, version as osVersion } from 'node:os';
import { join, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { chromium } from 'playwright-core';
import { PerspectiveCamera, Vector3 } from 'three';
import { serveSite } from '../scripts/serve.mjs';
import { CAMERA_MODE } from '../src/camera-view.js';
import { FRAME, features, frameRay } from '../src/sky/directions.js';
import { viewpoints } from '../src/viewpoints.js';
import { PAINTING_CAMERA, PLAYER, WALKING_CAMERA } from '../src/world/config.js';
import { roadNodes, routes } from '../src/world/roads.js';
import { bounds, groundY } from '../src/world/terrain.js';
import { buildingColliders } from '../src/world/village.js';
import { walkingSpeed } from '../src/world/walking.js';
import { detailedBuildingIds } from '../src/architecture.js';

const { values: options } = parseArgs({ options: {
  capture: { type: 'boolean' }, measure: { type: 'boolean' },
  browser: { type: 'string' }, duration: { type: 'string', default: '30000' },
  runs: { type: 'string', default: '3' }, headed: { type: 'boolean' },
  profile: { type: 'string', default: 'terrain' },
  root: { type: 'string' },
  output: { type: 'string', default: 'docs/evidence/phase-2' },
} });
const channels = options.browser ? [options.browser] : ['chrome', 'msedge'];
const durationMs = Number(options.duration);
const runs = Number(options.runs);
assert(channels.every((value) => ['chrome', 'msedge'].includes(value)), 'Use chrome or msedge.');
assert(Number.isFinite(durationMs) && durationMs >= 1000 && durationMs <= 120000, 'Use 1000–120000 ms.');
assert(Number.isInteger(runs) && runs >= 1 && runs <= 5, 'Use 1–5 runs.');
assert(['terrain', 'sky'].includes(options.profile), 'Use terrain or sky.');

const frameViewport = { width: FRAME.width, height: FRAME.height };
const desktopViewport = { width: 1920, height: 1080 };
const modes = ['A', 'B', 'C'];
const state = (page) => page.evaluate(() => window.__skyReview.state());
const poseOnly = ({ position, yaw, pitch }) => ({ position, yaw, pitch });
const { PAINTING_VIEW, TRANSITIONING, WALKING_VIEW } = CAMERA_MODE;
const travel = (from, to) => Math.hypot(from.position[0] - to.position[0], from.position[2] - to.position[2]);

function checkViewPose(actual, expected, view) {
  assert.equal(actual.yaw, expected.yaw, `${view}: yaw`);
  assert.equal(actual.pitch, expected.pitch, `${view}: pitch`);
  assert.equal(actual.position.length, expected.position.length, `${view}: pose dimensions`);
  // The curved road coordinates can differ by one last bit across Node and browser math libraries.
  assert(actual.position.every((value, axis) => Math.abs(value - expected.position[axis]) < 1e-8), `${view}: position`);
}

function projectedSkyPoints({ pose, fov, aspect }) {
  const camera = new PerspectiveCamera(fov, aspect, 0.08, 3600);
  camera.rotation.set(pose.pitch, pose.yaw, 0, 'YXZ');
  camera.updateMatrixWorld();
  return [features.moon, features.venus].map((feature) => {
    const ray = new Vector3(...frameRay(...feature)).project(camera);
    const uv = [(ray.x + 1) / 2, (1 - ray.y) / 2];
    assert(uv.every((value) => value > 0.008 && value < 0.992), 'Moon and Venus stay within the comparison frame');
    return uv;
  });
}

async function openPage(browser, url, parameters = {}, viewport = frameViewport) {
  const context = await browser.newContext({ viewport, deviceScaleFactor: 1, reducedMotion: 'no-preference' });
  const page = await context.newPage();
  const issues = [];
  const requests = [];
  const base = new URL(url);
  page.on('pageerror', (error) => issues.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error' && !message.location().url.endsWith('/favicon.ico')) issues.push(message.text());
  });
  page.on('response', (response) => {
    if (response.status() >= 400 && !new URL(response.url()).pathname.endsWith('/favicon.ico')) {
      issues.push(`HTTP ${response.status()} ${response.url()}`);
    }
  });
  await context.route('**/*', (route) => {
    const requested = new URL(route.request().url());
    requests.push(requested.href);
    return requested.origin === base.origin ? route.continue() : route.abort();
  });
  const query = new URLSearchParams({ review: '1', motion: 'off', frame: 'painting', ...parameters });
  try {
    const response = await page.goto(`${url}?${query}`);
    assert.equal(response.status(), 200);
    await page.waitForSelector('#stage[data-ready="true"]', { timeout: 15000 });
  } catch (error) {
    const visible = await page.locator('#status').textContent().catch(() => 'No status');
    await context.close();
    throw new Error(`${error.message}\n${visible}\n${issues.join('\n')}`);
  }
  return { page, issues, requests, context, base };
}

async function settle(page) {
  await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
}

async function settleArchitecture(page) {
  await page.waitForFunction(() => {
    const { architectureReadyMs, environment } = window.__skyReview.state();
    return Number.isFinite(architectureReadyMs) && Number.isFinite(environment?.readyMs);
  });
  const { architecture } = await state(page);
  assert.deepEqual(architecture.map(({ id }) => id), detailedBuildingIds);
  assert(architecture.every(({ status }) => status === 'detailed'));
  await settle(page);
}

async function frame(page, options = {}) {
  await settle(page);
  return page.locator('#world').screenshot({ animations: 'disabled', ...options });
}

async function measurePixels(page, first, second = first, points = [], secondCrop = 1) {
  return page.evaluate(async ({ images, points, secondCrop }) => {
    const canvas = document.createElement('canvas');
    canvas.width = 500;
    canvas.height = 400;
    const context = canvas.getContext('2d', { willReadFrequently: true });
    const arrays = [];
    for (const [index, imageData] of images.entries()) {
      const image = new Image();
      image.src = `data:image/png;base64,${imageData}`;
      await image.decode();
      const factor = index === 0 ? 1 : secondCrop;
      const width = image.width * factor;
      const height = image.height * factor;
      context.drawImage(image, (image.width - width) / 2, (image.height - height) / 2, width, height, 0, 0, canvas.width, canvas.height);
      arrays.push(context.getImageData(0, 0, canvas.width, canvas.height).data);
    }
    let total = 0;
    let changed = 0;
    let black = 0;
    const [a, b] = arrays;
    for (let offset = 0; offset < a.length; offset += 4) {
      const gap = (Math.abs(a[offset] - b[offset]) + Math.abs(a[offset + 1] - b[offset + 1])
        + Math.abs(a[offset + 2] - b[offset + 2])) / 3;
      total += gap;
      changed += Number(gap > 5);
      black += Number(Math.max(a[offset], a[offset + 1], a[offset + 2]) < 4);
    }
    const anchors = points.map(([u, v]) => {
      const centerX = Math.round(u * (canvas.width - 1));
      const centerY = Math.round(v * (canvas.height - 1));
      let sum = 0;
      for (let y = centerY - 2; y <= centerY + 2; y += 1) {
        for (let x = centerX - 2; x <= centerX + 2; x += 1) {
          const anchor = (y * canvas.width + x) * 4;
          sum += (Math.abs(a[anchor] - b[anchor]) + Math.abs(a[anchor + 1] - b[anchor + 1])
            + Math.abs(a[anchor + 2] - b[anchor + 2])) / 3;
        }
      }
      return sum / 25;
    });
    const pixels = canvas.width * canvas.height;
    return { mean: total / pixels, changed: changed / pixels, dark: black / pixels, anchors };
  }, { images: [first, second].map((buffer) => buffer.toString('base64')), points, secondCrop });
}

function checkSession({ issues, requests, base }, snapshot) {
  assert.deepEqual(issues, [], 'No browser errors or failed local resources');
  for (const address of requests) {
    const requested = new URL(address);
    assert.equal(requested.origin, base.origin, 'Runtime makes no external requests');
    assert(requested.pathname.startsWith(base.pathname) || requested.pathname === '/favicon.ico', address);
  }
  assert(snapshot.contextLost === false, 'No WebGL context loss');
}

async function checkControls(page) {
  const initial = await state(page);
  const original = initial.pose;
  assert.equal(initial.mode, 'C', 'The accepted Hybrid Sky is the default');
  assert.equal(initial.fov, PAINTING_CAMERA.fov, 'The provisional painting field of view is restored');
  checkViewPose(original, viewpoints.canonical, 'Initial pose');
  assert.deepEqual((await state(page)).res, [1250, 1000]);
  for (const [view, setup] of Object.entries(viewpoints)) {
    await page.evaluate((id) => window.__skyReview.setView(id), view);
    const current = await state(page);
    checkViewPose(current.pose, setup, view);
    assert.equal(current.cameraMode, view === 'canonical' ? PAINTING_VIEW : WALKING_VIEW, view);
    assert.equal(current.fov, view === 'canonical' ? PAINTING_CAMERA.fov : WALKING_CAMERA.fov, view);
  }
  await page.locator('#restore').click();
  assert.deepEqual((await state(page)).pose, original);
  const box = await page.locator('#world').boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 2 + 80, box.y + box.height / 2 - 40, { steps: 4 });
  await page.mouse.up();
  assert.notEqual((await state(page)).pose.yaw, original.yaw, 'Dragging changes camera yaw');
  await page.keyboard.down('w');
  await page.waitForFunction((oldZ) => window.__skyReview.state().pose.position[2] < oldZ - 0.03, original.position[2]);
  await page.keyboard.up('w');
  const moved = (await state(page)).pose;
  await page.evaluate(() => window.__skyReview.setTime(2.5));
  for (const next of ['B', 'C', 'A', 'C', 'B', 'A']) {
    assert(await page.evaluate((mode) => window.__skyReview.setMode(mode), next));
    await page.waitForSelector(`#stage[data-sky="${next}"]`);
    const selected = await state(page);
    assert.deepEqual(selected.pose, moved, 'Mode change preserves a user-adjusted pose');
    assert.equal(selected.mode, next);
    assert.equal(selected.time, 2.5, 'Mode change preserves a nonzero frozen time');
  }
  await page.locator('#settings summary').click();
  await page.locator('#quality').selectOption('low');
  await page.locator('#settings summary').click();
  await page.locator('#restore').click();
  const restored = await state(page);
  checkPaintingView(restored, 'Return restores the painting pose and lens');
  assert.deepEqual(restored.pose, original);
  assert.equal(restored.mode, 'A', 'Return retains the selected sky');
  assert.equal(restored.quality, 'low', 'Return retains the selected render quality');
  assert.equal(restored.time, 2.5, 'Return retains a nonzero frozen sky time');
  await page.locator('#settings summary').click();
  await page.locator('#freeze').click();
  await page.locator('#animate').check();
  await page.waitForFunction(() => window.__skyReview.state().time > 0.05);
  await page.locator('#speed').fill('1.5');
  assert.equal((await state(page)).speed, 1.5);
  await page.locator('#animate').uncheck();
  const paused = (await state(page)).time;
  await settle(page);
  assert.equal((await state(page)).time, paused);
  await page.locator('#freeze').click();
  assert.equal((await state(page)).time, 0);
  await page.locator('#diagnostics-toggle').check();
  await page.waitForFunction(() => document.querySelector('#diagnostics').textContent.startsWith('WebGL 2'));
  await page.locator('#diagnostics-toggle').uncheck();
  await page.locator('#quality').selectOption('review');
  await page.locator('#composition').uncheck();
  await page.setViewportSize({ width: 960, height: 540 });
  await page.waitForFunction(() => window.__skyReview.state().res.join() === '960,540');
  await page.locator('#quality').selectOption('low');
  assert.equal((await state(page)).quality, 'low');
  assert.equal((await state(page)).pixelRatio, 0.72);
  await page.locator('#quality').selectOption('review');
  await page.locator('#composition').check();
  assert.deepEqual((await state(page)).res, [1250, 1000]);
  await page.locator('#settings summary').click();
  await page.locator('#clean').click();
  await page.locator('#show-controls').waitFor({ state: 'visible' });
  assert.equal(await page.locator('#clean').isVisible(), false);
  await page.keyboard.press('v');
  await page.locator('#clean').waitFor({ state: 'visible' });
  await page.locator('#fullscreen').click();
  await page.waitForFunction(() => document.fullscreenElement?.id === 'stage');
  await page.locator('#fullscreen').click();
  await page.waitForFunction(() => !document.fullscreenElement);
  assert.match(await page.getByRole('link', { name: /Original at MoMA/ }).getAttribute('href'), /^https:\/\/www\.moma\.org\//);
  await page.setViewportSize(frameViewport);
  await page.evaluate(() => window.__skyReview.setCapture(true));
}

async function checkRenderedModes(page) {
  const summary = {};
  const original = poseOnly(viewpoints.canonical);
  const translated = { ...original, position: viewpoints.street.position };
  const seam = { ...original, pitch: 0.49 };
  const frames = {};
  await page.evaluate(() => window.__skyReview.setView('canonical'));
  const anchorPoints = projectedSkyPoints(await state(page));
  for (const mode of modes) {
    await page.evaluate(async ({ mode, original }) => {
      const review = window.__skyReview;
      await review.setMode(mode);
      review.setPose(original);
      review.showGround(false);
      review.setTime(0);
    }, { mode, original });
    frames[mode] = await frame(page);
    // Compare the same world directions with the sky isolated and the camera translated.
    await page.evaluate((target) => window.__skyReview.setPose(target), translated);
    const translation = await measurePixels(page, frames[mode], await frame(page));
    assert(translation.mean < 0.45, `${mode} translation changed sky directions: ${translation.mean}`);

    await page.evaluate((target) => window.__skyReview.setPose(target), original);
    await page.evaluate(() => window.__skyReview.setTime(20));
    const motion = await measurePixels(page, frames[mode], await frame(page), anchorPoints);
    if (mode === 'A') assert(motion.mean < 0.1, 'A remains static');
    else assert(motion.mean > 0.10, `${mode} visibly animates: ${motion.mean}`);
    assert(motion.anchors.every((amount) => amount < 8), `${mode} fixed moon and Venus core patches`);

    await page.evaluate(() => {
      window.__skyReview.setTime(0);
      window.__skyReview.showGround(true);
    });
    const occlusion = await measurePixels(page, frames[mode], await frame(page));
    assert(occlusion.changed > 0.08, `${mode} cypress/hills/village occlude sky`);
    await page.evaluate(() => window.__skyReview.showGround(false));
    await page.evaluate((pose) => window.__skyReview.setPose(pose), { ...seam, yaw: Math.PI - 0.0005 });
    const firstSeam = await frame(page);
    await page.evaluate((pose) => window.__skyReview.setPose(pose), { ...seam, yaw: -Math.PI + 0.0005 });
    const seamDifference = await measurePixels(page, firstSeam, await frame(page));
    assert(seamDifference.mean < 5, `${mode} longitude wrap continuity: ${seamDifference.mean}`);

    for (const [yaw, pitch] of [[0, 0], [Math.PI / 2, 0.22], [Math.PI, 0.41], [Math.PI * 1.5, 0.22], [0, Math.PI / 2 - 0.0005]]) {
      await page.evaluate((pose) => window.__skyReview.setPose(pose), { ...original, yaw, pitch });
      const coverage = await measurePixels(page, await frame(page));
      assert(coverage.dark < 0.001, `${mode} sky has clear-color pixels at yaw=${yaw}, pitch=${pitch}`);
    }
    summary[mode] = { translation, motion, occlusion, seam: seamDifference };
  }
  const variantDifference = await measurePixels(page, frames.A, frames.B);
  assert(variantDifference.mean > 4, 'A and B render distinct methods');
  return summary;
}

function roadSection(route, from, to) {
  const points = routes[route].points;
  const pointIndex = (node) => points.findIndex(([x, z]) => x === node[0] && z === node[1]);
  const start = pointIndex(roadNodes[from]);
  const end = pointIndex(roadNodes[to]);
  assert(start !== -1 && end !== -1 && start !== end, `${route}: valid section endpoints`);
  return start < end ? points.slice(start, end + 1) : points.slice(end, start + 1).reverse();
}

function assertGrounded([x, y, z], context) {
  assert(Math.abs(y - groundY(x, z) - PLAYER.eyeHeight) < 1e-6, `${context}: camera stays at eye height above terrain`);
}

async function checkContinuousRoute(page, accelerated) {
  const itinerary = [
    ['Downhill', 'descent', 'start', 'entry'],
    ['Left branch', 'left', 'entry', 'leftEnd'],
    ['Left to second crossing', 'left', 'leftEnd', 'leftCross2'],
    ['Second transverse street', 'cross2', 'leftCross2', 'rightCross2'],
    ['Right branch end', 'right', 'rightCross2', 'rightEnd'],
    ['Right branch', 'right', 'rightEnd', 'entry'],
    ['Right to first crossing', 'right', 'entry', 'rightCross1'],
    ['First transverse street', 'cross1', 'rightCross1', 'leftCross1'],
    ['Left to village entry', 'left', 'leftCross1', 'entry'],
    ['Uphill', 'descent', 'entry', 'start'],
  ].map(([label, name, from, to]) => ({ label, points: roadSection(name, from, to) }));
  const pace = walkingSpeed(accelerated);
  await page.evaluate(() => window.__skyReview.setView('canonical'));
  const summary = await page.evaluate(async ({ itinerary, player, pace, accelerated }) => {
    const review = window.__skyReview;
    const { groundY } = await import(new URL('src/world/terrain.js', location.href));
    const currentPosition = () => review.state().pose.position;
    return itinerary.map(({ label, points }) => {
      const [startX, startY, startZ] = currentPosition();
      if (Math.hypot(startX - points[0][0], startZ - points[0][1]) > 1e-6) {
        throw new Error(`${label}: the previous route did not reach the connected start`);
      }
      let seconds = 0;
      let metres = 0;
      let steps = 0;
      let maxGroundError = 0;
      let maxStep = 0;
      for (const [targetX, targetZ] of points.slice(1)) {
        let reached = false;
        const [initialX, , initialZ] = currentPosition();
        const limit = Math.ceil(Math.hypot(targetX - initialX, targetZ - initialZ) / (pace * player.maxDelta)) + 2;
        for (let index = 0; index < limit; index += 1) {
          const [x, , z] = currentPosition();
          const distance = Math.hypot(targetX - x, targetZ - z);
          if (distance < 1e-6) {
            reached = true;
            break;
          }
          const delta = Math.min(player.maxDelta, distance / pace);
          review.orient(Math.atan2(x - targetX, z - targetZ), 0.1);
          review.walk(delta, 1, 0, accelerated);
          const [nextX, nextY, nextZ] = currentPosition();
          const step = Math.hypot(nextX - x, nextZ - z);
          seconds += delta;
          metres += step;
          steps += 1;
          maxGroundError = Math.max(maxGroundError, Math.abs(nextY - groundY(nextX, nextZ) - player.eyeHeight));
          maxStep = Math.max(maxStep, step);
          if (step < 1e-8) throw new Error(`${label}: movement became blocked at ${x.toFixed(3)}, ${z.toFixed(3)}`);
        }
        if (!reached) throw new Error(`${label}: missed waypoint ${targetX}, ${targetZ}`);
      }
      const end = currentPosition();
      return { label, start: [startX, startY, startZ], end, metres, seconds, steps, maxStep, maxGroundError };
    });
  }, { itinerary, player: PLAYER, pace, accelerated });
  for (const [index, { label, start, end, maxStep, maxGroundError }] of summary.entries()) {
    assert(maxStep <= pace * PLAYER.maxDelta + 1e-6, `${label}: frame travel at the configured pace`);
    assert(maxGroundError < 1e-6, `${label}: terrain grounding through every step`);
    assertGrounded(end, label);
    if (index > 0) assert.deepEqual(start, summary[index - 1].end, `${label}: continuous itinerary`);
  }
  const [downhill, uphill] = [summary[0], summary.at(-1)];
  const heightDrop = groundY(...roadNodes.start) - groundY(...roadNodes.entry);
  assert(heightDrop > 10, 'The composition start retains a clear hillside descent');
  assert(Math.abs(downhill.start[1] - downhill.end[1] - heightDrop) < 1e-6, 'Clear descent into the village');
  assert(Math.abs(uphill.end[1] - uphill.start[1] - heightDrop) < 1e-6, 'Continuous uphill return');
  const descentMetres = routes.descent.points.slice(1).reduce((total, [x, z], i) => {
    const [fromX, fromZ] = routes.descent.points[i];
    return total + Math.hypot(x - fromX, z - fromZ);
  }, 0);
  assert(Math.abs(downhill.seconds - descentMetres / pace) < 0.01, 'Downhill duration follows the signed-off walking pace and current route length');
  assert.equal(downhill.seconds.toFixed(1), accelerated ? '17.9' : '26.8', 'Selected composition route duration');
  return summary;
}

async function stepFor(page, pose, { forward = 1, right = 0, steps = 20, accelerated = false } = {}) {
  return page.evaluate(({ pose, forward, right, steps, delta, accelerated }) => {
    const review = window.__skyReview;
    review.setPose(pose);
    for (let i = 0; i < steps; i += 1) review.walk(delta, forward, right, accelerated);
    return review.state().pose.position;
  }, { pose, forward, right, steps, delta: PLAYER.maxDelta, accelerated });
}

async function checkWalkingSafety(page, accelerated) {
  const collisions = {};
  for (const id of ['west-branch-house', 'church']) {
    const wall = buildingColliders.find((item) => item.id === id);
    assert(wall, `${id}: wall fixture exists`);
    const clearance = wall.halfDepth + PLAYER.radius + 1.6;
    const x = wall.x + Math.sin(wall.yaw) * clearance;
    const z = wall.z + Math.cos(wall.yaw) * clearance;
    const pose = { position: [x, groundY(x, z) + PLAYER.eyeHeight, z], yaw: wall.yaw, pitch: 0 };
    const end = await stepFor(page, pose, { steps: 55, accelerated });
    const moved = Math.hypot(end[0] - x, end[2] - z);
    const wallGap = (end[0] - wall.x) * Math.sin(wall.yaw) + (end[2] - wall.z) * Math.cos(wall.yaw) - wall.halfDepth;
    assert(moved > 1, `${id}: reached the wall from outside it`);
    assert(wallGap >= PLAYER.radius - 1e-6 && wallGap < PLAYER.radius + 0.20, `${id}: collision prevents crossing the wall`);
    assertGrounded(end, id);
    collisions[id] = { moved, wallGap, end };
  }

  const edgeX = bounds.maxX - PLAYER.radius;
  const beforeEdge = { position: [edgeX - 1, groundY(edgeX - 1, 20) + PLAYER.eyeHeight, 20], yaw: -Math.PI / 2, pitch: 0 };
  const boundary = await stepFor(page, beforeEdge, { accelerated });
  assert(Math.abs(boundary[0] - edgeX) < 1e-6, 'Safe side of finite terrain boundary is reachable');
  assertGrounded(boundary, 'Boundary');

  const entry = poseOnly(viewpoints.entry);
  const straight = await stepFor(page, entry, { steps: 4, accelerated });
  const diagonal = await stepFor(page, entry, { right: 1, steps: 4, accelerated });
  const lengthFromEntry = ([x, , z]) => Math.hypot(x - entry.position[0], z - entry.position[2]);
  assert(Math.abs(lengthFromEntry(straight) - walkingSpeed(accelerated) * PLAYER.maxDelta * 4) < 1e-6);
  assert(Math.abs(lengthFromEntry(diagonal) - lengthFromEntry(straight)) < 1e-6, 'Diagonal walking does not gain speed');
  assertGrounded(diagonal, 'Diagonal movement');
  return { collisions, boundary, straight: lengthFromEntry(straight), diagonal: lengthFromEntry(diagonal) };
}

async function checkRestores(page) {
  for (const spot of ['left', 'church']) {
    await page.evaluate((id) => window.__skyReview.setView(id), spot);
    const position = (await state(page)).pose.position;
    await page.locator('#world').focus();
    await page.keyboard.down(spot === 'left' ? 'ShiftLeft' : 'ShiftRight');
    await page.keyboard.down('ArrowUp');
    try {
      assert.equal((await state(page)).walkSpeed, walkingSpeed(true));
      await page.waitForFunction((before) => {
        const current = window.__skyReview.state().pose.position;
        return Math.hypot(current[0] - before[0], current[2] - before[2]) > 0.03;
      }, position);
      await page.locator('#restore').click();
      await page.locator('#world').focus();
      await settle(page);
      const returned = await state(page);
      checkPaintingView(returned, `${spot}: safe reset clears held movement`);
      assert.equal(returned.walkSpeed, walkingSpeed(), `${spot}: return clears Shift`);
    } finally {
      await page.keyboard.up('ArrowUp');
      await page.keyboard.up(spot === 'left' ? 'ShiftLeft' : 'ShiftRight');
    }
  }
  for (const spot of ['uphill', 'path', 'right', 'cross1', 'cross2']) {
    await page.evaluate((id) => window.__skyReview.setView(id), spot);
    const walking = await state(page);
    checkViewPose(walking.pose, viewpoints[spot], spot);
    assert.equal(walking.cameraMode, WALKING_VIEW, spot);
    await page.locator('#restore').click();
    checkPaintingView(await state(page), `${spot}: returns to the same camera`);
  }
}

async function checkShiftControls(page) {
  await page.locator('#settings summary').click();
  await page.locator('#diagnostics-toggle').check();
  await page.locator('#world').focus();
  const before = (await state(page)).pose;
  const expectPace = async (expected, message) => {
    assert(Math.abs((await state(page)).walkSpeed - expected) < 1e-8, message);
  };
  await expectPace(3.8, 'Ordinary pace');
  for (const [first, second] of [['ShiftLeft', 'ShiftRight'], ['ShiftRight', 'ShiftLeft']]) {
    await page.keyboard.down(first);
    await expectPace(5.7, `${first} accelerates walking`);
    await page.keyboard.down(second);
    await expectPace(5.7, 'Holding both Shift keys applies acceleration once');
    await settle(page);
    assert.deepEqual((await state(page)).pose, before, 'Shift alone does not move the player');
    await page.keyboard.up(first);
    await expectPace(5.7, 'The other Shift still accelerates walking');
    await page.waitForFunction(() => document.querySelector('#diagnostics').textContent.includes('Walk · 5.7 m/s'));
    await page.keyboard.up(second);
    await expectPace(3.8, 'Last Shift release restores ordinary pace immediately');
    await page.waitForFunction(() => document.querySelector('#diagnostics').textContent.includes('Walk · 3.8 m/s'));
  }

  const clearsShift = [
    ['canvas blur', () => page.locator('#restore').focus()],
    ['window blur', () => page.evaluate(() => window.dispatchEvent(new Event('blur')))],
    ['visibility change', () => page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')))],
    ['viewpoint reset', () => page.evaluate(() => window.__skyReview.setView('left'))],
  ];
  for (const [message, reset] of clearsShift) {
    await page.locator('#world').focus();
    await page.keyboard.down('ShiftRight');
    await expectPace(5.7, `Shift held before ${message}`);
    await reset();
    await expectPace(3.8, `Shift cleared by ${message}`);
    await page.keyboard.up('ShiftRight');
  }
  await page.locator('#diagnostics-toggle').uncheck();
  await page.locator('#settings summary').click();
  await page.locator('#restore').click();
}

function checkPaintingView(current, context) {
  checkViewPose(current.pose, viewpoints.canonical, context);
  assert.equal(current.cameraMode, PAINTING_VIEW, context);
  assert.equal(current.cameraProgress, 0, context);
  assert.equal(current.fov, PAINTING_CAMERA.fov, context);
}

async function checkLiveCamera(page) {
  const original = await state(page);
  checkPaintingView(original, 'Launch uses the grounded painting view');
  assertGrounded(original.pose.position, 'Painting launch');
  await page.locator('#world').focus();
  await page.keyboard.down('ShiftLeft');
  await settle(page);
  checkPaintingView(await state(page), 'Shift alone leaves the painting view unchanged');
  await page.keyboard.up('ShiftLeft');
  await page.evaluate(() => {
    // One event-loop turn guarantees both opposing commands are held before the next frame.
    for (const code of ['KeyW', 'KeyS']) window.dispatchEvent(new KeyboardEvent('keydown', { code }));
  });
  await settle(page);
  checkPaintingView(await state(page), 'Opposing keys cancel before a movement frame');
  await page.evaluate(() => {
    for (const code of ['KeyW', 'KeyS']) window.dispatchEvent(new KeyboardEvent('keyup', { code }));
    window.__skyReview.setTime(8);
  });
  await page.locator('#settings summary').click();
  await page.locator('#animate').check();
  await page.locator('#settings summary').click();
  await page.locator('#world').focus();
  const before = await state(page);
  const world = await page.evaluate(() => window.__skyReview.worldTransforms());
  await page.keyboard.down('w');
  await page.waitForFunction(() => window.__skyReview.state().cameraMode === 'TRANSITIONING');
  await page.keyboard.up('w');
  const started = await state(page);
  assert(travel(before.pose, started.pose) > 0, 'First deliberate movement changes position during the transition');
  assert(travel(before.pose, started.pose) < 1.6, 'Transition begins without a teleport');
  assert(started.time >= before.time && started.playing, 'Sky clock continues from its current time');
  assertGrounded(started.pose.position, 'First transition step');

  const box = await page.locator('#world').boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 2 + 65, box.y + box.height / 2 - 30, { steps: 3 });
  await page.mouse.up();
  const looked = await state(page);
  assert.equal(looked.cameraMode, TRANSITIONING, 'Mouse-look was exercised during the transition');
  assert.notEqual(looked.pose.yaw, started.pose.yaw);
  assert.notEqual(looked.pose.pitch, started.pose.pitch);
  await page.waitForFunction(() => window.__skyReview.state().cameraMode === 'WALKING_VIEW');
  const completed = await state(page);
  assert.equal(completed.fov, WALKING_CAMERA.fov);
  assert.equal(completed.cameraProgress, 1);
  assert.deepEqual(completed.pose, looked.pose, 'Release stops movement while the lens finishes and keeps the mouse-look pose');
  assert(completed.playing && completed.time > started.time, 'The sky remains animated through the lens change');
  assert.deepEqual(await page.evaluate(() => window.__skyReview.worldTransforms()), world, 'Scene world matrices and instance buffers remain unchanged');
  await page.locator('#restore').click();
  const returned = await state(page);
  checkPaintingView(returned, 'Live return after completion');
  assert(returned.time >= completed.time && returned.playing && returned.mode === before.mode && returned.quality === before.quality,
    'Returning preserves the current rendering and sky animation clock');
  await page.evaluate(() => window.__skyReview.setTime(8));
  return { firstMoveMetres: travel(before.pose, started.pose), firstFov: started.fov, finalFov: completed.fov };
}

async function checkDeterministicCamera(page) {
  const schedules = await page.evaluate(({ seconds }) => {
    const review = window.__skyReview;
    return [[0.025], [0.07, 0.04, 0.09, 0.08]].map((cadence) => {
      review.setView('canonical');
      const initial = review.state();
      review.stepCamera(0.025, 1, 0);
      const first = review.state();
      let elapsed = 0;
      let index = 0;
      const samples = [first];
      for (const target of [0.25, 0.5, 0.75, 1]) {
        while (elapsed < seconds * target - 1e-8) {
          const advance = Math.min(cadence[index % cadence.length], seconds * target - elapsed);
          review.stepCamera(advance, 1, 0);
          elapsed += advance;
          index += 1;
        }
        if (target === 1) review.stepCamera(1e-8);
        samples.push(review.state());
      }
      return { cadence, initial, samples };
    });
  }, { seconds: WALKING_CAMERA.transitionSeconds });
  for (const { cadence, initial, samples } of schedules) {
    checkPaintingView(initial, 'Repeat start at painting view');
    assert.equal(samples[0].cameraMode, TRANSITIONING);
    assert.equal(samples[0].fov, PAINTING_CAMERA.fov, 'The first motion frame starts from the painting lens');
    const checkpoints = [0, 0.25, 0.5, 0.75, 1];
    for (const [index, sample] of samples.entries()) {
      const t = checkpoints[index];
      assert(Math.abs(sample.cameraProgress - t) < 1e-6, `${cadence}: time-based progress`);
      const eased = t * t * (3 - 2 * t);
      const fov = PAINTING_CAMERA.fov + (WALKING_CAMERA.fov - PAINTING_CAMERA.fov) * eased;
      assert(Math.abs(sample.fov - fov) < 1e-6, `${cadence}: continuous lens ease`);
      const expectedDistance = PLAYER.walkSpeed * (0.025 + t * WALKING_CAMERA.transitionSeconds);
      assert(Math.abs(travel(initial.pose, sample.pose) - expectedDistance) < 1e-6, `${cadence}: uninterrupted movement at the normal pace`);
      assertGrounded(sample.pose.position, 'Interpolated view');
    }
    assert.equal(samples.at(-1).cameraMode, WALKING_VIEW);
  }

  await page.evaluate(() => {
    const review = window.__skyReview;
    review.setView('canonical');
    review.showGround(false);
    review.setTime(8);
    review.setCapture(true);
  });
  const painting = await state(page);
  const paintingImage = await frame(page);
  await page.evaluate(() => {
    const review = window.__skyReview;
    review.stepCamera(0.025, 1);
    for (let index = 0; index < 16; index += 1) review.stepCamera(0.1, 1);
  });
  const walking = await state(page);
  // The centered crop projects the same world directions when yaw, pitch, and aspect are held fixed.
  const cropRatio = Math.tan(painting.fov * Math.PI / 360) / Math.tan(walking.fov * Math.PI / 360);
  assert(cropRatio < 1, 'Walking view widens the vertical field of view');
  const sky = await measurePixels(page, paintingImage, await frame(page), projectedSkyPoints(painting), cropRatio);
  assert(sky.mean < 4 && sky.anchors.every((difference) => difference < 12), `World-direction sky stays fixed across projection change: ${JSON.stringify(sky)}`);
  await page.evaluate(() => {
    window.__skyReview.showGround(true);
    window.__skyReview.setCapture(false);
  });
  return { progress: schedules[0].samples.map((sample) => sample.cameraProgress), sky };
}

async function checkTransitionResizeAndReduction(page) {
  await page.evaluate(() => {
    const review = window.__skyReview;
    review.setView('canonical');
    review.stepCamera(0.025, 1);
    review.stepCamera(0.1, 1);
  });
  const active = await state(page);
  assert.equal(active.cameraMode, TRANSITIONING);
  await page.setViewportSize({ width: 1280, height: 720 });
  assert.deepEqual((await state(page)).res, [1250, 1000], 'Explicit composition frame survives resize during movement');
  await page.locator('#settings summary').click();
  await page.locator('#composition').uncheck();
  await page.locator('#settings summary').click();
  await page.waitForFunction(() => window.__skyReview.state().res.join() === '1280,720');
  assert.equal((await state(page)).aspect, 1280 / 720, 'Responsive resize updates the active projection aspect');
  for (const toggle of [true, false]) {
    await page.locator('#fullscreen').click();
    await page.waitForFunction((expected) => Boolean(document.fullscreenElement) === expected, toggle);
    const current = await state(page);
    assert.deepEqual(current.pose, active.pose);
    assert.equal(current.fov, active.fov);
    assert.equal(current.cameraMode, TRANSITIONING);
    assert.equal(current.cameraProgress, active.cameraProgress);
    assert(current.res.every((side) => side > 0));
  }
  await page.locator('#restore').click();
  checkPaintingView(await state(page), 'Return cancels an active transition');
  await settle(page);
  checkPaintingView(await state(page), 'No stale interpolation after return');

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.locator('#world').focus();
  await page.keyboard.down('w');
  await page.waitForFunction(([x, , z]) => {
    const [currentX, , currentZ] = window.__skyReview.state().pose.position;
    return Math.hypot(currentX - x, currentZ - z) > 0.01;
  }, viewpoints.canonical.position);
  await page.keyboard.up('w');
  const reduced = await state(page);
  assert.equal(reduced.cameraMode, WALKING_VIEW, 'Reduced motion reaches walking mode on the first movement frame');
  assert.equal(reduced.fov, WALKING_CAMERA.fov, 'Reduced motion uses the walking lens immediately');
  assert(travel(viewpoints.canonical, reduced.pose) > 0, 'Reduced motion still starts walking');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.locator('#restore').click();
  await page.locator('#settings summary').click();
  await page.locator('#composition').check();
  await page.locator('#settings summary').click();
  await page.setViewportSize(frameViewport);
  const returned = await state(page);
  checkPaintingView(returned, 'Final cycle restores the painting view');
  assert.deepEqual(returned.res, [1250, 1000]);
  assert.equal(returned.aspect, 1.25);
}

async function verify(browser, url) {
  const session = await openPage(browser, url);
  try {
    const { page } = session;
    // Compare world transforms once the post-first-frame architecture swaps settle.
    await settleArchitecture(page);
    const liveCamera = await checkLiveCamera(page);
    const sampledCamera = await checkDeterministicCamera(page);
    await checkTransitionResizeAndReduction(page);
    // Return buttons must remain interactive while holding a movement key during reset.
    const route = await checkContinuousRoute(page, false);
    const acceleratedRoute = await checkContinuousRoute(page, true);
    const walking = await checkWalkingSafety(page, false);
    const acceleratedWalking = await checkWalkingSafety(page, true);
    await checkRestores(page);
    await checkShiftControls(page);
    await checkControls(page);
    const pixels = await checkRenderedModes(page);
    await page.evaluate(async () => {
      const review = window.__skyReview;
      await review.setMode('C');
      review.setView('canonical');
      review.showGround(false);
      review.setTime(8);
    });
    pixels.tsl = await checkTslPreviews(browser, url, page, await frame(page));
    checkSession(session, await state(page));
    return { liveCamera, sampledCamera, route, acceleratedRoute, walking, acceleratedWalking, pixels };
  } finally {
    await session.context.close();
  }
}

async function checkTslPreviews(browser, url, baselinePage, baseline) {
  const result = {};
  for (const backend of ['webgpu', 'tsl-webgl']) {
    const session = await openPage(browser, url, { backend });
    try {
      const { page } = session;
      await page.evaluate(() => {
        const review = window.__skyReview;
        review.setCapture(true);
        review.setTime(8);
      });
      await settleArchitecture(page);
      const actual = await state(page);
      assert.equal(actual.mode, 'C');
      assert(backend === 'webgpu' || actual.backend === 'WebGL 2 (TSL)');
      assert(actual.drawCalls > 1 && actual.triangles > 2592, `${actual.backend} draws the sky and village geometry`);
      await page.evaluate(() => window.__skyReview.showGround(false));
      const parity = await measurePixels(baselinePage, baseline, await frame(page), projectedSkyPoints(actual));
      assert(parity.mean < 12 && parity.anchors.every((difference) => difference < 15), `${actual.backend} TSL sky parity ${JSON.stringify(parity)}`);
      result[backend] = { backend: actual.backend, drawCalls: actual.drawCalls, triangles: actual.triangles, ...parity };
      checkSession(session, await state(page));
    } finally {
      await session.context.close();
    }
  }
  return result;
}

async function makeGrid(page, panes, columns, width) {
  return page.evaluate(async ({ panes, columns, width }) => {
    const imageHeight = Math.round(width * 4 / 5);
    const gap = 6;
    const labelHeight = 25;
    const canvas = document.createElement('canvas');
    canvas.width = columns * (width + gap) + gap;
    canvas.height = Math.ceil(panes.length / columns) * (imageHeight + labelHeight + gap) + gap;
    const context = canvas.getContext('2d');
    context.fillStyle = '#101829';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.font = `${Math.max(11, Math.round(width / 31))}px system-ui`;
    context.fillStyle = '#f5eedc';
    for (const [index, pane] of panes.entries()) {
      const x = gap + index % columns * (width + gap);
      const y = gap + Math.floor(index / columns) * (imageHeight + labelHeight + gap);
      context.fillText(pane.label, x + 5, y + 17, width - 8);
      const image = new Image();
      image.src = `data:image/jpeg;base64,${pane.image}`;
      await image.decode();
      context.drawImage(image, x, y + labelHeight, width, imageHeight);
    }
    return canvas.toDataURL('image/webp', 0.9).split(',')[1];
  }, { panes: panes.map(({ label, image }) => ({ label, image: image.toString('base64') })), columns, width });
}

async function capture(browser, url) {
  const session = await openPage(browser, url);
  const { page } = session;
  const reviewViews = [
    ['canonical', 'original-painting-view'], ['path', 'downhill-road'], ['uphill', 'looking-uphill'],
    ['entry', 'village-entry'], ['left', 'left-branch'], ['right', 'right-branch'],
    ['cross1', 'first-transverse-street'], ['cross2', 'second-transverse-street'],
    ['church', 'church-side'], ['outskirts', 'village-outskirts'], ['street', 'village-sky'],
  ];
  try {
    await page.evaluate(async () => {
      const review = window.__skyReview;
      await review.setMode('C');
      review.setCapture(true);
      review.setTime(8);
    });
    const panes = [];
    for (const [view, filename] of reviewViews) {
      await page.evaluate((view) => window.__skyReview.setView(view), view);
      const image = await frame(page, { type: 'jpeg', quality: 84 });
      await writeFile(join(options.output, `${filename}.jpg`), image);
      panes.push({ label: viewpoints[view].label, image });
    }
    const data = await makeGrid(page, panes, 3, 360);
    await writeFile(join(options.output, 'viewpoint-comparison.webp'), Buffer.from(data, 'base64'));
    checkSession(session, await state(page));
  } finally {
    await session.context.close();
  }
}

async function identify(browser, channel) {
  const cdp = await browser.newBrowserCDPSession();
  try {
    const { gpu } = await cdp.send('SystemInfo.getInfo');
    return {
      channel, version: browser.version(), headless: !options.headed, os: osVersion(), osRelease: release(),
      gpu: gpu.devices.map(({ deviceString, driverVendor, driverVersion }) => ({ deviceString, driverVendor, driverVersion })),
      renderer: gpu.auxAttributes.glRenderer, gpuCompositing: gpu.featureStatus.gpu_compositing,
      webgl: gpu.featureStatus.webgl2, webgpu: gpu.featureStatus.webgpu,
    };
  } finally {
    await cdp.detach();
  }
}

async function runMeasurement(browser, url, { name, parameters, duration, repetitions }) {
  const session = await openPage(browser, url, { frame: 'desktop', ...parameters }, desktopViewport);
  try {
    const { page } = session;
    const cold = name === 'solid' ? null : await state(page);
    if (name === 'solid') await page.evaluate(() => window.__skyReview.setMode('solid'));
    await page.evaluate(() => { window.__skyReview.setCapture(true); window.__skyReview.setTime(8); });
    await page.waitForTimeout(1200);
    const settled = await state(page);
    const trials = [];
    for (let run = 0; run < repetitions; run += 1) {
      trials.push(await page.evaluate((durationMs) => window.__skyReview.measure({ durationMs, sweep: true }), duration));
      console.log(`${name} ${run + 1}/${repetitions}: ${trials.at(-1).backend}, median ${trials.at(-1).medianMs} ms`);
    }
    const coverage = await measurePixels(page, await frame(page));
    assert(coverage.dark < 0.05, `${name} measured canvas mostly clear`);
    checkSession(session, await state(page));
    return { name, ...parameters, durationMs: duration, runs: repetitions, cold, settled, trials };
  } finally {
    await session.context.close();
  }
}

async function benchmark(browser, url, channel) {
  const results = {
    capturedAt: new Date().toISOString(), ...await identify(browser, channel),
    origin: 'local HTTP nested path', viewport: desktopViewport, deviceScaleFactor: 1, profile: options.profile,
    setup: 'New context per row. First render from a fresh browser context (OS/driver caches uncontrolled). Sky frozen at t=8 s with UI hidden, then 1200 ms warm-up. Full-turn yaw and sinusoidal pitch at the named viewpoint, through the same sweep as Phase 1.',
    tests: [],
  };
  const skyScenarios = [
    ['A', { sky: 'A' }], ['B', { sky: 'B' }], ['C', { sky: 'C' }],
    ['solid', { sky: 'B' }], ['C light preset', { sky: 'C', quality: 'low' }],
    ['C WebGPU request', { backend: 'webgpu' }], ['C forced WebGL TSL', { backend: 'tsl-webgl' }],
  ].map(([name, parameters]) => ({ name, parameters, duration: durationMs, repetitions: runs }));
  const terrainScenarios = [
    { name: 'C hillside', parameters: { sky: 'C', view: 'canonical' }, duration: durationMs, repetitions: runs },
    { name: 'C hillside comparison', parameters: { sky: 'C', view: 'canonical' }, duration: 5000, repetitions: 2 },
    { name: 'C village street', parameters: { sky: 'C', view: 'street' }, duration: 5000, repetitions: 2 },
  ];
  for (const scenario of options.profile === 'terrain' ? terrainScenarios : skyScenarios) {
    const { name, parameters } = scenario;
    const record = await runMeasurement(browser, url, scenario).catch((error) => {
      if (!parameters.backend) throw error;
      console.warn(`${name} unavailable: ${error.message}`);
      return { name, ...parameters, unavailable: error.message };
    });
    results.tests.push(record);
    await writeFile(join(options.output, `metrics-${channel}.json`), `${JSON.stringify(results, null, 2)}\n`);
  }
}

if (options.capture || options.measure) await mkdir(options.output, { recursive: true });
const { url, server } = await serveSite({ port: 0, mount: '/review/sky/', root: options.root && resolve(options.root) });
try {
  for (const channel of options.capture && !options.browser ? ['chrome'] : channels) {
    const browser = await chromium.launch({ channel, headless: !options.headed });
    try {
      if (options.capture) await capture(browser, url);
      else if (options.measure) await benchmark(browser, url, channel);
      else console.log(`${channel} ${browser.version()} passed browser regression\n${JSON.stringify(await verify(browser, url))}`);
    } finally {
      await browser.close();
    }
  }
} finally {
  server.close();
}
