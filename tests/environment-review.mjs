import assert from 'node:assert/strict';
import { mkdir, readFile, readdir, stat, writeFile } from 'node:fs/promises';
import { release, version as osVersion } from 'node:os';
import { join, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { chromium } from 'playwright-core';
import { serveSite } from '../scripts/serve.mjs';
import { viewpoints } from '../src/viewpoints.js';
import { PLAYER } from '../src/world/config.js';
import { groundY } from '../src/world/terrain.js';

const { values: options } = parseArgs({ options: {
  stage: { type: 'string', default: 'final' }, root: { type: 'string' },
  output: { type: 'string', default: 'docs/evidence/phase-5' }, reference: { type: 'string' }, browser: { type: 'string' },
  capture: { type: 'boolean' }, measure: { type: 'boolean' }, headed: { type: 'boolean' },
} });
assert(['baseline', 'final'].includes(options.stage));
assert(!(options.capture && options.measure));
assert(!options.browser || ['chrome', 'msedge'].includes(options.browser));
const baseline = options.stage === 'baseline';
const root = resolve(options.root ?? (baseline ? '.review-output/phase-5-baseline-dist' : 'dist'));
const out = resolve(options.output);
const reference = resolve(options.reference ?? out);
const mount = '/review/phase-5/environment/';
const fixed = { width: 1250, height: 1000 };
const desktop = { width: 1920, height: 1080 };
const review = (page) => page.evaluate(() => window.__skyReview.state());

function lookingAt(x, z, targetX, targetZ, targetHeight, elevation = PLAYER.eyeHeight) {
  const y = groundY(x, z) + elevation;
  const dx = targetX - x;
  const dz = targetZ - z;
  const dy = groundY(targetX, targetZ) + targetHeight - y;
  return { position: [x, y, z], yaw: Math.atan2(-dx, -dz), pitch: Math.atan2(dy, Math.hypot(dx, dz)) };
}

const named = (name, label, view = name) => ({ name, label, view, viewport: desktop });
const eye = (name, label, pose, view = 'path') => ({ ...named(name, label, view), pose });
const cypress = (name, label, x, z, height = PLAYER.eyeHeight) =>
  eye(name, label, lookingAt(x, z, -4.95, 68, 5.2, height));
const views = [
  { ...named('painting-1250', 'Original Painting View · 1250 × 1000', 'canonical'), viewport: fixed },
  named('painting-1920', 'Original Painting View · 1920 × 1080', 'canonical'),
  eye('painting-walking', 'Hillside · walking lens', viewpoints.canonical),
  cypress('cypress-front', 'Foreground cypress · uphill side', -.8, 77.8),
  cypress('cypress-side', 'Foreground cypress · road side', 5.2, 68),
  cypress('cypress-rear', 'Foreground cypress · downhill side', -4.65, 57.5),
  cypress('cypress-elevated', 'Foreground cypress · elevated inspection', 3.6, 64, 7.9),
  named('downhill', 'Downhill road and verges', 'path'),
  named('entry', 'Village entrance'),
  named('left', 'Left branch'),
  named('right', 'Right branch'),
  named('cross1', 'First transverse street'),
  named('cross2', 'Second transverse street'),
  named('church', 'Church surroundings'),
  named('outskirts', 'Village outskirts'),
  eye('mixed-houses', 'Mixed detailed and simplified houses', { ...lookingAt(-9.5, -19, -4.4, -101, 3.4), pitch: .16 }, 'entry'),
  eye('olive-grove', 'Hillside olive grove', lookingAt(-13, 81, -19, 76, 1.7)),
  eye('roadside-plants', 'Roadside flowers, grasses and shrubs', lookingAt(3, 57, 1, 53.5, .24)),
  eye('potted-plants', 'Terracotta pots and house surroundings', lookingAt(-22.1, -69, -26.1, -70.5, .77), 'left'),
];
const measured = new Set(['painting-1920', 'downhill', 'entry', 'left', 'right', 'cross1', 'cross2', 'church', 'outskirts', 'olive-grove']);
const timestamp = () => new Date().toISOString();

async function writeJson(filename, data) {
  await writeFile(join(out, filename), `${JSON.stringify(data, null, 2)}\n`);
}

async function paint(page) {
  await page.evaluate(() => new Promise((ready) => requestAnimationFrame(() => requestAnimationFrame(ready))));
}

async function openWorld(browser, url, view, { mode, intercept, backend } = {}) {
  const context = await browser.newContext({ viewport: view.viewport, deviceScaleFactor: 1, reducedMotion: 'no-preference' });
  const page = await context.newPage();
  const errors = [];
  const responses = [];
  const origin = new URL(url).origin;
  page.on('pageerror', (error) => errors.push({ text: error.message }));
  page.on('console', (entry) => {
    if (entry.type() === 'error') errors.push({ text: entry.text(), url: entry.location().url });
  });
  page.on('response', (response) => responses.push({ url: response.url(), status: response.status(), type: response.headers()['content-type'] }));
  await context.route('**/*', (route) => {
    const address = new URL(route.request().url());
    if (address.origin !== origin || !address.pathname.startsWith(mount)) {
      errors.push({ text: `Unexpected runtime network dependency ${address.href}` });
      return route.abort();
    }
    return intercept?.(route, address) ?? route.continue();
  });
  const parameters = new URLSearchParams({ review: '1', sky: 'C', motion: 'off', quality: mode ?? 'review', view: view.view });
  if (view.viewport === fixed) parameters.set('frame', 'painting');
  if (backend) parameters.set('backend', backend);
  try {
    assert((await page.goto(`${url}?${parameters}`)).ok());
    await page.waitForSelector('#stage[data-ready="true"]', { timeout: 20000 });
    await page.evaluate((pose) => {
      if (pose) window.__skyReview.setPose(pose);
      window.__skyReview.setTime(8);
      window.__skyReview.setCapture(true);
    }, view.pose);
    return { context, page, errors, responses };
  } catch (error) {
    await context.close();
    throw error;
  }
}

function assertPage({ errors, responses }, missing = []) {
  const intended = (url) => missing.some((path) => url?.endsWith(path));
  assert.deepEqual(errors.filter(({ text, url }) => !(intended(url) && text.includes('status of 404'))), []);
  assert(responses.every(({ status, url }) => status < 400 || status === 404 && intended(url)));
}

async function whenReady(page) {
  await page.waitForFunction((acceptedBaseline) => {
    const state = window.__skyReview.state();
    return Number.isFinite(state.architectureReadyMs) && (acceptedBaseline || Number.isFinite(state.environment?.readyMs));
  }, baseline, { timeout: 20000 });
  await paint(page);
  const settled = await review(page);
  assert.equal(settled.contextLost, false);
  assert.equal(settled.architecture.filter(({ status }) => status === 'detailed').length, 5);
  assert.equal(settled.mode, 'C');
  assert.equal(settled.time, 8);
  return settled;
}

function stateRecord(state) {
  const { backend, gpu, composition, quality, mode, time, pose, fov, aspect, pixelRatio, res, cameraMode, drawCalls,
    triangles, firstRenderMs, firstSubmitMs, architectureReadyMs, environment } = state;
  return { backend, gpu, composition, quality, mode, time, pose, fov, aspect, pixelRatio, res, cameraMode, drawCalls,
    triangles, firstRenderMs, firstSubmitMs, architectureReadyMs, environment };
}

async function photo(page, filename, selector = '#world') {
  const bytes = await page.locator(selector).screenshot({ type: 'jpeg', quality: 86, animations: 'disabled' });
  await writeFile(join(out, filename), bytes);
  return bytes;
}

async function sheet(page, filename, rows) {
  const data = await page.evaluate(async (items) => {
    const left = 700;
    const gap = 8;
    const captionHeight = 27;
    const canvas = document.createElement('canvas');
    const images = await Promise.all(items.map(async (item) => {
      const image = new Image();
      image.src = `data:image/jpeg;base64,${item.source}`;
      await image.decode();
      return image;
    }));
    const heights = images.filter((_, index) => index % 2 === 0).map((picture) => Math.round(Math.min(500, left * picture.height / picture.width)));
    canvas.width = 2 * left + 3 * gap;
    canvas.height = heights.reduce((sum, height) => sum + height + captionHeight + gap, gap);
    const context = canvas.getContext('2d');
    context.fillStyle = '#171c26';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.fillStyle = '#efe8da';
    context.font = '17px system-ui';
    images.forEach((image, index) => {
      const row = Math.floor(index / 2);
      const y = gap + heights.slice(0, row).reduce((sum, height) => sum + height + captionHeight + gap, 0);
      const x = gap + index % 2 * (left + gap);
      const width = Math.round(heights[row] * image.width / image.height);
      context.fillText(items[index].label, x + 4, y + 20, left - 8);
      context.drawImage(image, x + (left - width) / 2, y + captionHeight, width, heights[row]);
    });
    return canvas.toDataURL('image/webp', .87).split(',')[1];
  }, rows.flat().map(({ label, bytes }) => ({ label, source: bytes.toString('base64') })));
  await writeFile(join(out, filename), Buffer.from(data, 'base64'));
}

async function comparePaintingPixels(page, before, after, unobstructedSky) {
  return page.evaluate(async (sources) => {
    const [reference, dressed, skyOnly] = await Promise.all(sources.map(async (source) => {
      const image = new Image();
      image.src = `data:image/jpeg;base64,${source}`;
      await image.decode();
      const canvas = document.createElement('canvas');
      canvas.width = image.width;
      canvas.height = image.height;
      const context = canvas.getContext('2d');
      context.drawImage(image, 0, 0);
      return context.getImageData(0, 0, canvas.width, canvas.height);
    }));
    const { width, height } = reference;
    // This crop is above the distant ridge and outside the cypress crown at both supported aspects.
    const skyStart = Math.floor(width * .41);
    const skyEnd = Math.floor(height * .55);
    const threshold = 16;
    const silhouetteStart = Math.max(0, Math.floor(width / 2 - .60 * height));
    const silhouetteEnd = Math.floor(width / 2 - .16 * height);
    const different = (a, b, offset) => Math.abs(a[offset] - b[offset]) > threshold ||
      Math.abs(a[offset + 1] - b[offset + 1]) > threshold || Math.abs(a[offset + 2] - b[offset + 2]) > threshold;
    const extents = () => ({ pixels: 0, minX: width, maxX: 0, minY: height, maxY: 0 });
    const addSample = (extent, x, y) => {
      extent.pixels += 1;
      extent.minX = Math.min(x, extent.minX);
      extent.minY = Math.min(y, extent.minY);
      extent.maxX = Math.max(x, extent.maxX);
      extent.maxY = Math.max(y, extent.maxY);
    };
    const baselineCrown = extents();
    const finalCrown = extents();
    let silhouetteIntersection = 0;
    let changedSky = 0;
    for (let y = 0; y < skyEnd; y += 1) {
      for (let x = skyStart; x < width; x += 1) {
        const offset = (y * width + x) * 4;
        if (different(reference.data, dressed.data, offset)) changedSky += 1;
      }
      for (let x = silhouetteStart; x < silhouetteEnd; x += 1) {
        const offset = (y * width + x) * 4;
        const before = different(reference.data, skyOnly.data, offset);
        const after = different(dressed.data, skyOnly.data, offset);
        if (before) addSample(baselineCrown, x, y);
        if (after) addSample(finalCrown, x, y);
        if (before && after) silhouetteIntersection += 1;
      }
    }
    return { threshold, changedSky, skyRegion: { x0: skyStart, y0: 0, x1: width, y1: skyEnd },
      crownRegion: { x0: silhouetteStart, y0: 0, x1: silhouetteEnd, y1: skyEnd },
      baselineCrown, finalCrown, silhouetteIntersection,
      silhouetteIoU: silhouetteIntersection / (baselineCrown.pixels + finalCrown.pixels - silhouetteIntersection) };
  }, [before, after, unobstructedSky].map((bytes) => bytes.toString('base64')));
}

async function captureWorld(browser, url) {
  const prior = baseline ? null : JSON.parse(await readFile(join(reference, 'baseline-world.json'), 'utf8'));
  const data = { capturedAt: timestamp(), browser: browser.version(), stage: options.stage, views: {} };
  if (prior) data.paintingChecks = {};
  const pairs = new Map();
  for (const view of views) {
    const session = await openWorld(browser, url, view);
    try {
      const current = stateRecord(await whenReady(session.page));
      assert.deepEqual(current.res, [view.viewport.width, view.viewport.height]);
      data.views[view.name] = current;
      const jpeg = await photo(session.page, `${options.stage}-${view.name}.jpg`);
      if (prior) {
        for (const key of ['pose', 'fov', 'aspect', 'res', 'mode', 'time', 'quality', 'cameraMode']) {
          assert.deepEqual(current[key], prior.views[view.name][key], `${view.name}: same ${key}`);
        }
        const before = await readFile(join(reference, `baseline-${view.name}.jpg`));
        if (view.view === 'canonical') {
          await session.page.evaluate(() => window.__skyReview.showGround(false));
          await paint(session.page);
          const unobstructedSky = await session.page.locator('#world').screenshot({ type: 'jpeg', quality: 86, animations: 'disabled' });
          data.paintingChecks[view.name] = await comparePaintingPixels(session.page, before, jpeg, unobstructedSky);
          await session.page.evaluate(() => window.__skyReview.showGround(true));
        }
        pairs.set(view.name, [
          { label: `${view.label} · Phase 4`, bytes: before },
          { label: `${view.label} · Phase 5.3`, bytes: jpeg },
        ]);
      }
      assertPage(session);
    } finally {
      await session.context.close();
    }
  }
  await writeJson(`${options.stage}-world.json`, data);
  if (prior) {
    const page = await browser.newPage();
    try {
      for (const [name, keys] of Object.entries({
        'painting-before-after': ['painting-1250', 'painting-1920'],
        'cypress-before-after': ['painting-walking', 'cypress-front', 'cypress-side', 'cypress-rear', 'cypress-elevated'],
        'village-before-after': ['entry', 'left', 'right', 'cross1', 'cross2', 'church', 'mixed-houses'],
        'garden-before-after': ['downhill', 'roadside-plants', 'potted-plants', 'olive-grove', 'outskirts'],
      })) {
        await sheet(page, `${name}.webp`, keys.map((key) => pairs.get(key)));
      }
    } finally {
      await page.close();
    }
  }
  console.log(`Captured ${views.length} ${options.stage} world views in Chrome ${browser.version()}`);
}

async function captureInspection(browser, url) {
  const context = await browser.newContext({ viewport: { width: 1460, height: 960 }, deviceScaleFactor: 1 });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (entry) => { if (entry.type() === 'error') errors.push(entry.text()); });
  page.on('response', (response) => {
    if (response.status() >= 400) errors.push(`${response.status()} ${response.url()}`);
  });
  const origin = new URL(url).origin;
  await context.route('**/*', (route) => {
    const address = new URL(route.request().url());
    if (address.origin === origin && address.pathname.startsWith(mount)) return route.continue();
    errors.push(`Unexpected inspector request ${address.href}`);
    return route.abort();
  });
  try {
    const assets = {
      'foreground-cypress': 'Foreground cypress', cypress: 'General cypress', olive: 'Olive tree',
      grass: 'Grass tuft', poppy: 'Poppies', lavender: 'Lavender-like plant', rosemary: 'Rosemary-like shrub',
      flowers: 'Wildflower group', flowerpot: 'Terracotta pot and flowers',
    };
    const route = new URL('environment-review.html', url);
    assert((await page.goto(`${route}?asset=foreground-cypress&light=neutral`)).ok());
    const rows = new Map();
    for (const [asset, label] of Object.entries(assets)) {
      await page.locator('#asset').selectOption(asset);
      await page.waitForSelector('#inspector[data-ready="true"]', { timeout: 15000 });
      await page.locator('#angle').selectOption(asset === 'olive' ? 'front' : 'elevated');
      const pair = [];
      for (const [light, title] of [['neutral', 'Neutral'], ['night', 'Village night']]) {
        await page.locator('#light').selectOption(light);
        await paint(page);
        pair.push({ label: `${label} · ${title}`, bytes: await photo(page, `inspect-${asset}-${light}.jpg`, '#preview') });
      }
      assert(!pair[0].bytes.equals(pair[1].bytes), `${label}: lighting changes rendered pixels`);
      rows.set(asset, pair);
    }
    await sheet(page, 'trees-neutral-night.webp', ['foreground-cypress', 'cypress', 'olive'].map((asset) => rows.get(asset)));
    await sheet(page, 'plants-neutral-night.webp', ['grass', 'poppy', 'lavender', 'rosemary', 'flowers', 'flowerpot'].map((asset) => rows.get(asset)));
    await photo(page, 'vegetation-inspector.jpg', 'body');
    assert.deepEqual(errors, []);
  } finally {
    await context.close();
  }
}

