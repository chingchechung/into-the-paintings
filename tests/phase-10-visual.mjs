import assert from 'node:assert/strict';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { cpus, release } from 'node:os';
import { parseArgs } from 'node:util';
import { chromium } from 'playwright-core';
import { serveSite } from '../scripts/serve.mjs';
import { bankPose, recommendedPrototype } from '../src/worlds/qingming-riverside/visual-prototype.js';

const { values: options } = parseArgs({ options: {
  root: { type: 'string' }, output: { type: 'string' }, browser: { type: 'string', default: 'chrome' },
  headed: { type: 'boolean' }, measure: { type: 'boolean' }, repetitions: { type: 'string', default: '3' },
  seconds: { type: 'string', default: '8' }, 'long-seconds': { type: 'string', default: '30' },
  refinement: { type: 'boolean' },
} });
assert(options.root && options.output, 'Supply the isolated site and output paths.');
assert(['chrome', 'msedge'].includes(options.browser));
const milliseconds = Number(options.seconds) * 1000;
const longMilliseconds = Number(options['long-seconds']) * 1000;
const repetitions = Number(options.repetitions);
assert(Number.isInteger(repetitions) && repetitions > 0 && milliseconds >= 500 && longMilliseconds >= milliseconds);
await mkdir(options.output, { recursive: true });
const site = await serveSite({ root: options.root, port: 0, mount: '/course/digital-electronics/into-the-paintings/', quiet: true });
const entry = site.url + '?painting=qingming-riverside';
const desktop = { width: 1920, height: 1080 };
const paintingFrame = { width: 1250, height: 1000 };
const walkView = bankPose(-30, 22.2, [0, 3.2, 0]);
const approach = bankPose(-7.4, 24.3, [0, 4.1, 10.3]);
const market = bankPose(-15.4, 22.1, [-13.2, 2.9, 29.6]);
const oblique = bankPose(-41, 16, [2, 3.1, -.6]);
const lowBank = bankPose(-18.5, 15.6, [1, 1.8, -1.5]);
const boatClose = bankPose(-8.5, 14.55, [-6.0, 1.75, 3.0]);
const audience = bankPose(-8.6, 22.7, [-1.5, 3.4, -2.4]);
const comparisonPrototype = options.refinement ? recommendedPrototype
  : { ...recommendedPrototype, style: 'l1', water: 'a' };
const state = (page) => page.evaluate(() => window.__skyReview.state());
const frames = (page) => page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));

async function setControl(page, id, value) {
  await page.locator('#' + id).evaluate((control, value) => {
    if (typeof value === 'boolean') control.checked = value;
    else control.value = value;
    control.dispatchEvent(new Event('change', { bubbles: true }));
  }, value);
}

async function configure(page, { pose, time = recommendedPrototype.time, quality = 'review', capture = true,
  motion = false, walking = false, ...values }) {
  await setControl(page, 'quality', quality);
  await page.evaluate(({ pose, time, capture, motion, walking, values }) => {
    const review = window.__skyReview;
    review.setPrototype({ ...values });
    review.setTime(time);
    review.setCapture(capture);
    if (motion) review.setEnvironmentMotion(true);
    if (walking) {
      review.stepCamera(.05, 1);
      review.stepCamera(2);
      review.resumeCamera();
    }
    if (pose) review.setPose(pose);
  }, { pose, time, capture, motion, walking, values });
  await frames(page);
}

const captures = [];
async function capture(page, label, values = {}, viewport = paintingFrame) {
  await page.setViewportSize(viewport);
  await setControl(page, 'composition', viewport === paintingFrame);
  await configure(page, { ...comparisonPrototype, ...values });
  await captureCurrent(page, label, viewport);
}

async function captureCurrent(page, label, viewport) {
  const current = await state(page);
  const path = label + '.jpg';
  await page.screenshot({ path: join(options.output, path), quality: 88, type: 'jpeg' });
  captures.push({ label, path, viewport, ...current });
}

