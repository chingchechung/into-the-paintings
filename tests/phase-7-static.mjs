import assert from 'node:assert/strict';
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { createServer as createHttpsServer } from 'node:https';
import { get } from 'node:http';
import { dirname, join, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { chromium } from 'playwright-core';
import { serveSite } from '../scripts/serve.mjs';
import { demoAssignments } from '../src/education/demo.js';
import { PLAYER } from '../src/world/config.js';
import { groundY } from '../src/world/terrain.js';
import { markerWalkRoutes } from './marker-route.mjs';

const { values: options } = parseArgs({ options: {
  root: { type: 'string' }, publication: { type: 'string' }, output: { type: 'string', default: '.review-output/phase-7/static.json' },
  browser: { type: 'string' }, key: { type: 'string' }, cert: { type: 'string' },
} });
assert(options.root, 'Supply the clean extracted static root');
assert.equal(Boolean(options.key), Boolean(options.cert));
if (options.publication) assert.notEqual(resolve(options.publication), resolve(options.root));
const channels = options.browser ? [options.browser] : ['chrome', 'msedge'];
const mounts = ['/', '/review/', '/course/digital-electronics/into-the-paintings/'];
const bootstrap = { schemaVersion: 1, units: [] };
const mime = {
  'index.html': 'text/html',
  'src/main.js': 'application/javascript',
  'src/style.css': 'text/css',
  'assignments/manifest.json': 'application/json',
  'assets/models/church.glb': 'model/gltf-binary',
  'assets/materials/ground/ground-cover.png': 'image/png',
  'assets/sky/night-panorama.webp': 'image/webp',
  'THIRD_PARTY_NOTICES.txt': 'text/plain',
};
const state = (page) => page.evaluate(() => window.__skyReview.state());
const closeServer = (server) => new Promise((done) => server.close(done));

async function assertClean(root) {
  assert.deepEqual(await readdir(join(root, 'assignments')), ['manifest.json']);
  assert.deepEqual(JSON.parse(await readFile(join(root, 'assignments/manifest.json'), 'utf8')), bootstrap);
}

async function inspectHttp(url) {
  const observed = {};
  for (const [file, type] of Object.entries(mime)) {
    const response = await fetch(new URL(file, url), { method: 'HEAD' });
    assert.equal(response.status, 200, file);
    const header = response.headers.get('content-type');
    assert.equal(header.split(';')[0], type);
    observed[file] = header;
  }
  for (const file of ['assignments/S01.json', 'vendor/three/missing.js', 'research-data/IGN/RGE_ALTI/original-dem.bil']) {
    const response = await fetch(new URL(file, url));
    assert.equal(response.status, 404, file);
    await response.text();
  }
  return observed;
}

// The optional loopback TLS endpoint forwards requests only to the same static
// fixture. The certificate and private key belong to a disposable local test.
async function tlsHost(upstream) {
  const [key, cert] = await Promise.all([readFile(options.key), readFile(options.cert)]);
  const server = createHttpsServer({ key, cert }, (request, response) => {
    const path = new URL(request.url, 'https://localhost');
    const local = new URL(upstream);
    local.pathname = path.pathname;
    local.search = path.search;
    get(local, { method: request.method }, (result) => {
      response.writeHead(result.statusCode, result.headers);
      result.pipe(response);
    }).on('error', () => { response.writeHead(502).end(); });
  });
  await new Promise((ready, fail) => server.once('error', fail).listen(0, '127.0.0.1', ready));
  return { server, url: `https://localhost:${server.address().port}${mounts.at(-1)}` };
}

async function browse(browser, url, checks) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 },
    ignoreHTTPSErrors: url.startsWith('https:'), serviceWorkers: 'block' });
  const page = await context.newPage();
  const origin = new URL(url).origin;
  const errors = [];
  const resources = new Set();
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (entry) => { if (entry.type() === 'error') errors.push(entry.text()); });
  page.on('response', (response) => { if (!response.ok()) errors.push(`HTTP ${response.status()} ${response.url()}`); });
  await context.route('**/*', (route) => {
    const resource = new URL(route.request().url());
    if (resource.origin !== origin) {
      errors.push(`Unexpected resource origin ${resource.origin}`);
      return route.abort();
    }
    resources.add(resource.pathname);
    return route.continue();
  });
  try {
    assert((await page.goto(`${url}?review=1&motion=off&environment-motion=off`)).ok());
    await page.waitForFunction(() => {
      const current = window.__skyReview?.state();
      return current?.environment.readyMs && current.architectureReadyMs && ['empty', 'ready'].includes(current.learning.listStatus);
    });
    const opening = await state(page);
    assert.equal(opening.backend, 'WebGL 2');
    assert.equal(opening.mode, 'C');
    assert.equal(opening.cameraMode, 'PAINTING_VIEW');
    assert.equal(opening.fov, 49.5);
    assert.equal(opening.contextLost, false);
    assert.equal(await page.evaluate(() => isSecureContext), true);
    const result = await checks(page, resources);
    assert.equal((await state(page)).contextLost, false);
    assert.deepEqual(errors, []);
    return { ...result, requests: resources.size, backend: opening.backend };
  } finally { await context.close(); }
}

