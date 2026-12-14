import assert from 'node:assert/strict';
import { isLandmarkFile, ordinaryBuildingFiles } from './landmark-paths.mjs';
import { mkdir, stat, writeFile } from 'node:fs/promises';
import { cpus, release } from 'node:os';
import { join } from 'node:path';
import { parseArgs } from 'node:util';
import { setTimeout as pause } from 'node:timers/promises';
import { chromium } from 'playwright-core';
import { serveSite } from '../scripts/serve.mjs';
import { demoAssignments } from '../src/education/demo.js';
import { PLAYER } from '../src/player-config.js';
import { regionAt, routePoints } from '../src/worlds/qingming-riverside/handscroll-layout.js';

const { values: options } = parseArgs({ options: {
  root: { type: 'string' }, output: { type: 'string' }, browser: { type: 'string', default: 'chrome' },
  mode: { type: 'string', default: 'smoke' }, direction: { type: 'string', default: 'both' },
  baseline: { type: 'string' }, headed: { type: 'boolean' }, seconds: { type: 'string', default: '2' },
} });
assert(options.root && options.output, 'Supply an isolated static root and output directory.');
const isOrdinaryBuildingFile = ordinaryBuildingFiles(options.root);
assert(['chrome', 'msedge'].includes(options.browser));
assert(['smoke', 'walk', 'captures', 'measure', 'comparison', 'session'].includes(options.mode));
assert(['forward', 'reverse', 'both'].includes(options.direction));
const sampleMs = Number(options.seconds) * 1000;
assert(Number.isFinite(sampleMs) && sampleMs >= 500);

const viewport = { width: 1920, height: 1080 };
const mount = '/course/digital-electronics/into-the-paintings/';
const query = '?painting=qingming-riverside&review=1&environment-motion=off';
const bridgeFile = 'assets/worlds/qingming-riverside/hero-assets/rainbow-bridge.glb';
const bridgeAsset = /\/assets\/worlds\/qingming-riverside\/hero-assets\/rainbow-bridge(?:-lod[12])?\.glb$/;
const hasProductionBridge = await stat(join(options.root, bridgeFile)).then((file) => file.isFile(), (error) => {
  if (error.code !== 'ENOENT') throw error;
  return false;
});
const site = await serveSite({ port: 0, root: options.root, mount, quiet: true });
const get = (page, id) => page.locator('#' + id);
const state = (page) => page.evaluate(() => window.__skyReview.state());
const ready = (page) => page.locator('#stage[data-ready="true"]:not([inert])').waitFor();
const frames = (page) => page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));

async function withKeys(page, keys, run) {
  await get(page, 'world').focus();
  for (const key of keys) await page.keyboard.down(key);
  try {
    return await run();
  } finally {
    for (const key of keys.toReversed()) await page.keyboard.up(key);
  }
}

async function setGrounded(page, x, z, supportId) {
  await page.evaluate((pose) => window.__skyReview.setGroundedPose(pose), { position: [x, 0, z], supportId, yaw: 0, pitch: 0 });
}

async function aim(page, x, y, z) {
  return page.evaluate(([x, y, z]) => {
    const review = window.__skyReview;
    const [cx, cy, cz] = review.state().pose.position;
    review.orient(Math.atan2(cx - x, cz - z), Math.atan2(y - cy, Math.hypot(x - cx, z - cz)));
  }, [x, y, z]);
}

async function openReview(page, url = site.url + query) {
  assert((await page.goto(url)).ok());
  await ready(page);
  await page.waitForFunction(() => window.__skyReview.state().river.reflectionPasses === 1);
  if (hasProductionBridge && url.startsWith(site.url)) {
    await page.locator('#stage[data-bridge-state="ready"][data-bridge-lod="0"]').waitFor();
  }
  return state(page);
}

function verifyQingmingAssets(paths) {
  assert(!paths.some((path) => path.endsWith('/starry-night.js')
    || path.includes('/samples/') || (path.includes('/assets/') && !bridgeAsset.test(path)
      && !isLandmarkFile(path) && !isOrdinaryBuildingFile(path))));
  if (hasProductionBridge) assert(paths.some((path) => path.endsWith('/' + bridgeFile)));
}

async function setQuality(page, value) {
  await get(page, 'quality').evaluate((select, quality) => {
    select.value = quality;
    select.dispatchEvent(new Event('change', { bubbles: true }));
  }, value);
  await page.waitForFunction((quality) => {
    const current = window.__skyReview.state();
    return current.quality === quality && current.river.actualMode === (quality === 'review' ? 'b' : 'a');
  }, value);
}

