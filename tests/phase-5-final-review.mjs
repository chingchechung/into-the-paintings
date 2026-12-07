import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdir, readFile, readdir, stat, writeFile } from 'node:fs/promises';
import { release, version as osVersion } from 'node:os';
import { join, resolve } from 'node:path';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { parseArgs } from 'node:util';
import { chromium } from 'playwright-core';
import { serveSite } from '../scripts/serve.mjs';
import { viewpoints } from '../src/viewpoints.js';
import { PLAYER } from '../src/world/config.js';
import { groundY } from '../src/world/terrain.js';

const { values: options } = parseArgs({ options: {
  stage: { type: 'string', default: 'final' }, root: { type: 'string' },
  output: { type: 'string', default: 'docs/evidence/phase-5-final' }, reference: { type: 'string' },
  browser: { type: 'string' }, headed: { type: 'boolean' }, capture: { type: 'boolean' },
  measure: { type: 'boolean' }, candidates: { type: 'boolean' }, clip: { type: 'boolean' }, inspector: { type: 'boolean' },
} });
assert(['baseline', 'final'].includes(options.stage));
assert([options.capture, options.measure, options.candidates, options.clip, options.inspector].filter(Boolean).length <= 1);
assert(options.stage !== 'baseline' || options.capture || options.measure);
const baseline = options.stage === 'baseline';
const stage = options.stage;
const root = resolve(options.root ?? (baseline ? '.review-output/phase-5-final-baseline-dist' : 'dist'));
const output = resolve(options.output);
const reference = resolve(options.reference ?? output);
const mount = '/review/phase-5/final-art/';
const desktop = { width: 1920, height: 1080 };
const fixed = { width: 1250, height: 1000 };
const skyTime = 8;
const timestamp = () => new Date().toISOString();
const state = (page) => page.evaluate(() => window.__skyReview.state());

function lookAt(x, z, targetX, targetZ, targetHeight, elevation = PLAYER.eyeHeight) {
  const eye = groundY(x, z) + elevation;
  const dx = targetX - x, dz = targetZ - z, dy = groundY(targetX, targetZ) + targetHeight - eye;
  return { position: [x, eye, z], yaw: Math.atan2(-dx, -dz) || 0, pitch: Math.atan2(dy, Math.hypot(dx, dz)) };
}

const named = (id, label, view = id, viewport = desktop) => ({ id, label, view, viewport });
const custom = (id, label, pose, view = 'path') => ({ ...named(id, label, view), pose });
const views = [
  named('painting-1250', 'Original Painting View · 1250 × 1000', 'canonical', fixed),
  named('painting-1920', 'Original Painting View · 1920 × 1080', 'canonical'),
  named('downhill', 'Downhill road and verges', 'path'),
  named('entry', 'Village entrance'),
  named('left', 'Left primary road'), named('right', 'Right primary road'),
  named('cross1', 'First transverse street'), named('cross2', 'Second transverse street'),
  named('church', 'Church side and clearing'),
  custom('church-entry', 'Church entrance', lookAt(12.6, -50.7, 12, -57, 2.35), 'church'),
  custom('detailed-house', 'Detailed west branch house', lookAt(-20.8, -42.5, -26.25, -40.5, 2.3), 'left'),
  custom('simplified-house', 'Simplified west mid house', lookAt(-21.9, -70.05, -26.9, -69.4, 1.8), 'left'),
  custom('windows-and-paving', 'Windows, wall base, plants and paving', lookAt(-23, -68.4, -26.8, -69.9, 1.15), 'left'),
  custom('olive-grove', 'Hillside olive grove', lookAt(-13, 81, -19, 76, 1.7)),
  custom('wildflowers', 'Wildflowers above the downhill road', lookAt(3, 57, 1, 53.5, .50)),
  named('outskirts', 'Countryside and outskirts'),
  named('rear', 'Rear-facing sky'), named('zenith', 'Zenith'),
];
const byId = Object.fromEntries(views.map((view) => [view.id, view]));
const lowShots = new Set(['painting-1920', 'church-entry', 'olive-grove']);
const candidateViews = ['painting-1250', 'painting-1920', 'downhill', 'entry', 'left', 'right', 'cross1', 'cross2',
  'church', 'church-entry', 'detailed-house', 'simplified-house', 'olive-grove', 'outskirts', 'rear', 'zenith'];
const lanternViews = [
  custom('lantern-west', 'House bracket, ironwork and glazed lamp', lookAt(-24.1, -41.05, -25.72, -42.05, 2.75, 2.20), 'left'),
  custom('lantern-church', 'Church lantern and surrounding stone', lookAt(14.1, -54.65, 13.37, -56.57, 2.90, 2.09), 'church'),
  custom('lantern-entry', 'Entry lantern, light on the wall and ground', lookAt(-11.5, -11.7, -15.29, -13.67, 1.45), 'entry'),
];

async function writeJson(name, data) {
  await writeFile(join(output, name), `${JSON.stringify(data, null, 2)}\n`);
}

async function frames(page) {
  // Three frame callbacks also cover the existing alternate-frame Low cap.
  await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(done)))));
}

