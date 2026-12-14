import assert from 'node:assert/strict';
import { isLandmarkFile, ordinaryEntryFiles, awaitOrdinaryEntry } from './landmark-paths.mjs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { cpus, release } from 'node:os';
import { join } from 'node:path';
import { parseArgs } from 'node:util';
import { chromium } from 'playwright-core';
import { serveSite } from '../scripts/serve.mjs';

const { values } = parseArgs({ options: {
  root: { type: 'string' }, output: { type: 'string' }, browser: { type: 'string' }, materialBaseline: { type: 'string' },
  mode: { type: 'string', default: 'functional' }, seconds: { type: 'string', default: '30' },
} });
assert(values.root && values.output);
assert(['functional', 'evidence', 'measure'].includes(values.mode));
const channels = values.browser ? [values.browser] : ['chrome', 'msedge'];
const duration = 1000 * Number(values.seconds);
const site = await serveSite({ root: values.root, port: 0, mount: '/course/paintings/', quiet: true });
const ordinaryEntry = ordinaryEntryFiles(values.root).filter(p=>p.endsWith('.glb'))
  .map(p=>new URL(p,site.url).pathname);
const viewport = { width: 1920, height: 1080 };
const qingming = 'qingming-riverside';
const starry = 'starry-night';
const asset0 = /\/assets\/worlds\/qingming-riverside\/hero-assets\/rainbow-bridge\.glb$/;
const assetAny = /\/assets\/worlds\/qingming-riverside\/hero-assets\/rainbow-bridge(?:-lod[12])?\.glb$/;
const entry = (painting = qingming, params = '') => site.url + `?painting=${painting}${params}`;
const review = '&review=1&environment-motion=off';
const ready = (page) => page.locator('#stage[data-ready="true"]:not([inert])').waitFor();
const state = (page) => page.evaluate(() => window.__skyReview.state());
const view = async (page, position, target, time = 6) => {
  await page.evaluate(({ position, target, time }) => {
    const [x, y, z] = target.map((value, i) => value - position[i]);
    window.__skyReview.setPose({ position, yaw: Math.atan2(-x, -z), pitch: Math.atan2(y, Math.hypot(x, z)) });
    window.__skyReview.setTime(time);
  }, { position, target, time });
};
const frames = (page) => page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
const readyLod = (page, lod) => page.locator(`#stage[data-bridge-state="ready"][data-bridge-lod="${lod}"]`).waitFor();
const selectLod = async (page, mode) => {
  await page.evaluate((selection) => window.__skyReview.setBridgeMode(selection), mode);
  if (mode === 'proxy') await page.locator('#stage[data-bridge-state="proxy"]').waitFor();
  else if (mode.startsWith('lod')) await readyLod(page, Number(mode.at(-1)));
  await frames(page);
};
const worldOption = async (page, painting) => {
  await page.locator('#painting-selection').click();
  await page.locator(`[data-painting-id="${painting}"]`).click();
  await page.waitForFunction((world) => document.documentElement.dataset.painting === world, painting);
  await ready(page);
};

