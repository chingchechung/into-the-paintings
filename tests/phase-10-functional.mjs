import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { parseArgs } from 'node:util';
import { chromium } from 'playwright-core';
import { serveSite } from '../scripts/serve.mjs';
import { PLAYER } from '../src/player-config.js';
import { bridgeDimensions } from '../src/worlds/qingming-riverside/bridge-prototype.js';
import { groundY } from '../src/worlds/qingming-riverside/landscape-prototype.js';
import { cameraCandidates, recommendedPrototype } from '../src/worlds/qingming-riverside/visual-prototype.js';

const { values: options } = parseArgs({ options: {
  root: { type: 'string' },
  output: { type: 'string', default: '.review-output/phase-10/functional' },
  browser: { type: 'string' },
  headed: { type: 'boolean' },
} });
assert(options.root, 'Pass --root pointing to an isolated Phase 10 build');
assert(!options.browser || ['chrome', 'msedge'].includes(options.browser), 'Use chrome or msedge');
const mount = '/course/digital-electronics/into-the-paintings/';
const viewport = { width: 1280, height: 800 };
const site = await serveSite({ port: 0, root: options.root, mount, quiet: true });
const byId = (page, id) => page.locator('#' + id);
const state = (page) => page.evaluate(() => window.__skyReview.state());
const settings = (page) => page.locator('#settings > summary');
const ready = (page) => page.locator('#stage[data-ready="true"]:not([inert])').waitFor();
const close = (actual, expected, message) => assert(Math.abs(actual - expected) < 1e-6, message);
const selectedDefaults = {
  camera: 'c2-refined', fov: 50, style: 'l2', water: 'b', population: 'medium', technique: 'batched', time: 6,
};
assert.deepEqual(recommendedPrototype, selectedDefaults);

function assertPose(actual, expected) {
  actual.position.forEach((coordinate, index) => close(coordinate, expected.position[index], 'camera position'));
  close(actual.yaw, expected.yaw, 'camera yaw');
  close(actual.pitch, expected.pitch, 'camera pitch');
}

function watch(page) {
  const errors = [];
  const requests = new Set();
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('request', (request) => {
    const url = new URL(request.url());
    if (!['http:', 'https:'].includes(url.protocol)) return;
    if (url.origin !== new URL(site.url).origin || !url.pathname.startsWith(mount)) {
      errors.push('Unexpected request outside the nested site: ' + url.href);
    }
    requests.add(url.pathname.slice(mount.length));
  });
  page.on('requestfailed', (request) => {
    if (request.failure()?.errorText !== 'net::ERR_ABORTED') errors.push(request.url() + ' ' + request.failure()?.errorText);
  });
  page.on('response', (response) => {
    if (response.status() >= 400) errors.push(response.status() + ' ' + response.url());
  });
  return { requests, errors };
}

