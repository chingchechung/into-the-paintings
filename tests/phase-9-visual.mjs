import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdir, mkdtemp, readFile, writeFile } from 'node:fs/promises';
import { cpus, release, version } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { chromium } from 'playwright-core';
import { buildSite } from '../scripts/build.mjs';
import { serveSite } from '../scripts/serve.mjs';
import { demoAssignments } from '../src/education/demo.js';
import { PLAYER } from '../src/world/config.js';
import { groundY } from '../src/world/terrain.js';

const { values: options } = parseArgs({ options: {
  browser: { type: 'string' }, headed: { type: 'boolean' },
  'baseline-archive': { type: 'string' }, 'baseline-sha256': { type: 'string' }, 'baseline-label': { type: 'string' },
  'candidate-label': { type: 'string', default: 'Phase 9' }, 'work-dir': { type: 'string' },
} });
const channels = options.browser ? [options.browser] : ['chrome', 'msedge'];
assert(channels.every((channel) => ['chrome', 'msedge'].includes(channel)));
assert.equal(Boolean(options['baseline-archive']), Boolean(options['baseline-sha256']), 'Provide the archive and its expected SHA-256 together.');
const archive = options['baseline-archive'] ?? fileURLToPath(new URL('../.release-artifacts/into-the-paintings-v1.0.0-web.zip', import.meta.url));
const archiveSHA256 = options['baseline-sha256'] ?? '151bce78fcc2524804dd12ff777f401b31f9fecf4d5aec2527e8178c68538499';
const baselineLabel = options['baseline-label'] ?? 'v1.0.0';
const archiveBytes = await readFile(archive);
assert.equal(createHash('sha256').update(archiveBytes).digest('hex'), archiveSHA256);
const work = options['work-dir'] ?? fileURLToPath(new URL('../.review-output/phase-9/visual-runs/', import.meta.url));
await mkdir(work, { recursive: true });
const output = await mkdtemp(join(work, 'run-'));
const referenceRoot = join(output, 'release');
const candidateRoot = join(output, 'site');
execFileSync('python', ['-m', 'zipfile', '-e', archive, referenceRoot], { stdio: 'inherit' });
const inventory = await buildSite(candidateRoot);
console.log('Visual evidence directory', output);

const mount = '/course/digital-electronics/into-the-paintings/';
const desktop = { width: 1920, height: 1080 };
const fixed = { width: 1250, height: 1000 };
const query = 'review=1&motion=off&environment-motion=off';
const measurementMs = 2300;
const state = (page) => page.evaluate(() => window.__skyReview.state());
const frames = (page) => page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
const reviewView = (page, view) => page.evaluate((id) => window.__skyReview.setView(id), view);
const captureControls = (page, hide) => page.evaluate((hide) => window.__skyReview.setCapture(hide), hide);

async function toggle(page, id, value) {
  await page.locator(`#${id}`).evaluate((control, value) => {
    if (typeof value === 'boolean') control.checked = value;
    else control.value = value;
    control.dispatchEvent(new Event('change', { bubbles: true }));
  }, value);
}

function frameSettings(frame) {
  const { pose, fov, aspect, res, pixelRatio, mode, skyArt, time, environment, lighting, quality, cameraMode, backend,
    learning, markers, drawCalls, triangles, contextLost } = frame;
  return { pose, fov, aspect, res, pixelRatio, sky: mode, skyArt, skySeconds: time, environmentMotion: environment.motion,
    lighting: lighting.preset, quality, cameraMode, backend, contextLost, drawCalls, triangles, passedIds: learning.passedIds,
    markerIds: markers.visibleIds, completedMarkers: markers.completedIds };
}

async function performanceEvidence(page) {
  const timing = await page.evaluate(() => {
    const nav = performance.getEntriesByType('navigation').at(0);
    const entries = [nav, ...performance.getEntriesByType('resource')].filter((entry) => entry?.name.startsWith(location.origin));
    return {
      firstPaintMs: performance.getEntriesByName('first-paint').at(0)?.startTime ?? null,
      firstFrameReadyFromNavigationMs: window.__phase9VisualReady,
      requestedPaths: entries.map((entry) => new URL(entry.name).pathname).sort(),
      transferredBytes: entries.reduce((sum, entry) => sum + entry.transferSize, 0),
      encodedBodyBytes: entries.reduce((sum, entry) => sum + entry.encodedBodySize, 0),
      lastResourceEndMs: Math.max(...entries.map(({ responseEnd }) => responseEnd)),
    };
  });
  const sample = await page.evaluate((durationMs) => window.__skyReview.measure({ durationMs, sweep: false }), measurementMs);
  assert(!sample.contextLost && sample.samples > 0);
  return { ...timing, stageClocks: {
    firstRenderMs: sample.firstRenderMs, firstSubmitMs: sample.firstSubmitMs, assetsReadyMs: sample.assetsReadyMs,
    architectureReadyMs: sample.architectureReadyMs, environmentReadyMs: sample.environment.readyMs,
  }, render: {
    samples: sample.samples, measuredMs: sample.durationMs, medianMs: sample.medianMs, p95Ms: sample.p95Ms,
    cpuSubmitMedianMs: sample.cpuSubmitMedianMs, gpuTimerAvailable: sample.gpuTimerAvailable, gpuSamples: sample.gpuSamples,
    gpuMedianMs: sample.gpuMedianMs, gpuDisjoint: sample.gpuDisjoint, drawCalls: sample.drawCalls, triangles: sample.triangles,
  }, gpu: sample.gpu };
}