async function walkPoints(page, points, shift) {
  const [firstX, firstZ] = points[0];
  const [, eye] = (await state(page)).pose.position;
  await aim(page, firstX, eye, firstZ);
  const keys = shift ? ['Shift', 'w'] : ['w'];
  await withKeys(page, keys, () => page.evaluate((waypoints) => new Promise((resolve, reject) => {
    const review = window.__skyReview;
    let index = 0;
    let progress = Infinity;
    let lastProgress = performance.now();
    function steer(now) {
      const current = review.state();
      const [x, , z] = current.pose.position;
      const [tx, tz] = waypoints[index];
      const distance = Math.hypot(x - tx, z - tz);
      if (distance <= .29) {
        index += 1;
        progress = Infinity;
        if (index === waypoints.length) {
          resolve();
          return;
        }
      } else if (distance < progress - .025) {
        lastProgress = now;
        progress = distance;
      } else if (now - lastProgress > 4500) {
        reject(new Error('Held keyboard traversal stopped making progress toward ' + JSON.stringify({
          target: [tx, tz], position: current.pose.position, support: current.support,
        })));
        return;
      }
      const [nextX, nextZ] = waypoints[index];
      review.orient(Math.atan2(x - nextX, z - nextZ), -.03);
      requestAnimationFrame(steer);
    }
    requestAnimationFrame(steer);
  }), points));
}

async function startDemo(page, size) {
  await page.locator('#learning > summary').click();
  await page.locator('#learning-demo > summary').click();
  await page.locator('[data-demo="' + size + '"]').click();
  await page.waitForFunction((count) => window.__skyReview.state().learning.activeIds.length === count, size === 'four' ? 4 : 5);
  await page.locator('#learning > summary').click();
}

async function answer(page, id, { retry = false } = {}) {
  await page.waitForFunction((id) => window.__skyReview.state().markers.nearestId === id, id, { timeout: 8000 });
  await get(page, 'world').focus();
  await page.keyboard.press('x');
  await get(page, 'question-dialog').waitFor();
  assert.equal((await state(page)).learning.questionId, id);
  const question = demoAssignments.five.questions.find(({ id: candidate }) => candidate === id);
  const right = question.correctOptions[0];
  async function submit(letter) {
    await page.locator('#question-options input[value="' + letter + '"]').check();
    await get(page, 'question-submit').click();
  }
  if (retry) {
    const wrong = question.options.map((_, index) => String.fromCharCode(65 + index))
      .find((letter) => !question.correctOptions.includes(letter));
    await submit(wrong);
    assert(!(await state(page)).learning.passedIds.includes(id));
  }
  await submit(right);
  assert((await state(page)).learning.passedIds.includes(id));
  await get(page, 'question-close').click();
  await page.waitForFunction(() => window.__skyReview.state().learning.questionId === null);
}

async function assertRestore(page, canonical) {
  const before = await state(page);
  await get(page, 'restore').click();
  await frames(page);
  const after = await state(page);
  assert.deepEqual(after.pose, canonical.pose);
  assert.equal(after.support.supportId, 'near-bank');
  assert.equal(after.fov, 50);
  assert.equal(after.cameraMode, 'PAINTING_VIEW');
  assert.deepEqual(after.learning.passedIds, before.learning.passedIds);
  assert.deepEqual(after.prototype, before.prototype);
  assert.equal(after.quality, before.quality);
  return { support: before.support.supportId, pose: before.pose, retained: after.learning.passedIds };
}

function summarizeTrace(direction, samples, start, end) {
  const supports = [];
  const regions = [];
  const transitions = [];
  let previous = { x: start.pose.position[0], z: start.pose.position[2], footY: start.support.footY };
  let distance = 0, active = 0, gradeResidual = 0;
  for (const [index, point] of samples.entries()) {
    const step = Math.hypot(point.x - previous.x, point.z - previous.z);
    assert(Math.abs(point.y - point.footY - PLAYER.eyeHeight) < 1e-7);
    distance += step;
    active += point.delta;
    gradeResidual = Math.max(gradeResidual, Math.abs(point.footY - previous.footY) - step * PLAYER.maxGrade);
    if (point.supportId !== supports.at(-1)) {
      supports.push(point.supportId);
      transitions.push({ frame: index, distance, x: point.x, y: point.footY, z: point.z, supportId: point.supportId });
    }
    const region = regionAt(point.x).id;
    if (region !== regions.at(-1)) regions.push(region);
    previous = point;
  }
  const expected = ['R1', 'R2a', 'R2b', 'R3', 'R4', 'R5'];
  assert.deepEqual(regions, direction === 'forward' ? expected : expected.toReversed());
  assert(distance > 832 && distance < 860, 'Measured route should match the first layout scale');
  assert(gradeResidual < .002, 'Ground-height changes should follow the supported grade');
  for (const support of ['rural-crossing', 'bridge-deck', 'gate-crossing', 'timber-deck', 'waterfront-crossing', 'garden-terrace']) {
    assert(supports.includes(support), support);
  }
  return {
    direction, speed: direction === 'forward' ? PLAYER.walkSpeed : PLAYER.walkSpeed * PLAYER.sprintMultiplier,
    distance, activeSeconds: active, elapsedSeconds: (samples.at(-1).time - samples[0].time) / 1000,
    frameCount: samples.length, regions, supports, transitions, gradeResidual, start: start.pose, end: end.pose,
    passedQuestions: end.learning.passedIds, rejectedSubsteps: end.support.rejectedSteps,
  };
}