async function isolated(browser, painting) {
  const scope = await browser.newContext({ viewport, reducedMotion: 'reduce' });
  const page = await scope.newPage();
  const urls = [];
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('request', (request) => urls.push(new URL(request.url()).pathname));
  const runs = [];
  try {
    for (const pass of ['cold', 'repeat']) {
      const firstRequest = urls.length;
      if (pass === 'cold') assert((await page.goto(entry(painting))).ok());
      else assert((await page.reload()).ok());
      await ready(page);
      if (painting === qingming) {
        await readyLod(page, 0);
        await awaitOrdinaryEntry(page,values.root);
        await page.waitForLoadState('networkidle');
      }
      else await page.waitForFunction(() => performance.getEntriesByType('resource').some((item) => /\/assets\/models\/church\.glb$/.test(new URL(item.name).pathname)));
      await frames(page);
      const paths = urls.slice(firstRequest).filter((item) => item.endsWith('.glb'));
      assert(!paths.some((item) => /\/samples\/|rainbow-bridge-(m[12]|p[12]|r[12]|approach)\.glb$/.test(item)));
      if (painting === qingming) {
        assert.deepEqual(paths.filter(p=>p.includes('/ordinary/')).sort(), ordinaryEntry);
        const bridgePaths = paths.filter(path => !isLandmarkFile(path) && !ordinaryEntry.includes(path));
        assert(bridgePaths.length === 1 && asset0.test(bridgePaths[0]), paths.join(','));
        assert(paths.filter(isLandmarkFile).every(p => /\/(gate|wall|north)-lod2\.glb$/.test(p)));
      }
      else assert(paths.length > 0 && paths.every((item) => /\/assets\/(?:models\/|vegetation\/foreground-cypress\.glb$)/.test(item)), paths.join(','));
      assert.equal(await page.locator('#qingming-bridge').count(), 0);
      assert.equal(await page.evaluate(() => typeof window.__skyReview), 'undefined');
      runs.push({ pass, paths });
    }
    assert.deepEqual(errors, []);
    return { painting, runs };
  } finally {
    await scope.close();
  }
}

async function failedOrSlow(browser, kind) {
  const page = await browser.newPage({ viewport, reducedMotion: 'reduce' });
  let releaseGate;
  let intercepted;
  const requested = new Promise((resolve) => { intercepted = resolve; });
  const gate = new Promise((resolve) => { releaseGate = resolve; });
  let loads = 0;
  await page.route(assetAny, async (route) => {
    loads += 1;
    intercepted();
    await gate;
    if (kind === 'missing') await route.fulfill({ status: 404, body: 'missing model' });
    else if (kind === 'invalid') await route.fulfill({ status: 200, contentType: 'model/gltf-binary', body: 'invalid glTF' });
    else await route.continue().catch(() => {});
  });
  try {
    await page.goto(entry(qingming, review), { waitUntil: 'domcontentloaded' });
    await ready(page);
    await requested;
    let before = (await state(page)).bridge;
    assert.equal(before.status, 'loading');
    assert.equal(before.proxyVisible, true);
    assert.equal(before.activeLod, null);
    assert((await state(page)).drawCalls > 0);
    if (kind === 'navigation') {
      await worldOption(page, starry);
      releaseGate();
      await frames(page);
      assert.equal(await page.locator('#stage[data-bridge-state]').count(), 0);
      await worldOption(page, qingming);
      await readyLod(page, 0);
      assert.equal(loads, 2);
      return { kind, loads, staleCompletion: false };
    }
    releaseGate();
    if (kind === 'delayed') await readyLod(page, 0);
    else await page.locator('#stage[data-bridge-state="fallback"]').waitFor();
    const after = (await state(page)).bridge;
    assert.equal(after.proxyVisible, kind !== 'delayed');
    assert.equal(after.activeLod, kind === 'delayed' ? 0 : null);
    if (kind === 'delayed') {
      for (let i = 0; i < 3; i += 1) await page.locator('#restore').click();
      await frames(page);
      assert.equal(loads, 1);
      assert.equal((await state(page)).bridge.activeLod, 0);
    }
    return { kind, before, after, loads };
  } finally {
    releaseGate();
    await page.close();
  }
}

// The bridge can already have the requested level before the new camera
// position has rendered. Include every scripted pose in the allocation test.
async function stablePose(page, lod) {
  await frames(page);
  await readyLod(page, lod);
  await page.waitForFunction(() => {
    const { buildings, landmarks } = window.__skyReview.state();
    return !buildings?.pending && !buildings?.busy && !landmarks?.pending;
  });
  await frames(page);
  const s = await state(page);
  assert.equal(s.bridge.activeLod, lod);
  if (s.buildings) {
    assert.equal(s.buildings.busy + s.buildings.pending, 0);
    assert.deepEqual(s.buildings.errors, []);
  }
  return s;
}