async function captureRefinement(page) {
  await capture(page, 'canonical-l2-water-b-1250');
  await capture(page, 'canonical-l2-water-b-1920', {}, desktop);
  await capture(page, 'near-bank-l2-water-b', { pose: walkView, walking: true }, desktop);
  await capture(page, 'market-l2-water-b', { pose: market }, desktop);
  await capture(page, 'cargo-approaching-l2-water-b', { camera: 'c1', time: 6 }, desktop);
  await capture(page, 'cargo-at-arch-l2-water-b', { camera: 'c1', time: 15.2 }, desktop);
  await capture(page, 'review-l2-water-b', { capture: false }, desktop);
  await capture(page, 'low-l2-water-a', { quality: 'low', capture: false }, desktop);
  await configure(page, { ...comparisonPrototype, capture: false });
  await page.locator('#clean').click();
  await page.locator('#show-controls').waitFor({ state: 'visible' });
  await captureCurrent(page, 'clean-view', desktop);
  assert(captures.every(({ prototype, river, quality, contextLost }) => {
    return prototype.style === 'l2' && prototype.water === 'b' && !contextLost
      && river.actualMode === (quality === 'low' ? 'a' : 'b') && river.reflectionPasses === (quality === 'low' ? 0 : 1);
  }));
  const views = await Promise.all(['review-l2-water-b', 'low-l2-water-a'].map(async (name) =>
    (await readFile(join(options.output, name + '.jpg'))).toString('base64')));
  const pair = await page.evaluate(async (views) => {
    const images = await Promise.all(views.map(async (src) => {
      const img = new Image();
      img.src = 'data:image/jpeg;base64,' + src;
      await img.decode();
      return img;
    }));
    const canvas = document.createElement('canvas');
    canvas.width = 1920;
    canvas.height = 576;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#111720';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.font = '20px system-ui';
    ctx.fillStyle = '#fff';
    ctx.fillText('L2 · Review · Water B', 18, 25);
    ctx.fillText('L2 · Low · Water A', 978, 25);
    images.forEach((img, index) => ctx.drawImage(img, index * 960, 36, 960, 540));
    return canvas.toDataURL('image/jpeg', .9).split(',')[1];
  }, views);
  await writeFile(join(options.output, 'review-low-comparison.jpg'), Buffer.from(pair, 'base64'));
}

function look([x, y, z], [targetX, targetY, targetZ]) {
  return { position: [x, y, z], yaw: Math.atan2(x - targetX, z - targetZ),
    pitch: Math.atan2(targetY - y, Math.hypot(x - targetX, z - targetZ)) };
}

async function captureSuite(page) {
  for (const camera of ['c1', 'c2', 'c3']) await capture(page, 'composition-' + camera, { camera });
  await capture(page, 'composition-c2-44-degrees', { fov: 44 });
  await capture(page, 'composition-c2-56-degrees', { fov: 56 });
  await capture(page, 'canonical-desktop', {}, desktop);
  await capture(page, 'near-bank-walking', { pose: walkView, fov: 56 }, desktop);
  await capture(page, 'bridge-approach', { pose: approach, fov: 56 }, desktop);
  await capture(page, 'market-close', { pose: market }, desktop);
  await capture(page, 'oblique-river', { pose: oblique, fov: 56 }, desktop);
  for (const style of ['l1', 'l2']) {
    await capture(page, 'daylight-canonical-' + style, { style });
    await capture(page, 'daylight-walking-' + style, { style, pose: walkView }, desktop);
    await capture(page, 'material-close-' + style, { style, pose: market }, desktop);
  }
  for (const water of ['a', 'b']) {
    await capture(page, 'water-canonical-' + water, { water });
    await capture(page, 'water-low-bank-' + water, { water, pose: lowBank }, desktop);
    await capture(page, 'water-oblique-' + water, { water, pose: oblique }, desktop);
    await capture(page, 'water-approach-' + water, { water, pose: approach }, desktop);
  }
  await capture(page, 'cargo-at-the-arch', { water: 'a', camera: 'c1', time: 15.2 }, desktop);
  await capture(page, 'boatman-close', { pose: boatClose, time: 11, fov: 44 }, desktop);
  for (const population of ['sparse', 'medium', 'dense']) {
    await capture(page, 'population-' + population, { population, pose: audience, fov: 56 }, desktop);
  }
  const { subjects } = (await state(page)).population;
  for (const key of ['pedestrian', 'vendor', 'porter']) {
    const { x, y, z, heading } = subjects[key];
    const position = [x + 3.6 * Math.sin(heading + .6), y + 1.59, z + 3.6 * Math.cos(heading + .6)];
    await capture(page, 'character-' + key, { pose: look(position, [x, y + 1.05, z]), fov: 44, population: 'dense' });
  }
  await capture(page, 'integrated-review', { capture: false }, desktop);
  await capture(page, 'integrated-low', { quality: 'low', capture: false }, desktop);
  await configure(page, { ...comparisonPrototype, capture: false });
  await page.locator('#clean').click();
  await page.locator('#show-controls').waitFor({ state: 'visible' });
  await page.screenshot({ path: join(options.output, 'clean-view.jpg'), quality: 88, type: 'jpeg' });
  await page.locator('#show-controls').click();
  await page.locator('#learning > summary').click();
  await page.locator('#learning-demo > summary').click();
  await page.locator('[data-demo="five"]').click();
  await page.evaluate(() => {
    const review = window.__skyReview;
    const { x, y, z, supportId } = review.state().markers.anchors[0];
    const pose = { position: [x, y + 1.66, z + 2], yaw: 0, pitch: -.08 };
    if (supportId) review.setGroundedPose({ ...pose, supportId });
    else review.setPose(pose);
    review.stepCamera(.05, 1);
    review.stepCamera(2);
    review.resumeCamera();
  });
  await page.locator('#question-prompt').click();
  await page.locator('#question-dialog[open]').waitFor({ state: 'visible' });
  await page.screenshot({ path: join(options.output, 'temporary-question.jpg'), quality: 88, type: 'jpeg' });
}

