import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { chromium } from 'playwright-core';
import { serveSite } from '../scripts/serve.mjs';
import { demoAssignments } from '../src/education/demo.js';
import { markerAnchors } from '../src/education/markers.js';
import { PLAYER } from '../src/world/config.js';
import { groundY } from '../src/world/terrain.js';
import { markerWalkRoutes } from './marker-route.mjs';

const { values: options } = parseArgs({ options: {
  root: { type: 'string', default: 'dist' }, output: { type: 'string', default: '.review-output/phase-6' },
  browser: { type: 'string' }, capture: { type: 'boolean' }, 'painting-baseline': { type: 'string', multiple: true },
} });
const mount = '/course/digital-electronics/into-the-paintings/';
const output = resolve(options.output);
const root = resolve(options.root);
const channels = options.browser ? [options.browser] : ['chrome', 'msedge'];
const videoURL = 'https://www.youtube.com/watch?v=aB3dE5fG7hI';
const explanationURL = 'https://www.youtube.com/watch?v=mN4pQ6rS8tU';
const formURL = 'https://docs.google.com/forms/d/e/AbcUnit619/viewform';

function published(demo, unitId, title) {
  const unit = structuredClone(demo);
  Object.assign(unit, { unitId, title, googleFormUrl: formURL });
  for (const question of unit.questions) Object.assign(question, { questionVideoUrl: videoURL, explanationVideoUrl: explanationURL });
  unit.questions[0].prompt = `  ${unit.questions[0].prompt}  `;
  unit.questions[1].prompt = `  測試內容 <img data-test-html="unsafe">\n${unit.questions[1].prompt}  `;
  return unit;
}
const v1 = published(demoAssignments.four, 'S01', 'Synthetic 四題 ');
const v2 = published(demoAssignments.five, 'S02', 'Synthetic 五題');
const broken = published(demoAssignments.four, 'S03', 'Different title');
const allowlist = { schemaVersion: 1, units: [v1, v2, broken].map(({ unitId, title }) =>
  ({ unitId, title: unitId === 'S03' ? 'Synthetic title mismatch' : title.trim(), file: `${unitId}.json` })) };

const state = (page) => page.evaluate(() => window.__skyReview.state());
const frames = (page) => page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
const id = (page, name) => page.locator(`#${name}`);
const providerURLs = new Set([videoURL, explanationURL, formURL]);

async function open(browser, url, backend, { viewport = { width: 1600, height: 960 }, painting = false } = {}) {
  const context = await browser.newContext({ viewport, deviceScaleFactor: 1, serviceWorkers: 'block' });
  const page = await context.newPage();
  page.setDefaultTimeout(12000);
  const errors = [];
  const requests = [];
  const providers = [];
  const fixtureRequests = [];
  const units = { S01: v1, S02: v2, S03: broken };
  const fixtures = { manifest: null, heldUnit: null };
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (entry) => { if (entry.type() === 'error') errors.push(entry.text()); });
  await context.route('**/*', async (route) => {
    const request = route.request();
    const target = new URL(request.url());
    if (target.origin !== new URL(url).origin) {
      errors.push(`Unexpected external request: ${target.href}`);
      return route.abort();
    }
    const destination = target.searchParams.get('test-provider');
    if (destination !== null && providerURLs.has(destination)) {
      fixtureRequests.push({ url: destination, headers: request.headers() });
      return route.fulfill({ contentType: 'text/html', body: '<title>Intercepted synthetic provider</title><p>Test destination only.</p>' });
    }
    requests.push(target.pathname);
    assert(target.pathname.startsWith(mount));
    const file = target.pathname.slice(mount.length);
    if (file === 'assignments/manifest.json' && fixtures.manifest !== null) return route.fulfill({ json: fixtures.manifest });
    const unit = /^assignments\/(S\d\d)\.json$/.exec(file)?.[1];
    if (unit && Object.hasOwn(units, unit)) {
      if (fixtures.heldUnit?.id === unit) await fixtures.heldUnit.wait;
      return route.fulfill({ json: units[unit] }).catch(() => {});
    }
    return route.continue();
  });
  const query = new URLSearchParams({ review: '1', motion: 'off', 'environment-motion': 'off' });
  if (painting) query.set('frame', 'painting');
  if (backend) query.set('backend', backend);
  assert((await page.goto(`${url}?${query}`)).ok());
  await page.waitForFunction(() => window.__skyReview?.state().architectureReadyMs && window.__skyReview.state().environment.readyMs);
  await page.evaluate(() => window.__skyReview.setTime(8));
  return { context, page, errors, providers, fixtureRequests, requests, fixtures };
}