async function collect(browser, url, worldQuery) {
  const context = await browser.newContext({ viewport: desktop, deviceScaleFactor: 1, reducedMotion: 'reduce', serviceWorkers: 'block' });
  await context.addInitScript(() => {
    const observer = new MutationObserver(() => {
      if (!document.querySelector('#stage[data-ready="true"]')) return;
      window.__phase9VisualReady = performance.now();
      observer.disconnect();
    });
    observer.observe(document, { subtree: true, attributes: true, attributeFilter: ['data-ready'] });
  });
  const page = await context.newPage();
  const errors = [];
  const captures = new Map();
  const origin = new URL(url).origin;
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
  page.on('request', (request) => {
    const target = new URL(request.url());
    if (target.protocol === 'blob:' && target.origin === origin) return;
    if (target.origin !== origin || !target.pathname.startsWith(mount)) errors.push(`Unexpected request to ${target.href}`);
  });
  page.on('response', (response) => {
    if (response.status() >= 400) errors.push(`HTTP ${response.status()} ${response.url()}`);
  });
  page.setDefaultTimeout(25000);
  try {
    assert((await page.goto(`${url}?${query}${worldQuery}`))?.ok());
    await page.waitForFunction(() => {
      const current = window.__skyReview?.state();
      return Number.isFinite(current?.architectureReadyMs) && Number.isFinite(current.environment.readyMs)
        && current.learning.listStatus === 'empty';
    });
    await page.evaluate(() => {
      window.__skyReview.setTime(8);
      window.__skyReview.setEnvironmentTime(0);
    });
    await captureControls(page, true);
    await frames(page);
    const performance = await performanceEvidence(page);
    const capture = async (name) => {
      await frames(page);
      const settings = frameSettings(await state(page));
      assert.equal(settings.backend, 'WebGL 2');
      assert(!settings.contextLost);
      captures.set(name, { settings, png: await page.locator('#world').screenshot() });
    };

    await page.setViewportSize(fixed);
    await toggle(page, 'composition', true);
    await capture('painting-1250');
    await toggle(page, 'composition', false);
    await page.setViewportSize(desktop);
    await capture('painting-1920');
    for (const [name, view] of [
      ['downhill', 'path'], ['village-entrance', 'entry'], ['left-road', 'left'], ['right-road', 'right'],
      ['first-cross-street', 'cross1'], ['second-cross-street', 'cross2'], ['zenith', 'zenith'],
    ]) {
      await reviewView(page, view);
      await capture(name);
    }

    const { eyeHeight } = PLAYER;
    const churchEye = groundY(12.6, -50.7) + eyeHeight;
    const church = { position: [12.6, churchEye, -50.7], yaw: Math.atan2(.6, 6.3),
      pitch: Math.atan2(groundY(12, -57) + 2.35 - churchEye, Math.hypot(.6, 6.3)) };
    await reviewView(page, 'path');
    await page.evaluate((pose) => window.__skyReview.setPose(pose), church);
    await capture('church-entrance');
    await toggle(page, 'quality', 'low');
    await capture('church-entrance-low');
    await toggle(page, 'quality', 'review');

    await captureControls(page, false);
    await page.locator('#learning > summary').click();
    await page.locator('#learning-demo > summary').click();
    await page.locator('[data-demo="four"]').click();
    const { markers } = await state(page);
    async function near(id) {
      const { x, z } = markers.anchors.find((item) => item.id === id);
      const distance = 2.55;
      const eye = groundY(x, z + distance) + eyeHeight;
      const pose = { position: [x, eye, z + distance], yaw: 0, pitch: Math.atan2(groundY(x, z) + 1 - eye, distance) };
      await page.evaluate((pose) => window.__skyReview.setPose(pose), pose);
      await page.waitForFunction((id) => window.__skyReview.state().markers.nearestId === id, id);
    }

    await near('Q01');
    await captureControls(page, true);
    await capture('q01-pending');
    await captureControls(page, false);
    for (const { id, correctOption } of demoAssignments.four.questions) {
      await near(id);
      await page.locator('#world').focus();
      await page.keyboard.press('x');
      await page.locator(`#question-options input[value="${correctOption}"]`).check();
      await page.locator('#question-submit').click();
      await page.waitForFunction((id) => window.__skyReview.state().learning.passedIds.includes(id), id);
      await page.locator('#question-close').click();
    }
    await near('Q01');
    await captureControls(page, true);
    await capture('q01-completed');
    await captureControls(page, false);
    await page.locator('#clean').click();
    assert(!(await page.locator('.dock').isVisible()));
    assert(await page.locator('#show-controls').isVisible());
    await capture('clean-view');
    assert.deepEqual((await state(page)).learning.passedIds, demoAssignments.four.questions.map(({ id }) => id));
    assert.deepEqual(errors, []);
    return { captures, performance, errors };
  } finally {
    await context.close();
  }
}

