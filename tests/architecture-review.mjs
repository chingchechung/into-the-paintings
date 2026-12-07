import assert from 'node:assert/strict';
import { mkdir, readFile, readdir, stat, writeFile } from 'node:fs/promises';
import { release, version as osVersion } from 'node:os';
import { join, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { chromium } from 'playwright-core';
import { PerspectiveCamera, Vector3 } from 'three';
import { inspectGlb } from '../scripts/architecture/inspect-glb.mjs';
import { serveSite } from '../scripts/serve.mjs';
import { walkingSurface } from '../src/scene.js';
import { groundY } from '../src/world/terrain.js';
import { PLAYER } from '../src/world/config.js';
import { buildingAnchors, buildingFoundation } from '../src/world/village.js';

const { values: options } = parseArgs({ options: {
  stage: { type: 'string', default: 'final' }, root: { type: 'string' },
  baseline: { type: 'string', default: 'docs/evidence/phase-4-final' },
  output: { type: 'string', default: 'docs/evidence/phase-4-final' },
  browser: { type: 'string' }, headed: { type: 'boolean' },
  capture: { type: 'boolean' }, measure: { type: 'boolean' },
} });
assert(['baseline', 'final'].includes(options.stage));
assert(!options.capture || !options.measure, 'Choose one of --capture and --measure.');
assert(!options.browser || ['chrome', 'msedge'].includes(options.browser));
const baseline = options.stage === 'baseline';
const root = resolve(options.root ?? (baseline ? '.review-output/phase-4.4-baseline-dist' : 'dist'));
const output = resolve(options.output);
const fixed = { width: 1250, height: 1000 };
const desktop = { width: 1920, height: 1080 };
const names = {
  church: 'Church',
  'west-branch-house': 'West branch house',
  'east-branch-house': 'East branch house',
  'first-cross-house': 'First transverse-street house',
  'second-cross-house': 'Second transverse-street house',
};
const ids = baseline ? Object.keys(names).slice(0, 2) : Object.keys(names);
const mount = '/review/architecture/samples/';
const state = (page) => page.evaluate(() => window.__skyReview.state());

function eyeLevel(x, z, yaw, pitch) {
  assert(walkingSurface.canStand(x, z), 'Review camera is reachable at player eye height');
  return { position: [x, groundY(x, z) + PLAYER.eyeHeight, z], yaw, pitch };
}

const views = [
  { name: 'painting-1250', label: 'Original Painting View, 5:4', view: 'canonical', viewport: fixed },
  { name: 'painting-1920', label: 'Original Painting View, 16:9', view: 'canonical', viewport: desktop },
  { name: 'downhill', label: 'Downhill approach', view: 'path', viewport: fixed },
  { name: 'church-side', label: 'Church side', view: 'church', viewport: fixed },
  { name: 'west-branch-house', label: names['west-branch-house'], view: 'left', viewport: fixed, pose: eyeLevel(-18, -39, 1.397, .22) },
  { name: 'east-branch-house', label: names['east-branch-house'], view: 'right', viewport: fixed, pose: eyeLevel(19, -38, -1.352, .24) },
  { name: 'first-cross-house', label: names['first-cross-house'], view: 'cross1', viewport: fixed, pose: eyeLevel(-14.8, -45.5, -.209, .25) },
  { name: 'second-cross-house', label: names['second-cross-house'], view: 'cross2', viewport: fixed, pose: eyeLevel(-16.4, -79.3, -.373, .25) },
  { name: 'village-street', label: 'Village street', view: 'entry', viewport: desktop, pose: eyeLevel(-9.5, -19, -.06, .16) },
];

async function frame(page) {
  await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
}

async function watchPage(browser, url, viewport, intercept) {
  const context = await browser.newContext({ viewport, deviceScaleFactor: 1 });
  const page = await context.newPage();
  const errors = [];
  const responses = [];
  const origin = new URL(url).origin;
  page.on('pageerror', (error) => errors.push({ message: error.message }));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push({ message: message.text(), url: message.location().url });
  });
  page.on('response', (response) => responses.push({ url: response.url(), status: response.status(), type: response.headers()['content-type'] }));
  await context.route('**/*', (route) => {
    const request = new URL(route.request().url());
    if (request.origin !== origin || !request.pathname.startsWith(mount)) {
      errors.push({ message: `Unexpected request ${request.href}` });
      return route.abort();
    }
    return intercept?.(route, request) ?? route.continue();
  });
  return { context, page, errors, responses };
}

