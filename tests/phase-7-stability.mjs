import assert from 'node:assert/strict';
import { appendFile, mkdir, writeFile } from 'node:fs/promises';
import { cpus, release } from 'node:os';
import { join, resolve } from 'node:path';
import { setTimeout as pause } from 'node:timers/promises';
import { parseArgs } from 'node:util';
import { chromium } from 'playwright-core';
import { serveSite } from '../scripts/serve.mjs';
import { demoAssignments } from '../src/education/demo.js';
import { PLAYER } from '../src/world/config.js';
import { roadNodes, routes } from '../src/world/roads.js';
import { markerWalkRoutes } from './marker-route.mjs';

const { values: options } = parseArgs({ options: {
  root: { type: 'string', default: 'dist' },
  output: { type: 'string', default: '.review-output/phase-7/stability' },
  seconds: { type: 'string', default: '900' },
  browser: { type: 'string' },
  headless: { type: 'boolean' },
  smoke: { type: 'boolean' },
  'right-window': { type: 'boolean' },
} });
const output = resolve(options.output);
const durationMs = Number(options.seconds) * 1000;
const channels = options.browser ? [options.browser] : ['chrome', 'msedge'];
assert(channels.every((channel) => ['chrome', 'msedge'].includes(channel)));
assert(Number.isFinite(durationMs) && durationMs > 0);
const mount = '/course/digital-electronics/into-the-paintings/';
const viewport = { width: 800, height: 850 };
const form = (id) => `https://docs.google.com/forms/d/e/PhaseSevenSynthetic${id}/viewform`;
const units = Object.fromEntries([['S01', demoAssignments.four], ['S02', demoAssignments.five]].map(([unitId, demo]) => [
  unitId, { ...demo, title: `Synthetic stability ${unitId}`, unitId, googleFormUrl: form(unitId),
    questions: demo.questions.map((question) => ({
      ...question, questionVideoUrl: 'https://www.youtube.com/watch?v=aB3dE5fG7hI',
      explanationVideoUrl: 'https://www.youtube.com/watch?v=mN4pQ6rS8tU',
    })) },
]));
const entries = Object.values(units).map(({ unitId, title }) => ({ unitId, title, file: `${unitId}.json` }));
const manifest = { schemaVersion: 1, units: entries };
const id = (page, name) => page.locator(`#${name}`);
const state = (page) => page.evaluate(() => window.__skyReview.state());
const frames = (page) => page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));

function installProbe() {
  const resources = {};
  const audio = { buffers: 0, sources: 0 };
  let audioContext;
  const visibility = [{ t: performance.now(), hidden: document.hidden, cause: 'initial' }];
  const record = (cause) => {
    visibility.push({ t: performance.now(), hidden: document.hidden, cause });
  };
  document.addEventListener('visibilitychange', () => record('visibilitychange'));
  window.addEventListener('blur', () => record('blur'));
  window.addEventListener('focus', () => record('focus'));
  for (const name of ['Texture', 'Buffer', 'Program', 'VertexArray', 'Framebuffer', 'Renderbuffer']) {
    const counters = resources[name] = { created: 0, deleted: 0, live: 0, peak: 0 };
    const objects = new WeakSet();
    const proto = WebGL2RenderingContext.prototype;
    const create = proto[`create${name}`];
    const destroy = proto[`delete${name}`];
    proto[`create${name}`] = function (...args) {
      const value = Reflect.apply(create, this, args);
      if (value) {
        objects.add(value);
        counters.created += 1;
        counters.live += 1;
        counters.peak = Math.max(counters.peak, counters.live);
      }
      return value;
    };
    proto[`delete${name}`] = function (value) {
      const result = Reflect.apply(destroy, this, [value]);
      if (objects.delete(value)) {
        counters.deleted += 1;
        counters.live -= 1;
      }
      return result;
    };
  }
  for (const [method, count] of [['createBuffer', 'buffers'], ['createBufferSource', 'sources']]) {
    const proto = BaseAudioContext.prototype;
    const original = proto[method];
    proto[method] = function (...args) {
      const value = Reflect.apply(original, this, args);
      if (value) {
        audio[count] += 1;
        audioContext = this;
      }
      return value;
    };
  }
  window.__phase7Probe = { resources, audio, visibility, audioContextState: () => audioContext?.state };
}

