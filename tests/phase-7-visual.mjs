import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { chromium } from 'playwright-core';
import { serveSite } from '../scripts/serve.mjs';
import { demoAssignments } from '../src/education/demo.js';
import { markerAnchors } from '../src/education/markers.js';
import { PLAYER } from '../src/world/config.js';
import { groundY } from '../src/world/terrain.js';

const { values: options } = parseArgs({ options: {
  baseline: { type: 'string' }, candidate: { type: 'string' }, output: { type: 'string', default: '.review-output/phase-7/visual' },
  browser: { type: 'string', default: 'chrome' },
} });
assert(options.baseline && options.candidate, 'Supply the two built static roots');
const output = resolve(options.output);
const mount = '/course/digital-electronics/into-the-paintings/';
const viewport = { width: 1920, height: 1080 };
const fixed = { width: 1250, height: 1000 };
const video = 'https://www.youtube.com/watch?v=aB3dE5fG7hI';
const fixtures = Object.fromEntries([['S01', demoAssignments.four], ['S02', demoAssignments.five]].map(([unitId, demo]) => [unitId, {
  ...demo, unitId, title: `Synthetic visual check ${unitId}`, googleFormUrl: 'https://forms.gle/RCVisualFixture',
  questions: demo.questions.map((item) => ({ ...item, questionVideoUrl: video, explanationVideoUrl: video })),
}]));
const manifest = { schemaVersion: 1, units: Object.values(fixtures).map(({ unitId, title }) => ({ unitId, title, file: `${unitId}.json` })) };
const current = (page) => page.evaluate(() => window.__skyReview.state());
const frames = (page) => page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));

function lookAt(x, z, targetX, targetZ, height) {
  const eye = groundY(x, z) + PLAYER.eyeHeight;
  const dx = targetX - x;
  const dz = targetZ - z;
  return { position: [x, eye, z], yaw: Math.atan2(-dx, -dz), pitch: Math.atan2(groundY(targetX, targetZ) + height - eye, Math.hypot(dx, dz)) };
}

async function toggle(page, name, value) {
  await page.locator(`#${name}`).evaluate((node, value) => {
    if (typeof value === 'boolean') node.checked = value;
    else node.value = value;
    node.dispatchEvent(new Event('change', { bubbles: true }));
  }, value);
}

async function position(page, view, pose) {
  await page.evaluate(({ view, pose }) => {
    window.__skyReview.setView(view);
    if (pose) window.__skyReview.setPose(pose);
  }, { view, pose });
}

async function near(page, id) {
  const { x, z } = markerAnchors.find((item) => item.id === id);
  await position(page, 'path', lookAt(x, z + 2.55, x, z, 1));
  await page.waitForFunction((id) => window.__skyReview.state().markers.nearestId === id, id);
}

async function start(page, id, replace = false) {
  await page.locator('#learning').evaluate((node) => { node.open = true; });
  await page.locator('#assignment-select').selectOption(id);
  await page.locator('#assignment-start').click();
  if (replace) await page.getByRole('button', { name: 'Replace attempt', exact: true }).click();
  await page.waitForFunction((id) => window.__skyReview.state().learning.unitId === id, id);
  await page.locator('#learning').evaluate((node) => { node.open = false; });
}

async function open(page, id) {
  await near(page, id);
  await page.locator('#world').focus();
  await page.keyboard.press('x');
  assert.equal((await current(page)).learning.questionId, id);
}

async function dismiss(page) {
  await page.locator('#question-close').click();
  await page.waitForFunction(() => !window.__skyReview.state().learning.modalOpen);
}

async function complete(page, unit, last) {
  const questions = [...unit.questions.filter(({ id }) => id !== last), unit.questions.find(({ id }) => id === last)];
  for (const { id, correctOption, correctOptions } of questions) {
    await open(page, id);
    await page.locator(`#question-options input[value="${correctOption ?? correctOptions[0]}"]`).check();
    await page.locator('#question-submit').click();
    if (id !== last) await dismiss(page);
  }
  assert.equal(await page.locator('#question-form').getAttribute('href'), unit.googleFormUrl);
}

