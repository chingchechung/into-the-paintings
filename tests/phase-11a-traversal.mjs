import assert from 'node:assert/strict';
import { isLandmarkFile, ordinaryBuildingFiles } from './landmark-paths.mjs';
import { mkdir, writeFile } from 'node:fs/promises';
import { cpus, release } from 'node:os';
import { join } from 'node:path';
import { parseArgs } from 'node:util';
import { chromium } from 'playwright-core';
import { serveSite } from '../scripts/serve.mjs';
import { demoAssignments } from '../src/education/demo.js';
import { PLAYER } from '../src/player-config.js';

const { values: options } = parseArgs({ options: {
  root: { type: 'string' }, output: { type: 'string' }, browser: { type: 'string' },
  headed: { type: 'boolean' }, measure: { type: 'boolean' }, traversals: { type: 'string', default: '10' },
  seconds: { type: 'string', default: '2' }, case: { type: 'string' }, 'current-anchors': { type: 'boolean' },
} });
assert(options.root && options.output, 'Supply the isolated static root and report directory');
const isOrdinaryBuildingFile = ordinaryBuildingFiles(options.root);
assert(!options.browser || ['chrome', 'msedge'].includes(options.browser));
assert(!options.case || options.measure, 'The case selector requires a timing run.');
const traversalCount = Number(options.traversals);
assert(Number.isInteger(traversalCount) && traversalCount >= 4 && traversalCount % 2 === 0);
const sampleMs = Number(options.seconds) * 1000;
assert(Number.isFinite(sampleMs) && sampleMs >= 500);
const channels = options.browser ? [options.browser] : ['chrome', 'msedge'];
const viewport = { width: 1920, height: 1080 };
const route = ['near-bank', 'near-approach', 'bridge-deck', 'far-approach', 'far-bank'];
const mount = '/course/digital-electronics/into-the-paintings/';
const site = await serveSite({ port: 0, root: options.root, mount, quiet: true });
const entry = site.url + '?painting=qingming-riverside';
const get = (page, id) => page.locator('#' + id);
const read = (page) => page.evaluate(() => window.__skyReview.state());
const ready = (page) => page.locator('#stage[data-ready="true"]:not([inert])').waitFor();
const settings = (page) => page.locator('#settings > summary');
const supportOf = (state) => state.support.supportId;
const keysFor = (key, shift) => shift ? ['Shift', key] : [key];

function watch(page) {
  const errors = [];
  const requests = new Set();
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
  page.on('response', (response) => { if (response.status() >= 400) errors.push(response.url() + ' ' + response.status()); });
  page.on('request', (request) => {
    const url = new URL(request.url());
    if (url.origin === new URL(site.url).origin) requests.add(url.pathname.slice(mount.length));
  });
  return { errors, requests };
}

async function withKeys(page, keys, action) {
  await get(page, 'world').focus();
  for (const key of keys) await page.keyboard.down(key);
  try { return await action(); } finally {
    for (const key of keys.toReversed()) await page.keyboard.up(key);
  }
}

async function go(page, key, axis, target, comparison, shift = false) {
  return withKeys(page, keysFor(key, shift), () => page.waitForFunction(({ axis, target, comparison }) => {
    const position = window.__skyReview.state().pose.position[axis];
    return comparison === 'less' ? position <= target : position >= target;
  }, { axis, target, comparison }, { polling: 40, timeout: 21000 }));
}

async function orient(page, yaw = 0, pitch = 0) {
  await page.evaluate(([yaw, pitch]) => window.__skyReview.orient(yaw, pitch), [yaw, pitch]);
}

async function setGrounded(page, x, z, supportId, yaw = 0, pitch = 0) {
  await page.evaluate((pose) => window.__skyReview.setGroundedPose(pose), { position: [x, 0, z], supportId, yaw, pitch });
}

async function setTime(page, seconds) {
  await page.evaluate((seconds) => window.__skyReview.setTime(seconds), seconds);
}