async function openWorld(browser, url, view, { quality = 'review', backend, reducedMotion = 'no-preference',
  audioFault = false, auditAudio = false, interactive = false } = {}) {
  const context = await browser.newContext({ viewport: view.viewport, deviceScaleFactor: 1, reducedMotion });
  try {
    if (audioFault) await context.addInitScript(() => {
      class UnavailableAudioContext { constructor() { throw new Error('Simulated unavailable audio device'); } }
      window.AudioContext = UnavailableAudioContext;
      window.webkitAudioContext = UnavailableAudioContext;
    });
    if (auditAudio) await context.addInitScript(() => {
      const contexts = [], buffers = [], sources = [];
      class AuditedAudioContext extends window.AudioContext {
        constructor(...args) {
          super(...args);
          contexts.push(this);
        }
        createBuffer(...args) {
          const buffer = super.createBuffer(...args);
          buffers.push(buffer);
          return buffer;
        }
        createBufferSource() {
          const source = super.createBufferSource();
          const record = { source, starts: 0 };
          const start = source.start.bind(source);
          source.start = (...args) => { start(...args); record.starts += 1; };
          sources.push(record);
          return source;
        }
      }
      window.AudioContext = AuditedAudioContext;
      window.webkitAudioContext = AuditedAudioContext;
      window.__audioAudit = () => ({
        contexts: contexts.length, state: contexts.at(-1)?.state ?? null, time: contexts.at(-1)?.currentTime ?? 0,
        buffers: buffers.map(({ length, sampleRate, numberOfChannels }) => ({ length, sampleRate, numberOfChannels })),
        sources: sources.map(({ source, starts }) => ({ loop: source.loop, starts, buffer: buffers.indexOf(source.buffer) })),
      });
    });
    const page = await context.newPage();
    const errors = [], resources = [];
    page.on('pageerror', (error) => errors.push({ text: error.message }));
    page.on('console', (entry) => {
      if (entry.type() === 'error') errors.push({ text: entry.text(), address: entry.location().url });
    });
    page.on('response', (response) => resources.push({ path: new URL(response.url()).pathname,
      status: response.status(), type: response.headers()['content-type'] }));
    const origin = new URL(url).origin;
    await context.route('**/*', (route) => {
      const requested = new URL(route.request().url());
      if (requested.origin !== origin || !requested.pathname.startsWith(mount)) {
        errors.push({ text: `Runtime request outside the nested static world: ${requested.href}` });
        return route.abort();
      }
      return route.continue();
    });
    const query = new URLSearchParams({ review: '1', sky: 'C', motion: 'off', quality, view: view.view });
    if (view.viewport === fixed) query.set('frame', 'painting');
    if (backend) query.set('backend', backend);
    assert((await page.goto(`${url}?${query}`)).ok());
    await page.waitForSelector('#stage[data-ready="true"]', { timeout: 20000 });
    await page.evaluate(({ pose, time, interactive }) => {
      const review = window.__skyReview;
      if (pose) review.setPose(pose);
      review.setTime(time);
      review.setCapture(!interactive);
      if (interactive) document.getElementById('settings').open = true;
    }, { pose: view.pose, time: skyTime, interactive });
    await page.waitForFunction(() => {
      const now = window.__skyReview.state();
      return Number.isFinite(now.architectureReadyMs) && Number.isFinite(now.environment.readyMs);
    }, null, { timeout: 20000 });
    await frames(page);
    return { page, context, errors, resources };
  } catch (error) {
    await context.close();
    throw error;
  }
}

function checkPage({ errors, resources }) {
  assert.deepEqual(errors, []);
  assert.deepEqual(resources.filter(({ status }) => status >= 400), []);
}

function record({ backend, gpu, mode, skyArt, time, quality, pose, fov, aspect, res, pixelRatio, cameraMode, drawCalls, triangles,
  firstRenderMs, firstSubmitMs, architectureReadyMs, contextLost, textureMiB, environment, lighting, audio }) {
  assert.equal(contextLost, false);
  return { backend, gpu, mode, skyArt, time, quality, pose, fov, aspect, res, pixelRatio, cameraMode, drawCalls,
    triangles, firstRenderMs, firstSubmitMs, architectureReadyMs, textureMiB, environment, lighting, audio };
}

const image = (page, type = 'jpeg') => page.locator('#world').screenshot({ type,
  ...(type === 'jpeg' && { quality: 88 }), animations: 'disabled' });

async function sheet(page, name, rows) {
  const base64 = await page.evaluate(async (input) => {
    const columns = input[0].length, pad = 8, caption = 27;
    const tileWidth = columns === 2 ? 740 : 535;
    const images = await Promise.all(input.map((row) => Promise.all(row.map(async ({ label, base64 }) => {
      const picture = new Image();
      picture.src = `data:image/jpeg;base64,${base64}`;
      await picture.decode();
      return { label, picture };
    }))));
    const heights = images.map((row) => Math.min(570, Math.round(tileWidth * row[0].picture.height / row[0].picture.width)));
    const canvas = document.createElement('canvas');
    canvas.width = columns * (tileWidth + pad) + pad;
    canvas.height = heights.reduce((sum, height) => sum + height + pad + caption, pad);
    const context = canvas.getContext('2d');
    context.fillStyle = '#151c27';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.fillStyle = '#f3ece3';
    context.font = '17px system-ui';
    let y = pad;
    images.forEach((row, index) => {
      row.forEach(({ label, picture }, column) => {
        const x = pad + column * (tileWidth + pad);
        const width = Math.round(heights[index] * picture.width / picture.height);
        context.fillText(label, x + 4, y + 20, tileWidth - 8);
        context.drawImage(picture, x + (tileWidth - width) / 2, y + caption, width, heights[index]);
      });
      y += heights[index] + pad + caption;
    });
    return canvas.toDataURL('image/webp', .91).split(',')[1];
  }, rows.map((row) => row.map(({ label, bytes }) => ({ label, base64: bytes.toString('base64') }))));
  await writeFile(join(output, `${name}.webp`), Buffer.from(base64, 'base64'));
}

async function withSheetPage(browser, callback) {
  const page = await browser.newPage();
  try { await callback(page); } finally { await page.close(); }
}

