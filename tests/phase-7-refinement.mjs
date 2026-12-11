import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { parseArgs } from 'node:util';
import { chromium } from 'playwright-core';
import { serveSite } from '../scripts/serve.mjs';
import { demoAssignments } from '../src/education/demo.js';
import { markerAnchors } from '../src/education/markers.js';
import { PAINTING_CAMERA, PLAYER } from '../src/world/config.js';
import { groundY } from '../src/world/terrain.js';

const { values: { root, output } } = parseArgs({ options: { root: { type: 'string' }, output: { type: 'string' } } });
assert(root && output, 'Supply the extracted RC2 root and evidence directory');
const viewport = { width: 1440, height: 900 };
const video = 'https://www.youtube.com/watch?v=aB3dE5fG7hI';
const unit = {
  ...demoAssignments.four, unitId: 'S01', title: 'Synthetic RC2 practice', googleFormUrl: 'https://forms.gle/RC2FixtureUnit',
  questions: demoAssignments.four.questions.map((item) => ({ ...item, questionVideoUrl: video, explanationVideoUrl: video })),
};
const manifest = { schemaVersion: 1, units: [{ unitId: unit.unitId, title: unit.title, file: 'S01.json' }] };
const mount = '/course/digital-electronics/into-the-paintings/';
const site = await serveSite({ root, port: 0, mount, quiet: true });
const state = (page) => page.evaluate(() => window.__skyReview.state());

async function checkToolbar(page) {
  assert.deepEqual(await page.locator('.dock > *').evaluateAll((children) => children.map(({ id }) => id)),
    ['painting-selection', 'restore', 'learning', 'settings']);
  assert.deepEqual(await page.locator('.dock > button, .dock > details > summary').allTextContents().then(
    (labels) => labels.map((label) => label.trim().replace(/ \d+\/\d+$/, ''))),
  ['Painting Selection', 'Original Painting View', 'Digital Electronics', 'Settings']);
  assert.equal(await page.locator('#viewpoint, label[for="viewpoint"], button[data-sky], .sky-modes, .view-tools').count(), 0);
  assert.deepEqual((await page.locator('.upper-actions > *').allTextContents()).map((label) => label.replace('↗', '').trim()),
    ['Original at MoMA', 'Fullscreen', 'Clean view']);
}

async function goNear(page, id) {
  const { x, z } = markerAnchors.find((item) => item.id === id);
  const dz = 2.55;
  const eye = groundY(x, z + dz) + PLAYER.eyeHeight;
  const pose = { position: [x, eye, z + dz], yaw: 0, pitch: Math.atan2(groundY(x, z) + 1 - eye, dz) };
  await page.evaluate((pose) => {
    window.__skyReview.setView('path');
    window.__skyReview.setPose(pose);
  }, pose);
  await page.waitForFunction((id) => window.__skyReview.state().markers.nearestId === id, id);
}