async function moveDownhill(page) {
  const from = (await state(page)).pose.position;
  await page.locator('#world').focus();
  await page.keyboard.down('w');
  try {
    await page.waitForFunction(([x, , z]) => {
      const [nextX, , nextZ] = window.__skyReview.state().pose.position;
      return Math.hypot(nextX - x, nextZ - z) > 1;
    }, from);
  } finally { await page.keyboard.up('w'); }
  await page.waitForFunction(() => window.__skyReview.state().cameraMode === 'WALKING_VIEW');
  assert.equal((await state(page)).fov, 62);
}

async function travel(page) {
  // At each waypoint call the production walk and collision solver. The real
  // keyboard transition above anchors the route without teleporting.
  return page.evaluate(({ legs, speed }) => {
    const review = window.__skyReview;
    let maximumError = 0;
    for (const { points } of legs) {
      for (const [x, z] of points) {
        const [fromX, , fromZ] = review.state().pose.position;
        const dx = x - fromX;
        const dz = z - fromZ;
        const distance = Math.hypot(dx, dz);
        if (distance < .0001) continue;
        review.orient(Math.atan2(-dx, -dz), 0);
        const steps = Math.ceil(distance / (speed / 60));
        for (let i = 0; i < steps; i += 1) review.walk(distance / (steps * speed), 1, 0);
        const [endX, , endZ] = review.state().pose.position;
        maximumError = Math.max(maximumError, Math.hypot(endX - x, endZ - z));
      }
    }
    return maximumError;
  }, { legs: markerWalkRoutes, speed: PLAYER.walkSpeed });
}

async function complete(page, assignment, published) {
  const ordered = [...assignment.questions].reverse();
  for (const { id, correctOption, correctOptions } of ordered) {
    const anchor = (await state(page)).markers.anchors.find((marker) => marker.id === id);
    const z = anchor.z + 2;
    const pose = { position: [anchor.x, groundY(anchor.x, z) + PLAYER.eyeHeight, z], yaw: 0, pitch: 0 };
    await page.evaluate((pose) => { window.__skyReview.setView('path'); window.__skyReview.setPose(pose); }, pose);
    await page.waitForFunction((id) => window.__skyReview.state().markers.nearestId === id, id);
    await page.locator('#question-prompt').waitFor();
    await page.locator('#world').focus();
    await page.keyboard.press('x');
    assert.equal((await state(page)).learning.questionId, id);
    const letter = correctOption ?? correctOptions[0];
    await page.locator(`#question-options input[value="${letter}"]`).check();
    await page.locator('#question-submit').click();
    const expected = published && id === ordered.at(-1).id ? assignment.googleFormUrl : null;
    assert.equal(await page.locator('#question-form').getAttribute('href'), expected);
    await page.locator('#question-close').click();
    await page.waitForFunction(() => !window.__skyReview.state().learning.modalOpen);
  }
  assert.equal((await state(page)).learning.passedCount, ordered.length);
  return { questions: ordered.length, order: ordered.map(({ id }) => id) };
}