async function captureWorld(browser, url) {
  const prior = baseline ? null : JSON.parse(await readFile(join(reference, 'baseline-world.json'), 'utf8'));
  const data = { stage, capturedAt: timestamp(), browser: browser.version(), shots: {} };
  const finalImages = new Map(), pairs = new Map(), qualityRows = [];
  for (const view of views) {
    for (const quality of lowShots.has(view.id) ? ['review', 'low'] : ['review']) {
      const id = quality === 'low' ? `${view.id}-low` : view.id;
      const session = await openWorld(browser, url, view, { quality });
      try {
        if (!baseline) {
          await session.page.evaluate(() => window.__skyReview.setEnvironmentTime(0));
          await frames(session.page);
        }
        const current = record(await state(session.page));
        assert.equal(current.time, skyTime);
        assert.equal(current.quality, quality);
        assert.equal(current.environment.vegetation.total, 807);
        assert.equal(current.environment.vegetation.colliders, 45);
        const bytes = await image(session.page);
        await writeFile(join(output, `${stage}-${id}.jpg`), bytes);
        data.shots[id] = current;
        if (prior) {
          for (const key of ['mode', 'time', 'quality', 'pose', 'fov', 'aspect', 'res', 'pixelRatio', 'cameraMode']) {
            assert.deepEqual(current[key], prior.shots[id][key], `${id} preserves ${key}`);
          }
          const before = await readFile(join(reference, `baseline-${id}.jpg`));
          finalImages.set(id, bytes);
          pairs.set(id, [{ label: `${view.label} · Phase 5.4`, bytes: before }, { label: `${view.label} · Phase 5 final`, bytes }]);
          if (quality === 'low') qualityRows.push([
            { label: `${view.label} · Review`, bytes: finalImages.get(view.id) }, { label: `${view.label} · Low`, bytes },
          ]);
        }
        checkPage(session);
      } finally {
        await session.context.close();
      }
    }
  }
  await writeJson(`${stage}-world.json`, data);
  if (!baseline) await withSheetPage(browser, async (page) => {
    for (const [name, ids] of Object.entries({
      'painting-before-after': ['painting-1250', 'painting-1920'],
      'roads-before-after': ['downhill', 'entry', 'left', 'right', 'cross1', 'cross2'],
      'village-before-after': ['church', 'church-entry', 'detailed-house', 'simplified-house', 'windows-and-paving'],
      'landscape-before-after': ['wildflowers', 'olive-grove', 'outskirts'],
      'sky-before-after': ['rear', 'zenith'],
    })) await sheet(page, name, ids.map((id) => pairs.get(id)));
    await sheet(page, 'review-low', qualityRows);
  });
  if (!baseline) await captureDetails(browser, url);
  console.log(`${stage}: captured ${Object.keys(data.shots).length} matched views in ${browser.version()}`);
}

async function pixelDifference(page, first, second, type = 'png') {
  return page.evaluate(async ({ sources, type }) => {
    const pictures = await Promise.all(sources.map(async (data) => {
      const picture = new Image();
      picture.src = `data:image/${type};base64,${data}`;
      await picture.decode();
      const canvas = document.createElement('canvas');
      canvas.width = picture.width;
      canvas.height = picture.height;
      const context = canvas.getContext('2d');
      context.drawImage(picture, 0, 0);
      return context.getImageData(0, 0, picture.width, picture.height).data;
    }));
    const [a, b] = pictures;
    let changed = 0, total = 0;
    for (let i = 0; i < a.length; i += 4) {
      const delta = Math.max(Math.abs(a[i] - b[i]), Math.abs(a[i + 1] - b[i + 1]), Math.abs(a[i + 2] - b[i + 2]));
      if (delta > 2) changed += 1;
      total += delta;
    }
    return { fraction: changed / (a.length / 4), averageMaxChannel: total / (a.length / 4) };
  }, { sources: [first.toString('base64'), second.toString('base64')], type });
}

async function atEnvironmentTime(page, time) {
  await page.evaluate((value) => window.__skyReview.setEnvironmentTime(value), time);
  await frames(page);
}

async function captureDetails(browser, url) {
  const records = { browser: browser.version(), capturedAt: timestamp(), motion: [], sky: [], lantern: [] };
  const animationRows = [], skyRows = [], lanternRows = [];
  for (const view of [byId.wildflowers, byId['olive-grove'], byId['painting-1250'], lanternViews[1]]) {
    const session = await openWorld(browser, url, view);
    try {
      const row = [], times = [];
      let first;
      for (const time of [0, 1.7, 3.6]) {
        await atEnvironmentTime(session.page, time);
        const png = await image(session.page, 'png');
        first ??= png;
        times.push({ time, differenceFromZero: await pixelDifference(session.page, first, png) });
        row.push({ label: `${view.label} · ${time.toFixed(1)} s`, bytes: await image(session.page) });
      }
      records.motion.push({ view: view.id, times });
      animationRows.push(row);
      checkPage(session);
    } finally {
      await session.context.close();
    }
  }
  for (const id of ['painting-1250', 'painting-1920', 'rear', 'zenith']) {
    const session = await openWorld(browser, url, byId[id]);
    try {
      await atEnvironmentTime(session.page, 0);
      await session.page.evaluate(() => window.__skyReview.setSkyArt('original'));
      await frames(session.page);
      const original = await image(session.page);
      const originalPNG = await image(session.page, 'png');
      await session.page.evaluate(() => window.__skyReview.setSkyArt('study'));
      await frames(session.page);
      const study = await image(session.page);
      records.sky.push({ view: id, difference: await pixelDifference(session.page, originalPNG, await image(session.page, 'png')) });
      skyRows.push([{ label: `${byId[id].label} · Original C`, bytes: original },
        { label: `${byId[id].label} · Painterly study`, bytes: study }]);
      checkPage(session);
    } finally {
      await session.context.close();
    }
  }
  for (const view of lanternViews) {
    const session = await openWorld(browser, url, view);
    try {
      await atEnvironmentTime(session.page, 0);
      await session.page.evaluate(() => window.__skyReview.setLighting('l2'));
      await frames(session.page);
      const warm = await image(session.page);
      const warmPNG = await image(session.page, 'png');
      await session.page.evaluate(() => window.__skyReview.setLighting('l1'));
      await frames(session.page);
      records.lantern.push({ view: view.id, difference: await pixelDifference(session.page, warmPNG, await image(session.page, 'png')) });
      lanternRows.push([{ label: `${view.label} · L1`, bytes: await image(session.page) },
        { label: `${view.label} · L2`, bytes: warm }]);
      checkPage(session);
    } finally {
      await session.context.close();
    }
  }
  await writeJson('art-detail-comparison.json', records);
  await withSheetPage(browser, async (page) => {
    await sheet(page, 'animation-times', animationRows);
    await sheet(page, 'sky-variant-comparison', skyRows);
    await sheet(page, 'lantern-inspection', lanternRows);
  });
  await captureLanternModel(browser, url);
}