async function stability(browser) {
  const page = await browser.newPage({ viewport, reducedMotion: 'reduce' });
  const started = performance.now();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  const script = [[25, 0], [42, 0], [49, 1], [83, 1], [97, 2], [85, 2], [75, 1], [36, 0]];
  const repeats = [];
  try {
    await page.goto(entry(qingming, review));
    await readyLod(page, 0);
    const settings = page.locator('#settings > summary');
    await settings.click();
    const bridgeControl = page.locator('#qingming-bridge');
    await bridgeControl.waitFor();
    for (const mode of ['proxy', 'lod0', 'lod1', 'lod2', 'auto']) {
      await bridgeControl.selectOption(mode);
      if (mode === 'proxy') await page.locator('#stage[data-bridge-state="proxy"]').waitFor();
      else await readyLod(page, mode === 'auto' ? 0 : Number(mode.at(-1)));
      assert.equal((await state(page)).bridge.mode, mode);
    }
    await settings.click();
    let maxima = { geometries: 0, textures: 0 };
    for (let i = 0; i < 4; i += 1) {
      const transitions = [];
      for (const [distance, lod] of script) {
        await view(page, [-distance, 9, 0], [0, 3, 0]);
        const s = await stablePose(page, lod);
        assert.equal(s.bridge.proxyVisible, false);
        assert.equal(s.contextLost, false);
        maxima.geometries = Math.max(maxima.geometries, s.allocations.geometries);
        maxima.textures = Math.max(maxima.textures, s.allocations.textures);
        transitions.push({ distance, lod });
      }
      const northToSouth = i % 2 === 0;
      const startBank = northToSouth ? 'near-bank' : 'far-bank';
      const endBank = northToSouth ? 'far-bank' : 'near-bank';
      const travel = northToSouth ? 'w' : 's';
      const accelerated = i >= 2;
      await page.evaluate(({ northToSouth, startBank }) => {
        window.__skyReview.setGroundedPose({ position: [0, 0, northToSouth ? 24 : -24],
          yaw: 0, pitch: 0, supportId: startBank });
        window.__skyReview.resumeCamera();
      }, { northToSouth, startBank });
      await page.locator('#world').focus();
      if (accelerated) await page.keyboard.down('Shift');
      await page.keyboard.down(travel);
      try {
        await page.waitForFunction((bank) => window.__skyReview.state().support.supportId === bank, endBank, { timeout: 24000 });
      } finally {
        await page.keyboard.up(travel);
        if (accelerated) await page.keyboard.up('Shift');
      }
      await page.locator('#settings > summary').click();
      await page.locator('#quality').selectOption('low');
      await page.waitForFunction(() => window.__skyReview.state().river.actualMode === 'a');
      await page.locator('#quality').selectOption('review');
      await page.locator('#settings > summary').click();
      await page.locator('#restore').click();
      const s = await stablePose(page, 0);
      assert.deepEqual(s.pose.position, [-22.6, 4.521078860522236, 23.4]);
      const { started: requests, busy, pending, batches, cache } = s.buildings ?? {};
      repeats.push({ transitions, crossing: { startBank, endBank, accelerated }, allocations: s.allocations,
        ordinary: { started: requests, busy, pending, batches, keys: cache?.keys } });
    }
    assert(repeats.every((item) => JSON.stringify(item.allocations) === JSON.stringify(repeats[0].allocations)),
      JSON.stringify(repeats.map(({ allocations, ordinary }) => ({ allocations, ordinary }))));
    for (let i = 0; i < 2; i += 1) {
      await worldOption(page, starry);
      await worldOption(page, qingming);
      await readyLod(page, 0);
    }
    assert.deepEqual(errors, []);
    return { repeats, paintingSwitches: 4, reviewModesChecked: 5, maxima, durationMs: performance.now() - started };
  } finally {
    await page.close();
  }
}