async function traversal(page, direction, canonical) {
  const forward = direction === 'forward';
  const itinerary = forward ? [...routePoints.slice(0, -1), [483, 24], routePoints.at(-1)] : routePoints.toReversed();
  const [x, z] = itinerary[0];
  await setGrounded(page, x, z, forward ? 'rural-bank' : 'garden-terrace');
  const start = await state(page);
  await page.evaluate(() => window.__skyReview.startWalkingTrace());
  if (forward) {
    await startDemo(page, 'five');
    const rural = itinerary.findIndex(([x]) => x === -192);
    const downtown = itinerary.findIndex(([x]) => x === 177);
    assert(rural > 0 && downtown > rural);
    await walkPoints(page, itinerary.slice(1, rural + 1), false);
    await answer(page, 'Q02', { retry: true });
    await walkPoints(page, itinerary.slice(rural + 1, downtown + 1), false);
    assert((await state(page)).learning.passedIds.includes('Q02'));
    await answer(page, 'Q03');
    await walkPoints(page, itinerary.slice(downtown + 1, -1), false);
    await answer(page, 'Q05');
    await walkPoints(page, itinerary.slice(-1), false);
  } else {
    await walkPoints(page, itinerary.slice(1), true);
  }
  const [samples, end] = [await page.evaluate(() => window.__skyReview.stopWalkingTrace()), await state(page)];
  const trace = ['t_ms,delta_s,x_m,eye_y_m,z_m,foot_y_m,support,region,collision,rejected'];
  for (const point of samples) {
    const row = [point.time, point.delta, point.x, point.y, point.z, point.footY]
      .map((value) => value.toFixed(5));
    trace.push([...row, point.supportId, regionAt(point.x).id, point.lastRejection ?? '', point.rejectedSteps].join(','));
  }
  await writeFile(join(options.output, 'traversed-' + direction + '.csv'), trace.join('\n') + '\n');
  const result = summarizeTrace(direction, samples, start, end);
  result.restored = await assertRestore(page, canonical);
  console.log(direction, result.distance.toFixed(2) + 'm', result.activeSeconds.toFixed(2) + ' active seconds');
  return result;
}

async function verifyRender(page, canonical) {
  assert.equal(canonical.backend, 'WebGL 2');
  assert.equal(canonical.prototype.style, 'l2');
  assert.equal(canonical.prototype.motion, false);
  assert.equal(canonical.prototype.time, 6);
  assert.equal(canonical.river.actualMode, 'b');
  assert.equal(canonical.river.reflectionPasses, 1);
  await page.evaluate(() => window.__skyReview.setEnvironmentMotion(true));
  await page.waitForFunction(() => window.__skyReview.state().prototype.time > 6.06);
  await page.evaluate(() => window.__skyReview.setTime(6));
  await frames(page);
  assert.equal((await state(page)).prototype.time, 6);
  await setQuality(page, 'low');
  assert.equal((await state(page)).river.reflectionTarget, null);
  await setQuality(page, 'review');
  await page.evaluate(() => window.__skyReview.setReflectionAvailable(false));
  await page.waitForFunction(() => window.__skyReview.state().river.actualMode === 'a');
  await page.evaluate(() => window.__skyReview.setReflectionAvailable(true));
  await page.waitForFunction(() => window.__skyReview.state().river.reflectionPasses === 1);
  return { low: 'a', fallback: 'a', restored: 'b', motionCanAdvanceAndPause: true, prototype: (await state(page)).prototype };
}

