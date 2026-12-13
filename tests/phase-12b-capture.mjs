// Capture the production runtime only. The historical gallery contributes coordinates, never scene code.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { chromium } from 'playwright-core';
import { studies } from '../review/phase-12b/views.js';
import { serveSite } from '../scripts/serve.mjs';
import { landmarks } from '../src/worlds/qingming-riverside/landmark-registry.js';

const [root, output] = process.argv.slice(2);
assert(root && output, 'node tests/phase-12b-capture.mjs <root> <output>');
const directory = join(output, 'captures');
await mkdir(directory, { recursive: true });

const view = (id, key) => studies[id][2][key].slice(1);
// The northern join is behind a tree when seen from the road. Look from the
// free end of the flank. The two new palace facades face opposite banks.
const overviews = {
  gate: [[87, 12, -23], [111, 8.9, -24]],
  north: [[91, 13, -43], [111, 5.2, -41.125]],
  wall: view('wall', 'flank'),
  songzhu: view('songzhu', 'hall'),
  timber: view('timber', 'shore'),
  gateway: view('gateway', 'entrance'),
  island: view('island', 'causeway'),
  outlook: view('outlook', 'terrace'),
  palace: [[484, 10.6, 67], [476, 5.2, 49]],
  wing: [[461, 7.2, 73], [466.8, 4.4, 59.5]],
  south: [[474, 8.4, 30], [475, 4, 41.1]],
};
assert.deepEqual(Object.keys(overviews).sort(), landmarks.map(({ id }) => id).sort());
const detail = {
  timber: {
    side: view('timber', 'side'), bay: view('timber', 'bay'), deck: view('timber', 'deck'),
    'near-trestle': view('timber', 'trestle'), 'far-trestle': [[310, 1.24, -6], [317.7, 1.95, -10.2]],
    'near-approach': [[319, 2.86, 23], [319, 3.7, 13]], 'far-approach': [[321, 2.86, -23], [321, 3.7, -13]],
    rail: view('timber', 'rail'), transition: view('timber', 'transition'),
    reflection: [[297, 3.3, 3.6], [320, 1.65, 1]],
  },
  gate: {
    street: view('gate', 'street'), reverse: view('gate', 'reverse'), through: view('gate', 'through'),
    'leaf-left': view('gate', 'leaf'), 'leaf-right': [[108.25, 2.8, -23.4], [108.6, 2.65, -21.32]],
    eaves: view('gate', 'eaves'),
  },
  north: {
    joint: [[103, 7.8, -35.7], [108, 6.8, -31.25]],
    'end-cap': [[102, 8.6, -60], [111, 5.2, -50]],
    'both-flanks': [[75, 15, -32], [111, 7.6, -32]],
  },
  wall: { joint: view('wall', 'coping'), courses: view('wall', 'courses') },
  gateway: { passage: view('gateway', 'passage'), paint: view('gateway', 'paint'), braces: view('gateway', 'braces') },
  island: { shore: view('island', 'shore'), ceiling: view('island', 'ceiling') },
  outlook: {
    'q05-approach': view('outlook', 'walk'), 'q05-pool': view('outlook', 'pool'), roof: view('outlook', 'roof'),
  },
  palace: {
    podium: view('palace', 'podium'), eave: view('palace', 'eave'),
    court: [[448, 21, 48.4], [474, 4.5, 50]],
    'wing-joint': [[456, 13, 53.8], [469, 5.4, 55]],
    'south-joint': [[462, 7, 43.6], [473, 4.6, 43.9]],
  },
  songzhu: { frame: view('songzhu', 'frame'), quay: view('songzhu', 'quay'), waterfront: view('songzhu', 'waterfront') },
};

const site = await serveSite({ root, port: 0, mount: '/course/paintings/', quiet: true });
const frames = page => page.evaluate(() => new Promise(done =>
  requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(done)))));
const setMode = (page, id, mode) => page.evaluate(([id, mode]) => window.__skyReview.setLandmarkMode(id, mode), [id, mode]);
async function aim(page, [position, target]) {
  await page.evaluate(({ position, target }) => {
    const [x, y, z] = target.map((component, i) => component - position[i]);
    window.__skyReview.setPose({ position, yaw: Math.atan2(-x, -z), pitch: Math.atan2(y, Math.hypot(x, z)) });
    window.__skyReview.setTime(6);
  }, { position, target });
}