async function compare(page, a, b) {
  return page.evaluate(async (encoded) => {
    const [before, after] = await Promise.all(encoded.map(async (data) => {
      const image = new Image();
      image.src = `data:image/png;base64,${data}`;
      await image.decode();
      return image;
    }));
    const { width, height } = before;
    if (width !== after.width || height !== after.height) throw new Error('Frame sizes differ.');
    const canvas = document.createElement('canvas');
    const pixels = canvas.getContext('2d', { willReadFrequently: true });
    canvas.width = width;
    canvas.height = height;
    pixels.drawImage(before, 0, 0);
    const reference = pixels.getImageData(0, 0, width, height).data;
    pixels.drawImage(after, 0, 0);
    const candidate = pixels.getImageData(0, 0, width, height).data;
    let changed = 0;
    let above8 = 0;
    let maximum = 0;
    let absoluteDifferenceSum = 0;
    for (let index = 0; index < reference.length; index += 4) {
      const r = Math.abs(reference[index] - candidate[index]);
      const g = Math.abs(reference[index + 1] - candidate[index + 1]);
      const b = Math.abs(reference[index + 2] - candidate[index + 2]);
      const difference = Math.max(r, g, b);
      if (difference > 0) changed += 1;
      if (difference > 8) above8 += 1;
      maximum = Math.max(maximum, difference);
      absoluteDifferenceSum += r + g + b;
    }
    const displayWidth = Math.min(width, 1120);
    const displayHeight = Math.round(displayWidth * height / width);
    canvas.width = displayWidth * 2;
    canvas.height = displayHeight;
    pixels.drawImage(before, 0, 0, displayWidth, displayHeight);
    pixels.drawImage(after, displayWidth, 0, displayWidth, displayHeight);
    return { width, height, changed, above8, maximum, meanChannelDifference: absoluteDifferenceSum / (3 * width * height),
      pair: canvas.toDataURL('image/jpeg', .88).split(',')[1] };
  }, [a, b].map((png) => png.toString('base64')));
}

const reference = await serveSite({ root: referenceRoot, mount, port: 0 });
const candidate = await serveSite({ root: candidateRoot, mount, port: 0 });
try {
  const issues = [];
  for (const channel of channels) {
    const browser = await chromium.launch({ channel, headless: !options.headed, args: [
      '--disable-background-networking', '--no-proxy-server',
      '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost, EXCLUDE 127.0.0.1',
    ] });
    try {
      const cdp = await browser.newBrowserCDPSession();
      const { gpu } = await cdp.send('SystemInfo.getInfo');
      await cdp.detach();
      const before = await collect(browser, reference.url, '');
      const after = await collect(browser, candidate.url, '&painting=starry-night');
      assert.deepEqual([...before.captures.keys()], [...after.captures.keys()]);
      const page = await browser.newPage();
      const cases = {};
      const directory = join(output, channel);
      await mkdir(directory);
      for (const [name, result] of after.captures) {
        const original = before.captures.get(name);
        assert.deepEqual(result.settings, original.settings, `${name} matched settings and render counts`);
        const { pair, ...difference } = await compare(page, original.png, result.png);
        cases[name] = { ...difference, settings: result.settings };
        await writeFile(join(directory, `${name}.jpg`), Buffer.from(pair, 'base64'));
        if (difference.above8 / (difference.width * difference.height) >= .001) issues.push(`${channel} ${name}`);
      }
      await writeFile(join(directory, 'comparison.json'), `${JSON.stringify({
        capturedAt: new Date().toISOString(), channel, browser: browser.version(), node: process.version, headed: Boolean(options.headed),
        os: version(), osRelease: release(), cpu: cpus()[0]?.model, renderer: gpu.auxAttributes.glRenderer, gpuDevices: gpu.devices,
        baseline: { release: baselineLabel, archiveSHA256, ...before.performance, errors: before.errors },
        candidate: { inventoryFiles: inventory.length, ...after.performance, errors: after.errors },
        conditions: { dpr: 1, skySeconds: 8, environmentSeconds: 0, desktop, fixed, reducedMotion: 'reduce', measurementMs,
          imagePairOrder: baselineLabel + ' left, ' + options['candidate-label'] + ' right' },
        cases,
      }, null, 2)}\n`);
      console.log(`${channel} compared ${Object.keys(cases).length} rendered canvas pairs`);
    } finally {
      await browser.close();
    }
  }
  assert.deepEqual(issues, [], 'Fewer than 0.1% of pixels may have an RGB channel difference above 8 (existing Phase 7 tolerance).');
} finally {
  await Promise.all([reference, candidate].map(({ server }) => new Promise((done) => server.close(done))));
}