async function smoke(page, canonical) {
  const input = await get(page, 'world').boundingBox();
  await page.mouse.move(input.x + input.width / 2, input.y + input.height / 2);
  await page.mouse.down();
  await page.mouse.move(input.x + input.width / 2 + 60, input.y + input.height / 2 + 10, { steps: 5 });
  await page.mouse.up();
  assert.notEqual((await state(page)).pose.yaw, canonical.pose.yaw);
  const crosses = [];
  for (const [x, z, support, points, final] of [
    [-221, 24, 'rural-bank', [[-209, 24]], 'near-bank'],
    [0, 24, 'near-bank', [[0, -24]], 'far-bank'],
    [103, -24, 'city-bank', [[119, -24]], 'city-bank'],
    [320, -24, 'city-bank', [[320, 24]], 'near-bank'],
    [320, 24, 'near-bank', [[320, -24]], 'city-bank'],
    [462, 24, 'garden-bank', [[487, 24]], 'garden-terrace'],
  ]) {
    await setGrounded(page, x, z, support);
    await walkPoints(page, points, true);
    const current = await state(page);
    assert.equal(current.support.supportId, final);
    crosses.push({ from: [x, z, support], to: current.pose.position, endSupport: final });
  }
  const restores = [];
  for (const [x, z, support] of [
    [-239, 24, 'rural-bank'], [-112, 24, 'near-bank'], [0, 0, 'bridge-deck'],
    [177, -24, 'city-bank'], [320, 0, 'timber-deck'], [487, 24, 'garden-terrace'],
  ]) {
    await setGrounded(page, x, z, support);
    restores.push({ region: regionAt(x).id, ...await assertRestore(page, canonical) });
  }
  return { crossings: crosses, restores };
}

const views = [
  ['r1-rural-overview', [-250, 9.4, 39], [-203, 2, 25]],
  ['r1-rural-walk', [-221, 2.86, 24], [-204, 2.5, 24]],
  ['r1-r2a-transition', [-157, 4.4, 24], [-115, 3, 21]],
  ['r2a-settlement', [-145, 4.9, 24], [-108, 3.2, 22]],
  ['r2a-dock-quay', [-105, 4.8, 19], [-121, 1.5, 9]],
  ['r2a-r2b-transition', [-56, 3.9, 24], [-27, 3.6, 20]],
  ['r2b-crown', [0, 8.11, 0], [0, 4, -20]],
  ['r2b-r3-transition', [50, 3.2, -24], [88, 4, -24]],
  ['r3-gate-exterior', [94, 4.6, -24], [111, 6, -24]],
  ['r3-through-gate', [110, 2.86, -24], [128, 2.35, -24]],
  ['r3-commercial', [151, 2.86, -24], [180, 3, -24]],
  ['r3-secondary', [155, 2.86, -40], [188, 4.8, -41.5]],
  ['r3-r4-transition', [268, 3.9, -24], [307, 3.7, -16]],
  ['r4-timber-exterior', [289, 5, -19], [322, 4, 0]],
  ['r4-timber-deck', [320, 5.56, -9], [320, 3.3, 14]],
  ['r4-waterfront', [306, 4.4, 17], [286, 2, -5]],
  ['r4-r5-transition', [356, 3.5, 24], [386, 4.5, 24]],
  ['r5-gateway', [376, 2.86, 24], [395, 4, 24]],
  ['r5-pool', [426, 8.4, 34], [449, 2, 48]],
  ['r5-pavilion-exterior', [459, 5.5, 20], [480, 5.2, 24]],
  ['r5-pavilion-outlook', [474, 4.46, 24], [486, 4.3, 24]],
  ['r5-look-back', [487, 4.46, 24], [452, 3.5, 43]],
];

async function setView(page, position, target) {
  return page.evaluate(({ position, target }) => {
    const delta = target.map((value, index) => value - position[index]);
    window.__skyReview.setPose({ position,
      yaw: Math.atan2(-delta[0], -delta[2]), pitch: Math.atan2(delta[1], Math.hypot(delta[0], delta[2])) });
  }, { position, target });
}