const captures = [];
const errors = [];
async function save(page, name, focus, level, quality = 'review') {
  await frames(page);
  await page.waitForFunction(({ focus, level, quality }) => {
    const { landmarks, bridge, river } = window.__skyReview.state();
    if (landmarks.pending || bridge.status === 'loading' || river.actualMode !== (quality === 'low' ? 'a' : 'b')) return false;
    const item = landmarks.placements[focus];
    return level === null ? item.proxyVisible && item.activeLod === null :
      !item.proxyVisible && item.status === 'ready' && item.activeLod === level && item.desiredLod === level;
  }, { focus, level, quality });
  await frames(page);
  const s = await page.evaluate(() => window.__skyReview.state());
  assert(!s.contextLost && s.drawCalls > 0 && s.triangles > 0);
  assert.equal(s.fov, 50);
  assert.equal(s.prototype.time, 6);
  assert.equal(s.prototype.style, 'l2');
  assert.equal(s.prototype.motion, false);
  assert.equal(s.quality, quality);
  assert.equal(s.river.actualMode, quality === 'low' ? 'a' : 'b');
  assert.equal(s.landmarks.placements[focus].activeLod, level);
  const active = {};
  for (const [id, item] of Object.entries(s.landmarks.placements)) {
    assert.notEqual(item.status, 'fallback', id + ' unexpectedly failed in ' + name);
    assert.equal(item.visibleModels + Number(item.proxyVisible), 1, id + ' representation count in ' + name);
    if (item.activeLod !== null) active[id] = item.activeLod;
  }
  const filename = name + '.jpg';
  const bytes = await page.screenshot({ path: join(directory, filename), type: 'jpeg', quality: 88 });
  const record = {
    filename, focus, level, active, mode: s.landmarks.placements[focus].mode,
    pose: s.pose, fov: s.fov, viewport: page.viewportSize(), buffer: s.res,
    prototype: s.prototype, quality, water: s.river.actualMode, bridgeLod: s.bridge.activeLod,
    draws: s.drawCalls, triangles: s.triangles, sha256: createHash('sha256').update(bytes).digest('hex'),
  };
  captures.push(record);
  return record;
}

function matched(first, next) {
  for (const key of ['pose', 'fov', 'viewport', 'buffer', 'prototype', 'quality', 'water', 'bridgeLod']) {
    assert.deepEqual(first[key], next[key], first.filename + ' vs ' + next.filename + ' ' + key);
  }
}

async function run(browser) {
  const page = await browser.newPage({ deviceScaleFactor: 1, reducedMotion: 'reduce' });
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', entry => { if (entry.type() === 'error') errors.push(entry.text()); });
  page.on('response', res => { if (res.status() >= 400) errors.push([res.status(), new URL(res.url()).pathname]); });
  for (const [width, height] of [[1250, 1000], [1920, 1080]]) {
    await page.setViewportSize({ width, height });
    const url = site.url + '?painting=qingming-riverside&review=1&environment-motion=off' +
      (width === 1250 ? '&frame=painting' : '');
    assert((await page.goto(url)).ok());
    await page.locator('#stage[data-ready="true"][data-bridge-state="ready"][data-bridge-lod="0"]').waitFor();
    await page.evaluate(() => window.__skyReview.setCapture(true));
    await setMode(page, 'all', 'proxy');
    const proxy = await save(page, 'c2-proxy-' + width + 'x' + height, 'gate', null);
    await setMode(page, 'all', 'auto');
    const auto = await save(page, 'c2-production-' + width + 'x' + height, 'gate', 2);
    matched(proxy, auto);
    assert.equal(auto.prototype.camera, 'c2-refined');
    assert.equal(auto.bridgeLod, 0);
    assert.deepEqual(auto.buffer, [width, height]);
  }

  for (const [id, pose] of Object.entries(overviews)) {
    console.log('Capturing', id);
    await setMode(page, 'all', 'proxy');
    await aim(page, pose);
    const proxy = await save(page, id + '-proxy', id, null);
    await setMode(page, 'all', 'auto');
    for (const level of [0, 1, 2]) {
      await setMode(page, id, 'lod' + level);
      const image = await save(page, id + '-lod' + level, id, level);
      matched(proxy, image);
      assert.notEqual(image.sha256, proxy.sha256, 'Obstructed comparison for ' + image.filename);
    }
    await setMode(page, id, 'lod0');
    for (const [key, frame] of Object.entries(detail[id] ?? {})) {
      await aim(page, frame);
      await save(page, id + '-' + key, id, 0);
    }
  }

  // Cross both distance bands twice. Keep the street centreline open behind the drainage crossing.
  await setMode(page, 'all', 'auto');
  for (const [x, level] of [[87, 0], [64, 1], [19, 2], [48, 1], [85, 0]]) {
    await aim(page, [[x, 11.5, -24], [111, 9, -24]]);
    await save(page, 'gate-auto-x' + x, 'gate', level);
  }
  await aim(page, [[10, 16, -11], [111, 8, -24]]);
  await save(page, 'gate-from-rainbow', 'gate', 2);

  await aim(page, detail.timber.reflection);
  const review = await save(page, 'review-water-b', 'timber', 0);
  await page.evaluate(() => window.__skyReview.setCapture(false));
  await page.locator('#clean').click();
  await page.locator('#show-controls').waitFor();
  await save(page, 'clean-view', 'timber', 0);
  await page.locator('#show-controls').click();
  await page.locator('#settings > summary').click();
  await page.locator('#quality').selectOption('low');
  await page.locator('#settings > summary').click();
  await page.evaluate(() => window.__skyReview.setCapture(true));
  const low = await save(page, 'low-water-a', 'timber', 0, 'low');
  assert.deepEqual(review.pose, low.pose);
  assert.deepEqual(errors, []);
}

let browser;
try {
  browser = await chromium.launch({ channel: 'chrome', headless: true });
  await run(browser);
  const report = { channel: 'chrome', version: browser.version(), headless: true, dpr: 1, errors, captures };
  await writeFile(join(output, 'chrome-capture.json'), JSON.stringify(report, null, 2) + '\n');
  console.log(captures.length, 'screenshots');
} finally {
  await browser?.close();
  await new Promise(resolve => site.server.close(resolve));
}