async function panel(page) {
  if (!await id(page, 'learning').evaluate((node) => node.open)) await page.locator('#learning > summary').click();
}

async function settings(page) {
  if (!await id(page, 'settings').evaluate((node) => node.open)) await page.locator('#settings > summary').click();
}

async function walk(page, ms = 160) {
  await id(page, 'world').focus();
  await page.keyboard.down('w');
  await page.waitForTimeout(ms);
  await page.keyboard.up('w');
  await frames(page);
}

async function near(page, which, hidePanel = true) {
  const anchor = markerAnchors.find(({ id }) => id === which);
  const z = anchor.z + 2.05;
  const pose = { position: [anchor.x, groundY(anchor.x, z) + PLAYER.eyeHeight, z], yaw: 0, pitch: .38 };
  await page.evaluate(({ pose, hidePanel }) => {
    if (hidePanel) document.getElementById('learning').open = false;
    window.__skyReview.setView('path');
    window.__skyReview.setPose(pose);
  }, { pose, hidePanel });
  await page.waitForFunction((value) => window.__skyReview.state().markers.nearestId === value, which);
  await id(page, 'world').focus();
}

async function travel(page, path, shift = false) {
  return page.evaluate(({ path, speed, shift }) => {
    const review = window.__skyReview;
    let maximumError = 0;
    for (const [x, z] of path) {
      const [fromX, , fromZ] = review.state().pose.position;
      const dx = x - fromX, dz = z - fromZ;
      const distance = Math.hypot(dx, dz);
      if (distance > .0001) {
        review.orient(Math.atan2(-dx, -dz), 0);
        const steps = Math.ceil(distance / (speed / 60));
        for (let step = 0; step < steps; step += 1) review.walk(distance / speed / steps, 1, 0, shift);
      }
      const [endX, , endZ] = review.state().pose.position;
      maximumError = Math.max(maximumError, Math.hypot(x - endX, z - endZ));
    }
    return maximumError;
  }, { path, shift, speed: PLAYER.walkSpeed * (shift ? PLAYER.sprintMultiplier : 1) });
}

async function answer(page, letter) {
  await page.locator(`#question-options input[value="${letter}"]`).check();
  await id(page, 'question-submit').click();
}

async function dismissQuestion(page) {
  await id(page, 'question-close').click();
  await page.waitForFunction(() => !window.__skyReview.state().learning.questionId);
}

async function clickProvider(page, session, link, expected, { sound = false, keyboard = false } = {}) {
  const before = page.url();
  const anchor = id(page, link);
  assert.equal(await anchor.getAttribute('href'), expected);
  assert.equal(await anchor.getAttribute('target'), '_blank');
  assert.equal(await anchor.getAttribute('rel'), 'noopener noreferrer');
  assert.equal(await anchor.getAttribute('referrerpolicy'), 'no-referrer');
  // Substitute a loopback destination only in the harness. This preserves the
  // native link's target, opener and referrer behavior without depending on a
  // popup's first external request being intercepted before DNS resolution.
  const local = new URL('assignments/manifest.json', before);
  local.searchParams.set('test-provider', expected);
  await anchor.evaluate((node, url) => node.addEventListener('click', () => { node.href = url; }, { once: true }), local.href);
  const [popup] = await Promise.all([session.context.waitForEvent('page'), keyboard ? anchor.press('Enter') : anchor.click()]);
  try {
    await popup.waitForLoadState();
    assert.equal(popup.url(), local.href);
    assert.deepEqual(await popup.evaluate(() => [window.opener === null, document.referrer]), [true, '']);
    assert.equal(page.url(), before);
    session.providers.push(expected);
    if (sound) {
      const native = await page.evaluate(() => document.hidden);
      if (!native) await page.evaluate(() => {
        Object.defineProperty(document, 'hidden', { configurable: true, value: true });
        document.dispatchEvent(new Event('visibilitychange'));
      });
      await page.waitForFunction(() => !window.__skyReview.state().audio.playing, null, { polling: 40 });
      await popup.close();
      await page.bringToFront();
      if (!native) await page.evaluate(() => {
        delete document.hidden;
        document.dispatchEvent(new Event('visibilitychange'));
      });
      await page.waitForFunction(() => window.__skyReview.state().audio.playing);
      assert.equal((await state(page)).audio.ambienceSources, 1);
      return native ? 'native' : 'intercepted tab with controlled visibility';
    }
  } finally {
    if (!popup.isClosed()) await popup.close();
    await anchor.evaluate((node, url) => { node.href = url; }, expected);
  }
}