async function captureLanternModel(browser, url) {
  const page = await browser.newPage({ viewport: { width: 1100, height: 790 } });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (entry) => { if (entry.type() === 'error') errors.push(entry.text()); });
  try {
    assert((await page.goto(new URL('environment-review.html?asset=lantern&light=night', url).href)).ok());
    await page.waitForSelector('#inspector[data-ready="true"][data-asset="lantern"]');
    assert.match(await page.locator('#geometry').textContent(), /\d+ triangles/);
    const inspection = [];
    for (const [light, angles] of [['night', ['elevated', 'front']], ['neutral', ['side', 'rear']]]) {
      await page.locator('#light').selectOption(light);
      const row = [];
      for (const angle of angles) {
        await page.locator('#angle').selectOption(angle);
        await frames(page);
        row.push({ label: `${light} · ${angle}`, bytes: await page.locator('#preview').screenshot({ type: 'jpeg', quality: 88 }) });
      }
      inspection.push(row);
    }
    await sheet(page, 'lantern-model-inspector', inspection);
    assert.deepEqual(errors, []);
  } finally {
    await page.close();
  }
  const view = custom('window-spill', 'East-lane window and paving', lookAt(21.6, -58.9, 26.29, -57.5, 1.30), 'right');
  const session = await openWorld(browser, url, view);
  try {
    await atEnvironmentTime(session.page, 0);
    await session.page.evaluate(() => window.__skyReview.setLighting('l1'));
    await frames(session.page);
    const unlit = await image(session.page);
    await session.page.evaluate(() => window.__skyReview.setLighting('l2'));
    await frames(session.page);
    const lit = await image(session.page);
    await sheet(session.page, 'window-spill', [[{ label: `${view.label} · L1`, bytes: unlit }, { label: `${view.label} · L2`, bytes: lit }]]);
    checkPage(session);
  } finally {
    await session.context.close();
  }
}

async function captureClip(browser, url) {
  const session = await openWorld(browser, url, byId.wildflowers);
  try {
    const rate = 15;
    const frames = 45;
    const clip = { x: 690, y: 360, width: 504, height: 438 };
    const samples = [];
    for (let frame = 0; frame < frames; frame += 1) {
      await atEnvironmentTime(session.page, frame / rate);
      samples.push(await session.page.screenshot({ clip, type: 'png' }));
    }
    checkPage(session);
    const encoder = spawn('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-f', 'image2pipe',
      '-framerate', String(rate), '-i', 'pipe:0', '-an', '-c:v', 'libvpx-vp9', '-pix_fmt', 'yuv420p',
      '-crf', '27', '-b:v', '0', join(output, 'wildflower-motion.webm')], { stdio: ['pipe', 'ignore', 'inherit'] });
    const [result] = await Promise.all([once(encoder, 'exit'), pipeline(Readable.from(samples), encoder.stdin)]);
    assert.equal(result[0], 0, 'FFmpeg encoded the captured real scene frames');
    const bytes = (await stat(join(output, 'wildflower-motion.webm'))).size;
    await writeJson('wildflower-motion.json', { browser: browser.version(), pose: byId.wildflowers.pose,
      viewport: desktop, clip, frames, rate, skyTime, bytes });
    console.log(`Captured ${frames} real environment-animation frames, ${bytes} bytes`);
  } finally {
    await session.context.close();
  }
}

async function sizeOnDisk(path) {
  const files = (await readdir(path, { recursive: true, withFileTypes: true })).filter((entry) => entry.isFile());
  const sizes = await Promise.all(files.map((entry) => stat(join(entry.parentPath, entry.name)).then(({ size }) => size)));
  return { files: sizes.length, bytes: sizes.reduce((total, bytes) => total + bytes, 0) };
}

function getTiming(sample) {
  const { medianMs, p95Ms, p99Ms, gpuMedianMs, gpuSamples, gpuDisjoint, cpuSubmitMedianMs,
    durationMs, drawCalls, triangles, samples, pose, contextLost } = sample;
  assert.equal(contextLost, false);
  return { medianMs, p95Ms, p99Ms, gpuMedianMs, gpuSamples, gpuDisjoint, cpuSubmitMedianMs,
    durationMs, drawCalls, triangles, samples, pose };
}