async function verify(channel) {
  const browser = await chromium.launch({ channel });
  try {
    const context = await browser.newContext({ viewport, deviceScaleFactor: 1, reducedMotion: 'no-preference' });
    const page = await context.newPage();
    const errors = [];
    const captures = [];
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
    await context.route('**/*', (route) => {
      const url = new URL(route.request().url());
      if (url.origin !== new URL(site.url).origin) {
        errors.push(`Unexpected request to ${url.origin}`);
        return route.abort();
      }
      if (url.pathname === `${mount}assignments/manifest.json`) return route.fulfill({ json: manifest });
      if (url.pathname === `${mount}assignments/S01.json`) return route.fulfill({ json: unit });
      return route.continue();
    });
    const capture = async (name, target = page) => {
      if (channel !== 'chrome') return;
      await target.screenshot({ path: join(output, `${name}.jpg`), type: 'jpeg', quality: 88 });
      captures.push(`${name}.jpg`);
    };
    const ready = () => page.waitForSelector('#stage[data-ready="true"][data-sky="C"]');
    for (const sky of ['A', 'B']) {
      await page.goto(`${site.url}?sky=${sky}&view=church&sky-art=study`);
      await ready();
      await checkToolbar(page);
      assert.equal(await page.evaluate(() => typeof window.__skyReview), 'undefined');
      assert(!(await page.locator('#art-review-controls').isVisible()));
    }
    await page.locator('#world').focus();
    for (const key of ['1', '2', '3', 'a', 'b', 'c']) {
      await page.keyboard.press(key);
      assert.equal(await page.locator('#stage').getAttribute('data-sky'), 'C', key);
    }

    await page.goto(site.url);
    await ready();
    await checkToolbar(page);
    // Capture the actual production page once the local geometry and textures have settled.
    await page.waitForLoadState('networkidle');
    await capture('01-initial-painting');
    await capture('02-toolbar', page.locator('.dock'));
    await page.locator('#settings > summary').click();
    await capture('05-settings');
    await page.locator('#settings > summary').click();
    await page.locator('#clean').click();
    assert(!(await page.locator('.dock').isVisible()));
    assert(await page.locator('#show-controls').isVisible());
    await capture('09-clean-view');
    await page.locator('#show-controls').click();
    await checkToolbar(page);
    await page.locator('#fullscreen').click();
    await page.waitForFunction(() => document.fullscreenElement?.id === 'stage');
    await capture('10-fullscreen');
    await page.locator('#fullscreen').click();
    await page.waitForFunction(() => !document.fullscreenElement);

    await page.goto(`${site.url}?review=1&motion=off&environment-motion=off`);
    await page.waitForFunction(() => {
      const current = window.__skyReview?.state();
      return current?.architectureReadyMs && current.environment.readyMs && current.learning.listStatus === 'ready';
    });
    const initial = await state(page);
    assert.equal(initial.skyArt, 'original');
    assert.equal(initial.fov, PAINTING_CAMERA.fov);
    await page.locator('#world').focus();
    await page.keyboard.down('w');
    await page.waitForFunction(() => window.__skyReview.state().cameraMode === 'TRANSITIONING');
    await page.waitForFunction(() => window.__skyReview.state().cameraMode === 'WALKING_VIEW');
    await page.keyboard.up('w');
    await capture('03-walking-view');

    await page.locator('#learning > summary').click();
    await page.locator('#assignment-select').selectOption(unit.unitId);
    await capture('04-assignment-selection');
    await page.locator('#assignment-start').click();
    await page.waitForFunction(() => window.__skyReview.state().learning.unitId === 'S01');
    await page.locator('#learning > summary').click();
    assert.equal(await page.locator('#learning-chip').textContent(), '0/4');
    await goNear(page, 'Q01');
    await capture('06-pending-marker');
    for (const question of unit.questions) {
      await goNear(page, question.id);
      await page.locator('#question-prompt').click();
      assert.equal((await state(page)).learning.questionId, question.id);
      assert(!(await page.locator('#question-form').isVisible()));
      await page.locator(`#question-options input[value="${question.correctOption}"]`).check();
      await page.locator('#question-submit').click();
      if (question.id === 'Q04') {
        assert.equal(await page.locator('#question-form').getAttribute('href'), unit.googleFormUrl);
        await capture('08-completed-question-form');
      }
      await page.locator('#question-close').click();
    }
    await goNear(page, 'Q01');
    await capture('07-completed-marker');
    assert.equal(await page.locator('#learning-chip').textContent(), '4/4');
    await page.locator('#settings > summary').click();
    await page.locator('#quality').selectOption('low');
    await page.locator('#speed').press('End');
    await page.locator('#freeze').click();
    await page.locator('#environment-motion').uncheck();
    await page.locator('#volume').press('Home');
    await page.locator('#sound').check();
    await page.waitForFunction(() => window.__skyReview.state().audio.enabled);
    await page.locator('#settings > summary').click();
    const before = await state(page);
    assert.deepEqual([before.quality, before.speed, before.playing, before.time, before.audio.volume], ['low', 2, false, 0, 0]);
    await page.locator('#restore').click();
    const after = await state(page);
    assert.deepEqual(after.pose, initial.pose);
    assert.equal(after.fov, 49.5);
    assert.equal(after.cameraMode, 'PAINTING_VIEW');
    assert.equal(after.mode, 'C');
    for (const key of ['skyArt', 'quality', 'speed', 'playing', 'time', 'learning']) assert.deepEqual(after[key], before[key], key);
    assert.deepEqual(after.environment.motion, before.environment.motion);
    assert.deepEqual([after.audio.enabled, after.audio.volume], [before.audio.enabled, before.audio.volume]);
    assert(after.learning.formEligible);
    assert.deepEqual(errors, []);
    return { channel, version: browser.version(), viewport, backend: after.backend, captures, errors, formEligibleAfterReturn: true };
  } finally {
    await browser.close();
  }
}

try {
  await mkdir(output, { recursive: true });
  const results = [];
  for (const channel of ['chrome', 'msedge']) {
    results.push(await verify(channel));
    console.log(`${channel}: RC2 production controls, fullscreen, and return with completed assignment passed`);
  }
  await writeFile(join(output, 'production-ui.json'), `${JSON.stringify(results, null, 2)}\n`);
} finally {
  await new Promise((done) => site.server.close(done));
}
