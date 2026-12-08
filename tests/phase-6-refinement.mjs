import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { cpus, release, version } from 'node:os';
import { join, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { chromium } from 'playwright-core';
import { serveSite } from '../scripts/serve.mjs';
import { demoAssignments } from '../src/education/demo.js';
import { markerAnchors } from '../src/education/markers.js';
import { PLAYER } from '../src/world/config.js';
import { groundY } from '../src/world/terrain.js';

const { values: options } = parseArgs({ options: {
  root: { type: 'string', default: 'dist' }, output: { type: 'string', default: '.review-output/phase-6-refinement' },
  browser: { type: 'string' }, reproduce: { type: 'boolean' }, capture: { type: 'boolean' },
  'baseline-root': { type: 'string' }, 'forms-only': { type: 'boolean' },
} });
const mount = '/course/digital-electronics/into-the-paintings/';
const output = resolve(options.output);
const channels = options.browser ? [options.browser] : options.reproduce ? ['chrome'] : ['chrome', 'msedge'];
const playback = {
  S01: ['https://www.youtube.com/watch?v=aB3dE5fG7hI', 'https://www.youtube.com/watch?v=mN4pQ6rS8tU', 'https://forms.gle/ApprovedUnitA1'],
  S02: ['https://www.youtube.com/watch?v=iJ6fK8rL4nP', 'https://www.youtube.com/watch?v=oP2kR4vT6xZ', 'https://forms.gle/ApprovedUnitB2'],
};
const units = Object.fromEntries([['S01', demoAssignments.four], ['S02', demoAssignments.five]].map(([unitId, demo]) => {
  const [questionVideoUrl, explanationVideoUrl, googleFormUrl] = playback[unitId];
  return [unitId, { ...demo, unitId, googleFormUrl, title: `Synthetic ${unitId}`,
    questions: demo.questions.map((question) => ({ ...question, title: `${unitId} ${question.title}`, questionVideoUrl, explanationVideoUrl })) }];
}));
const manifest = { schemaVersion: 1, units: Object.values(units).map(({ unitId, title }) => ({ unitId, title, file: `${unitId}.json` })) };
const state = (page) => page.evaluate(() => window.__skyReview.state());
const frames = (page) => page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
const id = (page, name) => page.locator(`#${name}`);

async function openWorld(browser, url, { backend, reducedMotion = 'no-preference' } = {}) {
  const context = await browser.newContext({ viewport: { width: 1600, height: 960 }, deviceScaleFactor: 1, reducedMotion, serviceWorkers: 'block' });
  const page = await context.newPage();
  page.setDefaultTimeout(12500);
  const errors = [];
  let hold;
  let holdManifest;
  page.on('pageerror', (error) => errors.push(error.message));
  await context.route('**/*', async (route) => {
    const request = new URL(route.request().url());
    if (request.origin !== new URL(url).origin || !request.pathname.startsWith(mount)) {
      errors.push(`Unexpected request ${request.href}`);
      return route.abort();
    }
    const file = request.pathname.slice(mount.length);
    if (file === 'assignments/manifest.json') {
      if (holdManifest) {
        holdManifest.signalRequest();
        await holdManifest.wait;
      }
      return route.fulfill({ json: manifest }).catch(() => {});
    }
    const unitId = /^assignments\/(S0[12])\.json$/.exec(file)?.[1];
    if (!unitId) return route.continue();
    if (unitId === 'S02' && hold) {
      const pending = hold;
      pending.signalRequest();
      await pending.wait;
      if (pending.invalid) return route.fulfill({ json: { ...units.S02, title: 'Incorrect title' } }).catch(() => {});
    }
    return route.fulfill({ json: units[unitId] }).catch(() => {});
  });
  const parameters = new URLSearchParams({ review: '1', motion: 'off', 'environment-motion': 'off' });
  if (backend) parameters.set('backend', backend);
  assert((await page.goto(`${url}?${parameters}`)).ok());
  await page.waitForFunction(() => {
    const current = window.__skyReview?.state();
    return current?.environment.readyMs && current.architectureReadyMs && current.learning.listStatus === 'ready';
  });
  await page.evaluate(() => { const review = window.__skyReview; review.setTime(8); review.setEnvironmentTime(0); });
  return { context, page, errors,
    delay({ invalid = false, list = false } = {}) {
      let release, signalRequest;
      const wait = new Promise((done) => { release = done; });
      const requested = new Promise((done) => { signalRequest = done; });
      if (list) holdManifest = { signalRequest, wait };
      else hold = { invalid, signalRequest, wait };
      return { requested, release() { if (list) holdManifest = undefined; else hold = undefined; release(); } };
    },
  };
}

async function openPanel(page) {
  if (!await id(page, 'learning').evaluate((node) => node.open)) await page.locator('#learning > summary').click();
}

async function setQuality(page, quality) {
  const settings = id(page, 'settings');
  if (!await settings.evaluate((node) => node.open)) await settings.locator('summary').click();
  await id(page, 'quality').selectOption(quality);
  await settings.locator('summary').click();
}

async function select(page, unitId, confirm = false) {
  await openPanel(page);
  await id(page, 'assignment-select').selectOption(unitId);
  await id(page, 'assignment-start').click();
  if (confirm) {
    await page.getByRole('button', { name: 'Replace attempt', exact: true }).click();
  } else {
    await page.waitForFunction((unit) => window.__skyReview.state().learning.unitId === unit, unitId);
  }
}

async function near(page, marker, { distance = 2.05, pitch = .22, hidePanel = true } = {}) {
  const anchor = (await state(page)).markers.anchors.find(({ id }) => id === marker);
  const z = anchor.z + distance;
  const pose = { position: [anchor.x, groundY(anchor.x, z) + PLAYER.eyeHeight, z], yaw: 0, pitch: -pitch };
  await page.evaluate(({ pose, hidePanel }) => {
    if (hidePanel) document.getElementById('learning').open = false;
    window.__skyReview.setView('path');
    window.__skyReview.setPose(pose);
  }, { pose, hidePanel });
  await frames(page);
  if (distance < 2.65) await page.waitForFunction((wanted) => window.__skyReview.state().markers.nearestId === wanted, marker);
  await id(page, 'world').focus();
}

async function answer(page, letter) {
  await page.locator(`#question-options input[value="${letter}"]`).check();
  await id(page, 'question-submit').click();
}

async function pass(page, marker, letter) {
  await openQuestion(page, marker);
  await answer(page, letter);
  await closeQuestion(page);
}

async function openQuestion(page, marker) {
  await near(page, marker);
  await page.keyboard.press('x');
  assert.equal((await state(page)).learning.questionId, marker);
}

async function closeQuestion(page) {
  await id(page, 'question-close').click();
  await page.waitForFunction(() => !window.__skyReview.state().learning.questionId);
}

async function capture(page, name, enabled) {
  if (!enabled) return;
  await frames(page);
  await page.screenshot({ path: join(output, `${name}.jpg`), type: 'jpeg', quality: 87 });
}

async function walk(page) {
  await id(page, 'world').focus();
  await page.keyboard.down('w');
  try { await page.waitForTimeout(210); }
  finally { await page.keyboard.up('w'); }
  await frames(page);
}

async function snapshot(page) {
  const { learning, markers, pose } = await state(page);
  return { learning, circles: markers.circles, pose, links: {
    question: await id(page, 'question-video').getAttribute('href'),
    explanation: await id(page, 'question-explanation-video').getAttribute('href'),
    form: await id(page, 'assignment-form').getAttribute('href'),
    dialogForm: await id(page, 'question-form').getAttribute('href'),
  }, promptVisible: await id(page, 'question-prompt').isVisible() };
}

async function verifyDialogForm(page, url = null, count = '') {
  const section = id(page, 'question-completion');
  const link = id(page, 'question-form');
  assert.equal(await section.count(), 1);
  assert.equal(await link.count(), 1);
  assert.equal(await section.isVisible(), Boolean(url));
  assert.equal(await link.isVisible(), Boolean(url));
  assert.equal(await id(page, 'question-completion-count').textContent(), count);
  assert.equal(await link.getAttribute('href'), url);
  if (url) {
    assert.equal(await section.getByRole('link', { name: 'Open Google Form', exact: true }).count(), 1);
    assert.equal(await link.getAttribute('target'), '_blank');
    assert.equal(await link.getAttribute('rel'), 'noopener noreferrer');
    assert.equal(await link.getAttribute('referrerpolicy'), 'no-referrer');
  }
}

const correctAnswer = ({ correctOption, correctOptions }) => correctOption ?? correctOptions[0];

async function completeOutOfOrder(page, unit, finalId, revisitId, screen) {
  const assignment = units[unit];
  const { questions, googleFormUrl } = assignment;
  const total = questions.length;
  const earlier = questions.filter(({ id }) => id !== finalId).reverse();
  for (const question of earlier) await pass(page, question.id, correctAnswer(question));
  for (const { id: questionId } of questions) {
    await openQuestion(page, questionId);
    assert.equal((await state(page)).learning.passedCount, total - 1);
    await verifyDialogForm(page);
    if (questionId === revisitId) await capture(page, `incomplete-${total}-questions`, screen);
    await closeQuestion(page);
  }

  await openQuestion(page, finalId);
  await verifyDialogForm(page);
  const letter = correctAnswer(questions.find(({ id }) => id === finalId));
  await answer(page, letter);
  const count = `${total}/${total}`;
  assert.equal((await state(page)).learning.questionId, finalId);
  await verifyDialogForm(page, googleFormUrl, count);
  await capture(page, `complete-${total}-final-${finalId.toLowerCase()}`, screen);
  await answer(page, letter);
  await verifyDialogForm(page, googleFormUrl, count);
  assert.equal((await state(page)).learning.passedCount, total);
  await closeQuestion(page);
  await verifyDialogForm(page);
  for (const { id: questionId } of questions) {
    await openQuestion(page, questionId);
    await verifyDialogForm(page, googleFormUrl, count);
    if (questionId === revisitId) await capture(page, `complete-${total}-review-${revisitId.toLowerCase()}`, screen);
    await closeQuestion(page);
    await verifyDialogForm(page);
  }
  await openPanel(page);
  assert(await id(page, 'assignment-form').isVisible());
  assert.equal(await id(page, 'assignment-form').getAttribute('href'), googleFormUrl);
  return { unit, order: [...earlier.map(({ id }) => id), finalId], lockedCount: total - 1,
    unlockedIn: finalId, reviewed: questions.map(({ id }) => id), formUrl: googleFormUrl };
}

async function checkDialogForms(session, screen) {
  const { page } = session;
  await select(page, 'S01');
  const four = await completeOutOfOrder(page, 'S01', 'Q02', 'Q04', screen);
  assert(!(await state(page)).markers.visibleIds.includes('Q05'));
  await id(page, 'restore').click();
  assert.equal((await state(page)).cameraMode, 'PAINTING_VIEW');
  assert.equal((await state(page)).learning.formEligible, true);
  await openPanel(page);
  await id(page, 'learning-mode').selectOption('art');
  assert.equal((await state(page)).learning.formEligible, true);
  assert.equal(await id(page, 'assignment-form').getAttribute('href'), null);
  await id(page, 'learning-mode').selectOption('practice');
  await setQuality(page, 'low');
  await openQuestion(page, 'Q03');
  await verifyDialogForm(page, units.S01.googleFormUrl, '4/4');
  await closeQuestion(page);

  const cancelled = await checkPending(session, 4);
  await id(page, 'assignment-cancel').click();
  cancelled.delayed.release();
  await verifyQuestion(page, 'S01', true);
  await select(page, 'S02', true);
  await page.waitForFunction(() => window.__skyReview.state().learning.unitId === 'S02');
  assert.equal(await id(page, 'assignment-form').getAttribute('href'), null);
  await openQuestion(page, 'Q02');
  await verifyDialogForm(page);
  await closeQuestion(page);
  await setQuality(page, 'review');
  const five = await completeOutOfOrder(page, 'S02', 'Q01', 'Q05', screen);

  const demos = [];
  for (const [key, demo] of Object.entries(demoAssignments)) {
    await openPanel(page);
    const section = id(page, 'learning-demo');
    if (!await section.evaluate((node) => node.open)) await section.locator('summary').click();
    await page.locator(`[data-demo="${key}"]`).click();
    await page.getByRole('button', { name: 'Replace attempt', exact: true }).click();
    await page.waitForFunction((unit) => window.__skyReview.state().learning.unitId === unit, demo.unitId);
    for (const [index, question] of demo.questions.entries()) {
      await openQuestion(page, question.id);
      await answer(page, correctAnswer(question));
      await verifyDialogForm(page);
      assert.equal((await state(page)).learning.passedCount, index + 1);
      await closeQuestion(page);
    }
    await openPanel(page);
    assert(await id(page, 'assignment-complete').isVisible());
    assert.equal(await id(page, 'assignment-form').getAttribute('href'), null);
    demos.push(demo.unitId);
  }
  return { published: [four, five], demos, cancelledCompletedAttempt: true, preservedAfterArtPaintingAndQuality: true };
}

async function verifyQuestion(page, unit, passed) {
  await id(page, 'question-prompt').waitFor({ state: 'visible' });
  await id(page, 'question-prompt').click();
  assert.equal(await id(page, 'question-course').textContent(), `Synthetic ${unit}`);
  const current = await snapshot(page);
  assert.equal(current.links.question, playback[unit][0]);
  assert.equal(current.links.explanation, passed ? playback[unit][1] : null);
  assert.equal(current.learning.questionId, 'Q01');
  const { formEligible, passedCount, total } = current.learning;
  await verifyDialogForm(page, formEligible ? playback[unit][2] : null, formEligible ? `${passedCount}/${total}` : '');
  await closeQuestion(page);
  await verifyDialogForm(page);
  return current;
}

async function checkPending(session, passedCount, { invalid, screen = false } = {}) {
  const { page } = session;
  await near(page, 'Q01');
  const delayed = session.delay({ invalid });
  await select(page, 'S02', true);
  await delayed.requested;
  const pending = await snapshot(page);
  assert.equal(pending.learning.unitId, 'S01');
  assert.equal(pending.learning.passedCount, passedCount);
  assert.equal(pending.links.form, passedCount === 4 ? playback.S01[2] : null);
  assert(pending.learning.pendingPractice);
  assert(!pending.promptVisible);
  assert(await id(page, 'world').evaluate((node) => node === document.activeElement));
  await page.keyboard.press('x');
  await id(page, 'question-prompt').evaluate((node) => node.click());
  await id(page, 'question-answer').evaluate((node) => node.dispatchEvent(new Event('submit', { cancelable: true })));
  assert.equal((await state(page)).learning.modalOpen, false);
  await walk(page);
  const moved = await snapshot(page);
  assert.notDeepEqual(moved.pose.position, pending.pose.position);
  assert.equal(moved.learning.passedCount, passedCount);
  assert.equal(moved.learning.questionId, null);
  assert.equal(moved.links.question, null);
  assert.equal(moved.links.explanation, null);
  assert.equal(moved.links.dialogForm, null);
  await capture(page, 'pending-replacement', screen);
  return { delayed, pending, moved };
}

async function refinementRace(session, screen) {
  const { page } = session;
  await select(page, 'S01');
  await pass(page, 'Q01', 'B');
  const partial = await checkPending(session, 1, { screen });
  await id(page, 'assignment-cancel').click();
  partial.delayed.release();
  const afterCancellation = await verifyQuestion(page, 'S01', true);
  assert.equal(afterCancellation.learning.passedCount, 1);
  for (const [marker, answer] of [['Q02', 'D'], ['Q03', 'A'], ['Q04', 'C']]) await pass(page, marker, answer);

  const failed = await checkPending(session, 4, { invalid: true });
  failed.delayed.release();
  await page.waitForFunction(() => document.getElementById('assignment-status').hasAttribute('data-error'));
  const afterValidationError = await verifyQuestion(page, 'S01', true);
  assert.equal(afterValidationError.links.form, playback.S01[2]);
  assert.deepEqual(afterValidationError.circles.completedIds, ['Q01', 'Q02', 'Q03', 'Q04']);

  const art = await checkPending(session, 4);
  await id(page, 'learning-mode').selectOption('art');
  art.delayed.release();
  await frames(page);
  const artState = await snapshot(page);
  assert.deepEqual(artState.circles.visibleIds, []);
  assert.equal(artState.learning.pendingPractice, false);
  assert.equal(artState.learning.passedCount, 4);
  await id(page, 'learning-mode').selectOption('practice');
  assert.equal((await verifyQuestion(page, 'S01', true)).links.form, playback.S01[2]);

  const list = session.delay({ list: true });
  await id(page, 'assignment-refresh').click();
  await list.requested;
  const duringRefresh = await verifyQuestion(page, 'S01', true);
  assert(duringRefresh.learning.busy && !duringRefresh.learning.pendingPractice);
  list.release();
  await page.waitForFunction(() => !window.__skyReview.state().learning.busy);

  const success = await checkPending(session, 4);
  success.delayed.release();
  await page.waitForFunction(() => window.__skyReview.state().learning.unitId === 'S02');
  await id(page, 'question-prompt').waitFor({ state: 'visible' });
  const afterActivation = await snapshot(page);
  assert.deepEqual(afterActivation.learning.passedIds, []);
  assert.deepEqual(afterActivation.circles.completedIds, []);
  assert.deepEqual(afterActivation.circles.visibleIds, ['Q01', 'Q02', 'Q03', 'Q04', 'Q05']);
  assert.equal(afterActivation.learning.modalOpen, false);
  assert.equal(afterActivation.learning.formEligible, false);
  assert.deepEqual(afterActivation.links, { question: null, explanation: null, form: null, dialogForm: null });
  const newQuestion = await verifyQuestion(page, 'S02', false);
  const beforeWalk = (await state(page)).pose.position;
  await walk(page);
  assert.notDeepEqual((await state(page)).pose.position, beforeWalk);
  return { partial: { pending: partial.pending, moved: partial.moved, afterCancellation },
    complete: { pending: success.pending, afterValidationError, artState, duringRefresh, afterActivation, newQuestion } };
}

async function visuals(session, screen) {
  const { page } = session;
  await openPanel(page);
  const modes = await id(page, 'learning-mode').locator('option').evaluateAll((nodes) => nodes.map(({ value }) => value));
  assert.deepEqual(modes, ['practice', 'art']);
  assert.equal(await page.locator('[id="learning-videos"], [id="assignment-videos"]').count(), 0);
  if (screen) await id(page, 'learning-mode').evaluate((node) => { node.size = 2; });
  await capture(page, 'learning-modes', screen);
  if (screen) await id(page, 'learning-mode').evaluate((node) => { node.removeAttribute('size'); });
  await select(page, 'S01');
  await page.evaluate(() => { document.getElementById('learning').open = false; });
  assert.deepEqual((await state(page)).markers.circles.visibleIds, []);
  await capture(page, 'original-painting', screen);
  await walk(page);
  assert.equal((await state(page)).cameraMode, 'TRANSITIONING');
  assert(!(await id(page, 'question-prompt').isVisible()));
  await capture(page, 'q01-from-start', screen);
  await near(page, 'Q01', { distance: 4.5, pitch: .20 });
  await capture(page, 'q01-approach', screen);
  await near(page, 'Q01', { distance: 2.57, pitch: .29 });
  const setStyle = (value) => page.evaluate((style) => window.__skyReview.setCircleStyle(style), value);
  const setTime = (value) => page.evaluate((time) => window.__skyReview.setEnvironmentTime(time), value);
  const selected = (await state(page)).markers.circles.style;
  for (const candidate of ['compass', 'rosette']) {
    await setStyle(candidate);
    await capture(page, `candidate-${candidate}`, screen);
  }
  await setStyle(selected);
  await id(page, 'question-prompt').click();
  await answer(page, 'A');
  assert.deepEqual((await state(page)).learning.passedIds, []);
  await id(page, 'question-close').click();
  await id(page, 'question-prompt').waitFor({ state: 'visible' });
  assert.deepEqual((await snapshot(page)).circles.completedIds, []);
  await capture(page, 'q01-gold-pending', screen);
  const animation = [];
  for (const time of [0, 1.7, 3.4]) {
    await setTime(time);
    await frames(page);
    const { time: rendered, glow } = (await state(page)).markers.circles;
    assert.equal(rendered, time);
    animation.push({ time, glow });
    await capture(page, `q01-motion-${time.toFixed(1).replace('.', '-')}`, screen);
  }
  assert.equal(new Set(animation.map(({ glow }) => glow)).size, 3);
  await page.evaluate(() => window.__skyReview.setEnvironmentMotion(true));
  await page.waitForFunction(() => window.__skyReview.state().markers.circles.time > 3.4);
  await page.evaluate(() => window.__skyReview.setEnvironmentMotion(false));
  await frames(page);
  const stoppedTime = (await state(page)).markers.circles.time;
  await frames(page);
  assert.equal((await state(page)).markers.circles.time, stoppedTime);
  await setTime(0);
  const quality = async (value) => {
    await page.evaluate((quality) => {
      const select = document.getElementById('quality');
      select.value = quality;
      select.dispatchEvent(new Event('change'));
    }, value);
    await frames(page);
  };
  assert.equal((await state(page)).markers.circles.accents, 16);
  await capture(page, 'q01-review', screen);
  await quality('low');
  assert.equal((await state(page)).markers.circles.accents, 8);
  await capture(page, 'q01-low', screen);
  await quality('review');
  await near(page, 'Q01', { distance: 1.47, pitch: .69 });
  await capture(page, 'q01-road-alignment', screen);
  await pass(page, 'Q01', 'B');
  await near(page, 'Q01', { distance: 2.57, pitch: .29 });
  assert.deepEqual((await snapshot(page)).circles.completedIds, ['Q01']);
  await capture(page, 'q01-green-passed', screen);
  for (const marker of ['Q02', 'Q03', 'Q04']) {
    await near(page, marker, { distance: 2.74, pitch: .28 });
    await capture(page, `${marker.toLowerCase()}-site`, screen);
  }
  await near(page, 'Q05', { distance: 2.73, pitch: .28 });
  assert.deepEqual((await snapshot(page)).circles.visibleIds, ['Q01', 'Q02', 'Q03', 'Q04']);
  await capture(page, 'q05-in-four-question', screen);
  await openPanel(page);
  await id(page, 'learning-mode').selectOption('art');
  await near(page, 'Q01', { distance: 2.67, pitch: .31 });
  assert.deepEqual((await snapshot(page)).circles.visibleIds, []);
  await capture(page, 'q01-pure-art', screen);
  await openPanel(page);
  await id(page, 'learning-mode').selectOption('practice');
  await id(page, 'world').focus();
  await page.keyboard.press('v');
  await frames(page);
  assert.deepEqual((await snapshot(page)).circles.visibleIds, []);
  assert(await id(page, 'show-controls').isVisible());
  await id(page, 'show-controls').click();
  assert.equal((await state(page)).learning.passedCount, 1);
  await select(page, 'S02', true);
  await page.waitForFunction(() => window.__skyReview.state().learning.unitId === 'S02');
  await near(page, 'Q05', { distance: 2.73, pitch: .28 });
  const five = await snapshot(page);
  assert.deepEqual(five.circles.visibleIds, ['Q01', 'Q02', 'Q03', 'Q04', 'Q05']);
  await capture(page, 'q05-in-five-question', screen);
  const occlusion = await compareChurchOcclusion(page, screen);
  return { modes, selected, animation, five, occlusion };
}

async function compareChurchOcclusion(page, screen) {
  const [x, z] = [19, -62];
  const q04 = markerAnchors[3];
  const pose = { position: [x, groundY(x, z) + PLAYER.eyeHeight, z], yaw: Math.atan2(x - q04.x, z - q04.z), pitch: -.06 };
  const crop = { x: 704, y: 384, width: 192, height: 192 };
  const setMode = (mode) => page.evaluate((value) => {
    const select = document.getElementById('learning-mode');
    select.value = value;
    select.dispatchEvent(new Event('change'));
  }, mode);
  const testPair = async (clip = crop) => {
    const images = [];
    for (const mode of ['practice', 'art']) {
      await setMode(mode);
      await frames(page);
      images.push(await page.screenshot({ clip }));
    }
    return images[0].equals(images[1]);
  };
  await page.evaluate((value) => {
    window.__skyReview.setView('path');
    window.__skyReview.setPose(value);
    window.__skyReview.setCapture(true);
  }, pose);
  const behindChurch = await testPair();
  assert(behindChurch, 'Q04 region should match with magic circles hidden behind the church');
  await setMode('practice');
  await capture(page, 'q04-occluded-by-church', screen);
  await near(page, 'Q04', { distance: 2.74, pitch: .35 });
  const besideChurch = await testPair({ x: 704, y: 650, width: 192, height: 160 });
  assert(!besideChurch, 'Q04 control frame should change when its graphics are visible');
  await page.evaluate(() => window.__skyReview.setCapture(false));
  return { behindChurch, besideChurch, crop, pose };
}

async function checkReducedMotion(session) {
  const { page } = session;
  await select(page, 'S01');
  await near(page, 'Q01', { pitch: .32 });
  await page.evaluate(() => window.__skyReview.setEnvironmentTime(3.4));
  await frames(page);
  const first = (await state(page)).markers.circles;
  await page.evaluate(() => window.__skyReview.setEnvironmentTime(8));
  await frames(page);
  assert.deepEqual((await state(page)).markers.circles, first);
  assert.equal(first.time, 0);
  assert.equal(first.visibleIds.length, 4);
  return first;
}

async function reproduceRace(session) {
  const { page } = session;
  await select(page, 'S01');
  await pass(page, 'Q01', 'B');
  const delayed = session.delay();
  await select(page, 'S02', true);
  await delayed.requested;
  await near(page, 'Q01');
  await page.keyboard.press('x');
  await id(page, 'question-dialog').waitFor({ state: 'visible' });
  const before = { learning: (await state(page)).learning, title: await id(page, 'question-course').textContent(),
    questionLink: await id(page, 'question-video').getAttribute('href'), explanationLink: await id(page, 'question-explanation-video').getAttribute('href') };
  assert.equal(before.learning.unitId, 'S01');
  assert.equal(before.learning.passedCount, 1);
  delayed.release();
  await page.waitForFunction(() => window.__skyReview.state().learning.unitId === 'S02');
  const after = { learning: (await state(page)).learning, title: await id(page, 'question-course').textContent(),
    questionLink: await id(page, 'question-video').getAttribute('href'), explanationLink: await id(page, 'question-explanation-video').getAttribute('href') };
  assert.equal(after.learning.modalOpen, true);
  assert.equal(after.learning.questionId, null);
  assert.equal(after.title, before.title);
  assert.equal(after.explanationLink, playback.S01[1]);
  return { before, after };
}

async function save(name, data) {
  await writeFile(join(output, `${name}.json`), `${JSON.stringify(data, null, 2)}\n`);
}

async function measure(browser, url) {
  const session = await openWorld(browser, url);
  const { page } = session;
  try {
    const [q01] = markerAnchors;
    const z = q01.z + 2.05;
    const pose = { position: [q01.x, groundY(q01.x, z) + PLAYER.eyeHeight, z], yaw: 0, pitch: -.32 };
    const measurements = [];
    for (const unitId of ['S01', 'S02']) {
      await select(page, unitId, unitId === 'S02');
      await page.waitForFunction((unit) => window.__skyReview.state().learning.unitId === unit, unitId);
      await page.evaluate((pose) => {
        document.getElementById('learning').open = false;
        window.__skyReview.setView('path');
        window.__skyReview.setPose(pose);
        window.__skyReview.setEnvironmentTime(1.7);
      }, pose);
      for (const quality of ['review', 'low']) {
        await page.evaluate((value) => {
          const select = document.getElementById('quality');
          select.value = value;
          select.dispatchEvent(new Event('change'));
        }, quality);
        await page.waitForTimeout(650);
        const data = await page.evaluate(() => window.__skyReview.measure({ durationMs: 2300, sweep: false }));
        assert.equal(data.contextLost, false);
        assert(data.samples > 20);
        const { backend, gpu, res, pixelRatio, drawCalls, triangles, markers, durationMs, samples, medianMs, p95Ms,
          p99Ms, lowOnePercentFps, over33msPercent, cpuSubmitMedianMs, gpuMedianMs, gpuSamples, gpuDisjoint, gpuTimerAvailable } = data;
        measurements.push({ unitId, quality, pose, backend, gpu, res, pixelRatio, drawCalls, triangles,
          markers: { draws: markers.drawCalls, triangles: markers.triangles, circles: markers.circles },
          durationMs, samples, medianMs, p95Ms, p99Ms, lowOnePercentFps, over33msPercent, cpuSubmitMedianMs,
          gpuMedianMs, gpuSamples, gpuDisjoint, gpuTimerAvailable });
      }
    }
    assert.deepEqual(session.errors, []);
    return measurements;
  } finally { await session.context.close(); }
}

await mkdir(output, { recursive: true });
const { server, url } = await serveSite({ port: 0, mount, root: resolve(options.root) });
const baseline = options['baseline-root'] && await serveSite({ port: 0, mount, root: resolve(options['baseline-root']) });
try {
  for (const channel of channels) {
    const browser = await chromium.launch({ channel, args: ['--no-proxy-server',
      '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost, EXCLUDE 127.0.0.1'] });
    try {
      if (baseline) {
        const cdp = await browser.newBrowserCDPSession();
        const { gpu } = await cdp.send('SystemInfo.getInfo');
        const before = await measure(browser, baseline.url);
        const after = await measure(browser, url);
        for (let i = 0; i < after.length; i += 1) {
          assert.equal(after[i].drawCalls - before[i].drawCalls, 1);
          assert.equal(after[i].triangles - before[i].triangles, after[i].markers.circles.triangles);
        }
        await save(`performance-${channel}`, { channel, browser: browser.version(), recordedAt: new Date().toISOString(),
          os: version(), osRelease: release(), cpu: cpus()[0].model,
          devices: gpu.devices.map(({ deviceString, driverVendor, driverVersion }) => ({ deviceString, driverVendor, driverVersion })),
          renderer: gpu.auxAttributes.glRenderer, viewport: [1600, 960], settleMs: 650, sampleMs: 2300, before, after });
        console.log(`${channel} measured both quality settings and assignment sizes against Phase 6`);
        continue;
      }
      const run = async (check, settings) => {
        const session = await openWorld(browser, url, settings);
        try {
          const result = await check(session);
          assert.deepEqual(session.errors, []);
          return result;
        } finally { await session.context.close(); }
      };
      if (options.reproduce) {
        await run(async (session) => {
          const result = await reproduceRace(session);
          await save('baseline-replacement-race', { channel, browser: browser.version(), ...result });
          console.log(`${channel} reproduced an S01 modal with live S02 session on the Phase 6 baseline`);
        });
        continue;
      }
      const screen = options.capture && channel === channels[0];
      const forms = await run((session) => checkDialogForms(session, screen));
      await save(`dialog-forms-${channel}`, { channel, browser: browser.version(), ...forms });
      console.log(`${channel} ${browser.version()} passed the four- and five-question dialog Form workflows`);
      if (options['forms-only']) continue;
      const visual = await run((session) => visuals(session, screen));
      const race = await run((session) => refinementRace(session, screen));
      const reducedMotion = await run(checkReducedMotion, { reducedMotion: 'reduce' });
      const backends = {};
      for (const backend of ['webgpu', 'tsl-webgl']) {
        backends[backend] = await run(async ({ page }) => {
          await select(page, 'S01');
          await near(page, 'Q01', { pitch: .32 });
          const rendered = await state(page);
          assert.equal(rendered.markers.circles.visibleIds.length, 4);
          assert.equal(rendered.contextLost, false);
          await capture(page, `q01-${backend}`, screen);
          return { backend: rendered.backend, circles: rendered.markers.circles };
        }, { backend });
      }
      await save(`refinement-${channel}`, { channel, browser: browser.version(), visual, race, reducedMotion, backends });
      console.log(`${channel} ${browser.version()} passed magic circles, replacement races, reduced motion and TSL paths`);
    } finally { await browser.close(); }
  }
} finally {
  await Promise.all([server, ...(baseline ? [baseline.server] : [])].map((active) => new Promise((done) => active.close(done))));
}
