import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, readFile, readdir, stat, writeFile } from 'node:fs/promises';
import { release, version as osVersion } from 'node:os';
import { join, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { chromium } from 'playwright-core';
import { PerspectiveCamera, Vector3 } from 'three';
import { serveSite } from '../scripts/serve.mjs';
import { features, frameRay } from '../src/sky/directions.js';
import { viewpoints } from '../src/viewpoints.js';
import { PLAYER } from '../src/world/config.js';
import { foregroundCrownColliders, foregroundCypress } from '../src/world/landscape-layout.js';
import { groundY } from '../src/world/terrain.js';

const { values: options } = parseArgs({ options: {
  stage: { type: 'string', default: 'final' }, root: { type: 'string' }, output: { type: 'string', default: 'docs/evidence/phase-5.4' },
  capture: { type: 'boolean' }, measure: { type: 'boolean' }, trees: { type: 'boolean' }, browser: { type: 'string' },
  headed: { type: 'boolean' }, selected: { type: 'string' }, reference: { type: 'string' },
} });
assert(['baseline', 'final'].includes(options.stage));
assert([options.capture, options.measure, options.trees].filter(Boolean).length <= 1);
assert(options.stage !== 'baseline' || options.capture || options.measure || options.trees, 'Choose a baseline capture or timed run.');
const baseline = options.stage === 'baseline' || options.trees;
const root = resolve(options.root ?? (baseline ? '.review-output/phase-5.4-baseline-dist' : 'dist'));
const output = resolve(options.output);
const reference = resolve(options.reference ?? output);
const mount = '/review/phase-5/ground/';
const cypressAsset = '/assets/vegetation/foreground-cypress.glb';
const fixed = { width: 1250, height: 1000 };
const desktop = { width: 1920, height: 1080 };
const stage = options.stage;
const state = (page) => page.evaluate(() => window.__skyReview.state());
const iso = () => new Date().toISOString();

function lookAt(x, z, targetX, targetZ, targetHeight, elevation = PLAYER.eyeHeight) {
  const y = groundY(x, z) + elevation;
  const dx = targetX - x, dz = targetZ - z, dy = groundY(targetX, targetZ) + targetHeight - y;
  return { position: [x, y, z], yaw: Math.atan2(-dx, -dz) || 0, pitch: Math.atan2(dy, Math.hypot(dx, dz)) };
}

const named = (id, label, view = id) => ({ id, label, view, viewport: desktop });
const custom = (id, label, pose, view = 'path') => ({ ...named(id, label, view), pose });
const tree = (id, label, x, z, elevation = PLAYER.eyeHeight, targetHeight = 5.2) =>
  custom(id, label, lookAt(x, z, -4.95, 68, targetHeight, elevation));
const views = [
  { ...named('painting-1250', 'Original Painting View · 1250 × 1000', 'canonical'), viewport: fixed },
  named('painting-1920', 'Original Painting View · 1920 × 1080', 'canonical'),
  custom('painting-walking', 'Hillside, Walking View', viewpoints.canonical),
  tree('cypress-front', 'Cypress, uphill side', -.8, 77.8),
  tree('cypress-rear', 'Cypress, downhill side', -4.65, 57.5),
  tree('cypress-east', 'Cypress, road side', 5.2, 68),
  tree('cypress-west', 'Cypress, west side', -15.1, 67.6),
  tree('cypress-close', 'Cypress, close lower crown', -2.45, 71.4, PLAYER.eyeHeight, 1.1),
  tree('cypress-elevated', 'Cypress, elevated', 3.6, 64, 7.9),
  named('downhill', 'Downhill road and its verges', 'path'),
  custom('dirt-gravel', 'Near downhill, soil and gravel', lookAt(3.3, 62, 3.6, 58, -.10)),
  named('entry', 'Village entrance'),
  custom('entry-transition', 'Entrance material transition', lookAt(0, -13.2, 0, -19, -.10), 'entry'),
  named('left', 'Left primary street'), named('right', 'Right primary street'),
  named('cross1', 'First transverse street'), named('cross2', 'Second transverse street'),
  custom('village-paving', 'Village paving, near view', lookAt(17, -49, 20.2, -49.2, -.12), 'cross1'),
  custom('church', 'Church clearing and surroundings', { ...viewpoints.church, pitch: .14 }, 'church'),
  custom('house-verge', 'Wall base, flowerpots and grass', lookAt(-22.1, -69, -26.1, -70.5, .77), 'left'),
  custom('wildflowers', 'Downhill shoulder and wildflowers', lookAt(3, 57, 1, 53.5, .24)),
  custom('olive-grove', 'Hillside olive grove', lookAt(-13, 81, -19, 76, 1.7)),
  custom('agricultural', 'Olive fields and cultivated rows', lookAt(39, 47, 34, 36, -.12)),
  named('outskirts', 'Countryside beyond the village'),
  custom('mountains', 'Alpilles ridge bands from the hillside', lookAt(13.5, 78, 23, -245, 39)),
];
const timed = new Set(['painting-1920', 'downhill', 'entry', 'left', 'right', 'cross1', 'cross2', 'church', 'olive-grove', 'outskirts']);
const qualityShots = new Set(['painting-1920', 'downhill', 'olive-grove']);
const viewFor = (id) => views.find((view) => view.id === id);

async function writeJson(name, data) {
  await writeFile(join(output, name), `${JSON.stringify(data, null, 2)}\n`);
}

async function frames(page) {
  await page.evaluate(() => new Promise((resolveFrame) => requestAnimationFrame(() => requestAnimationFrame(resolveFrame))));
}

async function openWorld(browser, url, view, { quality = 'review', intercept, backend, treeAudit = false } = {}) {
  const context = await browser.newContext({ viewport: view.viewport, deviceScaleFactor: 1, reducedMotion: 'no-preference' });
  const page = await context.newPage();
  const errors = [];
  const resources = [];
  page.on('pageerror', (error) => errors.push({ text: error.message }));
  page.on('console', (entry) => {
    if (entry.type() === 'error') errors.push({ text: entry.text(), address: entry.location().url });
  });
  page.on('response', (response) => resources.push({ address: response.url(), status: response.status(), type: response.headers()['content-type'] }));
  const origin = new URL(url).origin;
  await context.route('**/*', async (route) => {
    const address = new URL(route.request().url());
    if (address.origin !== origin || !address.pathname.startsWith(mount)) {
      errors.push({ text: `Runtime request outside the nested static site: ${address.href}` });
      return route.abort();
    }
    if (treeAudit && address.pathname.endsWith('/src/starry-night.js')) {
      const response = await route.fetch();
      const source = await response.text();
      const marker = 'state: readState, setMode:';
      assert(source.includes(marker), 'The review-state anchor is present');
      const hook = `treeEvidence: (part, visible) => {
        const tree = ground.children.find((child) => child.name === 'Refined foreground cypress')
          ?? ground.getObjectByName('Foreground cypress fallback');
        if (part === 'tree') tree.visible = visible;
        else if (part === 'wood') tree.traverse((item) => {
          if (item.isMesh && /bark|trunk/i.test([item.name, item.material?.name].join(' '))) item.visible = visible;
        });
        else if (part === 'church') ground.getObjectByName('Detailed church').visible = visible;
        else if (part === 'village') {
          for (const child of ground.children) {
            if (child.name.startsWith('Detailed ') || child.userData.proxyIds?.length) child.visible = visible;
          }
        }
      }, `;
      return route.fulfill({ response, body: source.replace(marker, hook + marker) });
    }
    return intercept?.(route, address) ?? route.continue();
  });
  const query = new URLSearchParams({ review: '1', sky: 'C', motion: 'off', quality, view: view.view });
  if (view.viewport === fixed) query.set('frame', 'painting');
  if (backend) query.set('backend', backend);
  try {
    assert((await page.goto(`${url}?${query}`)).ok());
    await page.waitForSelector('#stage[data-ready="true"]', { timeout: 20000 });
    await page.evaluate((pose) => {
      if (pose) window.__skyReview.setPose(pose);
      window.__skyReview.setTime(8);
      window.__skyReview.setCapture(true);
    }, view.pose);
    return { page, context, errors, resources };
  } catch (error) {
    await context.close();
    throw error;
  }
}

function checkPage({ resources, errors }, missing = []) {
  const expected = (address) => missing.some((name) => address?.endsWith(name));
  assert.deepEqual(errors.filter(({ text, address }) => !(expected(address) && text.includes('status of 404'))), []);
  assert(resources.every(({ address, status }) => status < 400 || (status === 404 && expected(address))));
}

async function ready(page) {
  await page.waitForFunction((old) => {
    const data = window.__skyReview.state();
    return Number.isFinite(data.architectureReadyMs) && Number.isFinite(data.environment?.readyMs)
      && (old || data.environment.ground);
  }, baseline, { timeout: 20000 });
  await frames(page);
  const snapshot = await state(page);
  assert.equal(snapshot.contextLost, false);
  assert.equal(snapshot.mode, 'C');
  assert.equal(snapshot.time, 8);
  assert.equal(snapshot.architecture.filter(({ status }) => status === 'detailed').length, 5);
  return snapshot;
}

function record({ backend, gpu, mode, time, quality, pose, fov, aspect, res, pixelRatio, cameraMode, drawCalls, triangles,
  firstRenderMs, firstSubmitMs, architectureReadyMs, environment }) {
  return { backend, gpu, mode, time, quality, pose, fov, aspect, res, pixelRatio, cameraMode, drawCalls,
    triangles, firstRenderMs, firstSubmitMs, architectureReadyMs, environment };
}

const image = (page, type = 'jpeg') => page.locator('#world').screenshot({ type, ...(type === 'jpeg' && { quality: 87 }), animations: 'disabled' });

async function sheet(page, name, rows) {
  const result = await page.evaluate(async (input) => {
    const columns = input[0].length;
    const tile = columns === 2 ? 714 : 515, pad = 8, caption = 26;
    const images = await Promise.all(input.flat().map(async ({ label, data }) => {
      const picture = new Image();
      picture.src = `data:image/jpeg;base64,${data}`;
      await picture.decode();
      return { label, picture };
    }));
    const heights = images.filter((_, index) => index % columns === 0)
      .map(({ picture }) => Math.round(Math.min(540, tile * picture.height / picture.width)));
    const canvas = document.createElement('canvas');
    canvas.width = columns * (tile + pad) + pad;
    canvas.height = heights.reduce((sum, height) => sum + height + caption + pad, pad);
    const context = canvas.getContext('2d');
    context.fillStyle = '#171c26';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.fillStyle = '#efe8da';
    context.font = '17px system-ui';
    for (const [index, { label, picture }] of images.entries()) {
      const row = Math.floor(index / columns);
      const x = pad + index % columns * (tile + pad);
      const y = heights.slice(0, row).reduce((sum, height) => sum + height + caption + pad, pad);
      const width = Math.round(heights[row] * picture.width / picture.height);
      context.fillText(label, x + 4, y + 20, tile - 8);
      context.drawImage(picture, x + (tile - width) / 2, y + caption, width, heights[row]);
    }
    return canvas.toDataURL('image/webp', .89).split(',')[1];
  }, rows.map((row) => row.map(({ label, bytes }) => ({ label, data: bytes.toString('base64') }))));
  await writeFile(join(output, `${name}.webp`), Buffer.from(result, 'base64'));
}

async function withSheetPage(browser, callback) {
  const page = await browser.newPage();
  try { await callback(page); } finally { await page.close(); }
}

async function captureWorld(browser, url) {
  const prior = baseline ? null : JSON.parse(await readFile(join(reference, 'baseline-world.json'), 'utf8'));
  const data = { stage, capturedAt: iso(), browser: browser.version(), shots: {} };
  const pairs = new Map(), presets = [];
  for (const view of views) {
    for (const quality of qualityShots.has(view.id) ? ['review', 'low'] : ['review']) {
      const id = quality === 'low' ? `${view.id}-low` : view.id;
      const session = await openWorld(browser, url, view, { quality });
      try {
        const stats = record(await ready(session.page));
        assert.equal(stats.quality, quality);
        data.shots[id] = stats;
        const bytes = await image(session.page);
        await writeFile(join(output, `${stage}-${id}.jpg`), bytes);
        if (prior) {
          for (const key of ['mode', 'time', 'quality', 'pose', 'fov', 'aspect', 'res', 'pixelRatio', 'cameraMode']) {
            assert.deepEqual(stats[key], prior.shots[id][key], `${id} preserves ${key}`);
          }
          const before = await readFile(join(reference, `baseline-${id}.jpg`));
          pairs.set(id, [{ label: `${view.label} · Phase 5.3`, bytes: before }, { label: `${view.label} · Phase 5.4`, bytes }]);
          if (quality === 'low') {
            presets.push([{ label: `${view.label} · Review`, bytes: pairs.get(view.id)[1].bytes }, { label: `${view.label} · Low`, bytes }]);
          }
        }
        checkPage(session);
      } finally {
        await session.context.close();
      }
    }
  }
  await writeJson(`${stage}-world.json`, data);
  if (prior) await withSheetPage(browser, async (page) => {
    for (const [name, ids] of Object.entries({
      'painting-before-after': ['painting-1250', 'painting-1920'],
      'selected-cypress-before-after': ['painting-walking', 'cypress-front', 'cypress-rear', 'cypress-east', 'cypress-west', 'cypress-close', 'cypress-elevated'],
      'roads-before-after': ['downhill', 'entry', 'left', 'right', 'cross1', 'cross2'],
      'ground-closeups-before-after': ['dirt-gravel', 'entry-transition', 'village-paving', 'house-verge'],
      'landscape-before-after': ['church', 'wildflowers', 'olive-grove', 'agricultural', 'outskirts', 'mountains'],
    })) await sheet(page, name, ids.map((id) => pairs.get(id)));
    await sheet(page, 'review-low', presets);
  });
  console.log(`Captured ${Object.keys(data.shots).length} ${stage} world views in ${browser.version()}`);
}

function celestialAnchors(snapshot) {
  const { fov, aspect, pose, res } = snapshot;
  const camera = new PerspectiveCamera(fov, aspect, .08, 3600);
  camera.rotation.set(pose.pitch, pose.yaw, 0, 'YXZ');
  camera.updateMatrixWorld();
  return Object.fromEntries(['moon', 'venus', 'swirl', 'eddy'].map((name) => {
    const point = new Vector3(...frameRay(...features[name])).multiplyScalar(1200).project(camera);
    return [name, [(point.x + 1) * res[0] / 2, (1 - point.y) * res[1] / 2]];
  }));
}

async function measureTreeImage(page, snapshot) {
  const setPart = async (part, visible) => {
    await page.evaluate(({ part, visible }) => window.__skyReview.treeEvidence(part, visible), { part, visible });
    await frames(page);
  };
  const scene = await image(page, 'png');
  await setPart('wood', false);
  const crown = await image(page, 'png');
  await setPart('wood', true);
  await setPart('tree', false);
  const noTree = await image(page, 'png');
  await setPart('church', false);
  const noChurch = await image(page, 'png');
  await setPart('church', true);
  await setPart('village', false);
  const noVillage = await image(page, 'png');
  await setPart('village', true);
  await setPart('tree', true);
  return page.evaluate(async ({ images, anchors }) => {
    const [scene, crown, noTree, noChurch, noVillage] = await Promise.all(images.map(async (data) => {
      const picture = new Image();
      picture.src = `data:image/png;base64,${data}`;
      await picture.decode();
      const canvas = document.createElement('canvas');
      canvas.width = picture.width;
      canvas.height = picture.height;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(picture, 0, 0);
      return ctx.getImageData(0, 0, picture.width, picture.height);
    }));
    const { width, height } = scene;
    const threshold = 4, lowerStart = Math.floor(height * .70), haloRadius = Math.floor(height * .025);
    const mask = new Uint8Array(Math.ceil(width * height / 8));
    const extent = () => ({ pixels: 0, lowerPixels: 0, minX: width, minY: height, maxX: -1, maxY: -1 });
    const shape = extent(), visibleWood = extent();
    const occupiedAnchors = Object.fromEntries(Object.keys(anchors).map((name) => [name, 0]));
    const differs = (a, b, index) => Math.abs(a.data[index] - b.data[index]) > threshold
      || Math.abs(a.data[index + 1] - b.data[index + 1]) > threshold
      || Math.abs(a.data[index + 2] - b.data[index + 2]) > threshold;
    const hit = (detail, x, y) => {
      detail.pixels += 1;
      if (y >= lowerStart) detail.lowerPixels += 1;
      detail.minX = Math.min(detail.minX, x);
      detail.minY = Math.min(detail.minY, y);
      detail.maxX = Math.max(detail.maxX, x);
      detail.maxY = Math.max(detail.maxY, y);
    };
    let villageOverlap = 0, churchOverlap = 0, villageBehind = 0, churchBehind = 0;
    for (let pixel = 0; pixel < width * height; pixel += 1) {
      const i = pixel * 4;
      const x = pixel % width, y = Math.floor(pixel / width);
      const village = differs(noTree, noVillage, i);
      const church = differs(noTree, noChurch, i);
      if (village) villageBehind += 1;
      if (church) churchBehind += 1;
      if (differs(scene, crown, i)) hit(visibleWood, x, y);
      if (!differs(scene, noTree, i)) continue;
      mask[pixel >> 3] |= 1 << (pixel & 7);
      hit(shape, x, y);
      if (village) villageOverlap += 1;
      if (church) churchOverlap += 1;
      for (const [name, [ax, ay]] of Object.entries(anchors)) {
        if ((x - ax) ** 2 + (y - ay) ** 2 <= haloRadius ** 2) occupiedAnchors[name] += 1;
      }
    }
    const metrics = (item) => item.pixels ? { pixels: item.pixels, lowerPixels: item.lowerPixels,
      bounds: [item.minX, item.minY, item.maxX, item.maxY], heightPixels: item.maxY - item.minY + 1 }
      : { pixels: 0, lowerPixels: 0, bounds: null, heightPixels: 0 };
    return { width, height, threshold, lowerStart, silhouette: metrics(shape), visibleWood: metrics(visibleWood),
      villageOverlap, churchOverlap, villageBehind, churchBehind, haloRadius, anchors, occupiedAnchors,
      mask: Array.from(mask),
    };
  }, { images: [scene, crown, noTree, noChurch, noVillage].map((bytes) => bytes.toString('base64')), anchors: celestialAnchors(snapshot) });
}

const popCount = Array.from({ length: 256 }, (_, value) => value.toString(2).replaceAll('0', '').length);
function silhouetteIoU(a, b, lowerOnly = false) {
  let intersection = 0, union = 0;
  const start = lowerOnly ? Math.floor(a.lowerStart * a.width / 8) : 0;
  for (let i = start; i < a.mask.length; i += 1) {
    intersection += popCount[a.mask[i] & b.mask[i]];
    union += popCount[a.mask[i] | b.mask[i]];
  }
  return intersection / union;
}

async function captureCandidates(browser, url) {
  const selected = options.selected ?? 'full';
  const filenames = ['tapered', 'full'];
  assert(filenames.includes(selected), 'Choose one of the generated candidates with --selected.');
  const variants = [
    { id: 'proxy', label: 'Phase 4 proxy', response: null },
    { id: 'submitted', label: 'Phase 5.3 submitted' },
    ...await Promise.all(filenames.map(async (id) => ({ id, label: `${id === 'full' ? 'Full' : 'Tapered'}${id === selected ? ' · recommended' : ''}`,
      response: await readFile(resolve('.review-output/phase-5.4-cypress-candidates', id, 'assets/vegetation/foreground-cypress.glb')) }))),
  ];
  const poses = ['painting-1250', 'painting-1920', 'painting-walking', 'cypress-front', 'cypress-rear', 'cypress-east', 'cypress-west', 'cypress-close'];
  const data = { capturedAt: iso(), browser: browser.version(), selected,
    method: 'All variants ran in the same Phase 5.3 site with frozen sky. A simulated missing GLB selected the retained proxy. The original loader decoded each candidate. For each canonical frame, a test-only hook independently hides the tree, its wood meshes, or the architecture. A change in any PNG colour channel above 4 marks coverage. The lower-crown region is the lowest 30% of the complete frame.',
    glbs: {}, views: {},
  };
  const submitted = await readFile(join(root, 'assets/vegetation/foreground-cypress.glb'));
  for (const { id, response } of variants) {
    const glb = id === 'submitted' ? submitted : response;
    data.glbs[id] = glb ? { bytes: glb.length, sha256: createHash('sha256').update(glb).digest('hex') } : null;
  }
  const rows = [];
  for (const id of poses) {
    const view = viewFor(id);
    const row = [], masks = new Map();
    data.views[id] = {};
    for (const variant of variants) {
      const session = await openWorld(browser, url, view, { treeAudit: view.view === 'canonical', intercept: (route, address) => {
        if (!address.pathname.endsWith(cypressAsset) || variant.response === undefined) return;
        return variant.response ? route.fulfill({ status: 200, contentType: 'model/gltf-binary', body: variant.response })
          : route.fulfill({ status: 404, body: 'Render the retained Phase 4 cypress proxy' });
      } });
      try {
        const snapshot = await ready(session.page);
        assert.equal(snapshot.environment.cypress.status, variant.id === 'proxy' ? 'proxy' : 'detailed');
        const bytes = await image(session.page);
        row.push({ label: `${variant.label} · ${view.label}`, bytes });
        data.views[id][variant.id] = { pose: snapshot.pose, fov: snapshot.fov, res: snapshot.res, cypress: snapshot.environment.cypress };
        if (view.view === 'canonical') {
          await writeFile(join(output, `tree-${variant.id}-${id}.jpg`), bytes);
          const measurement = await measureTreeImage(session.page, snapshot);
          assert(measurement.silhouette.pixels > 1000 && measurement.villageBehind > 1000);
          masks.set(variant.id, measurement);
          const { mask, ...metrics } = measurement;
          Object.assign(data.views[id][variant.id], metrics);
        }
        checkPage(session, variant.id === 'proxy' ? [cypressAsset] : []);
      } finally {
        await session.context.close();
      }
    }
    for (const [variant, measurement] of masks) {
      Object.assign(data.views[id][variant], {
        fullSilhouetteIoUVersusProxy: silhouetteIoU(measurement, masks.get('proxy')),
        lowerSilhouetteIoUVersusProxy: silhouetteIoU(measurement, masks.get('proxy'), true),
        fullSilhouetteIoUVersusSubmitted: silhouetteIoU(measurement, masks.get('submitted')),
      });
    }
    rows.push(row);
  }
  await writeJson('cypress-candidate-render-metrics.json', data);
  await withSheetPage(browser, async (page) => {
    await sheet(page, 'cypress-candidates-painting', rows.slice(0, 2));
    await sheet(page, 'cypress-candidates-walking', rows.slice(2));
  });
  console.log(`Rendered four cypress states from ${poses.length} poses`);
}

async function sizeOnDisk(path) {
  const entries = (await readdir(path, { withFileTypes: true, recursive: true })).filter((entry) => entry.isFile());
  const sizes = await Promise.all(entries.map((entry) => stat(join(entry.parentPath, entry.name)).then(({ size }) => size)));
  return { files: sizes.length, bytes: sizes.reduce((total, size) => total + size, 0) };
}

async function measureWorld(browser, url, channel) {
  const cdp = await browser.newBrowserCDPSession();
  const { gpu } = await cdp.send('SystemInfo.getInfo');
  await cdp.detach();
  const data = { stage, capturedAt: iso(), channel, browser: browser.version(), headless: !options.headed, os: osVersion(), osRelease: release(),
    renderer: gpu.auxAttributes.glRenderer, gpuCompositing: gpu.featureStatus.gpu_compositing,
    gpu: gpu.devices.map(({ deviceString, driverVendor, driverVersion }) => ({ deviceString, driverVendor, driverVersion })),
    build: await sizeOnDisk(root), viewport: desktop, deviceScaleFactor: 1, repeats: 2, durationMs: 1500,
    setup: 'Nested HTTP loopback, fresh context per quality/view; Playwright routing disables cache. WebGL 2, Hybrid C fixed at 8 s, 700 ms warm-up after ready; no camera sweep.', cases: [],
  };
  const filename = `${stage}-metrics-${channel}.json`;
  for (const view of views.filter(({ id }) => timed.has(id))) {
    for (const quality of ['review', 'low']) {
      const session = await openWorld(browser, url, view, { quality });
      try {
        await ready(session.page);
        await session.page.waitForTimeout(700);
        const settled = record(await state(session.page));
        const trials = [];
        for (let run = 0; run < data.repeats; run += 1) {
          const sample = await session.page.evaluate((durationMs) => window.__skyReview.measure({ durationMs, sweep: false }), data.durationMs);
          assert.equal(sample.contextLost, false);
          const { medianMs, p95Ms, p99Ms, gpuMedianMs, gpuSamples, gpuDisjoint, cpuSubmitMedianMs, durationMs, drawCalls, triangles, samples } = sample;
          trials.push({ medianMs, p95Ms, p99Ms, gpuMedianMs, gpuSamples, gpuDisjoint, cpuSubmitMedianMs, durationMs, drawCalls, triangles, samples });
        }
        const assets = await session.page.evaluate(() => performance.getEntriesByType('resource').filter(({ name }) => name.includes('/assets/'))
          .map(({ name, startTime, responseEnd, duration, encodedBodySize, transferSize }) => ({ path: new URL(name).pathname,
            startTime, responseEnd, duration, encodedBodySize, transferSize })));
        checkPage(session);
        data.cases.push({ view: view.id, quality, settled, trials, assets });
        await writeJson(filename, data);
        console.log(`${stage} ${channel} ${view.id} ${quality}: ${trials.map(({ medianMs }) => medianMs.toFixed(2)).join(' / ')} ms`);
      } finally {
        await session.context.close();
      }
    }
  }
}

const groundAssets = '/assets/materials/ground/';
const earthAsset = `${groundAssets}packed-earth.png`;
const atlasAsset = `${groundAssets}ground-cover.png`;

function missingAssets(...suffixes) {
  return (route, address) => suffixes.some((suffix) => address.pathname.endsWith(suffix))
    ? route.fulfill({ status: 404, body: 'Missing surface evidence fixture' }) : undefined;
}

async function approachTree(page) {
  const { x, z } = foregroundCypress;
  const poles = [[x, z + 3.6], [x + 3.6, z], [x, z - 3.6], [x - 3.6, z]];
  const approaches = poles.map(([startX, startZ]) => lookAt(startX, startZ, x, z, PLAYER.eyeHeight));
  const results = await page.evaluate((poses) => {
    const review = window.__skyReview;
    return poses.map((pose) => [false, true].map((shift) => {
      review.setPose(pose);
      for (let step = 0; step < 16; step += 1) review.walk(.1, 1, 0, shift);
      const { position } = review.state().pose;
      const distance = Math.hypot(position[0] - pose.position[0], position[2] - pose.position[2]);
      return { position, distance, shift };
    }));
  }, approaches);
  const circles = [foregroundCypress, ...foregroundCrownColliders];
  for (const result of results) for (const { distance, position } of result) {
    const margin = Math.min(...circles.map((circle) => Math.hypot(position[0] - circle.x, position[2] - circle.z) - circle.radius - PLAYER.radius));
    assert(margin >= -1e-6 && margin <= PLAYER.maxStep + .01 && distance > .5,
      `The player stops at the actual crown perimeter: margin ${margin} m, travelled ${distance} m.`);
    assert(Math.abs(position[1] - (groundY(position[0], position[2]) + PLAYER.eyeHeight)) < 1e-5);
  }
  await page.evaluate(() => window.__skyReview.setView('canonical'));
  const restored = await state(page);
  for (const [axis, value] of viewpoints.canonical.position.entries()) assert(Math.abs(value - restored.pose.position[axis]) < 1e-8);
  assert.equal(restored.fov, 49.5);
  assert.equal(restored.cameraMode, 'PAINTING_VIEW');
  return results;
}

async function lowerImageDifference(page, a, b) {
  return page.evaluate(async (sources) => {
    const [a, b] = await Promise.all(sources.map(async (source) => {
      const image = new Image();
      image.src = `data:image/jpeg;base64,${source}`;
      await image.decode();
      const canvas = document.createElement('canvas');
      canvas.width = image.width;
      canvas.height = image.height;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(image, 0, 0);
      return ctx.getImageData(0, Math.floor(image.height * .62), image.width, Math.floor(image.height * .37));
    }));
    let changed = 0;
    for (let i = 0; i < a.data.length; i += 4) {
      const diff = Math.max(Math.abs(a.data[i] - b.data[i]), Math.abs(a.data[i + 1] - b.data[i + 1]),
        Math.abs(a.data[i + 2] - b.data[i + 2]));
      if (diff > 12) changed += 1;
    }
    return changed / (a.data.length / 4);
  }, [a, b].map((bytes) => bytes.toString('base64')));
}

function checkMaterials(session, stats, status = 'ready') {
  const pngs = session.resources.filter(({ address, status: responseStatus, type }) =>
    responseStatus === 200 && type === 'image/png' && address.includes(groundAssets)).map(({ address }) => new URL(address).pathname);
  const ground = stats.environment.ground;
  assert.equal(ground.status, status);
  assert.equal(new Set(pngs).size, pngs.length, 'Every ground image is requested once across the terrain, roads and ridges.');
  if (status === 'ready') {
    assert.equal(ground.uniqueTextures, 4);
    assert.equal(pngs.length, ground.uniqueTextures);
    assert(ground.estimatedTextureBytes > 0);
  }
  assert.equal(stats.environment.materials.texturedHouses, 26);
  return ground;
}

async function verifyGround(browser, url, channel) {
  const view = viewFor('dirt-gravel');
  const data = { channel, browser: browser.version(), capturedAt: iso(), backends: {} };
  const global = await openWorld(browser, url, view);
  try {
    const live = await ready(global.page);
    const bright = await image(global.page);
    await frames(global.page);
    assert.equal(await lowerImageDifference(global.page, bright, await image(global.page)), 0,
      'The near road edge renders consistently on repeated frames with the same fixed sky and camera.');
    checkMaterials(global, live);
    assert.equal(live.environment.cypress.status, 'detailed');
    data.review = record(live);
    data.collision = await approachTree(global.page);
    await global.page.evaluate(() => {
      window.__skyReview.setCapture(false);
      document.getElementById('settings').open = true;
    });
    await global.page.locator('#quality').selectOption('low');
    await frames(global.page);
    const low = await state(global.page);
    assert.equal(low.quality, 'low');
    assert.equal(low.environment.ground.status, 'ready');
    assert.equal(low.environment.ground.uniqueTextures, live.environment.ground.uniqueTextures);
    assert.equal(low.environment.cypress.status, 'detailed');
    assert(low.environment.vegetation.visible < live.environment.vegetation.visible);
    assert.equal(low.environment.vegetation.total, live.environment.vegetation.total);
    assert.deepEqual(await approachTree(global.page), data.collision, 'Quality changes retain identical cypress collision.');
    data.low = record(low);
    checkPage(global);

    const fault = await openWorld(browser, url, view, { intercept: missingAssets(earthAsset, cypressAsset) });
    try {
      const fallback = await ready(fault.page);
      assert.equal(fallback.environment.cypress.status, 'proxy');
      assert(fallback.environment.cypress.reason);
      assert.deepEqual(checkMaterials(fault, fallback, 'degraded').missingTextures, ['packed-earth.png']);
      assert.equal(fallback.environment.ground.uniqueTextures, 3);
      data.fallbackSurfaceChangedFraction = await lowerImageDifference(fault.page, bright, await image(fault.page));
      assert(data.fallbackSurfaceChangedFraction > .01, 'The flat path fallback produces a different actual surface with the same camera.');
      assert.deepEqual(await approachTree(fault.page), data.collision, 'The missing hero tree keeps the same player collision.');
      data.fallback = record(fallback);
      checkPage(fault, [earthAsset, cypressAsset]);
    } finally {
      await fault.context.close();
    }
  } finally {
    await global.context.close();
  }

  for (const backend of ['webgpu', 'tsl-webgl']) {
    const session = await openWorld(browser, url, view, { backend });
    const fallback = await openWorld(browser, url, view, { backend, intercept: missingAssets(atlasAsset) });
    try {
      const loaded = await ready(session.page), degraded = await ready(fallback.page);
      assert(loaded.backend === 'WebGL 2 (TSL)' || (backend === 'webgpu' && loaded.backend === 'Native WebGPU'));
      checkMaterials(session, loaded);
      assert.deepEqual(checkMaterials(fallback, degraded, 'degraded').missingTextures, ['ground-cover.png']);
      const fraction = await lowerImageDifference(session.page, await image(session.page), await image(fallback.page));
      assert(fraction > .10, `${loaded.backend}: the actual ground materially changes rendered pixels.`);
      data.backends[backend] = { loaded: record(loaded), lowerPixelsChangedWithoutAtlas: fraction };
      checkPage(session);
      checkPage(fallback, [atlasAsset]);
    } finally {
      await Promise.all([session.context.close(), fallback.context.close()]);
    }
  }
  await writeJson(`functional-${channel}.json`, data);
  console.log(`${channel} ${browser.version()} passed terrain loading, material fallback, cypress collision and TSL rendering`);
}

await mkdir(output, { recursive: true });
const { url, server } = await serveSite({ port: 0, mount, root });
try {
  const channels = options.browser ? [options.browser] : options.capture || options.trees ? ['chrome'] : ['chrome', 'msedge'];
  for (const channel of channels) {
    const browser = await chromium.launch({ channel, headless: !options.headed });
    try {
      if (options.capture) await captureWorld(browser, url);
      else if (options.measure) await measureWorld(browser, url, channel);
      else if (options.trees) await captureCandidates(browser, url);
      else await verifyGround(browser, url, channel);
    } finally {
      await browser.close();
    }
  }
} finally {
  await new Promise((done) => server.close(done));
}