function assertNoErrors({ errors, responses }, missing) {
  assert.deepEqual(errors.filter(({ url, message }) => !(missing && url?.endsWith(missing) && /status of 404/.test(message))), []);
  assert(responses.every(({ status, url }) => status < 400 || (missing && url.endsWith(missing) && status === 404)),
    'Every local dependency beyond the injected missing asset loaded');
}

async function openWorld(browser, url, view, viewport, intercept, backend) {
  const session = await watchPage(browser, url, viewport, intercept);
  const { page } = session;
  try {
    const query = new URLSearchParams({ review: '1', sky: 'C', quality: 'review', motion: 'off', view: view.view });
    if (viewport === fixed) query.set('frame', 'painting');
    if (backend) query.set('backend', backend);
    const navigation = await page.goto(`${url}?${query}`);
    assert(navigation.ok(), 'Nested world URL loads');
    await page.waitForSelector('#stage[data-ready="true"]', { timeout: 20000 });
    await page.evaluate((pose) => {
      const review = window.__skyReview;
      if (pose) review.setPose(pose);
      review.setTime(8);
      review.setCapture(true);
    }, view.pose);
    const first = await state(page);
    assert.equal(first.mode, 'C');
    assert.equal(first.quality, 'review');
    assert.equal(first.pixelRatio, 1);
    assert.deepEqual(first.res, [viewport.width, viewport.height]);
    if (!backend) assert.equal(first.backend, 'WebGL 2');
    return { ...session, first };
  } catch (error) {
    await session.context.close();
    throw error;
  }
}

async function settledWorld(page) {
  await page.waitForFunction((count) => {
    const { architecture, architectureReadyMs } = window.__skyReview.state();
    return architecture?.length === count && Number.isFinite(architectureReadyMs);
  }, ids.length);
  await frame(page);
  const settled = await state(page);
  assert.equal(settled.contextLost, false);
  assert.deepEqual(settled.architecture.map((entry) => entry.id).sort(), [...ids].sort());
  assert(settled.architecture.every((entry) => entry.status === 'detailed'), JSON.stringify(settled.architecture));
  return settled;
}

async function screenshot(page, selector, filename) {
  await frame(page);
  const data = await page.locator(selector).screenshot({ type: 'jpeg', quality: 84, animations: 'disabled' });
  if (filename) await writeFile(join(output, filename), data);
  return data;
}

async function json(filename, data) {
  await writeFile(join(output, filename), `${JSON.stringify(data, null, 2)}\n`);
}

const timestamp = () => new Date().toISOString();

async function imageGrid(page, filename, panes, { columns = 2, width = 674, height = 486 } = {}) {
  const image = await page.evaluate(async ({ panes, columns, width, height }) => {
    const gap = 7;
    const labelHeight = 30;
    const pictures = await Promise.all(panes.map(async ({ title, source }) => {
      const picture = new Image();
      picture.src = `data:image/jpeg;base64,${source}`;
      await picture.decode();
      const ratio = Math.min(width / picture.width, height / picture.height);
      return { title, picture, imageWidth: picture.width * ratio, imageHeight: picture.height * ratio };
    }));
    const rows = [];
    for (const [index, { imageHeight }] of pictures.entries()) {
      const row = Math.floor(index / columns);
      rows[row] = Math.max(rows[row] ?? 0, Math.ceil(imageHeight) + labelHeight + gap);
    }
    const canvas = document.createElement('canvas');
    canvas.width = columns * (width + gap) + gap;
    canvas.height = rows.reduce((sum, row) => sum + row, 0);
    const context = canvas.getContext('2d');
    context.fillStyle = '#171c26';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.fillStyle = '#efe8da';
    context.font = '18px system-ui';
    for (const [index, { title, picture, imageWidth, imageHeight }] of pictures.entries()) {
      const x = gap + index % columns * (width + gap);
      const y = rows.slice(0, Math.floor(index / columns)).reduce((sum, row) => sum + row, 0);
      context.fillText(title, x + 3, y + 23, width - 6);
      context.drawImage(picture, x + (width - imageWidth) / 2, y + labelHeight, imageWidth, imageHeight);
    }
    return canvas.toDataURL('image/webp', 0.88).split(',')[1];
  }, { panes: panes.map(({ title, image }) => ({ title, source: image.toString('base64') })), columns, width, height });
  await writeFile(join(output, filename), Buffer.from(image, 'base64'));
}

