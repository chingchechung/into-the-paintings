import assert from 'node:assert/strict';
import { isLandmarkFile, ordinaryEntryFiles, awaitOrdinaryEntry } from './landmark-paths.mjs';
import { mkdir, stat, writeFile } from 'node:fs/promises';
import { createServer, get } from 'node:http';
import { join } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { parseArgs } from 'node:util';
import { chromium } from 'playwright-core';
import { serveSite } from '../scripts/serve.mjs';
import { demoAssignments } from '../src/education/demo.js';

const { values: options } = parseArgs({ options: {
  root: { type: 'string' }, output: { type: 'string', default: '.review-output/phase-9/functional' },
  browser: { type: 'string' }, headed: { type: 'boolean' }, switches: { type: 'string', default: '20' },
  'skip-stress': { type: 'boolean' },
} });
assert(options.root, 'Pass --root pointing to an isolated Phase 9 build');
const switchCount = Number(options.switches);
assert(Number.isInteger(switchCount) && switchCount >= 1);
const night = 'starry-night';
const day = 'qingming-riverside';
const bridgeFile = 'assets/worlds/qingming-riverside/hero-assets/rainbow-bridge.glb';
const bridgeAsset = /^\/assets\/worlds\/qingming-riverside\/hero-assets\/rainbow-bridge(?:-lod[12])?\.glb$/;
const hasProductionBridge = await stat(join(options.root, bridgeFile)).then((file) => file.isFile(), (error) => {
  if (error.code !== 'ENOENT') throw error;
  return false;
});
const ordinaryEntry = ordinaryEntryFiles(options.root).map(p => '/'+p);
const artworkReferences = {
  [night]: { url: 'https://www.moma.org/collection/works/79802', label: 'Original at MoMA' },
  [day]: { url: 'https://theme.npm.edu.tw/selection/Article.aspx?sNo=04000988', label: 'Original at National Palace Museum, Taipei' },
};
const nested = '/course/digital-electronics/into-the-paintings/';
const viewport = { width: 1280, height: 800 };
const video = 'https://www.youtube.com/watch?v=aB3dE5fG7hI';
const units = Object.fromEntries([demoAssignments.four, demoAssignments.five].map((demo, index) => {
  const unitId = index ? 'S02' : 'S01';
  return [unitId, {
    ...demo, unitId, title: 'Synthetic Phase 9 ' + unitId,
    googleFormUrl: 'https://forms.gle/Phase9Fixture' + unitId,
    questions: demo.questions.map((question) => ({ ...question, questionVideoUrl: video, explanationVideoUrl: video })),
  }];
}));
const manifest = { schemaVersion: 1, units: Object.values(units).map(({ unitId, title }) => (
  { unitId, title, file: unitId + '.json' })) };