async function afterFrames(page, count = 3) {
  await page.evaluate((frames) => new Promise((resolve) => {
    let remaining = frames;
    function tick() {
      remaining -= 1;
      if (!remaining) resolve();
      else requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }), count);
}

function assertSelectedDefaults(frame, quality, actualWater) {
  for (const [name, value] of Object.entries(selectedDefaults)) {
    assert.equal(frame.prototype[name], value, name);
  }
  assertPose(frame.pose, cameraCandidates[selectedDefaults.camera]);
  assert.equal(frame.fov, 50);
  assert.equal(frame.quality, quality);
  assert.equal(frame.population.count, 40);
  assert.equal(frame.river.mode, 'b');
  assert.equal(frame.river.actualMode, actualWater);
  assert.equal(frame.river.reflectionPasses, actualWater === 'b' ? 1 : 0);
}

async function captureCanvas(page) {
  await afterFrames(page);
  const png = await byId(page, 'world').screenshot({
    type: 'png', style: '#stage > :not(#viewport) { visibility: hidden !important; }',
  });
  return png.toString('base64');
}

async function meanCanvasDifference(page, before, after) {
  return page.evaluate(async ([before, after]) => {
    async function pixels(encoded) {
      const img = new Image();
      img.src = 'data:image/png;base64,' + encoded;
      await img.decode();
      const canvas = new OffscreenCanvas(img.width, img.height);
      const context = canvas.getContext('2d');
      context.drawImage(img, 0, 0);
      return context.getImageData(0, 0, img.width, img.height).data;
    }
    const [a, b] = await Promise.all([pixels(before), pixels(after)]);
    let diff = 0;
    for (let i = 0; i < a.length; i += 4) {
      for (let channel = 0; channel < 3; channel += 1) diff += Math.abs(a[i + channel] - b[i + channel]);
    }
    return diff / (a.length * .75);
  }, [before, after]);
}

async function ordinaryDefaults(browser) {
  const context = await browser.newContext({ viewport, deviceScaleFactor: 1, reducedMotion: 'reduce' });
  try {
    const page = await context.newPage();
    const observed = watch(page);
    const entry = site.url + '?painting=qingming-riverside';
    const rows = [];
    for (const [quality, water, suffix] of [['review', 'b', ''], ['low', 'a', '&quality=low']]) {
      assert((await page.goto(entry + suffix)).ok());
      await ready(page);
      assert.equal(await page.evaluate(() => typeof window.__skyReview), 'undefined');
      await settings(page).click();
      assert.equal(await byId(page, 'qingming-review').isVisible(), false);
      assert.equal(await byId(page, 'quality').inputValue(), quality);
      await byId(page, 'diagnostics-toggle').check();
      const status = 'River ' + water.toUpperCase() + ' · ' + (water === 'b' ? 1 : 0) + ' reflection passes';
      await page.waitForFunction((status) => document.getElementById('diagnostics').textContent.includes(status), status);
      await settings(page).click();
      const ordinary = await captureCanvas(page);

      assert((await page.goto(entry + suffix + '&review=1')).ok());
      await ready(page);
      await afterFrames(page);
      const reference = await state(page);
      assertSelectedDefaults(reference, quality, water);
      assert.equal(reference.river.reflectionTarget === null, quality === 'low');
      const selected = await captureCanvas(page);
      await page.evaluate(() => window.__skyReview.setPrototype({ style: 'l1' }));
      const alternative = await captureCanvas(page);
      const differenceFromL2 = await meanCanvasDifference(page, ordinary, selected);
      const differenceFromL1 = await meanCanvasDifference(page, ordinary, alternative);
      assert(differenceFromL2 < .1 && differenceFromL1 > 1, 'Ordinary canvas matches L2 with the expected effective water mode');
      rows.push({ quality, status, differenceFromL2, differenceFromL1, requested: reference.prototype,
        target: reference.river.reflectionTarget });
    }
    assert.deepEqual(observed.errors, []);
    return rows;
  } finally {
    await context.close();
  }
}

async function cameraAndStyle(page) {
  assert.equal(await byId(page, 'qingming-review').isVisible(), false, 'Closed Settings contains the comparison panel');
  await settings(page).click();
  assert.equal(await byId(page, 'qingming-review').isVisible(), true);
  const candidates = [];
  const lenses = { c1: 44, c2: 50, c3: 56, 'c2-refined': 50 };
  const available = await byId(page, 'qingming-camera').locator('option').evaluateAll((options) => options.map(({ value }) => value));
  for (const id of ['c1', 'c2', 'c3']) assert(available.includes(id), id + ' is a required Phase 10 comparison');
  for (const id of available) {
    const lens = lenses[id];
    const pose = cameraCandidates[id];
    assert(lens && pose, 'Expected an explicit pose and lens for ' + id);
    await byId(page, 'qingming-camera').selectOption(id);
    await byId(page, 'qingming-fov').selectOption(String(lens));
    const chosen = await state(page);
    assert.equal(chosen.prototype.camera, id);
    assert.equal(chosen.cameraMode, 'PAINTING_VIEW');
    assert.equal(chosen.fov, lens);
    assertPose(chosen.pose, pose);
    candidates.push({ id, fov: lens, pose: chosen.pose });
  }
  await byId(page, 'qingming-camera').selectOption('c3');
  await byId(page, 'qingming-fov').selectOption('56');
  await byId(page, 'composition').check();
  assert.deepEqual((await state(page)).res, [1250, 1000]);
  await byId(page, 'composition').uncheck();
  assert.deepEqual((await state(page)).res, [viewport.width, viewport.height]);
  const samples = [];
  for (const style of ['l1', 'l2']) {
    await byId(page, 'qingming-style').selectOption(style);
    await settings(page).click();
    await afterFrames(page);
    assert.equal((await state(page)).prototype.style, style);
    samples.push(await byId(page, 'world').screenshot({ type: 'png' }));
    await settings(page).click();
  }
  assert(!samples[0].equals(samples[1]), 'Matched L1 and L2 rendered canvases differ');
  await byId(page, 'qingming-style').selectOption('l1');
  await byId(page, 'qingming-water').selectOption('a');
  await byId(page, 'qingming-population').selectOption('sparse');
  await byId(page, 'qingming-technique').selectOption('individual');
  await byId(page, 'qingming-time').fill('18');
  await byId(page, 'qingming-time').blur();
  const changed = (await state(page)).prototype;
  assert.deepEqual(changed, { camera: 'c3', fov: 56, style: 'l1', water: 'a', population: 'sparse',
    technique: 'individual', time: 18, motion: false });
  await page.getByRole('button', { name: 'Reset comparison' }).click();
  await afterFrames(page);
  const reset = await state(page);
  assertSelectedDefaults(reset, 'review', 'b');
  assert.equal(reset.prototype.motion, false);
  return { candidates, fixedFrame: [1250, 1000], renderedL1L2Different: true, beforeReset: changed, reset: reset.prototype };
}

async function waterAndCrowd(page) {
  await byId(page, 'qingming-camera').selectOption(recommendedPrototype.camera);
  await byId(page, 'qingming-water').selectOption('a');
  await page.waitForFunction(() => {
    const river = window.__skyReview.state().river;
    return river.actualMode === 'a' && river.reflectionPasses === 0;
  });
  const baseline = (await state(page)).river;
  assert.equal(baseline.reflectionPasses, 0);
  assert.equal(baseline.reflectionTarget, null);
  await byId(page, 'qingming-water').selectOption('b');
  const reflection = await (await page.waitForFunction(() => {
    const river = window.__skyReview.state().river;
    return river.actualMode === 'b' && river.reflectionPasses === 1 && river;
  })).jsonValue();
  assert(reflection.reflectionTarget[0] >= 512 && reflection.reflectionTarget[0] <= 768);
  await byId(page, 'quality').selectOption('low');
  await page.waitForFunction(() => {
    const river = window.__skyReview.state().river;
    return river.reflectionReason === 'low-quality' && river.reflectionPasses === 0;
  });
  const low = await state(page);
  assertSelectedDefaults(low, 'low', 'a');
  assert.equal(low.river.actualMode, 'a');
  assert.equal(low.river.reflectionTarget, null);
  assert(low.res[0] < viewport.width);
  await byId(page, 'quality').selectOption('review');
  await page.waitForFunction(() => {
    const river = window.__skyReview.state().river;
    return river.actualMode === 'b' && river.reflectionPasses === 1;
  });
  assertSelectedDefaults(await state(page), 'review', 'b');
  await page.evaluate(() => window.__skyReview.setReflectionAvailable(false));
  await page.waitForFunction(() => {
    const river = window.__skyReview.state().river;
    return river.reflectionReason === 'target-unavailable' && river.reflectionPasses === 0;
  });
  const unavailable = (await state(page)).river;
  assert.equal(unavailable.actualMode, 'a');
  assert.equal(unavailable.reflectionTarget, null);
  assert.equal(unavailable.reflectionPasses, 0);
  await page.evaluate(() => window.__skyReview.setReflectionAvailable(true));
  await page.waitForFunction(() => window.__skyReview.state().river.actualMode === 'b');

  const population = [];
  for (const [density, count] of [['sparse', 20], ['medium', 40], ['dense', 80]]) {
    await byId(page, 'qingming-population').selectOption(density);
    await afterFrames(page);
    const actors = (await state(page)).population;
    assert.equal(actors.density, density);
    assert.equal(actors.count, count);
    assert(actors.visibleCount > 0 && actors.visibleCount <= count);
    population.push({ density, count, visible: actors.visibleCount });
  }
  await byId(page, 'qingming-technique').selectOption('individual');
  assert.equal((await state(page)).population.technique, 'individual');
  await byId(page, 'qingming-technique').selectOption('batched');
  assert.equal((await state(page)).population.technique, 'batched');
  await page.getByRole('button', { name: 'Reset comparison' }).click();
  return { target: reflection.reflectionTarget, requestedPasses: reflection.reflectionPasses,
    low: low.river.reflectionReason, simulatedUnavailable: unavailable.reflectionReason, population };
}

async function pausedTimeAndClearance(page) {
  const timeField = byId(page, 'qingming-time');
  await timeField.fill('15');
  await timeField.press('Tab');
  await afterFrames(page);
  const middle = await state(page);
  assert.equal(middle.prototype.time, 15);
  assert.equal(middle.prototype.motion, false);
  const cargoAtArch = middle.river.boats.find(({ id }) => id === 'cargo');
  assert(Math.abs(cargoAtArch.x) < 4.3);
  const clearance = middle.river.clearance;
  for (const distance of ['arch', 'cargoBank', 'skiffBank', 'vessels', 'endBank']) {
    assert(clearance[distance] > 0, distance + ' clearance must be positive');
  }
  await afterFrames(page, 6);
  const paused = await state(page);
  assert.deepEqual(paused.river.boats, middle.river.boats);
  assert.deepEqual(paused.population.subjects, middle.population.subjects);
  await timeField.fill('6');
  await timeField.press('Tab');
  await afterFrames(page);
  assert.notDeepEqual((await state(page)).river.boats, paused.river.boats);
  await timeField.fill('15');
  await timeField.press('Tab');
  await afterFrames(page);
  const rewind = await state(page);
  assert.deepEqual(rewind.river.boats, middle.river.boats);
  assert.deepEqual(rewind.population.subjects, middle.population.subjects);
  await byId(page, 'environment-motion').check();
  await page.waitForFunction(() => window.__skyReview.state().prototype.time > 15.03);
  await byId(page, 'environment-motion').uncheck();
  await settings(page).click();
  return { rewoundSeconds: 15, cargoAtArch, clearance };
}

async function walkAndBoundaries(page) {
  const canvas = byId(page, 'world');
  const restore = byId(page, 'restore');
  await restore.click();
  const original = await state(page);
  await canvas.focus();
  try {
    await page.keyboard.down('w');
    await page.waitForFunction((pose) => {
      const current = window.__skyReview.state();
      return Math.hypot(current.pose.position[0] - pose.position[0], current.pose.position[2] - pose.position[2]) > .24;
    }, original.pose);
    close((await state(page)).walkSpeed, 3.8, 'Ordinary pace');
    await page.keyboard.down('Shift');
    close((await state(page)).walkSpeed, 5.7, 'Shift pace');
  } finally {
    await page.keyboard.up('w');
    await page.keyboard.up('Shift');
  }
  await page.waitForFunction(() => window.__skyReview.state().cameraMode === 'WALKING_VIEW');
  assert.equal((await state(page)).fov, 62);
  const yaw = (await state(page)).pose.yaw;
  const rect = await canvas.boundingBox();
  await page.mouse.move(rect.x + rect.width * .50, rect.y + rect.height * .52);
  await page.mouse.down();
  await page.mouse.move(rect.x + rect.width * .56, rect.y + rect.height * .55, { steps: 5 });
  await page.mouse.up();
  assert.notEqual((await state(page)).pose.yaw, yaw);
  await restore.click();
  const restored = await state(page);
  assert.deepEqual(restored.pose, original.pose);
  assert.equal(restored.fov, original.fov);
  assert.equal(restored.cameraMode, 'PAINTING_VIEW');

  const riverLimit = bridgeDimensions.waterHalfWidth + PLAYER.radius;
  const riverPose = { yaw: 0, pitch: 0, position: [-8.8, 0, riverLimit + 1.12], supportId: 'near-west-quay' };
  assert(!await page.evaluate(({ x, limit }) => window.__skyReview.canStand(x, limit - .16, 'near-west-quay'),
    { x: riverPose.position[0], limit: riverLimit }));
  await page.evaluate((pose) => window.__skyReview.setGroundedPose(pose), riverPose);
  await canvas.focus();
  try {
    await page.keyboard.down('ArrowUp');
    await page.waitForFunction((limit) => window.__skyReview.state().pose.position[2] < limit + .13, riverLimit);
    await afterFrames(page, 8);
  } finally {
    await page.keyboard.up('ArrowUp');
  }
  const riverStopped = (await state(page)).pose.position[2];
  assert(riverStopped >= riverLimit - 1e-6 && riverStopped < riverLimit + .13);

  const rampStart = { yaw: 0, pitch: 0, position: [0, 0, 22.32], supportId: 'near-bank' };
  await page.evaluate((pose) => window.__skyReview.setGroundedPose(pose), rampStart);
  await canvas.focus();
  try {
    await page.keyboard.down('ArrowUp');
    await page.waitForFunction(() => {
      const { pose, support } = window.__skyReview.state();
      return support.supportId === 'near-approach' && pose.position[2] < 19;
    });
  } finally {
    await page.keyboard.up('ArrowUp');
  }
  const rampReached = (await state(page)).support;
  assert(rampReached.footY > groundY(0, 19));
  await restore.click();
  return { ordinary: 3.8, accelerated: 5.7, walkingFov: 62, boundaries: {
    river: { limit: riverLimit, stoppedAt: riverStopped }, ramp: rampReached,
  } };
}

async function reducedMotion(browser) {
  const context = await browser.newContext({ viewport, deviceScaleFactor: 1, reducedMotion: 'reduce' });
  try {
    const page = await context.newPage();
    const observed = watch(page);
    assert((await page.goto(site.url + '?painting=qingming-riverside&review=1')).ok());
    await ready(page);
    const reduced = await state(page);
    assert.equal(reduced.prototype.motion, false);
    assert.equal(reduced.prototype.time, recommendedPrototype.time);
    await afterFrames(page, 6);
    assert.equal((await state(page)).prototype.time, recommendedPrototype.time);
    await byId(page, 'world').focus();
    try {
      await page.keyboard.down('ArrowUp');
      await page.waitForFunction(() => window.__skyReview.state().cameraMode === 'WALKING_VIEW');
    } finally {
      await page.keyboard.up('ArrowUp');
    }
    assert.equal((await state(page)).cameraMode, 'WALKING_VIEW');
    assert.equal((await state(page)).contextLost, false);
    assert.deepEqual(observed.errors, []);
    return true;
  } finally {
    await context.close();
  }
}

async function run(channel) {
  const browser = await chromium.launch({ channel, headless: !options.headed });
  try {
    const ordinary = await ordinaryDefaults(browser);
    const context = await browser.newContext({ viewport, deviceScaleFactor: 1, reducedMotion: 'no-preference' });
    const page = await context.newPage();
    const observed = watch(page);
    assert((await page.goto(site.url + '?painting=qingming-riverside')).ok());
    await ready(page);
    assert.equal(await byId(page, 'world-subtitle').innerText(), '1736');
    assert.equal(await byId(page, 'world-title').innerText(), '清明上河圖（清院本）');
    assert.equal(await byId(page, 'stage').getAttribute('data-backend'), 'WebGL 2');
    assert.equal(await page.evaluate(() => typeof window.__skyReview), 'undefined');
    await settings(page).click();
    assert.equal(await byId(page, 'qingming-review').isVisible(), false);
    assert(await byId(page, 'environment-motion').isVisible());
    assert((await page.goto(site.url + '?painting=qingming-riverside&review=1&environment-motion=off')).ok());
    await ready(page);
    await afterFrames(page);
    assertSelectedDefaults(await state(page), 'review', 'b');
    const view = await cameraAndStyle(page);
    const experiments = await waterAndCrowd(page);
    const motion = await pausedTimeAndClearance(page);
    const walking = await walkAndBoundaries(page);
    const latest = await state(page);
    assert.equal(latest.contextLost, false);
    assert(observed.requests.has('src/worlds/qingming-riverside/visual-prototype.js'));
    assert(![...observed.requests].some(path => path.startsWith('assets/') || path === 'src/starry-night.js'));
    assert.deepEqual(observed.errors, []);
    await context.close();
    return { channel, version: browser.version(), viewport, dpr: 1, backend: latest.backend, gpu: latest.gpu,
      normalControlsHidden: true, ordinary, view, experiments, motion, walking, reducedMotion: await reducedMotion(browser),
      contextLost: false, errors: observed.errors, requests: [...observed.requests].sort() };
  } finally {
    await browser.close();
  }
}

try {
  await mkdir(options.output, { recursive: true });
  for (const channel of options.browser ? [options.browser] : ['chrome', 'msedge']) {
    const report = await run(channel);
    await writeFile(join(options.output, channel + '.json'), JSON.stringify(report, null, 2) + '\n');
    console.log(channel + ' ' + report.version + ' passed Qingming prototype controls, walking, motion, population and river fallback');
  }
} finally {
  await new Promise((resolve) => site.server.close(resolve));
}
