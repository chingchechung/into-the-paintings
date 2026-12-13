import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { cpus, release } from 'node:os';
import { parseArgs } from 'node:util';
import { chromium } from 'playwright-core';
import { serveSite } from '../scripts/serve.mjs';

const { values } = parseArgs({ options: { root: { type: 'string' }, output: { type: 'string' }, browser: { type: 'string' } } });
assert(values.root && values.output, 'Supply the isolated sample review site and an ignored evidence path.');
await mkdir(values.output, { recursive: true });
const viewport = { width: 1920, height: 1080 };
const site = await serveSite({ root: values.root, port: 0, mount: '/review/phase-12a/', quiet: true });
const styles = {
  masonry: [['m1', 'm2'], ['overview', 'close', 'intrados']],
  paving: [['p1', 'p2'], ['overview', 'walking']],
  railing: [['r1', 'r2'], ['overview', 'walking', 'river', 'market']],
  approach: [['approach'], ['overview', 'close', 'walking']],
};
const artCanvas = '#stage > :not(#viewport) { visibility: hidden !important; }';
const waitFrames = (page) => page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));

async function run(channel) {
  const browser = await chromium.launch({ channel });
  const context = await browser.newContext({ viewport, deviceScaleFactor: 1, reducedMotion: 'reduce' });
  const page = await context.newPage();
  const errors = [];
  function watch(activePage) {
    activePage.on('pageerror', (error) => errors.push(error.message));
    activePage.on('console', (entry) => {
      if (entry.type() !== 'error') return;
      const source = entry.location().url;
      if (source === new URL('/favicon.ico', site.url).href && /404/.test(entry.text())) return;
      errors.push(`${source || activePage.url()} ${entry.text()}`);
    });
    activePage.on('response', (response) => {
      if (response.status() >= 400) errors.push(response.url() + ' ' + response.status());
    });
    activePage.on('request', (request) => {
      const url = new URL(request.url());
      if (url.protocol.startsWith('http') && url.origin !== new URL(site.url).origin) errors.push('External request: ' + url.href);
    });
  }
  watch(page);
  const measurements = [];
  const galleryFrames = [];
  const canonicalFrames = [];
  const outputImage = async (file, canvasOnly = false) => {
    if (channel !== 'chrome') return;
    const options = { path: join(values.output, file), type: 'jpeg', quality: 87 };
    if (canvasOnly) await page.locator('#world').screenshot({ ...options, style: artCanvas });
    else await page.screenshot(options);
  };
  try {
    const cdp = await browser.newBrowserCDPSession();
    const system = await cdp.send('SystemInfo.getInfo');
    await cdp.detach();
    assert((await page.goto(site.url + 'rainbow-bridge.html')).ok());
    for (const [family, [variants, views]] of Object.entries(styles)) {
      await page.locator('#family').selectOption(family);
      for (const id of variants) {
        await page.locator(`[data-sample="${id}"]`).filter({ visible: true }).and(page.locator('button')).click();
        await page.locator(`#preview[data-sample="${id}"]`).waitFor();
        for (const view of views) {
          await page.locator('#view').selectOption(view);
          await waitFrames(page);
          const state = await page.evaluate(() => window.__bridgeSampleReview.state());
          assert.equal(state.sample, id);
          assert.equal(state.view, view);
          assert(state.imageMaps >= 3 && state.frame.draws > 0 && state.frame.triangles > 0 && !state.contextLost);
          assert.equal(state.river.actualMode, 'b');
          const filename = `${id}-${view}.jpg`;
          await outputImage(filename);
          galleryFrames.push({ filename, ...state });
        }
        await page.locator('#view').selectOption('overview');
        await waitFrames(page);
        const measured = await page.evaluate(() => window.__bridgeSampleReview.measure(2500));
        assert(measured.callbackSamples >= 12 && measured.frame.draws > 0);
        measurements.push(measured);
        console.log(channel, id, measured.frame.triangles, 'drawn triangles, GPU p50', measured.gpuMedianMs);
      }
    }
    await page.locator('#quality').selectOption('low');
    await page.waitForFunction(() => window.__bridgeSampleReview.state().river.actualMode === 'a');
    const galleryLow = await page.evaluate(() => window.__bridgeSampleReview.state());
    assert.equal(galleryLow.river.reflectionPasses, 0);

    let lockedPose;
    const contextualTiming = [];
    for (const [width, height] of [[1250, 1000], [1920, 1080]]) {
      const composition = width === 1250 ? '&frame=painting' : '';
      for (const id of ['baseline', 'm1', 'm2']) {
        const start = `context/index.html?painting=qingming-riverside&review=1&environment-motion=off${composition}`;
        assert((await page.goto(site.url + start + (id === 'baseline' ? '' : '&bridge-sample=' + id))).ok());
        await page.locator(`#stage[data-ready="true"][data-bridge-sample="${id}"]`).waitFor();
        await waitFrames(page);
        const s = await page.evaluate(() => window.__skyReview.state());
        lockedPose ??= s.pose;
        assert.deepEqual(s.pose, lockedPose);
        assert.deepEqual(s.pose.position, [-22.6, 4.521078860522236, 23.4]);
        assert.deepEqual(s.prototype, { camera: 'c2-refined', fov: 50, style: 'l2', water: 'b', population: 'medium',
          technique: 'batched', time: 6, motion: false });
        assert.equal(s.support.supportId, 'near-bank');
        assert.deepEqual(s.res, [width, height]);
        assert.equal(s.river.actualMode, 'b');
        assert.equal(s.river.reflectionPasses, 1);
        assert.equal(s.population.count + s.population.configuredRegional, 117);
        const filename = `context-${id}-${width}x${height}.jpg`;
        await outputImage(filename, true);
        canonicalFrames.push({ filename, variant: id, pose: s.pose, config: s.prototype, buffer: s.res, support: s.support.supportId,
          drawCalls: s.drawCalls, triangles: s.triangles, allocations: s.allocations });
        if (width === 1920) {
          const data = await page.evaluate(() => window.__skyReview.measure(3000));
          contextualTiming.push({ variant: id, gpu: data.gpu, durationMs: data.durationMs,
            p50Ms: data.medianMs, p95Ms: data.p95Ms, cpuSubmitMedianMs: data.cpuSubmitMedianMs,
            gpuMedianMs: data.gpuMedianMs, gpuSamples: data.gpuSamples, gpuDisjoint: data.gpuDisjoint,
            drawCalls: data.drawCallMedian, triangles: data.triangleMedian, reflectionPasses: data.reflectionPassesTotal,
            reflectionDraws: data.timing.reflectionDrawsMedian, reflectionTriangles: data.timing.reflectionTrianglesMedian });
        }
      }
    }

    const ordinary = [];
    for (const painting of ['starry-night', 'qingming-riverside']) {
      const ordinaryPage = await browser.newPage({ viewport, reducedMotion: 'reduce' });
      const resources = [];
      watch(ordinaryPage);
      ordinaryPage.on('request', (request) => {
        const { pathname } = new URL(request.url());
        if (pathname.endsWith('.glb')) resources.push(pathname);
      });
      try {
        assert((await ordinaryPage.goto(site.url + '?painting=' + painting + '&environment-motion=off')).ok());
        await ordinaryPage.locator('#stage[data-ready="true"]').waitFor();
        await ordinaryPage.waitForLoadState('networkidle');
        assert.equal(await ordinaryPage.evaluate(() => typeof window.__bridgeSampleReview), 'undefined');
        assert.equal(await ordinaryPage.evaluate(() => typeof window.__skyReview), 'undefined');
        assert(!resources.some((url) => url.includes('/samples/')));
        ordinary.push({ painting, resources });
      } finally {
        await ordinaryPage.close();
      }
    }
    assert.deepEqual(errors, []);
    return { channel, version: browser.version(), headless: true, cpu: cpus()[0]?.model, os: release(),
      device: system.gpu.devices[0], viewport, dpr: 1, galleryFrames, canonicalFrames, measurements,
      contextualTiming, ordinary, galleryLow, errors };
  } finally {
    await browser.close();
  }
}

try {
  for (const channel of values.browser ? [values.browser] : ['chrome', 'msedge']) {
    const result = await run(channel);
    await writeFile(join(values.output, channel + '-samples.json'), JSON.stringify(result, null, 2) + '\n');
    console.log(channel, result.version, 'sample gallery, GLB textures, and C2 context passed');
  }
} finally {
  await new Promise((resolve) => site.server.close(resolve));
}