// Fixture responses work without route interception so Chromium retains its normal history/cache configuration.
async function serveFixtures(root) {
  const upstream = await serveSite({ port: 0, root });
  const holds = new Map();
  const slow = (file) => {
    assert(!holds.has(file));
    let onRequest, onClose, release;
    const requested = new Promise((resolve) => { onRequest = resolve; });
    const closed = new Promise((resolve) => { onClose = resolve; });
    const released = new Promise((resolve) => { release = resolve; });
    holds.set(file, { onRequest, onClose, released });
    return { requested, closed, release() { holds.delete(file); release(); } };
  };
  function syntheticPage(name) {
    if (name === 'blank.html') return '<!doctype html><title>Phase 9 fixture destination</title>';
    if (name !== 'history-fixture.html') return null;
    return `<!doctype html><title>Phase 9 lifecycle fixture</title>
      <main id="stage"><button type="button">Synthetic stale attempt</button></main>
      <script type="module">
        import { createDocumentLifecycle } from './src/document-lifecycle.js';
        const stage = document.querySelector('main');
        const lifecycle = createDocumentLifecycle(window, stage);
        lifecycle.onStop(() => { stage.dataset.stopped = 'true'; });
        stage.dataset.ready = 'true';
      </script>`;
  }
  const server = createServer(async (request, response) => {
    const url = new URL(request.url, 'http://localhost');
    const file = url.pathname.startsWith(nested) ? url.pathname.slice(nested.length) : url.pathname.slice(1);
    const fixture = syntheticPage(file);
    if (fixture !== null) {
      response.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }).end(fixture);
      return;
    }
    const unit = /^assignments\/(S0[12])\.json$/.exec(file)?.[1];
    const data = file === 'assignments/manifest.json' ? manifest : units[unit];
    if (data) {
      const hold = holds.get(file);
      if (hold) {
        holds.delete(file);
        response.once('close', hold.onClose);
        hold.onRequest();
        await hold.released;
      }
      if (!response.destroyed) response.writeHead(200, { 'content-type': 'application/json' }).end(JSON.stringify(data));
      return;
    }
    const source = new URL(upstream.url);
    source.pathname = '/' + file;
    const proxy = get(source, { method: request.method, headers: request.headers }, (incoming) => {
      response.writeHead(incoming.statusCode, incoming.headers);
      incoming.pipe(response).on('error', () => response.destroy());
    }).on('error', () => response.destroy());
    response.on('close', () => proxy.destroy());
  });
  await new Promise((resolve, reject) => server.once('error', reject).listen(0, '127.0.0.1', resolve));
  const rootURL = 'http://localhost:' + server.address().port + '/';
  return { rootURL, nestedURL: new URL(nested, rootURL).href, slow, async close() {
    server.closeAllConnections();
    await Promise.all([server, upstream.server].map((item) => new Promise((resolve) => item.close(resolve))));
  } };
}

const state = (page) => page.evaluate(() => window.__skyReview.state());
const byId = (page, id) => page.locator('#' + id);
const ready = (page) => page.locator('#stage[data-ready="true"]:not([inert])').waitFor();
const selectedPainting = (page) => page.locator('html').getAttribute('data-painting');
const reviewURL = (base, painting) => new URL('?painting=' + painting + '&review=1&motion=off&environment-motion=off', base).href;
const selectionURL = (base, painting) => new URL('?painting=' + painting, base).href;
const option = (page, painting) => page.locator('[data-painting-id="' + painting + '"]');
const other = (painting) => painting === night ? day : night;

async function review(page, base, painting) {
  assert((await page.goto(reviewURL(base, painting))).ok());
  await ready(page);
  await page.waitForFunction(() => window.__skyReview?.state().learning.listStatus === 'ready');
}

async function assertArtworkReference(page, painting) {
  const { url, label } = artworkReferences[painting];
  const link = byId(page, 'museum-link');
  assert.equal(await link.getAttribute('href'), url);
  assert.equal(await byId(page, 'museum-name').innerText(), label);
  assert.equal(await link.getAttribute('target'), '_blank');
  const rel = await link.getAttribute('rel');
  assert.deepEqual(new Set(rel?.split(/\s+/)), new Set(['noopener', 'noreferrer']));
}

async function openedWith(page, painting) {
  await ready(page);
  assert.equal(await selectedPainting(page), painting);
  await assertArtworkReference(page, painting);
  if (painting === day) {
    assert.match(await page.locator('body').innerText(), /Along the River During the Qingming Festival/);
    assert.equal(await page.title(), '清明上河圖（清院本） · Along the River During the Qingming Festival — Qing Court Version');
    assert.doesNotMatch(await page.locator('body').innerText(), /Development visual prototype/i);
    await page.locator('#settings > summary').click();
    for (const id of ['animate', 'speed', 'freeze', 'backend-link', 'sound']) {
      assert.equal(await byId(page, id).isVisible(), false, 'Starry Night setting hidden in Qingming: ' + id);
    }
    assert.equal(await byId(page, 'quality').isVisible(), true);
    assert.equal(await byId(page, 'environment-motion').isVisible(), true);
    assert.equal(await byId(page, 'qingming-review').isVisible(), false);
    await page.locator('#settings > summary').click();
  }
}