async function measureSuite(page) {
  const cases = [];
  if (options.refinement) {
    cases.push(
      { id: 'l2-review-b', quality: 'review', duration: milliseconds },
      { id: 'l2-low-a', quality: 'low', duration: milliseconds },
    );
  } else {
    for (const population of ['sparse', 'medium', 'dense']) {
      for (const water of ['a', 'b']) cases.push({
        id: population + '-' + water, population, water,
        duration: population === 'medium' ? longMilliseconds : milliseconds,
      });
    }
    cases.push(
      { id: 'integrated-low', quality: 'low', duration: milliseconds },
      { id: 'integrated-in-motion', motion: true, duration: milliseconds },
      { id: 'individual-medium', technique: 'individual', duration: milliseconds },
    );
  }
  const results = [];
  for (let repeat = 0; repeat < repetitions; repeat += 1) {
    for (const { id, duration, ...values } of options.refinement && repeat % 2 ? cases.toReversed() : cases) {
      await configure(page, { ...comparisonPrototype, ...values });
      await page.waitForTimeout(750);
      const sample = await page.evaluate((time) => window.__skyReview.measure(time), duration);
      assert(sample.samples > 0 && !sample.contextLost);
      if (options.refinement) {
        const review = values.quality === 'review';
        assert.equal(sample.prototype.style, 'l2');
        assert.equal(sample.river.mode, 'b');
        assert.equal(sample.river.actualMode, review ? 'b' : 'a');
        assert.equal(sample.river.reflectionPasses, review ? 1 : 0);
        assert.equal(sample.river.reflectionTarget === null, !review);
      }
      results.push({ id, repeat: repeat + 1, ...sample });
      console.log(id, repeat + 1, sample.samples, sample.medianMs, sample.gpuMedianMs, sample.drawCallMedian);
      await writeFile(join(options.output, 'measurements.json'), JSON.stringify(results, null, 2) + '\n');
    }
  }
}

let browser;
try {
  browser = await chromium.launch({ channel: options.browser, headless: !options.headed, args: [
    '--no-proxy-server', '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost, EXCLUDE 127.0.0.1',
  ] });
  const context = await browser.newContext({ viewport: options.measure ? desktop : paintingFrame,
    deviceScaleFactor: 1, reducedMotion: options.measure ? 'no-preference' : 'reduce' });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
  await page.goto(entry + '&review=1&environment-motion=off');
  await page.locator('#stage[data-ready=true]').waitFor({ timeout: 25000 });
  await page.waitForFunction(() => window.__skyReview.state().learning.listStatus === 'empty');
  await frames(page);
  const cold = await page.evaluate(() => {
    const entries = [performance.getEntriesByType('navigation')[0], ...performance.getEntriesByType('resource')];
    return { requests: entries.map(({ name }) => new URL(name).pathname),
      encodedBytes: entries.reduce((sum, entry) => sum + entry.encodedBodySize, 0),
      transferBytes: entries.reduce((sum, entry) => sum + entry.transferSize, 0) };
  });
  const session = await browser.newBrowserCDPSession();
  const { gpu } = await session.send('SystemInfo.getInfo');
  await session.detach();
  const initial = await state(page);
  const environment = { browser: browser.version(), channel: options.browser, os: release(),
    cpu: cpus()[0]?.model, node: process.version, headed: Boolean(options.headed), gpu: gpu.devices, cold, initial };
  await writeFile(join(options.output, 'environment.json'), JSON.stringify(environment, null, 2) + '\n');
  if (options.measure) await measureSuite(page);
  else {
    await (options.refinement ? captureRefinement(page) : captureSuite(page));
    await writeFile(join(options.output, 'capture-inventory.json'), JSON.stringify(captures, null, 2) + '\n');
  }
  assert.deepEqual(errors, []);
  await writeFile(join(options.output, 'environment.json'),
    JSON.stringify({ ...environment, pageAndConsoleErrors: errors, contextLost: (await state(page)).contextLost }, null, 2) + '\n');
  console.log(options.browser, browser.version(), options.measure ? 'measurement matrix complete' : 'captures complete');
} finally {
  await browser?.close();
  await new Promise((done) => site.server.close(done));
}