async function open(browser, url, index) {
  const context = await browser.newContext({ viewport, deviceScaleFactor: 1, serviceWorkers: 'block' });
  await context.addInitScript(installProbe);
  const page = await context.newPage();
  page.setDefaultTimeout(15000);
  const errors = [];
  const warnings = [];
  const external = [];
  let heldRequest;
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (event) => {
    if (event.type() === 'error') errors.push(event.text());
    if (event.type() === 'warning') warnings.push(event.text());
  });
  await context.route('**/*', async (route) => {
    const target = new URL(route.request().url());
    if (target.origin !== new URL(url).origin || !target.pathname.startsWith(mount)) {
      external.push(target.origin);
      return route.abort();
    }
    const path = target.pathname.slice(mount.length);
    if (path === 'focus-fixture') return route.fulfill({ contentType: 'text/html', body: '<title>Loopback focus fixture</title>' });
    if (path === 'assignments/manifest.json') return route.fulfill({ json: manifest });
    const unitId = /^assignments\/(S0[12])\.json$/.exec(path)?.[1];
    if (!unitId) return route.continue();
    const request = heldRequest?.id === unitId ? heldRequest : null;
    if (request) {
      request.arrived();
      await request.wait;
    }
    const json = request?.invalid ? { ...units[unitId], title: 'Unlisted title' } : units[unitId];
    return route.fulfill({ json }).catch(() => {});
  });
  assert((await page.goto(`${url}?review=1`)).ok());
  const client = await context.newCDPSession(page);
  if (!options.headless && (channels.length > 1 || options['right-window'])) {
    const width = await page.evaluate(() => Math.floor(window.screen.availWidth / 2));
    const { windowId } = await client.send('Browser.getWindowForTarget');
    await client.send('Browser.setWindowBounds', { windowId, bounds: { windowState: 'normal' } });
    const slot = options['right-window'] ? 1 : index;
    await client.send('Browser.setWindowBounds', { windowId, bounds: { left: width * slot, top: 0, width, height: 950 } });
  }
  await page.waitForFunction(() => {
    const current = window.__skyReview?.state();
    return current?.architectureReadyMs && current?.environment.readyMs && current.learning.listStatus === 'ready';
  });
  return { page, context, client, errors, warnings, external,
    hold(id, invalid) {
      const { promise: wait, resolve: release } = Promise.withResolvers();
      const { promise: requested, resolve: arrived } = Promise.withResolvers();
      heldRequest = { id, invalid, wait, arrived };
      return { requested, release() { heldRequest = null; release(); } };
    },
  };
}

async function openDetails(page, name) {
  const detail = id(page, name);
  if (!await detail.evaluate((node) => node.open)) await detail.locator(':scope > summary').click();
}

async function waitFor(page, label, predicate, arg, timeout = 15000) {
  try {
    await page.waitForFunction(predicate, arg, { polling: 60, timeout });
  } catch (error) {
    throw new Error(label, { cause: error });
  }
}

async function selectUnit(page, unitId) {
  const current = await state(page);
  await openDetails(page, 'learning');
  await id(page, 'assignment-select').selectOption(unitId);
  await id(page, 'assignment-start').click();
  if (current.learning.unitId) {
    await id(page, 'assignment-confirm').getByRole('button', { name: 'Replace attempt' }).click();
  }
}

async function pendingRequest(session, nextId, cancel, complete) {
  const { page } = session;
  const request = session.hold(nextId, !cancel);
  await selectUnit(page, nextId);
  try {
    await request.requested;
    assert.equal((await state(page)).learning.pendingPractice, true);
    await id(page, 'world').focus();
    await page.keyboard.press('x');
    assert.equal((await state(page)).learning.modalOpen, false);
    if (cancel) await id(page, 'assignment-cancel').click();
  } finally {
    request.release();
  }
  if (!cancel) await page.waitForFunction(() => document.querySelector('#assignment-status[data-error]'));
  await page.waitForFunction(() => document.getElementById('assignment-cancel').hidden);
  await frames(page);
  const current = (await state(page)).learning;
  assert.equal(current.unitId, complete.unitId);
  assert.deepEqual(current.passedIds, complete.passedIds);
  assert.equal(current.formEligible, true);
}