async function fresh(page, painting) {
  await ready(page);
  assert.equal(await selectedPainting(page), painting);
  await page.waitForFunction(() => document.getElementById('assignment-select').options.length === 2);
  assert.equal(await byId(page, 'assignment-select').inputValue(), 'S01', 'Restored the default selector choice');
  assert.equal(await byId(page, 'learning-chip').isVisible(), false);
  assert.equal(await page.locator('#assignment-questions li, dialog[open], #question-options input').count(), 0);
  for (const selector of ['#learning-attempt', '#question-prompt', '#assignment-form', '#question-form', '#question-explanation']) {
    assert.equal(await page.locator(selector).isVisible(), false, selector);
  }
  for (const id of ['assignment-form', 'question-form']) assert.equal(await byId(page, id).getAttribute('href'), null);
  const current = await page.evaluate(() => window.__skyReview?.state());
  if (current) {
    assert.deepEqual(current.learning.activeIds, []);
    assert.deepEqual(current.learning.passedIds, []);
    assert.deepEqual(current.markers.visibleIds, []);
    assert.equal(current.learning.unitId, null);
    assert.equal(current.learning.formEligible, false);
    assert.equal(current.learning.demo, false);
  }
}

async function selectWorld(page, destination, { rapid = false, keyboard = false } = {}) {
  const expected = selectionURL(page.url(), destination);
  const selected = await selectedPainting(page);
  const button = byId(page, 'painting-selection');
  if (keyboard) await button.press('Enter');
  else await button.click();
  assert(await byId(page, 'painting-menu').isVisible());
  await option(page, selected).waitFor();
  assert.equal(await option(page, selected).getAttribute('aria-current'), 'true');
  const arrivals = page.waitForURL(expected, { waitUntil: 'commit' });
  if (rapid) {
    await option(page, destination).evaluate((element) => {
      for (let i = 0; i < 8; i += 1) element.click();
    }).catch((error) => {
      if (!error.message.includes('Execution context was destroyed')) throw error;
    });
  } else if (keyboard) await option(page, destination).press('Enter');
  else await option(page, destination).click();
  await arrivals;
  await fresh(page, destination);
  assert.equal(new URL(page.url()).search, '?painting=' + destination);
  await assertArtworkReference(page, destination);
}

async function checkArtworkTabs(browser, site) {
  // Keep interception out of the context used for the history and BFCache tests.
  const context = await browser.newContext({ viewport, reducedMotion: 'reduce' });
  const urls = new Set(Object.values(artworkReferences).map(({ url }) => url));
  try {
    await context.route((url) => urls.has(url.href), (route) => route.fulfill({
      contentType: 'text/plain', body: 'Artwork reference test destination',
    }));
    const page = await context.newPage();
    await page.goto(site.nestedURL);
    await fresh(page, night);
    const tabs = [];
    for (const painting of [night, day, night]) {
      if (await selectedPainting(page) !== painting) await selectWorld(page, painting);
      await assertArtworkReference(page, painting);
      const originalURL = page.url();
      const [tab] = await Promise.all([context.waitForEvent('page'), byId(page, 'museum-link').click()]);
      const { url } = artworkReferences[painting];
      await tab.waitForURL(url, { waitUntil: 'domcontentloaded' });
      assert.notEqual(tab, page);
      assert.equal(page.url(), originalURL);
      assert.equal(await tab.evaluate(() => window.opener), null);
      tabs.push({ painting, url: tab.url(), detachedOpener: true });
      await tab.close();
    }
    return tabs;
  } finally {
    await context.close();
  }
}

async function panel(page, open) {
  if (await byId(page, 'learning').evaluate((element) => element.open) !== open) {
    await page.locator('#learning > summary').click();
  }
}

async function startUnit(page, unit, { replace = false, pending = false } = {}) {
  await panel(page, true);
  await byId(page, 'assignment-select').selectOption(unit);
  await byId(page, 'assignment-start').click();
  if (replace) await page.getByRole('button', { name: 'Replace attempt', exact: true }).click();
  if (pending) return;
  await page.waitForFunction((id) => window.__skyReview.state().learning.unitId === id, unit);
  await panel(page, false);
}