async function takeTrial(page, durationMs, movement) {
  if (movement) {
    await page.locator('#world').focus();
    if (movement === 'shift') await page.keyboard.down('Shift');
    await page.keyboard.down('w');
  }
  try {
    return getTiming(await page.evaluate((ms) => window.__skyReview.measure({ durationMs: ms, sweep: false }), durationMs));
  } finally {
    if (movement) {
      await page.keyboard.up('w');
      if (movement === 'shift') await page.keyboard.up('Shift');
    }
  }
}

function benchmarkCases() {
  const cases = [];
  for (const id of ['painting-1920', 'downhill', 'entry', 'cross1', 'church-entry', 'olive-grove']) {
    for (const quality of ['review', 'low']) {
      cases.push({ id, quality, switches: 'default', motion: true });
    }
  }
  cases.push({ id: 'downhill', quality: 'review', switches: 'default', motion: true, movement: 'normal' },
    { id: 'cross1', quality: 'low', switches: 'default', motion: true, movement: 'shift' });
  if (!baseline) cases.push(
    { id: 'church-entry', quality: 'review', switches: 'lighting-baseline', lighting: 'baseline', motion: false },
    { id: 'church-entry', quality: 'review', switches: 'lighting-l1', lighting: 'l1', motion: false },
    { id: 'church-entry', quality: 'review', switches: 'lighting-l2', lighting: 'l2', motion: false },
    { id: 'church-entry', quality: 'review', switches: 'lighting-l3', lighting: 'l3', motion: false },
    { id: 'olive-grove', quality: 'review', switches: 'motion-off', motion: false },
    { id: 'downhill', quality: 'review', switches: 'audio-on', motion: true, audio: true, movement: 'normal' },
  );
  return cases;
}

async function measureWorld(browser, url, channel) {
  const cdp = await browser.newBrowserCDPSession();
  const { gpu } = await cdp.send('SystemInfo.getInfo');
  await cdp.detach();
  const data = { stage, capturedAt: timestamp(), channel, browser: browser.version(), headless: !options.headed,
    os: osVersion(), osRelease: release(), renderer: gpu.auxAttributes.glRenderer, gpuCompositing: gpu.featureStatus.gpu_compositing,
    gpu: gpu.devices.map(({ deviceString, driverVendor, driverVersion }) => ({ deviceString, driverVendor, driverVersion })),
    build: await sizeOnDisk(root), viewport: desktop, deviceScaleFactor: 1, repeats: 2, durationMs: 2500,
    setup: 'Cold nested HTTP loopback; fresh context per case, disabled HTTP cache with Playwright routing. WebGL 2 Hybrid C, t=8 s, DPR 1, 1 s warm-up after assets. Stationary unless marked movement. Walking trials use real pressed keys with a matched grounded starting pose.', cases: [],
  };
  const filename = `${stage}-metrics-${channel}.json`;
  for (const test of benchmarkCases()) {
    const view = byId[test.id];
    const session = await openWorld(browser, url, view, { quality: test.quality, interactive: test.audio === true, auditAudio: test.audio === true });
    try {
      if (!baseline) {
        await session.page.evaluate(({ motion, lighting }) => {
          const review = window.__skyReview;
          if (lighting) review.setLighting(lighting);
          if (motion) review.setEnvironmentMotion(true);
          else review.setEnvironmentTime(0);
        }, test);
        if (test.audio) {
          await session.page.locator('#sound').click();
          await session.page.waitForFunction(() => window.__skyReview.state().audio.playing);
          await session.page.evaluate(() => window.__skyReview.setCapture(true));
        }
      }
      await session.page.waitForTimeout(1000);
      const settled = record(await state(session.page));
      const trials = [];
      for (let run = 0; run < data.repeats; run += 1) {
        if (test.movement) await session.page.evaluate((pose) => window.__skyReview.setPose(pose), settled.pose);
        const trial = await takeTrial(session.page, data.durationMs, test.movement);
        if (test.movement) {
          const [x, , z] = settled.pose.position;
          const [endX, , endZ] = trial.pose.position;
          trial.horizontalTravelMetres = Math.hypot(endX - x, endZ - z);
          assert(trial.horizontalTravelMetres > 3, `${test.id} actually traverses the road during the timed trial`);
        }
        trials.push(trial);
      }
      const audioAfter = test.audio ? (await state(session.page)).audio : undefined;
      if (audioAfter) {
        assert(audioAfter.playing);
        assertSingleAmbience(await audioGraph(session.page));
      }
      const assets = await session.page.evaluate(() => performance.getEntriesByType('resource')
        .filter(({ name }) => name.includes('/assets/')).map(({ name, responseEnd, duration, encodedBodySize, transferSize }) =>
          ({ path: new URL(name).pathname, responseEnd, duration, encodedBodySize, transferSize })));
      checkPage(session);
      data.cases.push({ ...test, settled, trials, assets, audioAfter });
      await writeJson(filename, data);
      console.log(`${stage} ${channel} ${test.id} ${test.quality} ${test.switches}${test.movement ? ` ${test.movement}` : ''}: ${trials.map(({ medianMs }) => medianMs.toFixed(2)).join(' / ')} ms`);
    } finally {
      await session.context.close();
    }
  }
}