const routePoints = markerWalkRoutes.map(({ points }) => points.slice(1));
const throughFirst = (side) => {
  const edge = routes[side].points;
  const intersection = roadNodes[`${side}Cross1`];
  return edge.slice(1, edge.indexOf(intersection) + 1);
};
const church = markerWalkRoutes[3].points;
const walkToChurch = [...throughFirst('left'), roadNodes.rightCross1, ...church.slice(-2)];
const transverse = markerWalkRoutes[4].points.slice(1);
const returnUpper = [...throughFirst('right').slice(0, -1).reverse(), roadNodes.entry];
const circleVillage = [roadNodes.leftCross2, roadNodes.leftCross1, roadNodes.rightCross1, ...returnUpper];

async function steer(page, points, shifted, audit) {
  const canvas = id(page, 'world');
  const shortcut = options.smoke && audit.pathMetres > 0;
  await canvas.focus();
  let progress = 0;
  let interruptions = 0;
  for (const target of points) {
    await page.evaluate(([x, z]) => {
      const [px, , pz] = window.__skyReview.state().pose.position;
      window.__skyReview.orient(Math.atan2(px - x, pz - z), -0.09);
    }, target);
    const before = (await state(page)).pose.position;
    const distance = Math.hypot(before[0] - target[0], before[2] - target[1]);
    if (distance < 0.4) continue;
    if (shifted) await page.keyboard.down('Shift');
    await page.keyboard.down('w');
    try {
      let remaining = distance;
      let best = distance;
      let last = performance.now();
      if (shortcut) {
        await page.evaluate(({ target: [x, z], shifted }) => {
          const review = window.__skyReview;
          const [px, , pz] = review.state().pose.position;
          const speed = shifted ? 5.7 : 3.8;
          const span = Math.hypot(px - x, pz - z);
          const count = Math.ceil(span / (speed / 60));
          for (let i = 0; i < count; i++) review.walk(span / speed / count, 1, 0, shifted);
        }, { target, shifted });
      }
      while (remaining >= 0.38) {
        const frame = await page.evaluate(([x, z]) => {
          const review = window.__skyReview;
          const [px, , pz] = review.state().pose.position;
          const distance = Math.hypot(px - x, pz - z);
          if (distance > 0.32) review.orient(Math.atan2(px - x, pz - z), -0.09);
          return { distance, visible: !document.hidden };
        }, target);
        if (best - frame.distance > .08) {
          best = frame.distance;
          last = performance.now();
        }
        remaining = frame.distance;
        if (remaining < 0.38) break;
        if (performance.now() - last > 800) {
          // Browser-level focus changes intentionally clear held keys.
          await page.keyboard.up('w');
          if (shifted) await page.keyboard.up('Shift');
          if (++interruptions > 20) throw new Error(`Forward route stalled near ${target} (${remaining.toFixed(2)} m; visible ${frame.visible}).`);
          await canvas.focus();
          if (shifted) await page.keyboard.down('Shift');
          await page.keyboard.down('w');
          last = performance.now();
        }
        await pause(42);
      }
      progress += distance - remaining;
    } finally {
      await page.keyboard.up('w');
      if (shifted) await page.keyboard.up('Shift');
    }
  }
  if (!shortcut) audit[shifted ? 'acceleratedMetres' : 'ordinaryMetres'] += progress;
  audit.pathMetres += progress;
  audit.recoveredKeys += interruptions;
  await frames(page);
}

async function answer(page, letter) {
  await page.locator(`#question-options input[value="${letter}"]`).check();
  await id(page, 'question-submit').click();
}