async function captures(page, browser) {
  const images = [];
  const walkingViews = new Map([
    ['r1-rural-walk', [-222, 24, 'rural-bank', [[-221, 24]]]],
    ['r2b-crown', [0, 1.5, 'bridge-deck', [[0, 0]]]],
    ['r3-through-gate', [106, -24, 'city-bank', [[110, -24]]]],
    ['r4-timber-deck', [320, -12, 'timber-deck', [[320, -9]]]],
  ]);
  async function shot(name, activePage = page, hideInterface = false) {
    if (hideInterface) await activePage.evaluate(() => window.__skyReview.setCapture(true));
    try {
      await frames(activePage);
      const current = await state(activePage);
      await activePage.screenshot({ path: join(options.output, name + '.jpg'), quality: 87, type: 'jpeg' });
      const [x] = current.pose.position;
      images.push({ file: name + '.jpg', region: regionAt(x).id, pose: current.pose, cameraMode: current.cameraMode,
        fov: current.fov, quality: current.quality, water: current.river.actualMode, time: current.prototype.time,
        composition: current.composition, support: current.support.supportId, frame: current.res,
        actors: current.population.visibleCount });
    } finally {
      if (hideInterface) await activePage.evaluate(() => window.__skyReview.setCapture(false));
    }
  }
  // The archived Phase 11B comparisons use Original C2.
  await page.evaluate(() => window.__skyReview.setPrototype({ camera: 'c2' }));
  await shot('r2b-canonical-expanded');
  await openReview(page, site.url + query + '&frame=painting');
  await page.evaluate(() => window.__skyReview.setPrototype({ camera: 'c2' }));
  const expanded = await state(page);
  await shot('r2b-canonical-fixed-expanded', page, true);
  if (options.baseline) {
    const baseline = await serveSite({ port: 0, root: options.baseline, mount, quiet: true });
    const original = await browser.newPage({ viewport, deviceScaleFactor: 1, reducedMotion: 'reduce' });
    try {
      const accepted = await openReview(original, baseline.url + query + '&frame=painting');
      assert.deepEqual(expanded.pose, accepted.pose);
      assert.equal(expanded.fov, accepted.fov);
      assert.deepEqual(expanded.res, accepted.res);
      await shot('r2b-canonical-fixed-accepted-11a', original, true);
    } finally {
      await original.close();
      await new Promise((resolve) => baseline.server.close(resolve));
    }
  }
  await openReview(page);
  await page.evaluate(() => window.__skyReview.setPrototype({ camera: 'c2' }));
  for (const [id, position, target] of views) {
    if (walkingViews.has(id)) {
      const [x, z, support, points] = walkingViews.get(id);
      await setGrounded(page, x, z, support);
      await walkPoints(page, points, false);
      await aim(page, ...target);
    } else {
      await setView(page, position, target);
    }
    await shot(id);
  }
  await get(page, 'restore').click();
  await shot('r2b-water-review');
  await setQuality(page, 'low');
  await shot('r2b-water-low');
  await setQuality(page, 'review');
  await startDemo(page, 'five');
  const anchors = (await state(page)).markers.anchors;
  for (const id of ['Q02', 'Q03', 'Q04', 'Q05']) {
    const { x, y, z, supportId } = anchors.find((anchor) => anchor.id === id);
    await setGrounded(page, x - 1.85, z, supportId);
    await aim(page, x, y + 1.92, z);
    await page.evaluate(() => {
      window.__skyReview.stepCamera(.02, 1);
      window.__skyReview.resumeCamera();
    });
    await page.waitForFunction((id) => window.__skyReview.state().markers.nearestId === id, id);
    await shot('marker-' + id.toLowerCase());
  }
  return images;
}

