import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { cpus, release } from 'node:os';
import { join } from 'node:path';
import { parseArgs } from 'node:util';
import { chromium } from 'playwright-core';
import { serveSite } from '../scripts/serve.mjs';
import { percentile } from '../src/measure.js';

const { values } = parseArgs({ options: {
  root: { type: 'string' }, baseline: { type: 'string' }, output: { type: 'string' },
  browser: { type: 'string', default: 'chrome' }, mode: { type: 'string', default: 'matrix' },
  headless: { type: 'boolean' }, short: { type: 'string', default: '8' }, long: { type: 'string', default: '30' },
} });
const { root, baseline, output, browser: channel, mode, headless = false } = values;
const shortMs = Number(values.short) * 1000;
const longMs = Number(values.long) * 1000;
assert(root && output && ['diagnose', 'matrix'].includes(mode));
assert(mode !== 'diagnose' || baseline, 'Supply the verified and unpacked baseline.');
assert(Number.isFinite(shortMs) && shortMs >= 500 && Number.isFinite(longMs) && longMs >= shortMs);
assert(['chrome', 'msedge'].includes(channel));

const mount = '/review/phase-11c/';
const entry = '?painting=qingming-riverside&review=1&environment-motion=off';
const viewport = { width: 1920, height: 1080 };
const perspectives = {
  rural: [[-242, 7.2, 37], [-210, 1.9, 24]],
  dock: [[-111, 4.8, 22], [-116, .9, 9]],
  crown: [[0, 8.11, 0], [9, 2.7, -12]],
  gate: [[104, 3.35, -24], [115, 3.7, -24]],
  commercial: [[174, 3.08, -24], [206, 2.9, -24]],
  timber: [[298, 5.2, -20], [322, 2.8, 0]],
  pool: [[427, 6.6, 31], [449, 2.1, 48]],
  outlook: [[487, 4.46, 24], [447, 2.8, 47]],
};

async function ready(page, url) {
  assert((await page.goto(url + entry)).ok());
  await page.locator('#stage[data-ready="true"]:not([inert])').waitFor();
  await page.waitForFunction(() => window.__skyReview.state().river.reflectionPasses === 1);
}

async function configure(page, { place, quality, water, population, moving }) {
  await page.locator('#quality').evaluate((field, chosen) => {
    field.value = chosen;
    field.dispatchEvent(new Event('change', { bubbles: true }));
  }, quality);
  await page.evaluate(({ view, moving, water, population }) => {
    const r = window.__skyReview;
    r.setPrototype({ camera: 'c2', fov: 50, style: 'l2', water, population, technique: 'batched' });
    r.setTime(6);
    if (moving) {
      r.setGroundedPose({ position: [147, 0, -24], yaw: -Math.PI/2, pitch: 0, supportId: 'city-bank' });
    } else if (view) {
      const [position, target] = view;
      const [dx, dy, dz] = target.map((value, index) => value - position[index]);
      r.setPose({ position, yaw: Math.atan2(-dx, -dz), pitch: Math.atan2(dy, Math.hypot(dx, dz)) });
    }
  }, { view: perspectives[place], moving, water, population });
  await page.waitForFunction(({ quality, mode }) => {
    const r = window.__skyReview.state();
    return r.quality === quality && r.river.actualMode === mode;
  }, { quality, mode: quality === 'low' ? 'a' : water });
  await page.waitForTimeout(450);
}

async function observe(page, duration, gpu, externalRaf) {
  return page.evaluate(async ({ duration, gpu, externalRaf }) => {
    const r = window.__skyReview;
    const start = r.state();
    const observation = [];
    let previous;
    let handle;
    function sample(now) {
      if (previous !== undefined) observation.push(now - previous);
      previous = now;
      handle = requestAnimationFrame(sample);
    }
    if (externalRaf) handle = requestAnimationFrame(sample);
    try {
      const measured = await r.measure(duration, { gpu, raw: true });
      return { start: start.pose, measured, externalRaf: observation, visible: !document.hidden,
        focused: document.hasFocus(), screen: { width: screen.width, height: screen.height, dpr: devicePixelRatio } };
    } finally {
      if (handle !== undefined) cancelAnimationFrame(handle);
    }
  }, { duration, gpu, externalRaf });
}

