import assert from 'node:assert/strict';
import { mkdir, readdir, readFile, stat, writeFile } from 'node:fs/promises';
import { release, version as osVersion } from 'node:os';
import { join, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { chromium } from 'playwright-core';
import { serveSite } from '../scripts/serve.mjs';

const { values: options } = parseArgs({ options: {
  stage: { type: 'string' }, root: { type: 'string' },
  capture: { type: 'boolean' }, measure: { type: 'boolean' },
  browser: { type: 'string' }, output: { type: 'string', default: 'docs/evidence/phase-3' },
  'baseline-image': { type: 'string', default: 'docs/evidence/phase-3/baseline-painting-1250.jpg' },
} });
assert(['baseline', 'final'].includes(options.stage), 'Choose --stage baseline or --stage final.');
assert(Boolean(options.capture) !== Boolean(options.measure), 'Choose --capture or --measure.');
assert(!options.browser || ['chrome', 'msedge'].includes(options.browser), 'Choose chrome or msedge.');
const baseline = options.stage === 'baseline';
const root = resolve(options.root ?? (baseline ? '.review-output/phase-3-baseline-dist' : 'dist'));
const output = resolve(options.output);
const baselinePainting = resolve(options['baseline-image']);
const paintingViewport = { width: 1250, height: 1000 };
const desktopViewport = { width: 1920, height: 1080 };
const state = (page) => page.evaluate(() => window.__skyReview.state());
const relativeDistance = (a, b) => Math.hypot(a[0] - b[0], a[2] - b[2]);

async function waitForFrame(page) {
  await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
}

async function openScene(browser, url, viewport, { view = 'canonical', fixed = true } = {}) {
  const context = await browser.newContext({ viewport, deviceScaleFactor: 1 });
  const page = await context.newPage();
  const errors = [];
  const origin = new URL(url).origin;
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
  page.on('response', (response) => { if (!response.ok()) errors.push(`${response.status()} ${response.url()}`); });
  await context.route('**/*', (route) => {
    if (new URL(route.request().url()).origin === origin) return route.continue();
    errors.push(`External runtime request ${route.request().url()}`);
    return route.abort();
  });
  try {
    const query = new URLSearchParams({ review: '1', sky: 'C', quality: 'review', motion: 'off', view });
    if (fixed) query.set('frame', 'painting');
    const response = await page.goto(`${url}?${query}`);
    assert(response.ok(), 'Nested static site loads');
    await page.waitForSelector('#stage[data-ready="true"]', { timeout: 15000 });
    await page.evaluate(() => {
      window.__skyReview.setTime(8);
      window.__skyReview.setCapture(true);
    });
    await waitForFrame(page);
    const snapshot = await state(page);
    assert.equal(snapshot.backend, 'WebGL 2');
    assert.equal(snapshot.mode, 'C');
    assert.equal(snapshot.pixelRatio, 1);
    const { width, height } = fixed ? paintingViewport : viewport;
    assert.deepEqual(snapshot.res, [width, height]);
    return { context, page, errors, snapshot };
  } catch (error) {
    await context.close();
    throw error;
  }
}

async function screenshot(page, name) {
  await waitForFrame(page);
  const image = await page.locator('#world').screenshot({ type: 'jpeg', quality: 86, animations: 'disabled' });
  if (name) await writeFile(join(output, `${name}.jpg`), image);
  return image;
}

async function grid(page, name, panes, thumbnailWidth) {
  const data = await page.evaluate(async ({ panes, width }) => {
    const height = Math.round(width * 4 / 5);
    const margin = 6;
    const labelHeight = 29;
    const canvas = document.createElement('canvas');
    canvas.width = panes.length * (width + margin) + margin;
    canvas.height = height + labelHeight + 2 * margin;
    const context = canvas.getContext('2d');
    context.fillStyle = '#101829';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.fillStyle = '#f5eedc';
    context.font = '17px system-ui';
    for (const [index, pane] of panes.entries()) {
      const x = margin + index * (width + margin);
      const image = new Image();
      image.src = `data:image/jpeg;base64,${pane.base64}`;
      await image.decode();
      context.fillText(pane.label, x + 3, labelHeight - 5, width - 6);
      context.drawImage(image, x, labelHeight + margin, width, height);
    }
    return canvas.toDataURL('image/webp', 0.9).split(',')[1];
  }, { panes: panes.map(({ label, image }) => ({ label, base64: image.toString('base64') })), width: thumbnailWidth });
  await writeFile(join(output, `${name}.webp`), Buffer.from(data, 'base64'));
}

async function checkSession({ page, errors }) {
  assert.deepEqual(errors, [], 'No unexpected browser errors');
  assert.equal((await state(page)).contextLost, false);
}

async function standaloneCapture(browser, url, name, viewport, setup) {
  const scene = await openScene(browser, url, viewport, setup);
  try {
    await screenshot(scene.page, name);
    await checkSession(scene);
    return scene.snapshot;
  } finally {
    await scene.context.close();
  }
}

async function setView(page, view) {
  await page.evaluate((view) => window.__skyReview.setView(view), view);
  await waitForFrame(page);
}

async function captureTransition(session, canonical) {
  const { page } = session;
  await setView(page, 'canonical');
  await page.evaluate(() => window.__skyReview.stepCamera(0.025, 1, 0));
  const panes = [];
  const frames = [];
  for (const fraction of [0, 0.25, 0.5, 0.75, 1]) {
    const snapshot = await page.evaluate((target) => {
      const review = window.__skyReview;
      for (let step = 0; review.state().cameraProgress < target - 1e-8 && step < 100; step += 1) {
        review.stepCamera(0.025, 1, 0);
      }
      if (target === 1) review.stepCamera(1e-8);
      return review.state();
    }, fraction);
    const displacement = relativeDistance(canonical.pose.position, snapshot.pose.position);
    assert(Math.abs(snapshot.cameraProgress - fraction) < 0.025, 'Frame tracks the requested transition progress');
    assert(displacement > (frames.at(-1)?.displacement ?? 0), 'Each frame is farther down the route');
    frames.push({ requestedProgress: fraction, displacement, ...snapshot });
    const label = `${Math.round(snapshot.cameraProgress * 100)}% · ${displacement.toFixed(2)} m · ${snapshot.fov.toFixed(1)}°`;
    panes.push({ label, image: await screenshot(page) });
  }
  assert.equal(frames.at(-1).cameraMode, 'WALKING_VIEW');
  await grid(page, 'transition-sequence', panes, 420);
  return frames;
}

async function capture(browser, url) {
  const snapshots = {};
  const viewportName = (width) => `${options.stage}-painting-${width}`;
  for (const viewport of [desktopViewport, ...(baseline ? [] : [{ width: 1280, height: 720 }])]) {
    const name = viewportName(viewport.width);
    snapshots[name] = await standaloneCapture(browser, url, name, viewport, { fixed: false });
  }
  const session = await openScene(browser, url, paintingViewport);
  const { page } = session;
  let transition;
  try {
    const canonical = await state(page);
    const name = viewportName(paintingViewport.width);
    const initial = await screenshot(page, name);
    snapshots[name] = canonical;
    if (baseline) {
      for (const [filename, view] of [['baseline-hillside', 'path'], ['baseline-street', 'left']]) {
        await setView(page, view);
        await screenshot(page, filename);
        snapshots[filename] = await state(page);
      }
    } else {
      assert.equal(canonical.cameraMode, 'PAINTING_VIEW');
      await setView(page, 'path');
      await page.evaluate((pose) => window.__skyReview.setPose(pose), canonical.pose);
      await screenshot(page, 'final-walking-same-position');
      snapshots['final-walking-same-position'] = await state(page);
      assert.deepEqual(snapshots['final-walking-same-position'].pose.position, canonical.pose.position);
      assert.equal(snapshots['final-walking-same-position'].cameraMode, 'WALKING_VIEW');

      transition = await captureTransition(session, canonical);
      await page.evaluate(() => {
        const review = window.__skyReview;
        for (let i = 0; i < 10; i += 1) review.stepCamera(0.1, 1, 0);
      });
      await screenshot(page, 'final-downhill');
      snapshots['final-downhill'] = await state(page);
      for (const [filename, view] of [['final-street', 'left'], ['final-church', 'church'], ['final-village-sky', 'street']]) {
        await setView(page, view);
        await screenshot(page, filename);
        snapshots[filename] = await state(page);
      }
      await page.evaluate(() => window.__skyReview.setCapture(false));
      await page.locator('#restore').click();
      await page.evaluate(() => window.__skyReview.setCapture(true));
      const returned = await screenshot(page, 'final-returned');
      snapshots['final-returned'] = await state(page);
      assert.deepEqual(snapshots['final-returned'].pose, canonical.pose);
      assert.equal(snapshots['final-returned'].fov, canonical.fov);
      assert.equal(snapshots['final-returned'].time, canonical.time);
      assert.equal(snapshots['final-returned'].cameraMode, 'PAINTING_VIEW');
      snapshots.returnedFrameSameJpeg = returned.equals(initial);
      const before = await readFile(baselinePainting);
      await grid(page, 'before-after', [
        { label: 'Phase 2.1 baseline · Hybrid C', image: before },
        { label: 'Phase 3 proposed · Hybrid C', image: initial },
      ], 800);
    }
    await checkSession(session);
  } finally {
    await session.context.close();
  }
  await writeFile(join(output, `${options.stage}-camera.json`), `${JSON.stringify({
    capturedAt: new Date().toISOString(), browser: browser.version(), sky: 'C', skyTimeSeconds: 8,
    method: 'Actual nested static site screenshots at DPR 1 and Review quality. Tiled views use fixed 5:4.', snapshots, transition,
  }, null, 2)}\n`);
  console.log(`${options.stage}: captured ${Object.keys(snapshots).length} review states`);
}

async function buildSize(path) {
  let bytes = 0;
  let files = 0;
  for (const entry of await readdir(path, { withFileTypes: true })) {
    const filename = join(path, entry.name);
    if (entry.isDirectory()) {
      const nested = await buildSize(filename);
      bytes += nested.bytes;
      files += nested.files;
    } else if (entry.isFile()) {
      bytes += (await stat(filename)).size;
      files += 1;
    }
  }
  return { bytes, files };
}

async function measureCase(browser, url, scenario) {
  const session = await openScene(browser, url, desktopViewport, { view: scenario.view, fixed: false });
  const { page, snapshot: cold } = session;
  const trials = [];
  try {
    await page.waitForTimeout(1200);
    const settled = await state(page);
    for (let run = 0; run < 2; run += 1) {
      await setView(page, scenario.view);
      const start = await state(page);
      if (scenario.walk) await page.locator('#world').focus();
      const measured = page.evaluate((sweep) => window.__skyReview.measure({ durationMs: 5000, sweep }), !scenario.walk);
      if (scenario.walk) await page.keyboard.down('w');
      const result = await measured;
      if (scenario.walk) await page.keyboard.up('w');
      const displacement = relativeDistance(start.pose.position, result.pose.position);
      if (scenario.walk) {
        assert(displacement > 12, 'Actual keyboard movement covers at least 12 metres in the sample');
        if (!baseline) assert.equal(result.cameraMode, 'WALKING_VIEW');
      }
      trials.push({ startPose: start.pose, displacement, ...result });
      console.log(`${scenario.name} ${run + 1}/2: ${result.medianMs.toFixed(2)} ms, ${displacement.toFixed(2)} m`);
    }
    await checkSession(session);
    return { ...scenario, cold, settled, trials };
  } finally {
    await session.context.close();
  }
}

async function measure(browser, url, channel) {
  const cdp = await browser.newBrowserCDPSession();
  const { gpu } = await cdp.send('SystemInfo.getInfo');
  await cdp.detach();
  const data = {
    capturedAt: new Date().toISOString(), stage: options.stage, channel, browserVersion: browser.version(),
    headless: true, os: osVersion(), osRelease: release(), renderer: gpu.auxAttributes.glRenderer,
    gpuCompositing: gpu.featureStatus.gpu_compositing,
    gpu: gpu.devices.map(({ deviceString, driverVendor, driverVersion }) => ({ deviceString, driverVendor, driverVersion })),
    build: await buildSize(root), viewport: desktopViewport, deviceScaleFactor: 1, durationMs: 5000, runs: 2,
    method: 'C · frozen t=8 seconds · Review · nested loopback · fresh browser context and 1200 ms warm-up per scenario. Hillside and street use a yaw/pitch sweep; downhill holds real W from the canonical view with no sweep.',
    tests: [],
  };
  for (const scenario of [
    { name: 'Hillside', view: 'canonical', walk: false },
    { name: 'Walking downhill', view: 'canonical', walk: true },
    { name: 'Village street', view: 'street', walk: false },
  ]) {
    data.tests.push(await measureCase(browser, url, scenario));
    await writeFile(join(output, `${options.stage}-metrics-${channel}.json`), `${JSON.stringify(data, null, 2)}\n`);
  }
}

await mkdir(output, { recursive: true });
const { url, server } = await serveSite({ port: 0, mount: '/review/composition/', root });
try {
  for (const channel of options.browser ? [options.browser] : options.capture ? ['chrome'] : ['chrome', 'msedge']) {
    const browser = await chromium.launch({ channel, headless: true });
    try {
      if (options.capture) await capture(browser, url);
      else await measure(browser, url, channel);
    } finally {
      await browser.close();
    }
  }
} finally {
  await new Promise((done) => server.close(done));
}