async function collect(browser, site) {
  const context = await browser.newContext({ viewport, deviceScaleFactor: 1, reducedMotion: 'reduce', serviceWorkers: 'block' });
  const page = await context.newPage();
  const errors = [];
  const captures = new Map();
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
  try {
    const own = new URL(site).origin;
    await context.route('**/*', (route) => {
      const request = new URL(route.request().url());
      if (request.origin !== own || !request.pathname.startsWith(mount)) {
        errors.push(`Unexpected network origin ${request.origin}`);
        return route.abort();
      }
      const file = request.pathname.slice(mount.length);
      if (file === 'assignments/manifest.json') return route.fulfill({ json: manifest });
      const unit = /^assignments\/(S0[12])\.json$/.exec(file)?.[1];
      return unit ? route.fulfill({ json: fixtures[unit] }) : route.continue();
    });
    await page.goto(`${site}?review=1&motion=off&environment-motion=off`);
    await page.waitForFunction(() => {
      const state = window.__skyReview?.state();
      return state?.architectureReadyMs && state.environment.readyMs && state.learning.listStatus === 'ready';
    });
    await page.evaluate(() => {
      window.__skyReview.setTime(8);
      window.__skyReview.setEnvironmentTime(0);
      window.__skyReview.setCapture(true);
    });
    const capture = async (name, scene = true) => {
      await frames(page);
      const { pose, fov, aspect, res, pixelRatio, mode, skyArt, quality, cameraMode, backend, contextLost, learning, markers } = await current(page);
      assert.equal(contextLost, false);
      assert.equal(backend, 'WebGL 2');
      captures.set(name, { settings: { pose, fov, aspect, res, pixelRatio, mode, skyArt, quality, cameraMode, backend,
        unit: learning.unitId, modeLearning: learning.mode, passes: learning.passedCount, question: learning.questionId,
        visibleIds: markers.visibleIds, completedIds: markers.completedIds },
      png: scene ? await page.locator('#world').screenshot() : await page.screenshot() });
    };
    await page.setViewportSize(fixed);
    await toggle(page, 'composition', true);
    await capture('painting-1250');
    await toggle(page, 'composition', false);
    await page.setViewportSize(viewport);
    await capture('painting-1920');
    await position(page, 'path');
    await capture('downhill');
    for (const view of ['entry', 'left', 'right', 'cross1', 'cross2', 'rear', 'zenith']) {
      await position(page, view);
      await capture(view);
    }
    const closeViews = [
      ['foreground-cypress', lookAt(2, 75, -5.2, 69.7, 5.5)],
      ['church-entrance', lookAt(12.6, -50.7, 12, -57, 2.35)],
      ['detailed-house', lookAt(-20.8, -42.5, -26.25, -40.5, 2.3)],
      ['simplified-house', lookAt(-21.9, -70.05, -26.9, -69.4, 1.8)],
      ['olive-grove', lookAt(-13, 81, -19, 76, 1.7)],
    ];
    for (const [name, pose] of closeViews) {
      await position(page, 'path', pose);
      await capture(name);
    }
    await toggle(page, 'quality', 'low');
    await position(page, 'canonical');
    await capture('painting-1920-low');
    await position(page, 'path', closeViews[1][1]);
    await capture('church-entrance-low');
    await toggle(page, 'quality', 'review');

    await page.evaluate(() => window.__skyReview.setCapture(false));
    await start(page, 'S01');
    await open(page, 'Q02');
    await capture('question-dialog', false);
    await dismiss(page);
    await page.evaluate(() => window.__skyReview.setCapture(true));
    for (const id of ['Q01', 'Q02', 'Q03', 'Q04']) {
      await near(page, id);
      await capture(`${id.toLowerCase()}-pending`);
    }
    await page.evaluate(() => window.__skyReview.setCapture(false));
    await complete(page, fixtures.S01, 'Q02');
    await capture('four-complete-form', false);
    await dismiss(page);
    await page.evaluate(() => window.__skyReview.setCapture(true));
    await near(page, 'Q01');
    await capture('q01-passed');
    await toggle(page, 'quality', 'low');
    await capture('q01-passed-low');
    await toggle(page, 'quality', 'review');
    await page.evaluate(() => window.__skyReview.setCapture(false));
    await start(page, 'S02', true);
    await near(page, 'Q05');
    await capture('q05-pending');
    await complete(page, fixtures.S02, 'Q01');
    await capture('five-complete-form', false);
    await dismiss(page);
    await toggle(page, 'learning-mode', 'art');
    await capture('pure-art', false);
    assert.deepEqual(errors, []);
    return captures;
  } finally { await context.close(); }
}