async function move(page) {
  const from = (await state(page)).pose.position;
  await byId(page, 'world').focus();
  await page.keyboard.down('ArrowUp');
  try {
    await page.waitForFunction(([x, , z]) => {
      const current = window.__skyReview.state();
      const [nextX, , nextZ] = current.pose.position;
      return current.cameraMode === 'WALKING_VIEW' && Math.hypot(nextX - x, nextZ - z) > 0.5;
    }, from);
  } finally { await page.keyboard.up('ArrowUp'); }
}

async function checkInput(page) {
  const original = await state(page);
  assert.equal(original.walkSpeed, 3.8);
  await move(page);
  await page.keyboard.down('ShiftLeft');
  try { assert(Math.abs((await state(page)).walkSpeed - 5.7) < 1e-12); }
  finally { await page.keyboard.up('ShiftLeft'); }
  assert.equal((await state(page)).walkSpeed, 3.8);
  const before = (await state(page)).pose;
  const area = await byId(page, 'world').boundingBox();
  const x = area.x + area.width / 2;
  const y = area.y + area.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + 40, y + 16, { steps: 5 });
  await page.mouse.up();
  assert.notEqual((await state(page)).pose.yaw, before.yaw);
  await byId(page, 'restore').click();
  const returned = await state(page);
  assert.deepEqual(returned.pose, original.pose);
  assert.equal(returned.cameraMode, 'PAINTING_VIEW');
  return { backend: original.backend, normalSpeed: 3.8, shiftSpeed: 5.7, mouseDrag: true, cameraReturn: true };
}

async function openQuestion(page, id, viaPrompt = false) {
  const current = await state(page);
  if (current.cameraMode !== 'WALKING_VIEW') await move(page);
  const anchor = current.markers.anchors.find((marker) => marker.id === id);
  await page.evaluate(({ x, y, z, supportId }) => {
    const pose = { position: [x, y + 1.7, z + 2], yaw: 0, pitch: 0 };
    if (supportId) window.__skyReview.setGroundedPose({ ...pose, supportId });
    else window.__skyReview.setPose(pose);
  }, anchor);
  await page.waitForFunction((id) => window.__skyReview.state().markers.nearestId === id, id);
  if (viaPrompt) {
    assert(await byId(page, 'learning').evaluate((element) => element.open));
    await byId(page, 'question-prompt').click();
  } else {
    await byId(page, 'world').focus();
    await page.keyboard.press('x');
  }
  await byId(page, 'question-dialog').waitFor();
  assert.equal((await state(page)).learning.questionId, id);
}

async function answer(page, question) {
  const correct = question.correctOption ?? question.correctOptions.at(-1);
  await page.locator('#question-options input[value="' + correct + '"]').check();
  await byId(page, 'question-submit').click();
}

async function complete(page, unit, photo) {
  const total = unit.questions.length;
  const ids = unit.questions.map(({ id }) => id);
  assert.deepEqual((await state(page)).learning.activeIds, ids);
  for (const [index, question] of unit.questions.entries()) {
    if (index === 0) await panel(page, true);
    await openQuestion(page, question.id, index === 0);
    await answer(page, question);
    assert.equal(await byId(page, 'question-form').getAttribute('href'), index === total - 1 ? unit.googleFormUrl : null);
    if (photo && index === total - 1) await page.screenshot({ path: photo, type: 'jpeg', quality: 86 });
    await byId(page, 'question-close').click();
    await byId(page, 'question-dialog').waitFor({ state: 'hidden' });
    if (index === 0) await panel(page, false);
  }
  const current = await state(page);
  assert.deepEqual(current.learning.passedIds, ids);
  assert.deepEqual(current.markers.completedIds, ids);
  assert.equal(current.learning.formEligible, true);
}