async function marker(page, assignment, question, index, audit) {
  const before = (await state(page)).learning;
  assert(await id(page, 'question-prompt').isVisible());
  if (index % 2 === 0) await page.keyboard.press('x');
  else await id(page, 'question-prompt').click();
  assert.equal((await state(page)).learning.questionId, question.id);
  audit.dialogs += 1;
  const correct = question.correctOption ?? question.correctOptions[0];
  if (index === 0) {
    const invalid = [...'ABCD'.slice(0, question.options.length)]
      .find((value) => !(question.correctOptions ?? [question.correctOption]).includes(value));
    const pose = (await state(page)).pose.position;
    await page.keyboard.down('w');
    await pause(160);
    await page.keyboard.up('w');
    assert.deepEqual((await state(page)).pose.position, pose);
    await answer(page, invalid);
    assert.equal((await state(page)).learning.passedCount, before.passedCount);
    audit.retries += 1;
  }
  assert.equal(await id(page, 'question-form').getAttribute('href'), null);
  await answer(page, correct);
  const after = (await state(page)).learning;
  assert.equal(after.passedCount, before.passedCount + 1);
  const url = after.passedCount === assignment.questions.length ? assignment.googleFormUrl : null;
  assert.equal(await id(page, 'question-form').getAttribute('href'), url);
  if (url) {
    assert.equal(await id(page, 'assignment-form').getAttribute('href'), url);
    await id(page, 'question-close').click();
    await page.waitForFunction(() => !window.__skyReview.state().learning.modalOpen);
    await id(page, 'question-prompt').click();
    assert.equal(await id(page, 'question-form').getAttribute('href'), url);
    audit.dialogs += 1;
  }
  await id(page, 'question-close').click();
  await page.waitForFunction(() => !window.__skyReview.state().learning.modalOpen);
  if (index === 0) {
    const released = (await state(page)).pose.position;
    await pause(140);
    assert.deepEqual((await state(page)).pose.position, released, 'Closed dialog must leave movement keys released');
  }
}

let exclusive = Promise.resolve();
async function localFocusCheck(session, url, audit) {
  const { page, context } = session;
  const previous = exclusive;
  const { promise, resolve: done } = Promise.withResolvers();
  exclusive = promise;
  await previous;
  let tab;
  let controlled = false;
  try {
    await page.bringToFront();
    await id(page, 'fullscreen').click();
    try {
      await waitFor(page, 'Enter fullscreen', () => document.fullscreenElement?.id === 'stage', undefined, 2200);
    } catch {
      await page.bringToFront();
      if (!await page.evaluate(() => document.fullscreenElement)) await id(page, 'fullscreen').click();
      await waitFor(page, 'Enter fullscreen after restoring focus', () => document.fullscreenElement?.id === 'stage');
    }
    await id(page, 'fullscreen').click();
    await waitFor(page, 'Exit fullscreen', () => !document.fullscreenElement);
    audit.fullscreen += 1;
    tab = await context.newPage();
    await tab.goto(`${url}focus-fixture`);
    await tab.bringToFront();
    await page.waitForFunction(() => document.hidden, null, { polling: 50, timeout: 900 }).catch(() => {});
    controlled = !await page.evaluate(() => document.hidden);
    if (controlled) await page.evaluate(() => {
      Object.defineProperty(document, 'hidden', { configurable: true, value: true });
      document.dispatchEvent(new Event('visibilitychange'));
    });
    await waitFor(page, 'Suspend enabled ambience on hidden tab', () => {
      const audio = window.__skyReview.state().audio;
      return audio.enabled && !audio.visible && !audio.playing;
    });
    if (controlled) audit.simulatedVisibility += 1;
    else audit.nativeVisibility += 1;
  } finally {
    try {
      await tab?.close();
      await page.bringToFront();
      if (controlled) await page.evaluate(() => {
        delete document.hidden;
        document.dispatchEvent(new Event('visibilitychange'));
      });
    } finally {
      done();
    }
  }
  await waitFor(page, 'Restore enabled ambience on return to world tab', () => window.__skyReview.state().audio.playing);
}

async function settings(session, url, shifted, audit) {
  const { page } = session;
  await openDetails(page, 'settings');
  await id(page, 'quality').selectOption(shifted ? 'low' : 'review');
  await id(page, 'environment-motion').setChecked(!shifted);
  await id(page, 'animate').setChecked(!shifted);
  await id(page, 'sound').check();
  await waitFor(page, 'Start enabled ambience before volume test', () => window.__skyReview.state().audio.playing);
  await id(page, 'volume').fill(shifted ? '29' : '63');
  assert.equal((await state(page)).audio.volume, shifted ? .29 : .63);
  const savedVolume = (await state(page)).audio.volume;
  await id(page, 'sound').uncheck();
  await waitFor(page, 'Native audio context suspends after opt-out', () =>
    !window.__skyReview.state().audio.playing && window.__phase7Probe.audioContextState() === 'suspended');
  await id(page, 'sound').check();
  await waitFor(page, 'Resume native audio context on opt-in', () => window.__skyReview.state().audio.playing);
  await id(page, 'settings').locator('summary').click();
  await localFocusCheck(session, url, audit);
  const { audio } = await state(page);
  assert.equal(audio.ambienceSources, 1);
  assert.equal(audio.volume, savedVolume);
  audit.soundCycles += 1;
  await id(page, 'clean').click();
  assert(await id(page, 'show-controls').isVisible());
  await id(page, 'show-controls').click();
  audit.cleanViews += 1;
}