async function workflow(session, capture) {
  const { page, fixtures, providers, requests } = session;
  const shot = async (name) => {
    if (!capture) return;
    await frames(page);
    await page.screenshot({ path: join(output, `${name}.jpg`), type: 'jpeg', quality: 87 });
  };
  await page.waitForFunction(() => window.__skyReview.state().learning.listStatus === 'empty');
  assert.deepEqual((await state(page)).markers.visibleIds, []);
  assert(await id(page, 'assignment-start').isDisabled());
  await panel(page);
  await shot('empty-manifest');
  await id(page, 'learning-mode').selectOption('art');
  await walk(page);
  assert.equal((await state(page)).learning.mode, 'art');
  assert.notEqual((await state(page)).cameraMode, 'PAINTING_VIEW');
  assert.deepEqual((await state(page)).markers.visibleIds, []);
  await shot('pure-art');
  await id(page, 'learning-mode').selectOption('practice');
  await id(page, 'restore').click();
  fixtures.manifest = allowlist;
  await id(page, 'assignment-refresh').click();
  await page.waitForFunction(() => window.__skyReview.state().learning.availableUnits === 3);
  await shot('assignment-selector');
  await id(page, 'assignment-select').selectOption('S01');
  await id(page, 'assignment-start').click();
  await page.waitForFunction(() => window.__skyReview.state().learning.unitId === 'S01');
  assert.deepEqual((await state(page)).markers.visibleIds, []);
  assert.equal((await state(page)).fov, 49.5);
  await shot('painting-no-markers');

  await settings(page);
  await id(page, 'sound').check();
  await page.waitForFunction(() => window.__skyReview.state().audio.playing);
  await page.evaluate(() => { document.getElementById('learning').open = false; document.getElementById('settings').open = false; });
  await walk(page);
  assert.deepEqual((await state(page)).markers.circles.visibleIds, ['Q01', 'Q02', 'Q03', 'Q04']);
  assert(!(await id(page, 'question-prompt').isVisible()));
  assert(await travel(page, markerWalkRoutes[0].points) < .12);
  await id(page, 'question-prompt').waitFor({ state: 'visible' });
  await id(page, 'world').focus();
  await page.keyboard.down('w');
  await page.keyboard.press('x');
  await page.waitForFunction(() => document.getElementById('question-dialog').open);
  const locked = (await state(page)).pose;
  await page.keyboard.down('Shift');
  await page.keyboard.press('x');
  await page.keyboard.press('v');
  await page.waitForTimeout(170);
  assert.deepEqual((await state(page)).pose, locked);
  assert.equal(await id(page, 'show-controls').isVisible(), false);
  assert.equal(await page.locator('#question-options input').count(), 4);
  await shot('v1-question');
  const visibility = await clickProvider(page, session, 'question-video', videoURL, { sound: true });
  assert.equal((await state(page)).learning.questionId, 'Q01');
  await answer(page, 'A');
  assert.equal((await state(page)).learning.passedCount, 0);
  assert.equal(await id(page, 'question-explanation').isVisible(), false);
  await shot('incorrect-retry');
  await answer(page, 'B');
  assert.equal((await state(page)).learning.passedCount, 1);
  await shot('correct-explanation');
  await clickProvider(page, session, 'question-explanation-video', explanationURL);
  await page.keyboard.press('Escape');
  await page.waitForFunction(() => !window.__skyReview.state().learning.modalOpen);
  await frames(page);
  assert.deepEqual((await state(page)).pose, locked);
  await page.keyboard.up('Shift');
  await page.keyboard.up('w');
  await walk(page, 90);
  assert.notDeepEqual((await state(page)).pose.position, locked.position);
  await near(page, 'Q01');
  await shot('completed-marker');
  await id(page, 'question-prompt').click();
  assert(await id(page, 'question-explanation').isVisible());
  await answer(page, 'B');
  assert.equal((await state(page)).learning.passedCount, 1);
  await dismissQuestion(page);
  await panel(page);
  await shot('partial-progress');
  assert.equal(await id(page, 'assignment-form').isVisible(), false);

  for (const [question, letter] of [['Q02', 'D'], ['Q03', 'A'], ['Q04', 'C']]) {
    await near(page, question);
    await shot(`${question.toLowerCase()}-marker`);
    await id(page, 'question-prompt').click();
    if (question === 'Q02') {
      assert((await id(page, 'question-prompt-text').textContent()).includes('測試內容 <img data-test-html="unsafe">'));
      assert.equal(await page.locator('img[data-test-html]').count(), 0);
    }
    await answer(page, letter);
    await dismissQuestion(page);
  }
  await panel(page);
  assert.equal((await state(page)).learning.passedCount, 4);
  assert.equal((await state(page)).markers.visibleIds.includes('Q05'), false);
  await shot('completion-four');
  await clickProvider(page, session, 'assignment-form', formURL);
  await near(page, 'Q01');
  await page.keyboard.press('x');
  const completedPose = (await state(page)).pose;
  const formVisibility = await clickProvider(page, session, 'question-form', formURL, { sound: true, keyboard: true });
  assert.equal((await state(page)).learning.questionId, 'Q01');
  assert.equal((await state(page)).learning.passedCount, 4);
  assert.equal((await state(page)).learning.formEligible, true);
  assert(await id(page, 'question-dialog').isVisible());
  await page.keyboard.down('w');
  await page.waitForTimeout(150);
  await page.keyboard.up('w');
  assert.deepEqual((await state(page)).pose, completedPose);
  await dismissQuestion(page);
  await walk(page, 100);
  assert.notDeepEqual((await state(page)).pose.position, completedPose.position);
  await id(page, 'restore').click();
  await frames(page);
  assert.deepEqual((await state(page)).markers.visibleIds, []);
  assert.equal((await state(page)).learning.passedCount, 4);
  await walk(page);
  assert.deepEqual((await state(page)).markers.visibleIds, ['Q01', 'Q02', 'Q03', 'Q04']);
  await panel(page);

  assert.deepEqual(await id(page, 'learning-mode').locator('option').evaluateAll((nodes) => nodes.map(({ value }) => value)), ['practice', 'art']);
  await id(page, 'assignment-select').selectOption('S02');
  await id(page, 'learning-mode').selectOption('art');
  await frames(page);
  assert.equal(await id(page, 'assignment-form').isVisible(), false);
  assert.deepEqual((await state(page)).markers.visibleIds, []);
  await id(page, 'learning-mode').selectOption('practice');
  assert.equal((await state(page)).learning.passedCount, 4);
  assert(await id(page, 'assignment-form').isVisible());
  await id(page, 'assignment-start').click();
  await page.getByRole('button', { name: 'Keep current attempt' }).click();
  assert.equal((await state(page)).learning.passedCount, 4);
  await id(page, 'assignment-select').selectOption('S03');
  await id(page, 'assignment-start').click();
  await page.getByRole('button', { name: 'Replace attempt', exact: true }).click();
  await page.waitForFunction(() => document.getElementById('assignment-status').hasAttribute('data-error'));
  assert.equal((await state(page)).learning.passedCount, 4);
  assert(await id(page, 'assignment-form').isVisible());
  await shot('assignment-error');

  await id(page, 'assignment-select').selectOption('S02');
  let release;
  fixtures.heldUnit = { id: 'S02', wait: new Promise((resolve) => { release = resolve; }) };
  await id(page, 'assignment-start').click();
  await page.getByRole('button', { name: 'Replace attempt', exact: true }).click();
  await id(page, 'assignment-cancel').click();
  release();
  fixtures.heldUnit = null;
  assert.equal((await state(page)).learning.passedCount, 4);
  assert(await id(page, 'assignment-form').isVisible());
  await id(page, 'assignment-start').click();
  await page.getByRole('button', { name: 'Replace attempt', exact: true }).click();
  await page.waitForFunction(() => window.__skyReview.state().learning.unitId === 'S02');
  assert.equal((await state(page)).learning.passedCount, 0);
  assert.equal(await id(page, 'assignment-form').isVisible(), false);
  for (const [question, letter] of [['Q01', 'C'], ['Q02', 'D'], ['Q03', 'A'], ['Q04', 'C'], ['Q05', 'B']]) {
    await near(page, question);
    if (question === 'Q01') await shot('walking-five-markers');
    if (question === 'Q05') await shot('q05-marker');
    await page.keyboard.press('x');
    if (question === 'Q01') {
      assert.equal(await page.locator('#question-options input').count(), 3);
      await page.locator('#question-options input[value="A"]').check();
      await page.locator('#question-options input[value="C"]').check();
      assert.equal(await page.locator('#question-options input:checked').count(), 1);
      await shot('v2-question');
    }
    await answer(page, letter);
    await dismissQuestion(page);
  }
  assert.deepEqual((await state(page)).learning.passedIds, ['Q01', 'Q02', 'Q03', 'Q04', 'Q05']);
  await panel(page);
  await shot('completion-five');
  await clickProvider(page, session, 'assignment-form', formURL);

  await settings(page);
  await id(page, 'quality').selectOption('low');
  await frames(page);
  assert.equal((await state(page)).markers.visibleIds.length, 5);
  assert.equal((await state(page)).learning.passedCount, 5);
  await id(page, 'clean').click();
  await frames(page);
  assert.deepEqual((await state(page)).markers.visibleIds, []);
  await id(page, 'show-controls').click();
  await frames(page);
  assert.equal((await state(page)).markers.visibleIds.length, 5);
  await id(page, 'fullscreen').click();
  await page.waitForFunction(() => document.fullscreenElement?.id === 'stage');
  await id(page, 'fullscreen').click();
  await page.waitForFunction(() => document.fullscreenElement === null);
  assert.equal((await state(page)).learning.passedCount, 5);
  await panel(page);
  fixtures.manifest = { schemaVersion: 2, units: [] };
  await id(page, 'assignment-refresh').click();
  await page.waitForFunction(() => window.__skyReview.state().learning.listStatus === 'error');
  assert(await id(page, 'assignment-start').isDisabled());
  assert(await id(page, 'assignment-form').isVisible());
  assert.equal((await state(page)).learning.passedCount, 5);

  await page.evaluate(() => window.__skyReview.setView('canonical'));
  await walk(page);
  const travelled = [];
  for (const { id: question, points } of markerWalkRoutes) {
    const maximumError = await travel(page, points, true);
    assert(maximumError < .12, `${question} route deviation ${maximumError}`);
    await page.waitForFunction((value) => window.__skyReview.state().markers.nearestId === value, question);
    travelled.push({ question, maximumError });
  }
  await panel(page);
  await page.locator('#learning-demo > summary').click();
  await page.locator('[data-demo="four"]').click();
  await page.getByRole('button', { name: 'Replace attempt', exact: true }).click();
  await page.waitForFunction(() => window.__skyReview.state().learning.demo);
  await near(page, 'Q01');
  await page.keyboard.press('x');
  assert.equal(await id(page, 'question-video').getAttribute('href'), null);
  await dismissQuestion(page);
  assert.equal((await state(page)).learning.formEligible, false);
  assert.equal(providers.length, 5);
  assert(!requests.some((request) => /S(?:0[4-9]|1\d)\.json$/.test(request)));
  assert(!session.fixtureRequests.some(({ headers }) => Object.hasOwn(headers, 'referer')));
  assert.deepEqual(session.errors, []);
  return { visibility, formVisibility, travelled, providers, fixtureRequests: session.fixtureRequests.length, final: await state(page) };
}