const tracePrefix = 'phase9-lifecycle ';
async function setup(browser, site) {
  const context = await browser.newContext({ viewport, deviceScaleFactor: 1, serviceWorkers: 'block' });
  await context.addInitScript(({ tracePrefix, origin }) => {
    if (window !== window.top || location.origin !== origin) return;
    const docId = crypto.randomUUID();
    globalThis.phase9DocumentId = docId;
    globalThis.phase9ContextLosses = 0;
    document.addEventListener('webglcontextlost', () => { globalThis.phase9ContextLosses += 1; }, true);
    function log(event) {
      const { type, persisted } = event;
      queueMicrotask(() => {
        const stage = document.getElementById('stage');
        console.info(tracePrefix + JSON.stringify({ type, persisted, docId, url: location.pathname + location.search,
          inert: stage?.inert ?? null, hidden: stage?.hidden ?? null,
          navigationType: performance.getEntriesByType('navigation')[0]?.type ?? null,
          attemptVisible: stage ? !stage.inert && !stage.hidden && !document.getElementById('learning-attempt')?.hidden : false }));
      });
    }
    document.addEventListener('DOMContentLoaded', () => {
      window.addEventListener('pagehide', log);
      window.addEventListener('pageshow', log);
    }, { once: true });
  }, { tracePrefix, origin: new URL(site.rootURL).origin });
  const page = await context.newPage();
  page.setDefaultTimeout(20_000);
  const trace = [];
  const errors = [];
  const requests = [];
  page.on('console', (message) => {
    const value = message.text();
    if (value.startsWith(tracePrefix)) trace.push(JSON.parse(value.slice(tracePrefix.length)));
    if (message.type() === 'error') errors.push(value);
  });
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('request', (request) => { requests.push({ url: request.url(), document: request.isNavigationRequest() }); });
  const cdp = await context.newCDPSession(page);
  await cdp.send('Page.enable');
  await cdp.send('Performance.enable');
  const notRestored = [];
  cdp.on('Page.backForwardCacheNotUsed', (event) => notRestored.push(event));
  return { context, page, trace, errors, requests, cdp, notRestored };
}

async function traverseHistory(page, origin, destination, label) {
  const destinationURL = page.url();
  const left = await page.evaluate(() => globalThis.phase9DocumentId);
  await page.goBack({ waitUntil: 'commit' }).catch((error) => {
    if (!/ERR_ABORTED|interrupted by another navigation/.test(error.message)) throw error;
  });
  await fresh(page, origin);
  const back = await page.evaluate(() => globalThis.phase9DocumentId);
  assert.notEqual(back, left, label);
  await page.goForward({ waitUntil: 'commit' }).catch((error) => {
    if (!/ERR_ABORTED|interrupted by another navigation/.test(error.message)) throw error;
  });
  await page.waitForURL(destinationURL);
  await fresh(page, destination);
  const forward = await page.evaluate(() => globalThis.phase9DocumentId);
  assert.notEqual(forward, left, label);
  assert.notEqual(forward, back, label);
  return { label, back, forward };
}

async function requestsFor({ page, requests }, url, expected) {
  const offset = requests.length;
  assert((await page.goto(url)).ok(), url);
  await openedWith(page, expected);
  if (expected === night) {
    await page.waitForFunction(() => performance.getEntriesByType('resource').some(({ name }) =>
      new URL(name).pathname.endsWith('/assets/models/church.glb')));
  } else if (hasProductionBridge) {
    await awaitOrdinaryEntry(page,options.root);
    await page.locator('#stage[data-bridge-state="ready"][data-bridge-lod="0"]').waitFor();
  }
  await page.waitForLoadState('networkidle');
  const requestPaths = requests.slice(offset).map(({ url }) => new URL(url));
  assert(requestPaths.every((request) => request.origin === new URL(url).origin), url);
  const networkPaths = requestPaths.filter(({ protocol }) => protocol === 'http:');
  const paths = [...new Set(networkPaths.map(({ pathname }) => pathname.replace(nested, '/')))].sort();
  const blobRequests = requestPaths.filter(({ protocol }) => protocol === 'blob:').length;
  assert(paths.includes('/assignments/manifest.json'));
  const starOnly = paths.filter((path) => path !== '/src/world/walking.js'
    && !ordinaryEntry.includes(path)
    && !bridgeAsset.test(path) && !isLandmarkFile(path)
    && /^\/(assets\/|src\/(?:world\/|sky\/|architecture\.js$|scene\.js$|environment-audio\.js$|viewpoints\.js$|starry-night\.js$))/.test(path));
  const qingmingOnly = paths.filter((path) => path.includes('/qingming-riverside/'));
  assert(!paths.some((path) => path.includes('/samples/')), url);
  if (expected === night) {
    assert.deepEqual(qingmingOnly, [], url);
    assert(starOnly.includes('/assets/sky/night-panorama.webp'), url + ' missing panorama ' + JSON.stringify(paths));
    assert(starOnly.includes('/assets/models/church.glb'), url + ' missing church ' + JSON.stringify(paths));
  } else {
    assert.deepEqual(starOnly, [], url);
    assert.deepEqual(paths.filter(p=>p.includes('/ordinary/')), ordinaryEntry, url);
    assert(qingmingOnly.length > 0, url);
    if (hasProductionBridge) assert(paths.includes('/' + bridgeFile), url);
  }
  return { url: new URL(url).pathname + new URL(url).search, painting: expected, paths, blobRequests };
}