async function compareLighting(browser, url) {
  const rows = new Map(), data = { capturedAt: timestamp(), browser: browser.version(), shots: {} };
  for (const id of candidateViews) {
    const session = await openWorld(browser, url, byId[id]);
    try {
      const row = [];
      for (const [preset, label] of [['l1', 'L1 Subtle Night'], ['l2', 'L2 Warm Village'], ['l3', 'L3 Artistic Night']]) {
        await session.page.evaluate((value) => {
          const review = window.__skyReview;
          review.setEnvironmentTime(0);
          review.setLighting(value);
        }, preset);
        await frames(session.page);
        const bytes = await image(session.page);
        data.shots[`${id}-${preset}`] = record(await state(session.page));
        if (['painting-1250', 'church-entry'].includes(id)) await writeFile(join(output, `candidate-${id}-${preset}.jpg`), bytes);
        row.push({ label: `${byId[id].label} · ${label}`, bytes });
      }
      rows.set(id, row);
      checkPage(session);
    } finally {
      await session.context.close();
    }
  }
  await writeJson('lighting-candidates.json', data);
  await withSheetPage(browser, async (page) => {
    for (const [name, ids] of Object.entries({
      'lighting-candidates-composition': ['painting-1250', 'painting-1920', 'downhill'],
      'lighting-candidates-roads': ['entry', 'left', 'right', 'cross1', 'cross2'],
      'lighting-candidates-architecture': ['church', 'church-entry', 'detailed-house', 'simplified-house'],
      'lighting-candidates-landscape': ['olive-grove', 'outskirts', 'rear', 'zenith'],
    })) await sheet(page, name, ids.map((id) => rows.get(id)));
  });
}

async function holdWalk(page, milliseconds, shift = false) {
  await page.locator('#world').focus();
  if (shift) await page.keyboard.down('Shift');
  await page.keyboard.down('w');
  let speed;
  try {
    await page.waitForTimeout(milliseconds);
    speed = (await state(page)).walkSpeed;
  }
  finally {
    await page.keyboard.up('w');
    if (shift) await page.keyboard.up('Shift');
  }
  await frames(page);
  return speed;
}

function horizontalTravel(before, after) {
  return Math.hypot(before.position[0] - after.position[0], before.position[2] - after.position[2]);
}

const audioGraph = (page) => page.evaluate(() => window.__audioAudit());

function assertSingleAmbience(graph) {
  assert.equal(graph.contexts, 1);
  assert.deepEqual(graph.buffers, [{ length: 384000, sampleRate: 24000, numberOfChannels: 1 }]);
  assert.deepEqual(graph.sources, [{ loop: true, starts: 1, buffer: 0 }]);
}

async function checkAudio(page) {
  const initial = (await state(page)).audio;
  assert.equal(initial.enabled, false);
  assert.equal(initial.playing, false);
  assert.equal(initial.ambienceSources, 0);
  assert.equal(initial.generatedPCMBytes, 0);
  assert.deepEqual(await audioGraph(page), { contexts: 0, state: null, time: 0, buffers: [], sources: [] });
  const noAudioStart = await state(page);
  await holdWalk(page, 600);
  assert(horizontalTravel(noAudioStart.pose, (await state(page)).pose) > 1.2);
  assert.equal((await audioGraph(page)).contexts, 0, 'Movement with sound off does not initialize Web Audio');
  await page.evaluate(() => window.__skyReview.setView('path'));
  await page.locator('#sound').click();
  await page.waitForFunction(() => window.__skyReview.state().audio.playing);
  const start = (await state(page)).audio;
  assert.equal(start.ambienceSources, 1);
  assert.equal(start.audioAssetBytes, 0);
  assert.equal(start.generatedPCMBytes, 1536000);
  assert(Number.isFinite(start.startupMs));
  const graphAtStart = await audioGraph(page);
  assertSingleAmbience(graphAtStart);
  await page.locator('#volume').fill('31');
  assert.equal((await state(page)).audio.volume, .31);
  await page.waitForTimeout(350);
  const stationary = await audioGraph(page);
  assertSingleAmbience(stationary);
  assert(stationary.time > graphAtStart.time && stationary.state === 'running', 'Ambience plays while stationary');

  const surfaceCases = [
    ['gravel', viewpoints.path],
    ['grass', lookAt(6.1, 66, 8, 66, PLAYER.eyeHeight)],
    ['stone', viewpoints.cross1],
  ];
  const walks = [];
  for (const [surface, pose] of surfaceCases) {
    for (const shift of [false, true]) {
      await page.evaluate((position) => window.__skyReview.setPose(position), pose);
      const before = await state(page);
      const audioBefore = await audioGraph(page);
      const speed = await holdWalk(page, 550, shift);
      const after = await state(page);
      const graph = await audioGraph(page);
      const travelled = horizontalTravel(before.pose, after.pose);
      assert.equal(speed, shift ? PLAYER.walkSpeed * PLAYER.sprintMultiplier : PLAYER.walkSpeed);
      assert(travelled > speed * .3, `${surface}: player actually moves (${travelled} m)`);
      assert(after.audio.playing && graph.time > audioBefore.time, `${surface}: ambience keeps playing while walking`);
      assertSingleAmbience(graph);
      walks.push({ surface, travelled, shift, speed, clockAdvance: graph.time - audioBefore.time });
    }
  }

  const blocked = lookAt(-22, -41.1, -30, -41.1, PLAYER.eyeHeight);
  await page.evaluate((pose) => {
    const review = window.__skyReview;
    review.setPose(pose);
    for (let i = 0; i < 20; i += 1) review.walk(.10, 1, 0, true);
  }, blocked);
  const beforeWall = await state(page);
  await holdWalk(page, 470, true);
  const afterWall = await state(page);
  assert(horizontalTravel(beforeWall.pose, afterWall.pose) < .12);
  assert(afterWall.audio.playing);
  assertSingleAmbience(await audioGraph(page));

  async function controlVisibility(hidden) {
    await page.evaluate((value) => {
      if (value) Object.defineProperty(document, 'hidden', { configurable: true, value: true });
      else delete document.hidden;
      document.dispatchEvent(new Event('visibilitychange'));
    }, hidden);
  }
  const secondTab = await page.context().newPage();
  let nativeVisibility = false;
  let paused;
  try {
    await secondTab.bringToFront();
    nativeVisibility = await page.waitForFunction(() => document.hidden, null, { polling: 50, timeout: 800 })
      .then(() => true, () => false);
    if (!nativeVisibility) await controlVisibility(true);
    await page.waitForFunction(() => {
      const { audio } = window.__skyReview.state();
      return !audio.visible && !audio.playing && audio.status === 'paused' && window.__audioAudit().state === 'suspended';
    }, null, { polling: 50 });
    paused = (await state(page)).audio;
    const pauseTime = (await audioGraph(page)).time;
    await page.waitForTimeout(250);
    assert.equal((await audioGraph(page)).time, pauseTime, 'The hidden tab does not advance the audio clock');
  } finally {
    await page.bringToFront();
    await secondTab.close();
    if (!nativeVisibility) await controlVisibility(false);
  }
  await page.waitForFunction(() => window.__skyReview.state().audio.playing);
  await page.locator('#restore').click();
  const restored = await state(page);
  assert.equal(restored.fov, 49.5);
  assert.equal(restored.cameraMode, 'PAINTING_VIEW');
  assert(restored.audio.playing);
  assert.equal(restored.audio.volume, .31);
  assertSingleAmbience(await audioGraph(page));
  for (let cycle = 0; cycle < 3; cycle += 1) {
    await page.locator('#sound').click();
    await page.waitForFunction(() => window.__audioAudit().state === 'suspended');
    await page.locator('#sound').click();
    await page.waitForFunction(() => window.__skyReview.state().audio.playing);
    assertSingleAmbience(await audioGraph(page));
  }
  await page.locator('#sound').click();
  await page.waitForFunction(() => window.__skyReview.state().audio.status === 'off' && window.__audioAudit().state === 'suspended');
  const off = (await state(page)).audio;
  assert.equal(off.playing, false);
  const finalGraph = await audioGraph(page);
  assertSingleAmbience(finalGraph);
  return { initial, start, stationary, walks, wallTravel: horizontalTravel(beforeWall.pose, afterWall.pose), paused,
    restored: restored.audio, off, finalGraph,
    visibilityMethod: nativeVisibility ? 'Browser switched to another tab' : 'Second tab with controlled document.hidden and real visibilitychange handler' };
}