async function buildSize(path) {
  let files = 0;
  let bytes = 0;
  for (const file of await readdir(path, { withFileTypes: true, recursive: true })) {
    if (!file.isFile()) continue;
    files += 1;
    bytes += (await stat(join(file.parentPath, file.name))).size;
  }
  return { files, bytes };
}

const cypressAsset = '/assets/vegetation/foreground-cypress.glb';
const materialPng = (path) => /\/assets\/materials\/buildings\/[^/]+\.png$/.test(path);

async function checkNavigation(page) {
  const moved = await page.evaluate(() => {
    const controller = window.__skyReview;
    const positions = [];
    for (const accelerated of [false, true]) {
      controller.setView('canonical');
      const before = controller.state();
      controller.stepCamera(.1, 1, 0, accelerated);
      const initial = controller.state();
      for (let step = 0; step < 15; step += 1) controller.stepCamera(.1);
      const walking = controller.state();
      controller.setView('canonical');
      const returned = controller.state();
      const distance = Math.hypot(initial.pose.position[0] - before.pose.position[0], initial.pose.position[2] - before.pose.position[2]);
      positions.push({ distance, firstFov: initial.fov, walkingFov: walking.fov, before: before.pose, returned: returned.pose,
        returnFov: returned.fov, cameraMode: returned.cameraMode });
    }
    return positions;
  });
  moved.forEach(({ distance, firstFov, walkingFov, before, returned, returnFov, cameraMode }, index) => {
    assert(Math.abs(distance - PLAYER.walkSpeed * .1 * (index ? PLAYER.sprintMultiplier : 1)) < 1e-6);
    assert.equal(firstFov, 49.5);
    assert.equal(walkingFov, 62);
    assert.deepEqual(returned, before);
    assert.equal(returnFov, 49.5);
    assert.equal(cameraMode, 'PAINTING_VIEW');
  });
}