async function preserved(page) {
  const before = (await state(page)).learning;
  await byId(page, 'restore').click();
  assert.equal((await state(page)).cameraMode, 'PAINTING_VIEW');
  await byId(page, 'clean').click();
  assert.equal(await byId(page, 'painting-selection').isVisible(), false);
  await byId(page, 'show-controls').click();
  await page.locator('#settings > summary').click();
  await byId(page, 'quality').selectOption('low');
  await page.locator('#settings > summary').click();
  await panel(page, true);
  await byId(page, 'learning-mode').selectOption('art');
  assert.equal((await state(page)).learning.mode, 'art');
  await byId(page, 'learning-mode').selectOption('practice');
  await panel(page, false);
  await byId(page, 'fullscreen').click();
  await page.waitForFunction(() => document.fullscreenElement?.id === 'stage');
  await byId(page, 'fullscreen').click();
  await page.waitForFunction(() => document.fullscreenElement === null);
  const oldId = await page.evaluate(() => globalThis.phase9DocumentId);
  const tab = await page.context().newPage();
  const popup = tab.goto(new URL('blank.html', page.url()).href);
  await tab.bringToFront();
  await popup;
  await page.bringToFront();
  await tab.close();
  assert.equal(await page.evaluate(() => globalThis.phase9DocumentId), oldId);
  for (const key of ['unitId', 'passedIds', 'formEligible', 'demo']) assert.deepEqual((await state(page)).learning[key], before[key], key);
}

async function pendingSwitch(page, site, painting, file) {
  const hold = site.slow(file);
  try {
    assert((await page.goto(reviewURL(site.nestedURL, painting))).ok());
    await ready(page);
    if (file !== 'assignments/manifest.json') await startUnit(page, 'S01', { pending: true });
    await hold.requested;
    assert.equal((await state(page)).learning.busy, true);
    await selectWorld(page, other(painting));
    const requestClosed = await Promise.race([hold.closed.then(() => true), delay(3000, false, { ref: false })]);
    assert(requestClosed, 'Leaving the document canceled ' + file);
  } finally { hold.release(); }
  return await traverseHistory(page, painting, other(painting), file + ' canceled');
}

async function stress(session, site) {
  const { page, requests, cdp } = session;
  await review(page, site.nestedURL, night);
  await page.locator('#settings > summary').click();
  await byId(page, 'quality').selectOption('low');
  await byId(page, 'sound').check();
  await page.waitForFunction(() => window.__skyReview.state().audio.playing);
  await page.locator('#settings > summary').click();
  const metrics = [];
  for (let i = 0; i < switchCount; i += 1) {
    const offset = requests.length;
    const destination = i % 2 ? night : day;
    await selectWorld(page, destination, { rapid: i % 3 === 0 });
    assert.equal(requests.slice(offset).filter(({ document }) => document).length, 1, 'Document navigations at switch ' + i);
    assert.equal(await page.locator('canvas#world').count(), 1);
    assert.equal(await page.evaluate(() => globalThis.phase9ContextLosses), 0);
    await page.locator('#settings > summary').click();
    assert.equal(await byId(page, 'quality').inputValue(), 'review');
    if (destination === night) assert.equal(await byId(page, 'sound').isChecked(), false);
    await page.locator('#settings > summary').click();
    if (i === 0 || i + 1 === switchCount || (i + 1) % 5 === 0) {
      const { metrics: measured } = await cdp.send('Performance.getMetrics');
      const names = ['Documents', 'Nodes', 'JSEventListeners', 'JSHeapUsedSize'];
      metrics.push({ completed: i + 1, painting: destination, ...Object.fromEntries(measured
        .filter(({ name }) => names.includes(name)).map(({ name, value }) => [name, value])) });
    }
  }
  return { completed: switchCount, metrics };
}