async function phase11cComparison(page, browser) {
  assert(options.baseline, 'Supply the verified Phase 11B extraction');
  const baseline = await serveSite({ port: 0, root: options.baseline, mount, quiet: true });
  const original = await browser.newPage({ viewport, deviceScaleFactor: 1, reducedMotion: 'reduce' });
  const images = [];
  async function record(active, file, { canvasOnly = false, engineering = true } = {}) {
    const output = { path: join(options.output, file + '.jpg'), quality: 88, type: 'jpeg' };
    if (canvasOnly) await active.evaluate(() => window.__skyReview.setCapture(true));
    let before;
    let after;
    try {
      await frames(active);
      before = engineering ? await state(active) : null;
      if (canvasOnly) await get(active, 'world').screenshot(output);
      else await active.screenshot(output);
      after = engineering ? await state(active) : null;
    } finally {
      if (canvasOnly) await active.evaluate(() => window.__skyReview.setCapture(false));
    }
    images.push({ file: file + '.jpg', viewport, engineering, canvasOnly,
      ...(before ? { pose: before.pose, fov: before.fov, res: before.res, support: before.support.supportId,
        prototype: before.prototype, captureEndTime: after.prototype.time, water: before.river.actualMode,
        quality: before.quality, cameraMode: before.cameraMode, population: before.population.count,
        configuredRegional: before.population.configuredRegional, visibleActors: before.population.visibleCount,
        cells: before.handscroll, calls: before.drawCalls, triangles: before.triangles } : {}) });
  }
  try {
    for (const fixed of [true, false]) {
      const args = query + (fixed ? '&frame=painting' : '');
      const suffix = fixed ? '1250x1000' : '1920x1080';
      await openReview(original, baseline.url + args);
      await openReview(page, site.url + args);
      // Keep the first Phase 11C comparison reproducible after the default changes.
      await page.evaluate(() => window.__skyReview.setPrototype({ camera: 'c2' }));
      const originalC2 = await state(page);
      assert.deepEqual(originalC2.pose, (await state(original)).pose);
      await record(original, 'c2-accepted-' + suffix, { canvasOnly: true });
      await record(page, 'c2-default-' + suffix, { canvasOnly: true });
      await page.evaluate(() => window.__skyReview.setPrototype({ camera: 'c2-refined' }));
      await record(page, 'c2-refined-' + suffix, { canvasOnly: true });
      assert.notDeepEqual((await state(page)).pose, originalC2.pose);
    }
    for (const [active, name] of [[original, 'accepted'], [page, 'refined']]) {
      const before = await state(active);
      await withKeys(active, ['w'], () => active.waitForFunction((start) => {
        const now = window.__skyReview.state();
        return now.cameraMode === 'WALKING_VIEW' && Math.hypot(now.pose.position[0] - start[0], now.pose.position[2] - start[2]) > 3;
      }, before.pose.position));
      const departure = await state(active);
      assert(['near-bank', 'near-west-quay'].includes(departure.support.supportId));
      assert.equal(departure.support.rejectedSteps, 0);
      await record(active, 'c2-' + name + '-departure', { canvasOnly: true });
      await get(active, 'restore').click();
      await active.evaluate(() => window.__skyReview.setEnvironmentMotion(true));
      await active.waitForFunction(() => window.__skyReview.state().prototype.time >= 8);
      await record(active, 'c2-' + name + '-motion', { canvasOnly: true });
    }
    for (const active of [original, page]) await active.evaluate(() => {
      window.__skyReview.setPrototype({ camera: 'c2' });
      window.__skyReview.setTime(6);
    });
    const locations = [
      ['r1-rural-overview', [-250, 9.4, 39], [-203, 2, 25]],
      ['r2a-settlement', [-145, 4.9, 24], [-108, 3.2, 22]],
      ['r3-commercial', [151, 2.86, -24], [180, 3, -24]],
      ['r3-through-gate', [110, 2.86, -24], [128, 2.35, -24]],
      ['r4-timber-approach', [289, 5, -19], [322, 4, 0]],
      ['r5-pool', [426, 8.4, 34], [449, 2, 48]],
      ['r5-outlook', [487, 4.46, 26.2], [458, 2.3, 56]],
      ['r1-west-boundary', [-253, 2.86, 29], [-268, 2.6, 42]],
      ['r5-east-boundary', [487, 4.46, 24], [501, 3.1, 38]],
    ];
    for (const [name, eye, target] of locations) {
      await setView(original, eye, target);
      await record(original, name + '-accepted');
      await setView(page, eye, target);
      await record(page, name + '-refined');
    }
    await setQuality(page, 'low');
    await setView(page, locations[5][1], locations[5][2]);
    await record(page, 'r5-pool-low-water-a');
    await page.goto(site.url + '?painting=qingming-riverside&environment-motion=off');
    await ready(page);
    assert.equal(await page.evaluate(() => Boolean(window.__skyReview)), false);
    await record(page, 'r2b-ordinary-c2', { engineering: false });
    await openReview(page);
  } finally {
    await original.close();
    await new Promise((resolve) => baseline.server.close(resolve));
  }
  return images;
}

