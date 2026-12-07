import assert from 'node:assert/strict';
import { mkdir, readdir, stat, writeFile } from 'node:fs/promises';
import { cpus, release, version } from 'node:os';
import { join, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { chromium } from 'playwright-core';
import { serveSite } from '../scripts/serve.mjs';
import { demoAssignments } from '../src/education/demo.js';
import { viewpoints } from '../src/viewpoints.js';
import { PLAYER } from '../src/world/config.js';

const { values: options } = parseArgs({ options: {
  'baseline-root': { type: 'string', default: '.review-output/phase-6-baseline-dist' },
  root: { type: 'string', default: 'dist' },
  output: { type: 'string', default: '.review-output/phase-6-performance' },
  stage: { type: 'string', default: 'both' },
  browser: { type: 'string' },
  'duration-ms': { type: 'string', default: '2000' },
} });
assert(['both', 'baseline', 'final'].includes(options.stage), 'Choose both, baseline, or final');
const channels = options.browser ? [options.browser] : ['chrome', 'msedge'];
assert(channels.every((channel) => ['chrome', 'msedge'].includes(channel)), 'Choose chrome or msedge');
const durationMs = Number(options['duration-ms']);
assert(Number.isSafeInteger(durationMs) && durationMs >= 1000, 'Measure at least 1000 ms per case');

const output = resolve(options.output);
const mount = '/course/digital-electronics/into-the-paintings/';
const viewport = { width: 1920, height: 1080 };
const skyTime = 8;
const settleMs = 450;
const qualities = ['review', 'low'];
const state = (page) => page.evaluate(() => window.__skyReview.state());
const none = qualities.map((quality) => ({ case: 'none', quality }));
const final = [
  ...none,
  ...qualities.flatMap((quality) => [
    { case: 'four', quality, demo: 'four' },
    { case: 'five', quality, demo: 'five' },
    { case: 'question-open', quality, demo: 'five', dialog: true },
    { case: 'five-completed', quality, demo: 'five', completed: true },
  ]),
  { case: 'five-with-wind', quality: 'review', demo: 'five', motion: true },
  { case: 'five-with-wind-and-audio', quality: 'review', demo: 'five', motion: true, audio: true },
];

async function sizeOnDisk(root) {
  const files = (await readdir(root, { recursive: true, withFileTypes: true })).filter((entry) => entry.isFile());
  const sizes = await Promise.all(files.map((file) => stat(join(file.parentPath, file.name)).then(({ size }) => size)));
  return { files: files.length, bytes: sizes.reduce((total, size) => total + size, 0) };
}

async function setPose(page, pose = viewpoints.canonical) {
  await page.evaluate((fixedPose) => {
    window.__skyReview.setView('path');
    window.__skyReview.setPose(fixedPose);
  }, pose);
}

async function openNearest(page, id) {
  await page.waitForFunction((expected) => window.__skyReview.state().markers.nearestId === expected, id);
  await page.locator('#question-prompt').click();
  await page.waitForFunction((expected) => window.__skyReview.state().learning.questionId === expected, id);
}

async function prepareDemo(page, test) {
  await page.locator('#learning > summary').click();
  await page.locator('#learning-demo > summary').click();
  await page.locator(`[data-demo="${test.demo}"]`).click();
  await page.waitForFunction(() => window.__skyReview.state().learning.demo);
  await page.locator('#learning > summary').click();
  await setPose(page);

  if (test.completed) {
    const { markers } = await state(page);
    for (const question of demoAssignments[test.demo].questions) {
      const { x, y, z } = markers.anchors.find(({ id }) => id === question.id);
      await setPose(page, { ...viewpoints.canonical, position: [x, y + PLAYER.eyeHeight, z] });
      await openNearest(page, question.id);
      const answer = question.correctOption ?? question.correctOptions[0];
      await page.locator(`#question-options input[value="${answer}"]`).check();
      await page.locator('#question-submit').click();
      await page.waitForFunction((id) => window.__skyReview.state().learning.passedIds.includes(id), question.id);
      await page.locator('#question-close').click();
      await page.waitForFunction(() => !window.__skyReview.state().learning.modalOpen);
    }
    await setPose(page);
  }
  if (test.dialog) {
    const { markers } = await state(page);
    const { x, y, z } = markers.anchors[0];
    await setPose(page, { ...viewpoints.canonical, position: [x, y + PLAYER.eyeHeight, z] });
    await openNearest(page, 'Q01');
    await setPose(page);
  }
}

function observed(render) {
  const { backend, gpu, mode, skyArt, quality, cameraMode, fov, pose, res, pixelRatio,
    drawCalls, triangles, firstRenderMs, initMs, assetsReadyMs, architectureReadyMs, environment,
    learning, markers, audio, contextLost, gpuTimerAvailable } = render;
  return { backend, gpu, mode, skyArt, quality, cameraMode, fov, pose, res, pixelRatio, drawCalls, triangles,
    firstRenderMs, initMs, assetsReadyMs, architectureReadyMs, environmentReadyMs: environment.readyMs,
    learning, markers: markers && { visibleIds: markers.visibleIds, completedIds: markers.completedIds,
      drawCalls: markers.drawCalls, triangles: markers.triangles },
    audio: { playing: audio.playing, startupMs: audio.startupMs, generatedPCMBytes: audio.generatedPCMBytes },
    environmentMotion: environment.motion.playing, contextLost, gpuTimerAvailable };
}

async function measureCase(browser, url, test) {
  const context = await browser.newContext({ viewport, deviceScaleFactor: 1, reducedMotion: 'no-preference' });
  try {
    const page = await context.newPage();
    const issues = [];
    const origin = new URL(url).origin;
    page.on('pageerror', (error) => issues.push(error.message));
    page.on('console', (message) => { if (message.type() === 'error') issues.push(message.text()); });
    page.on('response', (response) => { if (response.status() >= 400) issues.push(`${response.status()} ${response.url()}`); });
    await context.route('**/*', (route) => {
      const resource = new URL(route.request().url());
      if (resource.origin === origin && resource.pathname.startsWith(mount)) return route.continue();
      issues.push(`Unexpected request to ${resource.href}`);
      return route.abort();
    });
    const params = new URLSearchParams({ review: '1', sky: 'C', motion: 'off', 'environment-motion': 'off', quality: test.quality });
    assert((await page.goto(`${url}?${params}`)).ok());
    await page.waitForSelector('#stage[data-ready="true"]', { timeout: 20000 });
    await page.evaluate((time) => window.__skyReview.setTime(time), skyTime);
    await page.waitForFunction(() => {
      const current = window.__skyReview.state();
      return Number.isFinite(current.architectureReadyMs) && Number.isFinite(current.environment.readyMs)
        && (!current.learning || current.learning.listStatus === 'empty');
    }, null, { timeout: 25000 });
    await setPose(page);
    if (test.demo) await prepareDemo(page, test);

    if (test.motion) await page.evaluate(() => window.__skyReview.setEnvironmentMotion(true));
    if (test.audio) {
      await page.locator('#settings > summary').click();
      await page.locator('#sound').check();
      await page.waitForFunction(() => window.__skyReview.state().audio.playing);
      await page.locator('#settings > summary').click();
    }
    // Conceal ordinary HUD controls across every sample. The real question dialog stays open in its case.
    await page.evaluate(() => window.__skyReview.setCapture(true));
    await page.waitForTimeout(settleMs);
    const begin = observed(await state(page));
    const result = await page.evaluate((duration) => window.__skyReview.measure({ durationMs: duration, sweep: false }), durationMs);
    const { samples, durationMs: observedMs, medianMs, p95Ms, p99Ms, cpuSubmitMedianMs, gpuMedianMs, gpuSamples, gpuDisjoint } = result;
    const ending = observed(result);
    const total = test.demo ? demoAssignments[test.demo].questions.length : 0;
    assert.equal(ending.contextLost, false);
    assert.equal(ending.fov, 62);
    assert.deepEqual(ending.pose, begin.pose);
    assert.equal(ending.quality, test.quality);
    assert.equal(ending.markers?.visibleIds.length ?? 0, total);
    assert.equal(ending.markers?.completedIds.length ?? 0, test.completed ? total : 0);
    assert.equal(ending.learning?.modalOpen ?? false, Boolean(test.dialog));
    assert.equal(ending.audio.playing, Boolean(test.audio));
    assert.equal(ending.environmentMotion, Boolean(test.motion));
    assert(samples > 20);
    assert.deepEqual(issues, []);

    const resources = await page.evaluate(() => performance.getEntriesByType('resource').reduce((totals, item) => ({
      count: totals.count + 1, bodyBytes: totals.bodyBytes + item.encodedBodySize,
      transferBytes: totals.transferBytes + item.transferSize,
    }), { count: 0, bodyBytes: 0, transferBytes: 0 }));
    return { ...test, ...ending, samples, observedMs, medianMs, p95Ms, p99Ms, cpuSubmitMedianMs,
      gpuMedianMs, gpuSamples, gpuDisjoint, resources };
  } finally {
    await context.close();
  }
}

async function runStage(stage) {
  const root = resolve(stage === 'baseline' ? options['baseline-root'] : options.root);
  const build = await sizeOnDisk(root);
  const { url, server } = await serveSite({ port: 0, mount, root });
  try {
    for (const channel of channels) {
      const browser = await chromium.launch({ channel, headless: true });
      try {
        const cdp = await browser.newBrowserCDPSession();
        const { gpu } = await cdp.send('SystemInfo.getInfo');
        await cdp.detach();
        const data = { stage, channel, browser: browser.version(), os: version(), osRelease: release(),
          cpu: cpus()[0]?.model, devices: gpu.devices.map(({ deviceString, driverVendor, driverVersion }) => ({ deviceString, driverVendor, driverVersion })),
          gpuCompositing: gpu.featureStatus.gpu_compositing, renderer: gpu.auxAttributes.glRenderer, build, viewport,
          deviceScaleFactor: 1, skyTime, settleMs, durationMs, repeats: 1, cases: [],
          setup: 'Headless WebGL 2 C, fresh context per case, uncached nested loopback HTTP. Stationary Walking View at the grounded opening pose; ordinary HUD concealed. Local demos are solved through the real UI at their reserved anchors, then sampled from the same opening pose. Only marked cases enable wind or optional ambience.' };
        for (const entry of stage === 'baseline' ? none : final) {
          const result = await measureCase(browser, url, entry);
          data.cases.push(result);
          console.log(`${stage} ${channel} ${entry.case} ${entry.quality} · ${result.drawCalls} draws · ${result.medianMs.toFixed(2)} ms`);
        }
        await writeFile(join(output, `performance-${stage}-${channel}.json`), `${JSON.stringify(data, null, 2)}\n`);
      } finally {
        await browser.close();
      }
    }
  } finally {
    await new Promise((done) => server.close(done));
  }
}

await mkdir(output, { recursive: true });
for (const stage of options.stage === 'both' ? ['baseline', 'final'] : [options.stage]) await runStage(stage);