async function cycle(session, url, number, audit, checkpoint) {
  const { page } = session;
  const shifted = number % 2 === 1;
  const unitId = shifted ? 'S02' : 'S01';
  const otherId = shifted ? 'S01' : 'S02';
  await settings(session, url, shifted, audit);
  await selectUnit(page, unitId);
  await page.waitForFunction((unitId) => window.__skyReview.state().learning.unitId === unitId, unitId);
  assert.equal((await state(page)).learning.passedCount, 0);
  assert.equal(await id(page, 'assignment-form').getAttribute('href'), null);
  await id(page, 'restore').click();
  assert.equal((await state(page)).cameraMode, 'PAINTING_VIEW');
  await checkpoint('cycle-start', number);
  const assignment = units[unitId];
  const tracks = [...routePoints.slice(0, 3), walkToChurch, transverse];
  for (let index = 0; index < assignment.questions.length; index++) {
    const question = assignment.questions[index];
    await steer(page, tracks[index], shifted, audit);
    await page.waitForFunction((name) => window.__skyReview.state().markers.nearestId === name, question.id);
    await marker(page, assignment, question, index, audit);
    await checkpoint(`answered-${question.id}`, number);
  }
  const complete = (await state(page)).learning;
  assert.equal(complete.formEligible, true);
  const visible = (await state(page)).markers;
  assert.deepEqual(visible.visibleIds, complete.activeIds);
  assert.deepEqual(visible.completedIds, complete.passedIds);
  await pendingRequest(session, otherId, false, complete);
  await pendingRequest(session, otherId, true, complete);
  audit.failedRequests += 1;
  audit.cancelledRequests += 1;
  await openDetails(page, 'learning');
  await id(page, 'learning-mode').selectOption('art');
  await frames(page);
  assert.deepEqual((await state(page)).markers.visibleIds, []);
  await id(page, 'learning-mode').selectOption('practice');
  await id(page, 'learning').locator(':scope > summary').click();
  assert.equal((await state(page)).learning.passedCount, assignment.questions.length);
  audit.artCycles += 1;
  if (shifted) {
    await steer(page, circleVillage, shifted, audit);
  } else {
    await steer(page, [...transverse, ...circleVillage], shifted, audit);
  }
  await id(page, 'world').focus();
  await page.evaluate(() => new Promise((done) => {
    const start = performance.now();
    function rotate(now) {
      const progress = Math.min(1, (now - start) / 3600);
      window.__skyReview.orient(progress * 2 * Math.PI, .08);
      if (progress === 1) done();
      else requestAnimationFrame(rotate);
    }
    requestAnimationFrame(rotate);
  }));
  audit.rotations += 1;
  await id(page, 'restore').click();
  await frames(page);
  const restored = await state(page);
  assert.equal(restored.cameraMode, 'PAINTING_VIEW');
  assert.equal(restored.learning.passedCount, assignment.questions.length);
  assert(restored.learning.formEligible);
  assert.deepEqual(restored.markers.visibleIds, []);
  assert.equal(restored.contextLost, false);
  audit.restores += 2;
  audit.units[unitId] += 1;
  await checkpoint('cycle-complete', number, true);
}