const positions = [
  ['near-bank', [-16, 5.8, 25.7], [0, 3.6, 2]],
  ['far-bank', [16, 6.0, -24.8], [0, 3.6, -2]],
  ['near-approach', [0, 3.4, 22.5], [0, 4.0, 14]],
  ['far-approach', [0, 3.4, -22.5], [0, 4.0, -14]],
  ['crown', [0, 8.11, 0.2], [0, 5.6, -12]],
  ['market', [0, 6.9, 9.4], [0.5, 7.2, 1]],
  ['paving', [0, 4.5, 17.9], [0, 2.9, 16.4]],
  ['railing', [-5.5, 6.05, 12.3], [-4.2, 5.1, 10.4]],
  ['intrados', [-10, 1.05, 1.5], [0, 4.4, 0]],
  ['reflection', [-20, 3.2, 14.1], [0, 2.1, 1]],
];

async function captures(browser) {
  assert(values.materialBaseline, 'Supply the local before-materials LOD0 GLB.');
  const page = await browser.newPage({ viewport, reducedMotion: 'reduce' });
  const images = [];
  const capture = async (name, hide = true) => {
    if (hide) await page.evaluate(() => window.__skyReview.setCapture(true));
    await frames(page);
    const s = await state(page);
    await page.screenshot({ path: join(values.output, name + '.jpg'), type: 'jpeg', quality: 87 });
    images.push({ filename: name + '.jpg', pose: s.pose, fov: s.fov, buffer: s.res, bridge: s.bridge,
      prototype: s.prototype, water: s.river.actualMode, draws: s.drawCalls, triangles: s.triangles });
    if (hide) await page.evaluate(() => window.__skyReview.setCapture(false));
  };
  const start = async (settings) => {
    assert((await page.goto(entry(qingming, review + settings))).ok());
    await ready(page);
  };
  try {
    for (const screen of [[1250, 1000], [1920, 1080]]) {
      await page.setViewportSize({ width: screen[0], height: screen[1] });
      await start('&bridge=proxy' + (screen[0] === 1250 ? '&frame=painting' : ''));
      await capture('c2-proxy-' + screen.join('x'));
      await selectLod(page, 'lod0');
      await capture('c2-production-' + screen.join('x'));
      const [a, b] = images.slice(-2);
      assert.deepEqual(a.pose, b.pose);
      assert.deepEqual(a.prototype, b.prototype);
      assert.deepEqual(a.buffer, screen);
    }
    for (const [name, position, target] of positions) {
      await view(page, position, target);
      await selectLod(page, 'proxy');
      await capture(`${name}-proxy`);
      await selectLod(page, 'lod0');
      await capture(`${name}-production`);
    }
    const cargoView = [[-15.5, 3.6, 17.4], [0, 2.5, 0]];
    for (const [name, time] of [['approaching', 6], ['entering', 11], ['under-arch', 15.2]]) {
      await view(page, ...cargoView, time);
      await capture('cargo-' + name);
    }
    await view(page, [19.2, 3.3, 16.2], [3, 3.5, 4], 27.8);
    await capture('cargo-leaving');
    await view(page, [-36, 7, 25], [0, 3, 0]);
    for (const mode of ['lod0', 'lod1', 'lod2']) {
      await selectLod(page, mode);
      await capture(mode + '-matched');
    }
    await start('&quality=low&bridge=lod0');
    await readyLod(page, 0);
    assert.equal((await state(page)).river.actualMode, 'a');
    await capture('low-water-a');
    await start('&bridge=lod0');
    await readyLod(page, 0);
    await page.locator('#clean').click();
    await capture('clean-view', false);
    await page.locator('#show-controls').click();
    await page.locator('#learning > summary').click();
    await page.locator('#learning-demo > summary').click();
    await page.locator('[data-demo="five"]').click();
    await page.locator('#learning > summary').click();
    const anchor = (await state(page)).markers.anchors.find(({ id }) => id === 'Q01');
    await page.evaluate(({ x, z, supportId }) => {
      window.__skyReview.setGroundedPose({ position: [x - 1.75, 0, z], yaw: -Math.PI / 2, pitch: 0, supportId });
      window.__skyReview.stepCamera(.02, 1);
      window.__skyReview.resumeCamera();
    }, anchor);
    await page.waitForFunction(() => window.__skyReview.state().markers.nearestId === 'Q01');
    await page.locator('#world').focus();
    await page.keyboard.press('x');
    await page.locator('#question-dialog').waitFor();
    await capture('question-q01', false);
    const oldBytes = await readFile(values.materialBaseline);
    await page.route(asset0, (route) => route.fulfill({ body: oldBytes, contentType: 'model/gltf-binary' }));
    await start('&bridge=lod0');
    await readyLod(page, 0);
    for (const family of ['paving', 'railing', 'intrados']) {
      const [, position, target] = positions.find(([name]) => name === family);
      await view(page, position, target);
      await capture(family + '-before-materials');
    }
    return images;
  } finally {
    await page.close();
  }
}