async function compareMotion(page) {
  await page.evaluate((pose) => {
    const review = window.__skyReview;
    review.setView('path');
    review.setPose(pose);
  }, byId.wildflowers.pose);
  await atEnvironmentTime(page, 0);
  const stationary = await image(page, 'png');
  await atEnvironmentTime(page, 1.7);
  const displaced = await image(page, 'png');
  const changed = await pixelDifference(page, stationary, displaced);
  assert(changed.fraction > .00001, 'Actual vegetation pixels move at a fixed camera and fixed sky time');
  await page.waitForTimeout(230);
  const paused = await pixelDifference(page, displaced, await image(page, 'png'));
  assert.equal(paused.fraction, 0, 'Paused environment clock produces the same rendered vegetation');
  await page.evaluate(() => window.__skyReview.setEnvironmentMotion(true));
  await page.waitForFunction(() => window.__skyReview.state().environment.motion.time > 1.78);
  const resumed = (await state(page)).environment.motion;
  assert(resumed.playing && resumed.animatedBatches > 0 && resumed.attributeBytes > 0);
  assert.equal((await state(page)).time, skyTime, 'Environment control leaves sky time fixed');
  return { changed, paused, resumed };
}

async function checkSky(page) {
  await page.evaluate(() => {
    const review = window.__skyReview;
    review.setView('canonical');
    review.showGround(false);
    review.setSkyArt('study');
  });
  await frames(page);
  const before = await image(page, 'png');
  await page.evaluate(() => {
    const review = window.__skyReview;
    const { pose } = review.state();
    pose.position = [pose.position[0] + 23, pose.position[1] + 5, pose.position[2] - 31];
    review.setPose(pose);
    review.setLighting('l3');
  });
  await frames(page);
  const stationaryDirections = await pixelDifference(page, before, await image(page, 'png'));
  assert(stationaryDirections.fraction < .0005, 'Translation and lighting do not move celestial directions');
  await page.evaluate(() => {
    const review = window.__skyReview;
    review.showGround(true);
    review.setSkyArt('original');
    review.setLighting('l2');
    review.setView('canonical');
  });
  return stationaryDirections;
}

async function collideTree(page, seconds) {
  const approaches = [[-4.95, 71.6], [-1.35, 68], [-4.95, 64.4], [-8.55, 68]]
    .map(([x, z]) => lookAt(x, z, -4.95, 68, PLAYER.eyeHeight));
  await atEnvironmentTime(page, seconds);
  return page.evaluate((poses) => {
    const review = window.__skyReview;
    return poses.map((pose) => [false, true].map((shift) => {
      review.setPose(pose);
      for (let i = 0; i < 16; i += 1) review.walk(.1, 1, 0, shift);
      return review.state().pose.position;
    }));
  }, approaches);
}