async function demos(page) {
  assert.equal((await state(page)).learning.listStatus, 'empty');
  await moveDownhill(page);
  const routeDeviationMetres = await travel(page);
  assert(routeDeviationMetres < .12);
  await page.locator('#settings > summary').click();
  await page.locator('#environment-motion').check();
  await page.locator('#sound').check();
  await page.waitForFunction(() => window.__skyReview.state().audio.playing);
  await page.locator('#quality').selectOption('low');
  await page.locator('#environment-motion').uncheck();
  await page.locator('#sound').uncheck();
  await page.locator('#settings > summary').click();
  await page.locator('#restore').click();
  const results = [];
  for (const [key, assignment] of Object.entries(demoAssignments)) {
    await page.locator('#learning > summary').click();
    const demo = page.locator('#learning-demo');
    if (!await demo.evaluate((node) => node.open)) await demo.locator('summary').click();
    await page.locator(`[data-demo="${key}"]`).click();
    if (key === 'five') await page.getByRole('button', { name: 'Replace attempt', exact: true }).click();
    await page.waitForFunction((id) => window.__skyReview.state().learning.unitId === id, assignment.unitId);
    await page.locator('#learning').evaluate((node) => { node.open = false; });
    results.push(await complete(page, assignment, false));
    await page.locator('#restore').click();
    assert.equal((await state(page)).learning.passedCount, assignment.questions.length);
  }
  return { routeDeviationMetres, demos: results };
}

async function writePublication(root) {
  await assertClean(root);
  const prepared = Object.entries(demoAssignments).map(([key, demo], index) => ({
    ...demo, unitId: `S0${index + 1}`, title: `合成版面驗證 · ${key}`, googleFormUrl: 'https://forms.gle/RCStaticFixture',
    questions: demo.questions.map((question) => ({ ...question, questionVideoUrl: 'https://www.youtube.com/watch?v=aB3dE5fG7hI',
      explanationVideoUrl: 'https://www.youtube.com/watch?v=mN4pQ6rS8tU' })),
  }));
  const units = [];
  for (const assignment of prepared) {
    const { unitId, title } = assignment;
    const file = `${unitId}.json`;
    await writeFile(join(root, 'assignments', file), `${JSON.stringify(assignment, null, 2)}\n`, { flag: 'wx' });
    units.push({ unitId, title, file });
  }
  await writeFile(join(root, 'assignments/manifest.json'), `${JSON.stringify({ schemaVersion: 1, units }, null, 2)}\n`);
  return prepared;
}

async function published(page, resources, assignments) {
  const results = [];
  for (const [index, assignment] of assignments.entries()) {
    await page.locator('#learning').evaluate((node) => { node.open = true; });
    await page.locator('#assignment-select').selectOption(assignment.unitId);
    await page.locator('#assignment-start').click();
    if (index) await page.getByRole('button', { name: 'Replace attempt', exact: true }).click();
    await page.waitForFunction((unit) => window.__skyReview.state().learning.unitId === unit, assignment.unitId);
    assert(resources.has(`${mounts.at(-1)}assignments/${assignment.unitId}.json`));
    await page.locator('#learning').evaluate((node) => { node.open = false; });
    results.push(await complete(page, assignment, true));
    assert.equal((await state(page)).learning.formEligible, true);
  }
  return { published: results };
}

await assertClean(options.root);
const assignments = options.publication ? await writePublication(options.publication) : [];
const sites = [];
const result = { checkedAt: new Date().toISOString(), mime: {}, browsers: {} };
try {
  for (const mount of mounts) {
    const site = await serveSite({ port: 0, mount, root: resolve(options.root) });
    sites.push(site);
    result.mime[mount] = await inspectHttp(site.url);
  }
  const publication = assignments.length ? await serveSite({ port: 0, mount: mounts.at(-1), root: resolve(options.publication) }) : null;
  if (publication) sites.push(publication);
  const tls = options.key ? await tlsHost(sites[2].url) : null;
  if (tls) sites.push(tls);
  for (const channel of channels) {
    const browser = await chromium.launch({ channel, args: ['--no-proxy-server',
      '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost, EXCLUDE 127.0.0.1'] });
    try {
      const smoke = async (page) => { await moveDownhill(page); return { walk: true }; };
      const root = await browse(browser, sites[0].url, smoke);
      const nested = await browse(browser, sites[1].url, smoke);
      const deep = await browse(browser, sites[2].url, demos);
      const https = tls && await browse(browser, tls.url, smoke);
      const physicalFiles = publication && await browse(browser, publication.url,
        (page, resources) => published(page, resources, assignments));
      result.browsers[channel] = { version: browser.version(), root, nested, deep, https, physicalFiles };
      console.log(`${channel} passed static mounts, archive demos${physicalFiles ? ' and physically staged assignments' : ''}`);
    } finally { await browser.close(); }
  }
  await assertClean(options.root);
  await mkdir(dirname(resolve(options.output)), { recursive: true });
  await writeFile(options.output, `${JSON.stringify(result, null, 2)}\n`);
} finally { await Promise.all(sites.map(({ server }) => closeServer(server))); }