async function lifecycleFixture(session, base) {
  const { page, trace } = session;
  const url = new URL('history-fixture.html', base).href;
  const offset = trace.length;
  assert((await page.goto(url)).ok());
  await ready(page);
  const initial = await page.evaluate(() => globalThis.phase9DocumentId);
  await page.goto(new URL('blank.html', base).href);
  await page.goBack({ waitUntil: 'commit' }).catch((error) => {
    if (!/ERR_ABORTED|interrupted by another navigation/.test(error.message)) throw error;
  });
  await ready(page);
  const restored = trace.slice(offset).find(({ type, persisted, docId }) => type === 'pageshow' && persisted && docId === initial);
  if (restored) assert(restored.inert && restored.hidden);
  assert.notEqual(await page.evaluate(() => globalThis.phase9DocumentId), initial);
  return { restored: Boolean(restored), events: trace.slice(offset) };
}

function verifiedRestorations(trace) {
  return trace.filter((event, index) => {
    if (event.type !== 'pageshow' || !event.persisted) return false;
    assert(event.inert && event.hidden && !event.attemptVisible, 'The cached painting is inactive before reload');
    assert(trace.slice(index + 1).some((freshDocument) => freshDocument.type === 'pageshow' && !freshDocument.persisted
      && freshDocument.docId !== event.docId && freshDocument.url === event.url && freshDocument.navigationType === 'reload'),
    'The updated session followed a real reload of ' + event.url);
    return true;
  }).length;
}