async function waitForMovementView(page) {
  await page.waitForFunction(() => window.__skyReview.state().cameraMode === 'WALKING_VIEW');
}

async function drag(page, dx, dy) {
  const { x, y, width, height } = await get(page, 'world').boundingBox();
  await page.mouse.move(x + width / 2, y + height / 2);
  await page.mouse.down();
  await page.mouse.move(x + width / 2 + dx, y + height / 2 + dy, { steps: 6 });
  await page.mouse.up();
}

function traceSummary(samples, from, to, pace, before, after) {
  assert(samples.length > 20);
  const transitions = [supportOf(before)];
  let distance = 0;
  let maxRise = 0;
  let maxHeightResidual = 0;
  let previous = { x: before.pose.position[0], z: before.pose.position[2], footY: before.support.footY };
  for (const point of samples) {
    assert(point.supportId);
    assert(Math.abs(point.y - point.footY - PLAYER.eyeHeight) < 1e-8);
    if (point.supportId !== transitions.at(-1)) transitions.push(point.supportId);
    const step = Math.hypot(point.x - previous.x, point.z - previous.z);
    const rise = Math.abs(point.footY - previous.footY);
    distance += step;
    maxRise = Math.max(maxRise, rise);
    maxHeightResidual = Math.max(maxHeightResidual, rise - step * PLAYER.maxGrade);
    previous = point;
  }
  assert.deepEqual(transitions, from === 'near-bank' ? route : route.toReversed());
  assert.equal(transitions.at(-1), to);
  assert(maxHeightResidual < 1e-6, 'Grounding must remain continuous inside the grade envelope');
  return {
    from, to, pace, distanceMetres: distance,
    activeSeconds: samples.reduce((sum, point) => sum + point.delta, 0),
    wallSeconds: (samples.at(-1).time - samples[0].time) / 1000,
    maxRisePerFrameMetres: maxRise, maxDiscontinuityBeyondGradeMetres: maxHeightResidual,
    transitions, rejectedSteps: after.support.rejectedSteps - before.support.rejectedSteps,
    start: before.pose, end: after.pose,
  };
}

async function walkTrace(page, from, to, shift, walk) {
  const before = await read(page);
  assert.equal(supportOf(before), from);
  await page.evaluate(() => window.__skyReview.startWalkingTrace());
  await walk();
  const samples = await page.evaluate(() => window.__skyReview.stopWalkingTrace());
  const after = await read(page);
  return { ...traceSummary(samples, from, to, shift ? 5.7 : 3.8, before, after), samples };
}

async function demo(page) {
  await page.locator('#learning > summary').click();
  await page.locator('#learning-demo > summary').click();
  await page.locator('[data-demo="five"]').click();
  await page.waitForFunction(() => window.__skyReview.state().learning.activeIds.length === 5);
  await page.locator('#learning > summary').click();
}

async function openQuestion(page, id) {
  await page.waitForFunction((id) => window.__skyReview.state().markers.nearestId === id, id, { timeout: 6000 });
  await get(page, 'world').focus();
  await page.keyboard.press('x');
  await get(page, 'question-dialog').waitFor();
  assert.equal((await read(page)).learning.questionId, id);
}

async function submit(page, letter) {
  await page.locator('#question-options input[value="' + letter + '"]').check();
  await get(page, 'question-submit').click();
}

async function closeQuestion(page) {
  await get(page, 'question-close').click();
  await page.waitForFunction(() => window.__skyReview.state().learning.questionId === null);
}

async function assertRestore(page, original, from) {
  const before = await read(page);
  assert.equal(supportOf(before), from);
  await withKeys(page, ['Shift', 'w'], async () => {
    await get(page, 'restore').click();
    await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    assert.deepEqual((await read(page)).pose, original.pose);
  });
  const after = await read(page);
  assert.deepEqual(after.pose, original.pose);
  assert.equal(after.fov, 50);
  assert.equal(supportOf(after), 'near-bank');
  assert.equal(after.cameraMode, 'PAINTING_VIEW');
  for (const key of ['quality', 'prototype']) assert.deepEqual(after[key], before[key]);
  for (const key of ['mode', 'activeIds', 'passedIds', 'formEligible']) assert.deepEqual(after.learning[key], before.learning[key]);
  return { from, to: supportOf(after), pose: after.pose, preservedPassed: after.learning.passedIds };
}