async function run(channel, index, url) {
  const browser = await chromium.launch({ channel, headless: Boolean(options.headless), args: [
    '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost, EXCLUDE 127.0.0.1',
    '--no-proxy-server',
  ] });
  const log = join(output, `checkpoints-${channel}.jsonl`);
  const session = await open(browser, url, index).catch(async (error) => {
    await browser.close();
    throw error;
  });
  const { page, client } = session;
  const browserClient = await browser.newBrowserCDPSession();
  const system = await browserClient.send('SystemInfo.getInfo').catch(() => null);
  await browserClient.detach();
  const startedAt = new Date().toISOString();
  const begin = performance.now();
  const checkpoints = [];
  const audit = { units: { S01: 0, S02: 0 }, ordinaryMetres: 0, acceleratedMetres: 0, pathMetres: 0, recoveredKeys: 0, dialogs: 0,
    retries: 0, restores: 0, rotations: 0, failedRequests: 0, cancelledRequests: 0, artCycles: 0, soundCycles: 0,
    fullscreen: 0, cleanViews: 0, nativeVisibility: 0, simulatedVisibility: 0 };
  await writeFile(log, '');
  let failed;
  async function checkpoint(operation, cycle, collect = false) {
    const sample = { elapsedMs: Math.round(performance.now() - begin), operation, cycle, audit: structuredClone(audit) };
    if (collect) {
      const data = await page.evaluate(() => {
        const { audio, backend, gpu, learning, quality, contextLost, res, drawCalls, triangles } = window.__skyReview.state();
        return { audio, backend, gpu, learning, quality, contextLost, res, drawCalls, triangles,
          webGL: window.__phase7Probe.resources, audioAllocations: window.__phase7Probe.audio,
          liveNodes: document.getElementsByTagName('*').length, visible: !document.hidden };
      });
      const [heap, dom] = await Promise.all([client.send('Runtime.getHeapUsage'), client.send('Memory.getDOMCounters')]);
      Object.assign(sample, { ...data, heap, dom });
      assert.equal(sample.audioAllocations.sources, 1);
      assert.equal(sample.audioAllocations.buffers, 1);
    }
    checkpoints.push(sample);
    await appendFile(log, `${JSON.stringify(sample)}\n`);
  }
  try {
    await checkpoint('opened', null);
    // Start the second browser's full-screen and tab operations between the first browser's setup and traversal.
    await pause(index * 450);
    let round = 0;
    do {
      await cycle(session, url, round, audit, checkpoint);
      round += 1;
      console.log(`${channel} completed cycle ${round} at ${Math.round((performance.now() - begin) / 1000)} s`);
    } while (!options.smoke && performance.now() - begin < durationMs);
    assert.deepEqual(session.external, []);
    assert.deepEqual(session.errors, []);
  } catch (error) {
    failed = error;
    console.error(`${channel} stability interrupted after ${Math.round((performance.now() - begin) / 1000)} s`, error);
  }
  try {
    const failureState = failed ? await page.evaluate(() => {
      const { backend, contextLost, audio, learning, pose, quality } = window.__skyReview.state();
      return { backend, contextLost, audio, learning, pose, quality, hidden: document.hidden,
        focus: document.hasFocus(), fullscreen: document.fullscreenElement?.id,
        audioContext: window.__phase7Probe.audioContextState(),
        activeElement: document.activeElement?.id,
        status: ['status', 'assignment-status', 'sound-status'].map((id) => document.getElementById(id).textContent),
      };
    }).catch(() => null) : null;
    if (failed) await page.screenshot({ path: join(output, `failure-${channel}.jpg`), timeout: 6000 }).catch(() => {});
    const observations = await page.evaluate(() => window.__phase7Probe.visibility).catch(() => []);
    const result = { channel, browserVersion: browser.version(), platform: process.platform, platformRelease: release(),
      cpu: cpus()[0]?.model, gpuDevices: system?.gpu?.devices, graphicsFeatures: system?.gpu?.featureStatus,
      headed: !options.headless, viewport, dpr: 1, elapsedMs: Math.round(performance.now() - begin), startedAt,
      input: options.smoke ? 'diagnostic shortened renderer walk' : 'held W and optional Shift with waypoint steering',
      audit, measurements: checkpoints.filter((sample) => sample.heap), observations,
      errors: session.errors, warnings: [...new Set(session.warnings)], external: session.external,
      failure: failed?.message ?? null, failureState };
    await writeFile(join(output, `stability-${channel}.json`), `${JSON.stringify(result, null, 2)}\n`);
  } finally {
    await browser.close();
  }
  if (failed) throw failed;
}

await mkdir(output, { recursive: true });
const { url, server } = await serveSite({ root: resolve(options.root), port: 0, mount });
try {
  const results = await Promise.allSettled(channels.map((channel, index) => run(channel, index, url)));
  for (const result of results) {
    if (result.status === 'fulfilled') continue;
    console.error(result.reason);
    process.exitCode = 1;
  }
} finally {
  await new Promise((resolve) => server.close(resolve));
}