async function compare(page, pair) {
  return page.evaluate(async ([before, after]) => {
    const pictures = await Promise.all([before, after].map(async (png) => {
      const image = new Image();
      image.src = `data:image/png;base64,${png}`;
      await image.decode();
      return image;
    }));
    const [a, b] = pictures;
    const width = a.width;
    const height = a.height;
    if (b.width !== width || b.height !== height) throw new Error('Frame sizes differ');
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d', { willReadFrequently: true });
    canvas.width = width;
    canvas.height = height;
    context.drawImage(a, 0, 0);
    const reference = context.getImageData(0, 0, width, height).data;
    context.drawImage(b, 0, 0);
    const candidate = context.getImageData(0, 0, width, height).data;
    let changed = 0;
    let large = 0;
    let maximum = 0;
    for (let i = 0; i < reference.length; i += 4) {
      const difference = Math.max(Math.abs(reference[i] - candidate[i]),
        Math.abs(reference[i + 1] - candidate[i + 1]), Math.abs(reference[i + 2] - candidate[i + 2]));
      if (difference) changed += 1;
      if (difference > 8) large += 1;
      maximum = Math.max(maximum, difference);
    }
    const displayWidth = Math.min(width, 1120);
    const displayHeight = Math.round(displayWidth * height / width);
    canvas.width = displayWidth * 2;
    canvas.height = displayHeight;
    context.drawImage(a, 0, 0, displayWidth, displayHeight);
    context.drawImage(b, displayWidth, 0, displayWidth, displayHeight);
    return { width, height, changed, large, maximum, pair: canvas.toDataURL('image/jpeg', .88).split(',')[1] };
  }, pair.map((frame) => frame.toString('base64')));
}

await mkdir(output, { recursive: true });
const baseline = await serveSite({ port: 0, mount, root: resolve(options.baseline) });
const candidate = await serveSite({ port: 0, mount, root: resolve(options.candidate) });
try {
  const browser = await chromium.launch({ channel: options.browser, args: ['--no-proxy-server',
    '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost, EXCLUDE 127.0.0.1'] });
  try {
    const before = await collect(browser, baseline.url);
    const after = await collect(browser, candidate.url);
    assert.deepEqual([...before.keys()], [...after.keys()]);
    const page = await browser.newPage();
    const cases = {};
    for (const [name, result] of after) {
      const original = before.get(name);
      assert.deepEqual(result.settings, original.settings, `${name} view settings`);
      const { pair, ...difference } = await compare(page, [original.png, result.png]);
      cases[name] = { ...difference, ...result.settings };
      await writeFile(join(output, `${name}.jpg`), Buffer.from(pair, 'base64'));
    }
    await writeFile(join(output, 'comparison.json'), `${JSON.stringify({ browser: browser.version(), capturedAt: new Date().toISOString(),
      skySeconds: 8, environmentSeconds: 0, motionPreference: 'reduce', cases }, null, 2)}\n`);
    for (const [name, { width, height, large }] of Object.entries(cases)) {
      assert(large / (width * height) < .001, `${name} has ${large} pixels above an 8-level channel difference`);
    }
    console.log(`Compared ${Object.keys(cases).length} rendered pairs at matched settings`);
  } finally { await browser.close(); }
} finally {
  await Promise.all([baseline, candidate].map(({ server }) => new Promise((done) => server.close(done))));
}