async function boundaries(page) {
  const results = [];
  for (const [id, x, z, keys, boundary] of [
    ['near-west-quay', -8.8, 15, ['Shift', 'w', 'a'], 13 + PLAYER.radius],
    ['far-east-quay', 8.8, -15, ['Shift', 's', 'd'], -13 - PLAYER.radius],
  ]) {
    await setGrounded(page, x, z, id);
    await withKeys(page, keys, () => page.waitForFunction(() => window.__skyReview.state().support.lastRejection));
    const frame = await read(page);
    assert.equal(supportOf(frame), id);
    assert(Math.abs(frame.pose.position[2]) >= Math.abs(boundary) - 1e-7);
    assert(Math.abs(frame.pose.position[2] - boundary) < .15);
    results.push({ id, position: frame.pose.position, boundary, rejection: frame.support.lastRejection });
  }
  for (const [id, z, keys] of [
    ['near-approach', 20.45, ['d']],
    ['bridge-deck', 1.5, ['Shift', 'd', 'w']],
    ['far-approach', -20.45, ['a']],
  ]) {
    await setGrounded(page, 0, z, id);
    await withKeys(page, keys, () => page.waitForFunction(() => window.__skyReview.state().support.lastRejection));
    const frame = await read(page);
    assert.equal(supportOf(frame), id);
    assert(Math.abs(frame.pose.position[0]) <= 4.3 - PLAYER.radius + 1e-7);
    results.push({ id, position: frame.pose.position, rejection: frame.support.lastRejection });
  }
  for (const dock of [
    { bank: 'near-east-quay', id: 'near-dock', x: 17.4, direction: 1, key: 'w', test: 'less' },
    { bank: 'far-west-quay', id: 'far-dock', x: -18.9, direction: -1, key: 's', test: 'greater' },
  ]) {
    await setGrounded(page, dock.x, 14.3 * dock.direction, dock.bank);
    await go(page, dock.key, 2, 10.2 * dock.direction, dock.test);
    const entered = await read(page);
    assert.equal(supportOf(entered), dock.id);
    await withKeys(page, keysFor(dock.key, true), () => page.waitForFunction(() => window.__skyReview.state().support.lastRejection));
    const stopped = await read(page);
    assert.equal(supportOf(stopped), dock.id);
    assert(Math.abs(stopped.pose.position[2]) >= 9.32 + PLAYER.radius - 1e-7);
    results.push({ id: dock.id, entered: entered.pose.position, stopped: stopped.pose.position, rejection: stopped.support.lastRejection });
  }
  return results;
}

async function capturesAtBoat(page, shot) {
  await page.evaluate(() => window.__skyReview.setPrototype({ camera: 'c1' }));
  for (const [name, time] of [['cargo-approaching', 6], ['cargo-entering', 11], ['cargo-under-arch', 15.2]]) {
    await setTime(page, time);
    await shot(name);
  }
  await page.evaluate(() => window.__skyReview.setPose({
    position: [19.2, 3.3, 16.2], yaw: .9423066, pitch: .014538,
  }));
  await setTime(page, 27.8);
  await shot('cargo-leaving');
  await page.evaluate(() => window.__skyReview.setPrototype({ camera: 'c2' }));
}