async function verifyEnvironment(browser, url, channel) {
  const view = views.find(({ name }) => name === 'painting-1920');
  const normal = await openWorld(browser, url, view);
  const low = await openWorld(browser, url, view, { mode: 'low' });
  const result = { browser: browser.version(), channel, capturedAt: timestamp() };
  try {
    const full = await whenReady(normal.page);
    const quieter = await whenReady(low.page);
    assert.equal(full.environment.cypress.status, 'detailed');
    assert.equal(quieter.environment.cypress.status, 'detailed');
    assert.equal(full.environment.materials.status, 'ready');
    assert.equal(quieter.environment.materials.status, 'ready');
    assert.equal(full.environment.materials.houses, 26);
    assert.equal(quieter.environment.materials.houses, 26);
    assert.equal(full.environment.materials.texturedHouses, 26);
    assert.equal(quieter.environment.materials.texturedHouses, 26);
    assert(full.environment.materials.uniqueTextures > 0);
    assert.equal(full.environment.materials.uniqueTextures, quieter.environment.materials.uniqueTextures);
    assert.equal(full.environment.vegetation.quality, 'review');
    assert.equal(quieter.environment.vegetation.quality, 'low');
    assert(quieter.environment.vegetation.visible > 0 && quieter.environment.vegetation.visible < full.environment.vegetation.visible);
    assert.equal(full.environment.vegetation.total, quieter.environment.vegetation.total);
    assert.equal(full.fov, quieter.fov);
    assert.deepEqual(full.pose, quieter.pose);
    await normal.page.evaluate(() => {
      window.__skyReview.setCapture(false);
      document.getElementById('settings').open = true;
    });
    await normal.page.locator('#quality').selectOption('low');
    await paint(normal.page);
    const toggled = await review(normal.page);
    assert.equal(toggled.environment.vegetation.visible, quieter.environment.vegetation.visible);
    assert.equal(toggled.environment.cypress.status, 'detailed');
    assert.deepEqual(toggled.pose, full.pose);
    await normal.page.locator('#quality').selectOption('review');
    const architecture = await normal.page.evaluate(() => window.__skyReview.renderedArchitecture());
    assert.equal(architecture.details.length, 5);
    assert.equal(architecture.proxies.length, 26);
    assert(normal.responses.some(({ url, type }) => url.endsWith(cypressAsset) && type === 'model/gltf-binary'));
    const textureURLs = normal.responses.map(({ url }) => new URL(url).pathname).filter(materialPng);
    assert(textureURLs.length > 0 && new Set(textureURLs).size === textureURLs.length, 'Each material image has a single shared network load');
    assert.equal(textureURLs.length, full.environment.materials.uniqueTextures);
    for (const session of [normal, low]) {
      assertPage(session);
      await checkNavigation(session.page);
    }
    result.full = stateRecord(full);
    result.low = stateRecord(quieter);
    result.images = textureURLs;
  } finally {
    await Promise.all([normal.context.close(), low.context.close()]);
  }

  let releaseCypress;
  const waitForCypress = new Promise((unlock) => { releaseCypress = unlock; });
  const missingTexture = '/assets/materials/buildings/limestone-albedo.png';
  const affected = await openWorld(browser, url, view, { intercept: (route, address) => {
    if (address.pathname.endsWith(cypressAsset)) {
      return waitForCypress.then(() => route.fulfill({ status: 404, body: 'Missing cypress test fixture' }));
    }
    if (address.pathname.endsWith(missingTexture)) {
      return route.fulfill({ status: 404, body: 'Missing texture test fixture' });
    }
  } });
  try {
    const first = await review(affected.page);
    assert.notEqual(first.environment.cypress.status, 'detailed');
    await checkNavigation(affected.page);
    releaseCypress();
    const completed = await whenReady(affected.page);
    assert.equal(completed.environment.cypress.status, 'proxy');
    assert(completed.environment.cypress.reason);
    assert(completed.environment.vegetation.visible > 0);
    assert.equal(completed.environment.materials.houses, 26);
    assert(completed.environment.materials.texturedHouses > 0);
    assert(completed.environment.materials.missingTextures.length > 0);
    assert.equal(completed.environment.materials.status, 'degraded');
    assert(affected.responses.some(({ url, status }) => url.endsWith(missingTexture) && status === 404));
    assertPage(affected, [cypressAsset, missingTexture]);
    result.fallback = stateRecord(completed);
    result.missingTexture = missingTexture;
  } finally {
    releaseCypress();
    await affected.context.close();
  }
  result.backends = {};
  for (const backend of ['webgpu', 'tsl-webgl']) {
    const session = await openWorld(browser, url, views[0], { backend });
    try {
      const ready = await whenReady(session.page);
      assert.equal(ready.environment.cypress.status, 'detailed');
      assert.equal(ready.environment.materials.status, 'ready');
      assert.equal(ready.environment.materials.texturedHouses, 26);
      assert(ready.backend === 'WebGL 2 (TSL)' || backend === 'webgpu' && ready.backend === 'Native WebGPU');
      assertPage(session);
      result.backends[backend] = stateRecord(ready);
    } finally {
      await session.context.close();
    }
  }
  await writeJson(`functional-${channel}.json`, result);
  console.log(`${channel} ${browser.version()} passed environment regression`);
}