async function save(name, data) {
  await writeFile(join(output, `${name}.json`), `${JSON.stringify(data, null, 2)}\n`);
}

async function comparePainting(browser, baseline, final) {
  const result = [];
  for (const viewport of [{ width: 1250, height: 1000 }, { width: 1920, height: 1080 }]) {
    const hashes = {};
    const compositions = {};
    const images = [];
    for (const [kind, url] of [['baseline', baseline], ['assigned', final]]) {
      const session = await open(browser, url, undefined, { viewport, painting: viewport.width === 1250 });
      try {
        if (kind === 'assigned') {
          await panel(session.page);
          await session.page.locator('#learning-demo > summary').click();
          await session.page.locator('[data-demo="five"]').click();
          await session.page.waitForFunction(() => window.__skyReview.state().learning.demo);
          assert.deepEqual((await state(session.page)).markers.visibleIds, []);
        }
        await session.page.evaluate(() => window.__skyReview.setCapture(true));
        await frames(session.page);
        const { pose, fov, aspect, res, skyArt, time, cameraMode } = await state(session.page);
        compositions[kind] = { pose, fov, aspect, res, skyArt, time, cameraMode };
        const image = await id(session.page, 'world').screenshot({ type: 'png', animations: 'disabled' });
        hashes[kind] = createHash('sha256').update(image).digest('hex');
        images.push(image.toString('base64'));
        assert.deepEqual(session.errors, []);
      } finally { await session.context.close(); }
    }
    assert.deepEqual(compositions.assigned, compositions.baseline);
    const comparer = await browser.newPage();
    let pixels;
    try {
      pixels = await comparer.evaluate(async (images) => {
        const pictures = await Promise.all(images.map(async (data) => {
          const image = new Image();
          image.src = `data:image/png;base64,${data}`;
          await image.decode();
          const canvas = document.createElement('canvas');
          canvas.width = image.width;
          canvas.height = image.height;
          const context = canvas.getContext('2d');
          context.drawImage(image, 0, 0);
          return context.getImageData(0, 0, canvas.width, canvas.height);
        }));
        const [a, b] = pictures;
        if (a.width !== b.width || a.height !== b.height) throw new Error('Painting canvas sizes differ');
        let any = 0, aboveTwo = 0, maximum = 0;
        for (let i = 0; i < a.data.length; i += 4) {
          const difference = Math.max(...[0, 1, 2].map((channel) => Math.abs(a.data[i + channel] - b.data[i + channel])));
          if (difference) any += 1;
          if (difference > 2) aboveTwo += 1;
          maximum = Math.max(maximum, difference);
        }
        return { width: a.width, height: a.height, any, aboveTwo, maximum };
      }, images);
    } finally { await comparer.close(); }
    console.log(`Painting ${viewport.width} × ${viewport.height}: ${JSON.stringify(pixels)}`);
    // Chrome matched exactly. Edge showed isolated differences at three pixels
    // in the 16:9 frame with identical camera and world settings.
    assert(pixels.aboveTwo <= 12 && pixels.maximum <= 12, `${viewport.width} × ${viewport.height} painting mismatch`);
    result.push({ viewport, pose: compositions.assigned, hashes, pixels });
  }
  return result;
}