async function verify(browser, channel, page) {
  const report = { channel, version: browser.version(), viewport, crossings: [], captures: {}, returns: [] };
  const screenshot = channel === 'chrome';
  async function shot(name) {
    if (!screenshot) return;
    await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    const current = await read(page);
    await page.screenshot({ path: join(options.output, name + '.jpg'), quality: 87, type: 'jpeg' });
    report.captures[name] = {
      pose: current.pose, support: supportOf(current), fov: current.fov, prototype: current.prototype,
      cameraMode: current.cameraMode, water: current.river.actualMode, cargo: current.river.boats[0],
      nearest: current.markers.nearestId, passed: current.learning.passedIds, question: current.learning.questionId,
    };
  }
  assert((await page.goto(entry)).ok());
  await ready(page);
  await settings(page).click();
  assert.equal(await get(page, 'qingming-support-overlay').count(), 0);
  assert.equal(await page.evaluate(() => typeof window.__skyReview), 'undefined');
  assert((await page.goto(entry + '&review=1&environment-motion=off')).ok());
  await ready(page);
  if (options['current-anchors']) {
    await page.locator('#stage[data-bridge-state="ready"][data-bridge-lod="0"]').waitFor();
  }
  await page.waitForFunction(() => window.__skyReview.state().river.reflectionPasses === 1);
  const original = await read(page);
  assert.equal(original.backend, 'WebGL 2');
  assert.equal(original.prototype.style, 'l2');
  assert.equal(original.river.actualMode, 'b');
  assert.equal(supportOf(original), 'near-bank');
  assert.equal(original.supportOverlay, false);
  await shot('canonical');
  await demo(page);
  async function passQuestion(id) {
    await openQuestion(page, id);
    const question = demoAssignments.five.questions.find((item) => item.id === id);
    const right = question.correctOptions[0];
    const wrong = question.options.map((_, index) => String.fromCharCode(65 + index))
      .find((choice) => !question.correctOptions.includes(choice));
    await submit(page, wrong);
    assert.equal((await read(page)).learning.passedIds.length, 0);
    await submit(page, right);
    assert.deepEqual((await read(page)).learning.passedIds, [id]);
    await shot(options['current-anchors'] ? 'completed-question-' + id.toLowerCase() : 'completed-deck-question');
    await closeQuestion(page);
  }
  if (options['current-anchors']) {
    const anchor = (await read(page)).markers.anchors.find(({ id }) => id === 'Q01');
    await setGrounded(page, anchor.x - 1.75, anchor.z, anchor.supportId, -Math.PI / 2);
    await page.evaluate(() => {
      window.__skyReview.stepCamera(.02, 1);
      window.__skyReview.resumeCamera();
    });
    await passQuestion('Q01');
    await get(page, 'restore').click();
  }
  await drag(page, 80, 20);
  assert.notEqual((await read(page)).pose.yaw, original.pose.yaw);
  await orient(page);
  report.crossings.push(await walkTrace(page, 'near-bank', 'far-bank', false, async () => {
    await go(page, 'd', 0, -.12, 'greater');
    await shot('near-bank-approach');
    await go(page, 'w', 2, 16.8, 'less');
    const pause = (await read(page)).pose.position;
    await page.waitForTimeout(200);
    assert.deepEqual((await read(page)).pose.position, pause);
    await shot('ascending');
    await go(page, 'w', 2, 1.5, 'less');
    await waitForMovementView(page);
    await shot('market-aisle');
    if (options['current-anchors']) assert.deepEqual((await read(page)).learning.passedIds, ['Q01']);
    else await passQuestion('Q03');
    await shot('bridge-marker');
    await go(page, 'w', 2, 0, 'less');
    await shot('crown');
    await drag(page, 250, 70);
    assert(Math.abs((await read(page)).pose.yaw) > .4);
    await orient(page);
    await go(page, 'w', 2, -16.5, 'less');
    await shot('far-bank-descent');
    await go(page, 'w', 2, -25.7, 'less');
  }));
  await shot('far-bank-street');
  if (options['current-anchors']) assert.deepEqual((await read(page)).learning.passedIds, ['Q01']);
  else {
    await openQuestion(page, 'Q04');
    await closeQuestion(page);
  }
  await orient(page, Math.PI);
  await shot('looking-back');
  await orient(page);
  report.crossings.push(await walkTrace(page, 'far-bank', 'near-bank', false,
    () => go(page, 's', 2, 23.5, 'greater')));
  for (let i = 2; i < traversalCount; i += 1) {
    const goingFar = i % 2 === 0;
    report.crossings.push(await walkTrace(page, goingFar ? 'near-bank' : 'far-bank', goingFar ? 'far-bank' : 'near-bank', true,
      () => go(page, goingFar ? 'w' : 's', 2, goingFar ? -25.7 : 23.5, goingFar ? 'less' : 'greater', true)));
  }
  for (const [id, z] of [['near-bank', 24], ['near-approach', 18], ['bridge-deck', 0], ['far-bank', -25]]) {
    await setGrounded(page, 0, z, id);
    report.returns.push(await assertRestore(page, original, id));
  }
  await shot('canonical-after-far-bank');
  report.boundaries = await boundaries(page);
  await waitForMovementView(page);
  await page.evaluate(() => window.__skyReview.setPose({ position: [0, 1.66, 0], yaw: 0, pitch: 0 }));
  await page.waitForFunction(() => window.__skyReview.state().markers.nearestId === null);
  assert.equal(supportOf(await read(page)), null);
  await get(page, 'world').focus();
  await page.keyboard.press('x');
  assert.equal(await get(page, 'question-dialog').isVisible(), false);
  report.underArchMarkerRejected = true;
  if (screenshot) {
    await capturesAtBoat(page, shot);
    await setGrounded(page, -3.75, .55, 'bridge-deck', Math.PI / 2 + .23, -.68);
    await setTime(page, 9.5);
    await shot('bridge-over-cargo');
    await setGrounded(page, 3.75, 1.9, 'bridge-deck', -Math.PI / 2 - .50, -.36);
    await shot('looking-down-to-river');
    await settings(page).click();
    await get(page, 'qingming-support-overlay').check();
    await get(page, 'diagnostics-toggle').check();
    await settings(page).click();
    await setGrounded(page, 0, 13.8, 'near-approach');
    await page.waitForFunction(() => document.getElementById('diagnostics').textContent.includes('Nearby transitions bridge-deck'));
    await shot('support-at-transition');
    await page.evaluate(() => window.__skyReview.setPose({ position: [-24, 22, 27], yaw: -.78, pitch: -.56 }));
    await page.waitForFunction(() => document.getElementById('diagnostics').textContent.includes('Support – · -24.00'));
    await shot('support-overlay');
  }
  const end = await read(page);
  assert.equal(end.contextLost, false);
  report.clearance = end.river.clearance;
  report.backend = end.backend;
  report.gpu = end.gpu;
  return report;
}