async function verifyWorld(browser, url, channel) {
  const data = { channel, browser: browser.version(), capturedAt: timestamp(), backends: {} };
  const session = await openWorld(browser, url, byId['church-entry'], { interactive: true, auditAudio: true });
  try {
    const { page } = session;
    const initial = record(await state(page));
    data.initial = initial;
    assert.equal(initial.skyArt, 'original');
    assert.equal(initial.lighting.preset, 'l2');
    assert.equal(initial.environment.vegetation.total, 807);
    assert.equal(initial.environment.vegetation.colliders, 45);
    await atEnvironmentTime(page, 0);
    const lighting = {};
    let phase54, nearWarmth;
    for (const value of ['baseline', 'l1', 'l2', 'l3']) {
      await page.locator('#lighting').selectOption(value);
      await frames(page);
      const snapshot = await state(page);
      lighting[value] = snapshot.lighting;
      assert.equal(snapshot.lighting.preset, value);
      assert.equal(snapshot.time, skyTime);
      assert.deepEqual(snapshot.pose, initial.pose);
      assert.equal(snapshot.lighting.shadows, 0);
      assert(snapshot.lighting.totalLights <= 10);
      assert(snapshot.lighting.activeLocalLights <= 6);
      if (value === 'baseline') phase54 = await image(page, 'png');
      if (value === 'l2') {
        assert(lighting.l2.activeLocalLights > 0 && lighting.l2.lanterns >= 5);
        nearWarmth = await image(page, 'png');
      }
    }
    assert.equal(lighting.baseline.activeLocalLights, 0);
    assert.equal(lighting.l1.activeLocalLights, 0);
    assert.equal(lighting.l2.activeLocalLights, lighting.l3.activeLocalLights);
    data.lighting = lighting;
    data.nearWarmth = await pixelDifference(page, phase54, nearWarmth);
    assert(data.nearWarmth.fraction > .01, 'Warm lighting changes actual church-front pixels');
    data.sky = await checkSky(page);
    data.motion = await compareMotion(page);
    data.collision = await collideTree(page, 0);
    assert.deepEqual(await collideTree(page, 3.6), data.collision, 'Wind leaves cypress collisions unchanged');
    await page.locator('#quality').selectOption('low');
    await frames(page);
    const low = await state(page);
    assert.equal(low.environment.vegetation.visible, 418);
    assert.equal(low.lighting.activeLocalLights, lighting.l2.activeLocalLights);
    assert.deepEqual(await collideTree(page, 3.6), data.collision, 'Low retains the same dense-crown perimeter');
    await page.locator('#quality').selectOption('review');
    await page.evaluate(() => window.__skyReview.setView('path'));
    data.audio = await checkAudio(page);
    assert(session.resources.every(({ type }) => !type?.startsWith('audio/')));

    await page.locator('#settings summary').click();
    await page.locator('#clean').click();
    assert.equal(await page.locator('#settings').evaluate((node) => node.inert || node.closest('[inert]') !== null), true);
    await page.locator('#show-controls').click();
    assert.equal(await page.locator('#settings').evaluate((node) => node.inert || node.closest('[inert]') !== null), false);
    await page.locator('#fullscreen').click();
    await page.waitForFunction(() => document.fullscreenElement?.id === 'stage');
    await page.locator('#fullscreen').click();
    await page.waitForFunction(() => document.fullscreenElement === null);
    checkPage(session);
  } finally {
    await session.context.close();
  }

  const reduced = await openWorld(browser, url, byId.downhill, { reducedMotion: 'reduce', interactive: true, audioFault: true });
  try {
    const { page } = reduced;
    const before = await state(page);
    assert.equal(before.environment.motion.playing, false);
    assert.equal(before.environment.motion.time, 0);
    await page.locator('#environment-motion').check();
    await page.waitForFunction(() => window.__skyReview.state().environment.motion.time > 0);
    await page.locator('#environment-motion').uncheck();
    assert.equal((await state(page)).environment.motion.playing, false);
    await page.locator('#sound').click();
    await page.waitForFunction(() => window.__skyReview.state().audio.status === 'unavailable');
    assert.equal((await state(page)).audio.enabled, false);
    assert.equal(await page.locator('#sound-status').isVisible(), true);
    const beforeWalk = await state(page);
    await holdWalk(page, 560);
    const after = await state(page);
    assert(horizontalTravel(beforeWalk.pose, after.pose) > 1.2);
    assert.equal(after.audio.playing, false);
    assert.equal(after.audio.ambienceSources, 0);
    assert.equal(after.audio.generatedPCMBytes, 0);
    data.reducedMotion = before.environment.motion;
    data.audioFailure = after.audio;
    checkPage(reduced);
  } finally {
    await reduced.context.close();
  }

  for (const backend of ['webgpu', 'tsl-webgl']) {
    const test = await openWorld(browser, url, byId.wildflowers, { backend });
    try {
      const loaded = record(await state(test.page));
      assert(loaded.backend === 'WebGL 2 (TSL)' || (backend === 'webgpu' && loaded.backend === 'Native WebGPU'));
      assert(loaded.lighting.activeLocalLights > 0);
      const motion = await compareMotion(test.page);
      const sky = await checkSky(test.page);
      data.backends[backend] = { backend: loaded.backend, lighting: loaded.lighting, motion, sky };
      checkPage(test);
    } finally {
      await test.context.close();
    }
  }
  await writeJson(`functional-${channel}.json`, data);
  console.log(`${channel} ${browser.version()} passed lighting, motion, sound, controls, direction and TSL checks`);
}

await mkdir(output, { recursive: true });
const { url, server } = await serveSite({ port: 0, mount, root });
try {
  const channels = options.browser ? [options.browser]
    : options.capture || options.candidates || options.clip || options.inspector ? ['chrome'] : ['chrome', 'msedge'];
  for (const channel of channels) {
    const browser = await chromium.launch({ channel, headless: !options.headed });
    try {
      if (options.capture) await captureWorld(browser, url);
      else if (options.measure) await measureWorld(browser, url, channel);
      else if (options.candidates) await compareLighting(browser, url);
      else if (options.clip) await captureClip(browser, url);
      else if (options.inspector) await captureLanternModel(browser, url);
      else await verifyWorld(browser, url, channel);
    } finally {
      await browser.close();
    }
  }
} finally {
  await new Promise((done) => server.close(done));
}