await mkdir(output, { recursive: true });
const { url, server } = await serveSite({ port: 0, mount, root });
const baselines = [];
for (const path of options['painting-baseline'] ?? []) {
  baselines.push({ path, ...await serveSite({ port: 0, mount, root: resolve(path) }) });
}
try {
  for (const channel of channels) {
    const browser = await chromium.launch({ channel, args: [
      '--no-proxy-server', '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost, EXCLUDE 127.0.0.1',
    ] });
    try {
      const result = { browser: browser.version(), channel, recordedAt: new Date().toISOString() };
      const session = await open(browser, url);
      try { result.functional = await workflow(session, options.capture && channel === channels[0]); }
      finally { await session.context.close(); }
      for (const baseline of baselines) {
        (result.painting ??= []).push({ baseline: baseline.path, frames: await comparePainting(browser, baseline.url, url) });
      }
      for (const backend of ['webgpu', 'tsl-webgl']) {
        const trial = await open(browser, url, backend);
        try {
          await panel(trial.page);
          await trial.page.locator('#learning-demo > summary').click();
          await trial.page.locator('[data-demo="five"]').click();
          await near(trial.page, 'Q01');
          const snapshot = await state(trial.page);
          assert.equal(snapshot.markers.visibleIds.length, 5);
          assert.equal(snapshot.markers.circles.visibleIds.length, 5);
          assert.equal(snapshot.contextLost, false);
          assert.deepEqual(trial.errors, []);
          result[backend] = { backend: snapshot.backend, markers: snapshot.markers };
        } finally { await trial.context.close(); }
      }
      await save(`functional-${channel}`, result);
      console.log(`${channel} ${browser.version()} passed the Phase 6 student workflows and experimental rendering paths`);
    } finally { await browser.close(); }
  }
} finally {
  await Promise.all([server, ...baselines.map(({ server }) => server)].map((active) => new Promise((done) => active.close(done))));
}