async function phase11cSession(page, canonical) {
  assert(sampleMs >= 900000, 'Use at least a 15-minute continuous Qingming session');
  const started = performance.now();
  const timing = page.evaluate((duration) => window.__skyReview.measure(duration), sampleMs);
  // Route and timing use the same live document. Consider a failed page an ordinary test failure.
  void timing.catch(() => {});
  await frames(page);
  const completeRoutes = [];
  for (const direction of ['forward', 'reverse']) {
    const result = await traversal(page, direction, canonical);
    assert.equal(result.rejectedSubsteps, 0);
    completeRoutes.push(result);
  }
  const inspections = [
    { site: 'city-side-street', from: [142, -24, 'city-bank'], path: [[142, -40], [231, -40], [231, -24]], end: 'city-bank' },
    { site: 'settlement-dock', from: [-113, 24, 'near-bank'], path: [[-113, 9.2], [-113, 24]], end: 'near-bank' },
    { site: 'pool-island', from: [439, 24, 'garden-bank'], path: [[439, 46]], end: 'pool-island' },
    { site: 'rural-field-loop', from: [-249, 24, 'rural-bank'], path: [[-249, 34], [-224, 34], [-224, 24]], end: 'rural-bank' },
  ];
  const checkpoints = [];
  let round = 0;
  do {
    const stop = inspections[round % inspections.length];
    await setQuality(page, round % 2 ? 'review' : 'low');
    await page.evaluate(() => window.__skyReview.setEnvironmentMotion(true));
    await setGrounded(page, ...stop.from);
    const before = await state(page);
    await walkPoints(page, stop.path, Boolean(round % 2));
    const reached = await state(page);
    assert.equal(reached.support.supportId, stop.end);
    assert.deepEqual(reached.learning.passedIds, ['Q02', 'Q03', 'Q05']);
    assert(reached.prototype.time > before.prototype.time);
    assert.equal(reached.contextLost, false);
    assert(reached.handscroll.visibleCells.length > 0 && reached.handscroll.visibleCells.length < reached.handscroll.totalCells);
    await page.evaluate(() => window.__skyReview.setEnvironmentMotion(false));
    const restored = await assertRestore(page, canonical);
    const home = await state(page);
    assert.deepEqual(home.handscroll.visibleCells, canonical.handscroll.visibleCells);
    checkpoints.push({ site: stop.site, wallSeconds: (performance.now() - started) / 1000,
      landmarks: reached.landmarks, homeCache: home.landmarks?.cache,
      reached: reached.pose, support: reached.support.supportId, quality: reached.quality, water: reached.river.actualMode,
      cells: reached.handscroll, geometry: reached.allocations, environmentTime: reached.prototype.time, restored });
    round += 1;
    console.log('session', stop.site, reached.quality, checkpoints.at(-1).wallSeconds.toFixed(1) + ' s');
    if (performance.now() - started < sampleMs) await pause(12000);
  } while (checkpoints.length < inspections.length || performance.now() - started < sampleMs);
  const continuous = await timing;
  const seconds = (performance.now() - started) / 1000;
  const transfer = [...await page.evaluate(() => performance.getEntriesByType('resource').map(({ name }) => new URL(name).pathname))];
  verifyQingmingAssets(transfer);

  if (continuous.landmarks) {
    const {placements, peak, cache} = continuous.landmarks;
    assert(peak <= 2 && cache.uniqueTextures === 6);
    for (const p of Object.values(placements)) {
      assert(p.assets.length > 0 && p.assets.every(a => a.status === 'ready'));
      assert.equal(p.visibleModels + Number(p.proxyVisible), 1);
    }
    const requests = transfer.filter(isLandmarkFile);
    assert.equal(requests.length, new Set(requests).size);
  }
  const switches = [];
  for (const painting of ['starry-night', 'qingming-riverside', 'starry-night', 'qingming-riverside']) {
    await get(page, 'painting-selection').click();
    await page.locator('[data-painting-id="' + painting + '"]').click();
    await page.waitForURL((url) => url.search === '?painting=' + painting);
    await ready(page);
    assert.equal(await page.locator('html').getAttribute('data-painting'), painting);
    assert.equal(await get(page, 'learning-demo').isVisible(), false);
    await page.locator('#learning > summary').click();
    assert.equal(await get(page, 'learning-demo').isVisible(), true);
    await page.locator('#learning > summary').click();
    switches.push(painting);
  }
  await openReview(page);
  assert.deepEqual((await state(page)).learning.passedIds, []);
  return { seconds, completeRoutes, checkpoints, switches, continuous, transfer };
}

const metricFields = ['medianMs', 'p95Ms', 'p99Ms', 'samples', 'durationMs', 'gpuMedianMs', 'gpuP95Ms', 'gpuP99Ms',
  'gpuSamples', 'gpuDisjoint', 'cpuSubmitMedianMs', 'actorMedianMs', 'walkingSamples', 'walkingP50Ms', 'walkingP95Ms',
  'supportP50Ms', 'supportP95Ms', 'drawCallMedian', 'triangleMedian', 'reflectionPassesTotal', 'lowOnePercentFps',
  'over33msPercent', 'res', 'allocations'];