async function measureWorld(browser, url, channel) {
  const cdp = await browser.newBrowserCDPSession();
  const { gpu } = await cdp.send('SystemInfo.getInfo');
  await cdp.detach();
  const data = {
    capturedAt: timestamp(), stage: options.stage, channel, browserVersion: browser.version(), headless: !options.headed,
    os: osVersion(), osRelease: release(), renderer: gpu.auxAttributes.glRenderer,
    gpuCompositing: gpu.featureStatus.gpu_compositing,
    gpu: gpu.devices.map(({ deviceString, driverVendor, driverVersion }) => ({ deviceString, driverVendor, driverVersion })),
    build: await buildSize(root), viewport: desktop, deviceScaleFactor: 1, durationMs: 3000, repeats: 2,
    setup: 'Nested loopback, fresh browser context per pose with HTTP cache disabled by routing. WebGL 2 Hybrid C, time 8 s, Review. Wait for assets then warm up for 1000 ms. Fixed poses without yaw sweep.', tests: [],
  };
  for (const view of views.filter(({ name }) => measured.has(name))) {
    const session = await openWorld(browser, url, view);
    try {
      const initial = stateRecord(await review(session.page));
      await whenReady(session.page);
      await session.page.waitForTimeout(1000);
      const settled = stateRecord(await review(session.page));
      const samples = [];
      for (let index = 0; index < data.repeats; index += 1) {
        const frame = await session.page.evaluate((durationMs) => window.__skyReview.measure({ durationMs, sweep: false }), data.durationMs);
        assert.equal(frame.contextLost, false);
        const { medianMs, p95Ms, p99Ms, gpuMedianMs, gpuSamples, gpuDisjoint, durationMs, drawCalls, triangles, cpuSubmitMedianMs } = frame;
        samples.push({ medianMs, p95Ms, p99Ms, gpuMedianMs, gpuSamples, gpuDisjoint, durationMs, drawCalls, triangles, cpuSubmitMedianMs, frames: frame.samples });
      }
      const assets = await session.page.evaluate(() => performance.getEntriesByType('resource')
        .filter(({ name }) => /\/(assets|textures|materials)\//.test(name))
        .map(({ name, startTime, responseEnd, duration, encodedBodySize, transferSize }) => ({ path: new URL(name).pathname,
          startTime, responseEnd, duration, encodedBodySize, transferSize })));
      assertPage(session);
      data.tests.push({ view: view.name, initial, settled, samples, assets });
      await writeJson(`${options.stage}-metrics-${channel}.json`, data);
      console.log(`${options.stage} ${channel} ${view.name}: ${samples.map(({ medianMs }) => medianMs.toFixed(2)).join(' / ')} ms`);
    } finally {
      await session.context.close();
    }
  }
}

await mkdir(out, { recursive: true });
assert(!baseline || options.capture || options.measure, 'Baseline must request --capture or --measure.');
const { url, server } = await serveSite({ port: 0, mount, root });
try {
  const channels = options.browser ? [options.browser] : options.capture ? ['chrome'] : ['chrome', 'msedge'];
  for (const channel of channels) {
    const browser = await chromium.launch({ channel, headless: !options.headed });
    try {
      if (options.capture) {
        await captureWorld(browser, url);
        if (!baseline) await captureInspection(browser, url);
      } else if (options.measure) await measureWorld(browser, url, channel);
      else await verifyEnvironment(browser, url, channel);
    } finally {
      await browser.close();
    }
  }
} finally {
  await new Promise((done) => server.close(done));
}