async function verify(channel, site) {
  const stripped = '--disable-back-forward-cache';
  const browser = await chromium.launch({ channel, headless: !options.headed, ignoreDefaultArgs: [stripped],
    args: ['--enable-automation', '--no-proxy-server', '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost, EXCLUDE 127.0.0.1'] });
  const result = { channel, version: browser.version(), viewport, headless: !options.headed, cases: [], controls: {}, history: [] };
  const session = await setup(browser, site);
  const { page, trace, errors, notRestored } = session;
  try {
    const browserSession = await browser.newBrowserCDPSession();
    const { arguments: args } = await browserSession.send('Browser.getBrowserCommandLine');
    assert(!args.includes(stripped));
    result.bfcacheDisabledFlagPresent = false;
    await browserSession.detach();
    const networkSessions = { [night]: await setup(browser, site), [day]: await setup(browser, site) };
    try {
      for (const [query, expected] of [
        ['', night], ['index.html', night], ['?painting=' + night, night], ['index.html?painting=' + day, day],
        ['?painting=', night], ['?painting=typo', night], ['?painting=' + day + '&painting=' + day, night],
        ['?painting=%E0%A4%A', night], ['?painting=..%2F' + day, night],
      ]) result.cases.push(await requestsFor(networkSessions[expected], site.rootURL + query, expected));
      for (const painting of [night, day]) {
        result.cases.push(await requestsFor(networkSessions[painting], selectionURL(site.nestedURL, painting), painting));
      }
    } finally {
      await Promise.all(Object.values(networkSessions).map(({ context }) => context.close()));
    }

    await review(page, site.nestedURL, night);
    const before = await page.evaluate(() => globalThis.phase9DocumentId);
    await byId(page, 'painting-selection').press('Enter');
    assert.equal(await option(page, night).getAttribute('aria-current'), 'true');
    if (await option(page, night).isEnabled()) await option(page, night).press('Enter');
    if (await byId(page, 'painting-menu').isVisible()) await page.keyboard.press('Escape');
    assert.equal(await page.evaluate(() => globalThis.phase9DocumentId), before);
    assert.equal(page.url(), reviewURL(site.nestedURL, night));
    if (channel === 'chrome') {
      await byId(page, 'painting-selection').click();
      await page.screenshot({ path: join(options.output, 'painting-selection.jpg'), type: 'jpeg', quality: 86 });
      await page.keyboard.press('Escape');
    }
    await selectWorld(page, day, { keyboard: true });
    if (channel === 'chrome') await page.screenshot({ path: join(options.output, 'qingming-prototype.jpg'), type: 'jpeg', quality: 86 });

    for (const painting of [night, day]) {
      await review(page, site.nestedURL, painting);
      result.controls[painting] = await checkInput(page);
      for (const [index, unit] of Object.values(units).entries()) {
        if (index) await review(page, site.nestedURL, painting);
        await startUnit(page, unit.unitId);
        const photo = channel === 'chrome' && painting === day && index ? join(options.output, 'qingming-five-completed.jpg') : null;
        await complete(page, unit, photo);
        result.controls[painting].promptClickableWithLearningPanelOpen = true;
        await preserved(page);
        await selectWorld(page, other(painting));
        result.history.push(await traverseHistory(page, painting, other(painting), painting + ' ' + unit.questions.length + '/Form'));
      }
    }

    await review(page, site.nestedURL, night);
    await startUnit(page, 'S01');
    await openQuestion(page, 'Q01');
    await answer(page, units.S01.questions[0]);
    assert.equal((await state(page)).learning.passedCount, 1);
    assert((await page.goto(selectionURL(site.nestedURL, day))).ok());
    await fresh(page, day);
    result.history.push(await traverseHistory(page, night, day, 'partial assignment and open question'));

    await review(page, site.nestedURL, day);
    await panel(page, true);
    await page.locator('#learning-demo > summary').click();
    await page.locator('[data-demo="five"]').click();
    await page.waitForFunction(() => window.__skyReview.state().learning.demo);
    await startUnit(page, 'S01', { pending: true });
    await byId(page, 'assignment-confirm').waitFor();
    assert((await page.goto(selectionURL(site.nestedURL, night))).ok());
    await fresh(page, night);
    result.history.push(await traverseHistory(page, day, night, 'synthetic demo and open replacement'));

    result.history.push(await pendingSwitch(page, site, night, 'assignments/manifest.json'));
    result.history.push(await pendingSwitch(page, site, day, 'assignments/S01.json'));
    result.stress = options['skip-stress'] ? null : await stress(session, site);
    result.paintingEvents = [...trace];
    result.paintingRestorations = verifiedRestorations(result.paintingEvents);
    result.fixture = result.paintingRestorations ? null : await lifecycleFixture(session, site.nestedURL);
    if (result.fixture?.restored) assert.equal(verifiedRestorations(result.fixture.events), 1);
    result.notRestored = notRestored;
    result.errors = errors;
    assert.deepEqual(errors, []);
    result.artworkTabs = await checkArtworkTabs(browser, site);
    return result;
  } catch (error) {
    await writeFile(join(options.output, channel + '-failure.json'), JSON.stringify({
      ...result, trace, errors, notRestored, url: page.url(), message: error.stack,
    }, null, 2) + '\n');
    throw error;
  } finally { await browser.close(); }
}

await mkdir(options.output, { recursive: true });
const site = await serveFixtures(options.root);
try {
  for (const channel of options.browser ? [options.browser] : ['chrome', 'msedge']) {
    const result = await verify(channel, site);
    await writeFile(join(options.output, channel + '.json'), JSON.stringify(result, null, 2) + '\n');
    console.log(channel + ': ' + result.cases.length + ' URL/network cases, ' + result.history.length + ' history scenarios, '
      + result.paintingRestorations + ' real painting restorations, ' + (result.stress?.completed ?? 0) + ' completed stress switches');
  }
} finally { await site.close(); }