async function measurements(page, browser) {
  const scenarios = [...views.filter(([id]) => ['r1-rural-overview', 'r2a-dock-quay', 'r2b-crown', 'r3-gate-exterior',
    'r3-commercial', 'r4-timber-exterior', 'r5-pool'].includes(id)), ['r2b-canonical']];
  const trials = [];
  for (let repeat = 1; repeat <= 2; repeat += 1) {
    for (const quality of repeat === 1 ? ['review', 'low'] : ['low', 'review']) {
      await setQuality(page, quality);
      for (const [id, position, target] of scenarios) {
        if (position) await setView(page, position, target);
        else await get(page, 'restore').click();
        await page.waitForTimeout(350);
        const measured = await page.evaluate((ms) => window.__skyReview.measure(ms), sampleMs);
        record(id, measured, quality, repeat);
      }
      await setGrounded(page, 148, -24, 'city-bank');
      await aim(page, 175, 2.86, -24);
      await page.waitForTimeout(350);
      const start = (await state(page)).pose.position;
      const sampled = await withKeys(page, ['w'], () => page.evaluate((ms) => window.__skyReview.measure(ms), sampleMs));
      assert(sampled.pose.position[0] > start[0] + 1);
      assert(sampled.walkingSamples > 2);
      record('r3-continuous-walk', sampled, quality, repeat);
    }
  }
  function record(id, measured, quality, repeat) {
    assert(measured.samples > 3);
    assert.equal(measured.contextLost, false);
    assert.equal(measured.river.reflectionPasses, quality === 'review' ? 1 : 0);
    const metrics = Object.fromEntries(metricFields.map((key) => [key, measured[key]]));
    trials.push({ id, quality, repeat, ...metrics, passes: measured.river.reflectionPasses,
      reflectionTarget: measured.river.reflectionTarget, reflectionBytes: measured.river.reflectionBytes,
      renderer: measured.gpu, handscroll: measured.handscroll,
      population: measured.population.visibleCount, pose: measured.pose, support: measured.support.supportId });
  }
  const cdp = await browser.newBrowserCDPSession();
  const info = await cdp.send('SystemInfo.getInfo');
  await cdp.detach();
  return { cpu: cpus()[0]?.model, os: release(), gpu: info.gpu.devices, sampleMs, repetitions: 2, trials };
}

try {
  await mkdir(options.output, { recursive: true });
  const browser = await chromium.launch({ channel: options.browser, headless: !options.headed });
  try {
    const page = await browser.newPage({ viewport, deviceScaleFactor: 1, reducedMotion: 'reduce' });
    const errors = [];
    const requested = new Set();
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
    page.on('response', (response) => { if (response.status() >= 400) errors.push(response.url() + ' ' + response.status()); });
    page.on('request', (request) => requested.add(new URL(request.url()).pathname));
    try {
      const canonical = await openReview(page);
      const report = { channel: options.browser, version: browser.version(), viewport, dpr: 1, headed: Boolean(options.headed),
        mode: options.mode, render: await verifyRender(page, canonical),
        firstRenderMs: canonical.firstRenderMs, firstSubmitMs: canonical.firstSubmitMs, assetReadyMs: canonical.assetReadyMs };
      report.result = options.mode === 'smoke' ? await smoke(page, canonical)
        : options.mode === 'captures' ? await captures(page, browser)
          : options.mode === 'comparison' ? await phase11cComparison(page, browser)
            : options.mode === 'session' ? await phase11cSession(page, canonical)
          : options.mode === 'measure' ? await measurements(page, browser) : [];
      if (options.mode === 'walk') {
        for (const dir of options.direction === 'both' ? ['forward', 'reverse'] : [options.direction]) {
          report.result.push(await traversal(page, dir, canonical));
        }
      }
      report.transfer = await page.evaluate(() => ({ navigation: performance.getEntriesByType('navigation')
        .map(({ transferSize, encodedBodySize, duration }) => ({ transferSize, encodedBodySize, duration })),
      resources: performance.getEntriesByType('resource').map(({ name, transferSize, encodedBodySize }) =>
        ({ path: new URL(name).pathname, transferSize, encodedBodySize })) }));
      assert([...requested].some((path) => path.endsWith('/handscroll-layout.js')));
      if (options.mode !== 'session') {
        verifyQingmingAssets([...requested]);
      }
      assert.deepEqual(errors, []);
      report.errors = errors;
      report.contextLost = (await state(page)).contextLost;
      assert.equal(report.contextLost, false);
      await writeFile(join(options.output, options.browser + '-' + options.mode + '.json'), JSON.stringify(report, null, 2) + '\n');
      console.log(options.browser, browser.version(), options.mode, 'passed');
    } catch (error) {
      const current = await state(page).catch(() => null);
      await writeFile(join(options.output, options.browser + '-' + options.mode + '-failure.json'),
        JSON.stringify({ message: error.stack, current, errors }, null, 2) + '\n');
      throw error;
    }
  } finally {
    await browser.close();
  }
} finally {
  await new Promise((resolve) => site.server.close(resolve));
}