function compact(result) {
  const { externalRaf: external, measured, ...metadata } = result;
  const { pose, contextLost, gpu, backend, quality, composition, res, prototype, durationMs, timing, river,
    allocations, population, handscroll, ...rest } = measured;
  const { samples, medianMs, p95Ms, p99Ms, gpuMedianMs, gpuSamples, gpuP95Ms, gpuP99Ms, gpuDisjoint,
    cpuSubmitMedianMs, actorMedianMs, drawCallMedian, triangleMedian, reflectionPassesTotal } = rest;
  const reflection = { actualMode: river.actualMode, passes: river.reflectionPasses, target: river.reflectionTarget,
    bytes: river.reflectionBytes, reason: river.reflectionReason };
  return { ...metadata, end: pose, contextLost, gpu, backend, quality, composition, res, prototype, durationMs,
    samples, medianMs, p95Ms, p99Ms, gpuMedianMs, gpuSamples, gpuP95Ms, gpuP99Ms, gpuDisjoint,
    cpuSubmitMedianMs, actorMedianMs, drawCallMedian, triangleMedian, reflectionPassesTotal, reflection,
    allocations, visibleActors: population.visibleCount, configuredActors: population.count + population.configuredRegional,
    visibleRegionalActors: population.visibleRegional, handscroll, timing,
    ...(external.length ? { externalRaf: { samples: external.length, p50Ms: percentile(external, .5),
      p95Ms: percentile(external, .95), p99Ms: percentile(external, .99), intervalsMs: external } } : {}),
  };
}

const browser = await chromium.launch({ channel, headless });
const page = await browser.newPage({ viewport, deviceScaleFactor: 1, reducedMotion: 'reduce' });
const sites = [];
const errors = [];
page.on('pageerror', (error) => errors.push(error.message));
page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
page.on('response', (response) => { if (response.status() >= 400) errors.push(`${response.status()} ${new URL(response.url()).pathname}`); });

try {
  await mkdir(output, { recursive: true });
  const cdp = await browser.newBrowserCDPSession();
  const info = await cdp.send('SystemInfo.getInfo');
  await cdp.detach();
  const records = [];
  const receipt = { channel, version: browser.version(), mode, headless, viewport, os: release(), cpu: cpus()[0]?.model,
    devices: info.gpu.devices, errors, records };
  const saveProgress = (complete) => writeFile(join(output, `${channel}-${mode}.json`),
    JSON.stringify({ ...receipt, complete }, null, 2) + '\n');
  async function trial(build, place, quality, { water = 'b', population = 'medium', duration = shortMs, gpu = true,
    moving = false, externalRaf = false } = {}) {
    const settings = { place, quality, water, population, moving };
    await configure(page, settings);
    if (moving) {
      await page.locator('#world').focus();
      await page.keyboard.down('w');
    }
    try {
      const result = compact(await observe(page, duration, gpu, externalRaf));
      assert(result.samples >= 5 && !result.contextLost);
      assert.equal(result.reflection.passes, water === 'b' && quality === 'review' ? 1 : 0);
      if (build === 'candidate') assert(result.timing, 'Phase 11C timing diagnostics missing');
      if (moving) assert(result.end.position[0] - result.start.position[0] >= 1);
      records.push({ build, gpuTiming: gpu, settings, ...result });
      await saveProgress(false);
      console.log(channel, build, place, quality, water, population, `${result.durationMs.toFixed(1)} ms`,
        `p50=${result.medianMs.toFixed(1)} p95=${result.p95Ms.toFixed(1)} p99=${result.p99Ms.toFixed(1)}`,
        `skip=${result.timing?.intentionalSkips ?? 'baseline'}`);
    } finally {
      if (moving) await page.keyboard.up('w');
    }
  }

  if (mode === 'diagnose') {
    const site = await serveSite({ port: 0, root: baseline, mount, quiet: true });
    sites.push(site);
    await ready(page, site.url);
    await trial('accepted-11b', 'canonical', 'review', { externalRaf: true });
    await trial('accepted-11b', 'canonical', 'low', { externalRaf: true });
  }
  const site = await serveSite({ port: 0, root, mount, quiet: true });
  sites.push(site);
  await ready(page, site.url);
  if (mode === 'diagnose') {
    for (const gpu of [true, false]) {
      await trial('candidate', 'canonical', 'review', { gpu });
      await trial('candidate', 'canonical', 'low', { gpu });
    }
  } else {
    for (const place of ['rural', 'dock', 'gate', 'timber', 'outlook']) await trial('candidate', place, 'review');
    for (const place of ['canonical', 'pool']) {
      for (const water of channel === 'chrome' ? ['b', 'a'] : ['a', 'b']) {
        await trial('candidate', place, 'review', { duration: longMs, water });
      }
    }
    for (const place of ['crown', 'commercial']) {
      await trial('candidate', place, 'review', { duration: longMs });
    }
    await trial('candidate', 'canonical', 'review', { population: 'sparse' });
    await trial('candidate', 'commercial', 'review', { population: 'sparse' });
    await trial('candidate', 'canonical', 'low', { duration: longMs });
    await trial('candidate', 'commercial', 'review', { moving: true });
  }
  assert.deepEqual(errors, []);
  await saveProgress(true);
} finally {
  await browser.close();
  await Promise.all(sites.map(({ server }) => new Promise((done) => server.close(done))));
}