const scenarios = [
  { id: 'canonical' },
  { id: 'near-bank', x: -23, z: 24, support: 'near-bank', key: 'd' },
  { id: 'ascent', x: 0, z: 20.8, support: 'near-approach', key: 'w' },
  { id: 'crown', x: 0, z: 0, support: 'bridge-deck' },
  { id: 'descent', x: 0, z: -13.2, support: 'far-approach', key: 'w' },
  { id: 'far-bank', x: 0, z: -25, support: 'far-bank', key: 'w' },
  { id: 'return', x: 0, z: -22, support: 'far-bank', key: 's', shift: true },
];

async function measure(browser, channel, page) {
  const cases = options.case ? scenarios.filter(({ id }) => id === options.case) : scenarios;
  assert(cases.length, 'Unknown timing case.');
  assert((await page.goto(entry + '&review=1&environment-motion=off')).ok());
  await ready(page);
  const session = await browser.newBrowserCDPSession();
  const hardware = await session.send('SystemInfo.getInfo');
  await session.detach();
  const report = {
    channel, version: browser.version(), headed: Boolean(options.headed), os: release(), cpu: cpus()[0]?.model,
    gpu: hardware.gpu.devices[0], viewport, dpr: 1, sampleMs, trials: [],
  };
  for (let repeat = 1; repeat <= 3; repeat += 1) {
    for (const quality of repeat === 2 ? ['low', 'review'] : ['review', 'low']) {
      await get(page, 'quality').evaluate((select, quality) => {
        select.value = quality;
        select.dispatchEvent(new Event('change', { bubbles: true }));
      }, quality);
      for (const scenario of cases) {
        await get(page, 'restore').click();
        if (scenario.support) await setGrounded(page, scenario.x, scenario.z, scenario.support);
        await page.waitForTimeout(350);
        const begin = () => page.evaluate((ms) => window.__skyReview.measure(ms), sampleMs);
        const startState = await read(page);
        const sample = scenario.key ? await withKeys(page, keysFor(scenario.key, scenario.shift), begin) : await begin();
        assert(sample.samples > 2 && !sample.contextLost);
        assert.equal(sample.river.actualMode, quality === 'low' ? 'a' : 'b');
        if (scenario.key) assert(sample.walkingSamples > 2 && sample.supportP50Ms !== null);
        const metrics = Object.fromEntries(['samples', 'durationMs', 'medianMs', 'p95Ms', 'p99Ms',
          'gpuMedianMs', 'gpuP95Ms', 'gpuP99Ms', 'gpuSamples', 'gpuDisjoint', 'cpuSubmitMedianMs',
          'walkingSamples', 'walkingP50Ms', 'walkingP95Ms', 'supportP50Ms', 'supportP95Ms',
          'drawCallMedian', 'triangleMedian', 'reflectionPassesTotal', 'res', 'allocations'].map((key) => [key, sample[key]]));
        report.trials.push({
          id: scenario.id, quality, repeat, ...metrics,
          start: startState.pose.position, end: sample.pose.position, endSupport: supportOf(sample), renderer: sample.gpu,
          target: sample.river.reflectionTarget, passes: sample.river.reflectionPasses,
        });
        console.log(channel, quality, repeat, scenario.id, sample.medianMs, sample.gpuMedianMs, sample.supportP95Ms);
      }
    }
  }
  return report;
}