async function inspectModels() {
  return Promise.all(ids.map(async (id) => ({
    id,
    ...inspectGlb(await readFile(join(root, 'assets', 'models', `${id}.glb`))),
  })));
}

async function compareCanonicalPixels(page, before, after) {
  return page.evaluate(async (sources) => {
    const [baseline, final] = await Promise.all(sources.map(async (source) => {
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
    const { width, height } = baseline;
    const threshold = 16;
    const upperRows = Math.floor(height * .58);
    let upperChanged = 0;
    let changed = 0;
    const bounds = [width, height, -1, -1];
    for (let index = 0; index < width * height; index += 1) {
      const offset = index * 4;
      const difference = Math.max(
        Math.abs(baseline.data[offset] - final.data[offset]),
        Math.abs(baseline.data[offset + 1] - final.data[offset + 1]),
        Math.abs(baseline.data[offset + 2] - final.data[offset + 2]),
      );
      if (difference <= threshold) continue;
      const x = index % width;
      const y = Math.floor(index / width);
      changed += 1;
      if (y < upperRows) upperChanged += 1;
      bounds[0] = Math.min(bounds[0], x);
      bounds[1] = Math.min(bounds[1], y);
      bounds[2] = Math.max(bounds[2], x);
      bounds[3] = Math.max(bounds[3], y);
    }
    return { threshold, width, height, upperRows, upperChanged, changed, bounds: changed ? bounds : null };
  }, [before, after].map((data) => data.toString('base64')));
}

function rooflineProjections(frameState, models) {
  const { pose, aspect, fov, res } = frameState;
  const camera = new PerspectiveCamera(fov, aspect, .08, 3600);
  camera.position.fromArray(pose.position);
  camera.rotation.set(pose.pitch, pose.yaw, 0, 'YXZ');
  camera.updateMatrixWorld();
  return Object.fromEntries(Object.keys(names).map((id) => {
    const anchor = buildingAnchors.find((item) => item.id === id);
    const foundation = buildingFoundation(anchor, groundY);
    const model = models.find((item) => item.id === id);
    // A proxy's midpoint on the ridge gives its reference roof height. For a
    // detailed roof, use the highest exported vertex, including chimney and trim.
    const world = model
      ? new Vector3().fromArray(model.bounds.apex)
        .applyAxisAngle(new Vector3(0, 1, 0), anchor.yaw)
        .add(new Vector3(anchor.x, foundation.bottom, anchor.z))
      : new Vector3(anchor.x, foundation.top + anchor.wallHeight + anchor.roofRise, anchor.z);
    const { x, y } = world.clone().project(camera);
    const normalized = [(x + 1) / 2, (1 - y) / 2];
    return [id, {
      feature: model ? 'highest exported vertex' : 'proxy ridge midpoint',
      world: world.toArray(), normalized, pixels: normalized.map((value, axis) => value * res[axis]),
    }];
  }));
}

async function captureWorld(browser, url) {
  const camera = {};
  const roofline = {};
  const visibleDifferences = {};
  const comparisons = { painting: [], village: [], placement: [] };
  const referencePath = resolve(options.baseline);
  const reference = baseline ? null : JSON.parse(await readFile(join(referencePath, 'baseline-world.json'), 'utf8'));
  const models = await inspectModels();
  for (const view of views) {
    const session = await openWorld(browser, url, view, view.viewport);
    try {
      camera[view.name] = await settledWorld(session.page);
      const image = await screenshot(session.page, '#world', `${options.stage}-${view.name}.jpg`);
      if (view.view === 'canonical') roofline[view.name] = rooflineProjections(camera[view.name], models);
      if (reference) {
        for (const key of ['pose', 'fov', 'aspect', 'res', 'mode', 'time', 'quality', 'cameraMode']) {
          assert.deepEqual(camera[view.name][key], reference.camera[view.name][key], `${view.name}: matched ${key}`);
        }
        const before = await readFile(join(referencePath, `baseline-${view.name}.jpg`));
        if (roofline[view.name]) {
          assert.deepEqual(roofline[view.name].church, reference.roofline[view.name].church);
          visibleDifferences[view.name] = await compareCanonicalPixels(session.page, before, image);
        }
        const category = view.view === 'canonical' ? 'painting' : Object.hasOwn(names, view.name) ? 'placement' : 'village';
        comparisons[category].push(
          { title: `${view.label} · Phase 4.1`, image: before },
          { title: `${view.label} · Phase 4.4`, image },
        );
        if (view === views.at(-1)) {
          await imageGrid(session.page, 'painting-before-after.webp', comparisons.painting, { width: 760, height: 610 });
          await imageGrid(session.page, 'village-before-after.webp', comparisons.village);
          await imageGrid(session.page, 'houses-in-world-before-after.webp', comparisons.placement);
        }
      }
      assertNoErrors(session);
    } finally {
      await session.context.close();
    }
  }
  await json(`${options.stage}-world.json`, { capturedAt: timestamp(), browser: browser.version(), camera, roofline, visibleDifferences });
  console.log(`${options.stage}: captured ${views.length} matched world views`);
}

async function openInspector(browser, url) {
  const session = await watchPage(browser, url, { width: 1280, height: 950 });
  try {
    const response = await session.page.goto(`${url}architecture-review.html?review=1`);
    assert(response.ok(), 'Nested inspector URL loads');
    await session.page.waitForSelector('#inspector[data-ready="true"][data-model="church"]');
    return session;
  } catch (error) {
    await session.context.close();
    throw error;
  }
}

const inspectorState = (page) => page.evaluate(() => window.__architectureReview());

async function captureInspector(browser, url) {
  const session = await openInspector(browser, url);
  const { page } = session;
  const samples = {};
  const overview = [];
  try {
    async function panels(angles) {
      const result = [];
      for (const angle of angles) {
        await page.locator('#angle').selectOption(angle);
        const title = await page.locator('#angle option:checked').textContent();
        result.push({ title, image: await screenshot(page, '#preview') });
      }
      return result;
    }
    for (const id of ids) {
      await page.locator(`input[name="building"][value="${id}"]`).check();
      await page.waitForSelector(`#inspector[data-ready="true"][data-model="${id}"]`);
      await page.getByRole('radio', { name: 'Neutral' }).check();
      const lighting = await panels(['elevated']);
      overview.push({ title: names[id], image: lighting[0].image });
      if (id === 'church' || id === 'west-branch-house') {
        samples[id] = (await inspectorState(page)).stats;
        continue;
      }
      await imageGrid(page, `${id}-facades.webp`, await panels(['front', 'rear', 'left', 'right']));
      const detailAngles = ['portal', 'windows', 'roof', 'tower'];
      if (id === 'second-cross-house') detailAngles.push('masonry');
      await imageGrid(page, `${id}-details.webp`, await panels(detailAngles));
      lighting[0].title = 'Neutral · elevated';
      await page.getByRole('radio', { name: 'Village night' }).check();
      const [night] = await panels(['elevated']);
      lighting.push({ title: 'Village night · elevated', image: night.image });
      await imageGrid(page, `${id}-lighting.webp`, lighting);
      await screenshot(page, 'body', `inspector-${id}.jpg`);
      samples[id] = (await inspectorState(page)).stats;
    }
    await imageGrid(page, 'four-houses.webp', overview.slice(1));
    await imageGrid(page, 'five-buildings.webp', overview);
    assertNoErrors(session);
  } finally {
    await session.context.close();
  }
  await json('inspector.json', { capturedAt: timestamp(), browser: browser.version(), samples });
}

async function verifyWorld(browser, url) {
  const view = views[0];
  const scene = await openWorld(browser, url, view, fixed);
  try {
    const { page, responses } = scene;
    const ready = await settledWorld(page);
    const rendered = await page.evaluate(() => window.__skyReview.renderedArchitecture());
    assert.deepEqual([...rendered.details].sort(), [...ids].sort());
    assert.equal(rendered.proxies.length, 26, 'Twenty-six simplified houses remain after all five replacements');
    assert.deepEqual([...rendered.proxies].sort(), buildingAnchors.map(({ id }) => id).filter((id) => !ids.includes(id)).sort());
    assert(ready.architectureReadyMs >= ready.firstRenderMs, 'Model completion is recorded after the first world render');
    for (const { id, placement, elapsedMs, assetBodyBytes, assetTransferBytes } of ready.architecture) {
      const anchor = buildingAnchors.find((item) => item.id === id);
      const foundation = buildingFoundation(anchor, groundY);
      assert(elapsedMs >= 0 && assetTransferBytes >= assetBodyBytes && assetBodyBytes > 1000);
      assert.equal(placement.yaw, anchor.yaw);
      assert.equal(placement.position[0], anchor.x);
      assert.equal(placement.position[2], anchor.z);
      assert(Math.abs(placement.position[1] - foundation.bottom) < 1e-6, `${id}: foundation contacts the terrain datum`);
      assert(placement.height > 7, `${id}: valid measured height`);
      assert(responses.some(({ url, status, type }) => url.endsWith(`/${id}.glb`) && status === 200 && type === 'model/gltf-binary'));
    }
    assertNoErrors(scene);
  } finally {
    await scene.context.close();
  }

  for (const { id, status, body } of [
    { id: 'church', status: 404, body: 'Missing architecture test fixture' },
    { id: 'west-branch-house', status: 200, body: 'Invalid GLB test fixture' },
    { id: 'east-branch-house', status: 404, body: 'Missing architecture test fixture' },
    { id: 'first-cross-house', status: 200, body: 'Invalid GLB test fixture' },
    { id: 'second-cross-house', status: 200, body: await readFile(join(root, 'assets', 'models', 'east-branch-house.glb')) },
  ]) {
    const suffix = `/assets/models/${id}.glb`;
    let unblock;
    const gate = new Promise((done) => { unblock = done; });
    const scene = await openWorld(browser, url, view, fixed, (route, address) => {
      if (!address.pathname.endsWith(suffix)) return;
      return gate.then(() => route.fulfill({ status, contentType: 'model/gltf-binary', body }));
    });
    try {
      const { page } = scene;
      assert.equal(scene.first.architecture.find((item) => item.id === id).status, 'loading');
      const initial = await page.evaluate(() => window.__skyReview.renderedArchitecture());
      assert(initial.proxies.includes(id) && !initial.details.includes(id), 'The first frame renders the proxy while the GLB is still loading');
      const walked = await page.evaluate(() => {
        const review = window.__skyReview;
        const before = review.state().pose.position;
        review.walk(.1, 1, 0);
        const after = review.state().pose.position;
        return Math.hypot(after[0] - before[0], after[2] - before[2]);
      });
      assert(Math.abs(walked - PLAYER.walkSpeed * .1) < 1e-6, 'The world accepts ordinary movement while a GLB is held');
      await page.waitForFunction((held) => window.__skyReview.state().architecture
        .every(({ id, status }) => status === (id === held ? 'loading' : 'detailed')), id);
      unblock();
      await page.waitForFunction(() => Number.isFinite(window.__skyReview.state().architectureReadyMs));
      await frame(page);
      const failed = await state(page);
      const fallback = failed.architecture.find((entry) => entry.id === id);
      const rendered = await page.evaluate(() => window.__skyReview.renderedArchitecture());
      assert.equal(fallback.status, 'proxy');
      assert(fallback.reason.length > 0);
      assert.deepEqual([...rendered.details].sort(), ids.filter((item) => item !== id).sort());
      assert.deepEqual([...rendered.proxies].sort(), buildingAnchors
        .map((item) => item.id).filter((name) => !rendered.details.includes(name)).sort());
      assert.equal(failed.contextLost, false);
      assert(failed.drawCalls > 1 && failed.triangles > 2592);
      assertNoErrors(scene, status === 404 ? suffix : undefined);
    } finally {
      unblock();
      await scene.context.close();
    }
  }
}

async function verifyTslArchitecture(browser, url) {
  const outcomes = {};
  for (const requested of ['webgpu', 'tsl-webgl']) {
    const session = await openWorld(browser, url, views[0], fixed, undefined, requested);
    try {
      const ready = await settledWorld(session.page);
      assert(ready.backend === 'WebGL 2 (TSL)' || requested === 'webgpu' && ready.backend === 'Native WebGPU');
      const rendered = await session.page.evaluate(() => window.__skyReview.renderedArchitecture());
      assert.deepEqual([...rendered.details].sort(), [...ids].sort());
      assert.equal(rendered.proxies.length, 26);
      assert(ready.drawCalls > 1 && ready.triangles > 2592);
      assertNoErrors(session);
      outcomes[requested] = ready.backend;
    } finally {
      await session.context.close();
    }
  }
  return outcomes;
}

async function verifyInspector(browser, url) {
  const session = await openInspector(browser, url);
  const { page } = session;
  try {
    for (const id of ids) {
      await page.locator(`input[name="building"][value="${id}"]`).check();
      await page.waitForSelector(`#inspector[data-ready="true"][data-model="${id}"]`);
      await page.locator('#angle').selectOption('front');
      const front = await inspectorState(page);
      const anchor = buildingAnchors.find((item) => item.id === id);
      const { bounds, triangles, textures, materials } = front.stats;
      assert(triangles > 1000 && Math.abs(bounds[0][1]) < .015);
      assert(textures.length > 0 && textures.every(([width, height]) => width > 0 && height > 0));
      assert(materials.some(({ albedo }) => albedo) && materials.some(({ normal }) => normal));
      assert(materials.every(({ standard }) => standard) && materials.some(({ emissive }) => emissive));
      const alongFacade = ({ position }) => position[0] * Math.sin(anchor.yaw) + position[2] * Math.cos(anchor.yaw);
      assert(alongFacade(front) > anchor.depth / 2, 'Front view looks from local +Z');
      await page.locator('#angle').selectOption('rear');
      assert(alongFacade(await inspectorState(page)) < -anchor.depth / 2, 'Rear view looks from local -Z');
      for (const angle of ['left', 'right', 'elevated', 'portal', 'windows', 'roof', 'tower']) {
        await page.locator('#angle').selectOption(angle);
        assert.equal((await inspectorState(page)).angle, angle);
      }
      if (id === 'second-cross-house') {
        await page.locator('#angle').selectOption('masonry');
        assert.equal((await inspectorState(page)).angle, 'masonry');
      }
      await page.locator('#angle').selectOption('eye');
      assert(Math.abs((await inspectorState(page)).position[1] - 1.66) < .001, 'Eye-level view is physically scaled');
      await page.locator('#angle').selectOption('low');
      assert(Math.abs((await inspectorState(page)).position[1] - .48) < .001, 'Near-ground view is physically scaled');
      await page.locator('#angle').selectOption('elevated');
      await page.getByRole('radio', { name: 'Neutral' }).check();
      const neutral = await screenshot(page, '#preview');
      await page.getByRole('radio', { name: 'Village night' }).check();
      assert(!(await screenshot(page, '#preview')).equals(neutral), 'Night and neutral lighting render different pixels');
      await page.locator('#wireframe').check();
      const wire = await screenshot(page, '#preview');
      await page.locator('#wireframe').uncheck();
      assert(!(await screenshot(page, '#preview')).equals(wire), 'Wireframe changes rendered geometry');
    }
    const original = await inspectorState(page);
    const viewport = await page.locator('#preview').boundingBox();
    await page.mouse.move(viewport.x + viewport.width / 2, viewport.y + viewport.height / 2);
    await page.mouse.down();
    await page.mouse.move(viewport.x + viewport.width / 2 + 80, viewport.y + viewport.height / 2 - 35, { steps: 5 });
    await page.mouse.up();
    const rotated = await inspectorState(page);
    assert.notDeepEqual(rotated.position, original.position, 'Pointer drag orbits');
    await page.mouse.wheel(0, -300);
    await frame(page);
    const zoomed = await inspectorState(page);
    const distance = ({ position, target }) => Math.hypot(...position.map((coordinate, axis) => coordinate - target[axis]));
    assert(distance(zoomed) < distance(rotated), 'Wheel zoom closes the camera distance');
    await page.locator('#reset').click();
    const reset = await inspectorState(page);
    assert(reset.position.every((value, axis) => Math.abs(value - original.position[axis]) < 1e-6), 'Reset restores the selected view');
    await page.locator('#preview').focus();
    await page.keyboard.press('ArrowLeft');
    assert.notDeepEqual((await inspectorState(page)).target, reset.target, 'The focused canvas supports keyboard pan');
    assert.equal(reset.contextLost, false);
    const models = session.responses.map(({ url }) => new URL(url).pathname.split('/').at(-1)).filter((name) => name.endsWith('.glb'));
    assert.deepEqual([...new Set(models)].sort(), ids.map((id) => `${id}.glb`).sort(), 'Inspector uses the world GLBs');
    assertNoErrors(session);
  } finally {
    await session.context.close();
  }
}

async function packageSize(path) {
  let bytes = 0;
  let files = 0;
  for (const entry of await readdir(path, { withFileTypes: true })) {
    const filename = join(path, entry.name);
    if (entry.isDirectory()) {
      const inner = await packageSize(filename);
      bytes += inner.bytes;
      files += inner.files;
    } else if (entry.isFile()) {
      bytes += (await stat(filename)).size;
      files += 1;
    }
  }
  return { bytes, files };
}

async function measureWorld(browser, url, channel) {
  const cdp = await browser.newBrowserCDPSession();
  const { gpu } = await cdp.send('SystemInfo.getInfo');
  await cdp.detach();
  const models = (await inspectModels()).map(({ id, bytes, estimatedTextureBytes }) => ({ id, bytes, estimatedTextureBytes }));
  const data = {
    capturedAt: timestamp(), stage: options.stage, channel, browserVersion: browser.version(),
    headless: !options.headed, os: osVersion(), osRelease: release(), renderer: gpu.auxAttributes.glRenderer,
    gpuCompositing: gpu.featureStatus.gpu_compositing,
    gpu: gpu.devices.map(({ deviceString, driverVendor, driverVersion }) => ({ deviceString, driverVendor, driverVersion })),
    build: await packageSize(root), viewport: desktop, deviceScaleFactor: 1, durationMs: 5000, runs: 2,
    models, glbBytes: models.reduce((total, model) => total + model.bytes, 0),
    estimatedTextureBytes: models.reduce((total, model) => total + model.estimatedTextureBytes, 0),
    method: 'WebGL 2, Hybrid C, frozen t=8 s, Review, eight identically configured camera poses. Each has a fresh context, then waits for models and 1200 ms warm-up before the two timed trials. Resource transfers from Resource Timing on nested loopback with browser HTTP cache disabled by routing.', tests: [],
  };
  for (const view of views.slice(1)) {
    const session = await openWorld(browser, url, view, desktop);
    try {
      const { page, first } = session;
      await settledWorld(page);
      await page.waitForTimeout(1200);
      const settled = await state(page);
      const resources = await page.evaluate(() => performance.getEntriesByType('resource')
        .filter((resource) => resource.name.endsWith('.glb')).map((resource) => ({
          name: new URL(resource.name).pathname.split('/').at(-1), startTimeMs: resource.startTime,
          responseEndMs: resource.responseEnd, durationMs: resource.duration,
          encodedBodyBytes: resource.encodedBodySize, transferBytes: resource.transferSize,
        })));
      assert.deepEqual(resources.map(({ name }) => name).sort(), ids.map((id) => `${id}.glb`).sort());
      assert.equal(resources.reduce((total, resource) => total + resource.encodedBodyBytes, 0), data.glbBytes);
      const trials = [];
      for (let run = 0; run < data.runs; run += 1) {
        const result = await page.evaluate((durationMs) => window.__skyReview.measure({ durationMs, sweep: false }), data.durationMs);
        assert.equal(result.contextLost, false);
        trials.push(result);
        console.log(`${channel} ${view.name} ${run + 1}/${data.runs}: ${result.medianMs.toFixed(2)} ms, ${result.drawCalls} draws`);
      }
      assertNoErrors(session);
      const glbTransferBytes = resources.reduce((total, resource) => total + resource.transferBytes, 0);
      data.tests.push({ view: view.name, first, settled, resources, glbTransferBytes, trials });
      await json(`${options.stage}-metrics-${channel}.json`, data);
    } finally {
      await session.context.close();
    }
  }
}

await mkdir(output, { recursive: true });
const { url, server } = await serveSite({ port: 0, mount, root });
try {
  for (const channel of options.browser ? [options.browser] : options.capture ? ['chrome'] : ['chrome', 'msedge']) {
    const browser = await chromium.launch({ channel, headless: !options.headed });
    try {
      if (options.capture) {
        await captureWorld(browser, url);
        if (!baseline) await captureInspector(browser, url);
      }
      else if (options.measure) await measureWorld(browser, url, channel);
      else {
        assert(!baseline, 'Run architecture regression against the integrated build.');
        await verifyWorld(browser, url);
        await verifyInspector(browser, url);
        const backends = await verifyTslArchitecture(browser, url);
        console.log(`${channel} ${browser.version()} passed architecture browser regression (${backends.webgpu}, ${backends['tsl-webgl']})`);
      }
    } finally {
      await browser.close();
    }
  }
} finally {
  await new Promise((done) => server.close(done));
}