async function measure(browser) {
  const results = [];
  for (const [index, mode] of ['proxy', 'auto', 'lod1', 'lod2', 'auto', 'proxy'].entries()) {
    const page = await browser.newPage({ viewport, reducedMotion: 'reduce' });
    try {
      await page.goto(entry(qingming, review + '&bridge=' + mode));
      await ready(page);
      if (mode !== 'proxy') await readyLod(page, mode === 'auto' ? 0 : Number(mode.at(-1)));
      await frames(page);
      const runFor = ['proxy', 'auto'].includes(mode) ? duration : Math.max(6000, duration / 3);
      const { pose, prototype, bridge, gpu, res, backend, allocations, ...report } = await page.evaluate(
        (ms) => window.__skyReview.measure(ms), runFor);
      const { durationMs, medianMs, p95Ms, p99Ms, maxMs, gpuMedianMs, gpuP95Ms, gpuP99Ms, gpuSamples,
        gpuDisjoint, cpuSubmitMedianMs, timing, firstRenderMs } = report;
      results.push({ mode, repeat: index >= 4 ? 2 : 1, durationMs, gpu, backend, res, pose, prototype, bridge, firstRenderMs, allocations,
        medianMs, p95Ms, p99Ms, maxMs, gpuMedianMs, gpuP95Ms, gpuP99Ms, gpuSamples, gpuDisjoint, cpuSubmitMedianMs, timing });
      console.log(mode, report.drawCallMedian, report.triangleMedian, gpuMedianMs);
    } finally {
      await page.close();
    }
  }
  return results;
}

try {
  await mkdir(values.output, { recursive: true });
  for (const channel of channels) {
    const browser = await chromium.launch({ channel });
    try {
      const receipt = { channel, version: browser.version(), mode: values.mode, viewport, dpr: 1, headless: true,
        cpu: cpus()[0]?.model, osRelease: release() };
      if (values.mode === 'functional') {
        receipt.isolation = [await isolated(browser, starry), await isolated(browser, qingming)];
        receipt.fallback = [];
        for (const scenario of ['delayed', 'missing', 'invalid', 'navigation']) receipt.fallback.push(await failedOrSlow(browser, scenario));
        receipt.stability = await stability(browser);
      } else if (values.mode === 'evidence') receipt.captures = await captures(browser);
      else receipt.measurements = await measure(browser);
      await writeFile(join(values.output, channel + '-' + values.mode + '.json'), JSON.stringify(receipt, null, 2) + '\n');
      console.log(channel, values.mode, 'passed');
    } finally {
      await browser.close();
    }
  }
} finally {
  await new Promise((resolve) => site.server.close(resolve));
}