try {
  await mkdir(options.output, { recursive: true });
  for (const channel of channels) {
    const browser = await chromium.launch({ channel, headless: !options.headed });
    try {
      const page = await browser.newPage({ viewport, deviceScaleFactor: 1, reducedMotion: 'reduce' });
      const observed = watch(page);
      let report;
      try {
        report = await (options.measure ? measure : verify)(browser, channel, page);
      } catch (error) {
        const current = await read(page).catch(() => null);
        const focus = await page.evaluate(() => document.activeElement?.id).catch(() => null);
        await writeFile(join(options.output, channel + '-failure.json'),
          JSON.stringify({ message: error.stack, current, focus, errors: observed.errors }, null, 2) + '\n');
        throw error;
      }
      assert(observed.requests.has('src/worlds/qingming-riverside/walking-surfaces.js'));
      const assets = [...observed.requests].filter((path) => path.startsWith('assets/'));
      assert(!observed.requests.has('src/starry-night.js'));
      if (options['current-anchors']) {
        assert(assets.includes('assets/worlds/qingming-riverside/hero-assets/rainbow-bridge.glb'));
        assert(assets.every((path) => isLandmarkFile(path) || isOrdinaryBuildingFile(path)
          || /^assets\/worlds\/qingming-riverside\/hero-assets\/rainbow-bridge(?:-lod[12])?\.glb$/.test(path)));
      } else assert.deepEqual(assets, []);
      assert.deepEqual(observed.errors, []);
      report.errors = observed.errors;
      report.contextLost = (await read(page)).contextLost;
      await writeFile(join(options.output, channel + '.json'), JSON.stringify(report, null, 2) + '\n');
      console.log(channel, browser.version(), options.measure ? 'measurements passed' : report.crossings.length + ' crossings passed');
    } finally {
      await browser.close();
    }
  }
} finally {
  await new Promise((resolve) => site.server.close(resolve));
}
