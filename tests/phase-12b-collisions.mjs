// Production input probes. A review pose only selects each starting point.
// Every metre after that is covered by keyboard events in the running world.
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { chromium } from 'playwright-core';
import { serveSite } from '../scripts/serve.mjs';
import { PLAYER } from '../src/player-config.js';
import { walkingSpeed } from '../src/world/walking.js';
import { timberHeight } from '../src/worlds/qingming-riverside/handscroll-layout.js';

const [root, output, channel] = process.argv.slice(2);
assert(root && output && ['chrome', 'msedge'].includes(channel),
  'Supply an isolated site, evidence directory and chrome or msedge.');
const viewport = { width: 1920, height: 1080 };
const state = page => page.evaluate(() => window.__skyReview.state());

// Each run starts on the named support, with one continuous real W press.
// The other entries are verified in order during the crossing.
const timberRoute = ['city-bank', 'timber-far-ramp', 'timber-deck', 'timber-near-ramp', 'near-bank'];
const islandRoute = ['garden-bank', 'pool-causeway', 'pool-island'];
const journeys = [
  ...[false, true].flatMap((shift) => [
    ['timber', [320, -23], [320, 23], timberRoute, shift],
    ['timber', [320, 23], [320, -23], timberRoute.toReversed(), shift],
  ]),
  ['gate', [104, -24], [118, -24], ['city-bank'], false],
  ['gate', [118, -24], [104, -24], ['city-bank'], true],
  ['gateway', [380, 24], [392, 24], ['garden-bank'], false],
  ['gateway', [392, 24], [380, 24], ['garden-bank'], true],
  ['island', [439, 31], [439, 49], islandRoute, false],
  ['island', [439, 49], [439, 31], islandRoute.toReversed(), true],
  ['outlook', [462, 24], [483, 24], ['garden-bank', 'garden-ramp', 'garden-terrace'], false],
];

// Axis-aligned approaches end at the surface of a known obstacle. Account for
// the player's radius separately when checking the last valid position.
const barriers = [
  ['timber', [320, 0], [324.275, 0], 'timber-deck', 'timber-side-railing'],
  ['timber', [320, 0], [315.725, 0], 'timber-deck', 'timber-side-railing'],
  ['timber', [313, 16], [313, 13], 'near-east-quay', 'edge-clearance'],
  ['timber', [313, -16], [313, -13], 'far-east-quay', 'edge-clearance'],
  ['timber', [313, 17], [315.5, 17], 'near-east-quay', 'edge-clearance'],
  ['gate', [105, -29], [107.4, -29], 'city-bank', 'city-wall'],
  ['gate', [105, -20], [107.4, -20], 'far-east-quay', 'city-wall'],
  ['gate', [108.67, -24], [108.67, -26.61], 'city-bank', 'city-gate-open-leaf'],
  ['gate', [108.67, -24], [108.67, -21.39], 'city-bank', 'city-gate-open-leaf'],
  ['north', [105, -40], [107.4, -40], 'city-inland', 'city-wall'],
  ['wall', [105, -15], [107.4, -15], 'far-east-quay', 'city-wall'],
  ['gateway', [383, 27.12], [385.51, 27.12], 'garden-bank', 'ceremonial-gate-column'],
  ['gateway', [383, 27.70], [384.85, 27.70], 'garden-bank', 'ceremonial-gate-brace'],
  ['island', [439, 38], [440.745, 38], 'pool-causeway', 'pool-causeway-railing'],
  ['island', [439, 45.176], [441.178, 45.176], 'pool-island', 'island-pavilion-post'],
  ['island', [434, 31], [434, 34], 'garden-bank', 'edge-clearance'],
  ['outlook', [480, 21.592], [483.894, 21.592], 'garden-terrace', 'outlook-pavilion-post'],
  ['outlook', [483, 24], [483, 20.44], 'garden-terrace', 'outlook-terrace-parapet'],
  ['palace', [488, 49], [484.91, 49], 'pool-east', 'garden-palace-central'],
  ['wing', [466.8, 66], [466.8, 63.415], 'pool-east', 'garden-palace-wing'],
  ['south', [475, 35], [475, 38.235], 'pool-east', 'garden-palace-south-gate'],
  ['songzhu', [288, -29], [288, -32.42], 'city-bank', 'songzhu-hall-candidate'],
];

function checkedModel(snapshot, id) {
  const model = snapshot.landmarks.placements[id];
  assert.equal(model.mode, 'auto');
  assert.equal(model.activeLod, 0, id);
  assert.equal(model.proxyVisible, false);
  assert.equal(model.visibleModels, 1);
  assert.equal(snapshot.contextLost, false);
  return model.activeLod;
}

async function approach(page, id, [x, z], [tx, tz], supports, shift, obstacle) {
  const supportId = supports[0];
  const yaw = Math.atan2(x - tx, z - tz);
  await page.evaluate(pose => window.__skyReview.setGroundedPose(pose),
    { position: [x, 0, z], yaw, pitch: 0, supportId });
  await page.waitForFunction(id => window.__skyReview.state().landmarks.placements[id].activeLod === 0, id);
  const before = await state(page);
  const lod = checkedModel(before, id);
  assert.equal(before.support.supportId, supportId);
  await page.locator('#world').focus();
  await page.evaluate(() => window.__skyReview.startWalkingTrace());
  if (shift) await page.keyboard.down('Shift');
  await page.keyboard.down('w');
  const target = Math.hypot(tx - x, tz - z);
  try {
    await page.waitForFunction(({ x, z, target, blocking }) => {
      const { pose, support } = window.__skyReview.state();
      return support.rejectedSteps > 0 ||
        Math.hypot(pose.position[0] - x, pose.position[2] - z) >= target - (blocking ? 0 : .24);
    }, { x, z, target, blocking: Boolean(obstacle) });
  } finally {
    await page.keyboard.up('w');
    if (shift) await page.keyboard.up('Shift');
  }
  const trace = await page.evaluate(() => window.__skyReview.stopWalkingTrace());
  const after = await state(page);
  checkedModel(after, id);
  assert(trace.length > 1);
  const speed = walkingSpeed(shift);
  const visited = [supportId];
  const transitions = [];
  let activeSeconds = 0;
  let previous = { x, z, footY: before.support.footY };
  for (const step of trace) {
    const length = Math.hypot(step.x - previous.x, step.z - previous.z);
    assert(Math.abs(step.y - step.footY - PLAYER.eyeHeight) < 1e-6);
    assert(Math.abs(step.footY - previous.footY) <= PLAYER.maxGrade * length + 1e-6);
    assert(length <= speed * step.delta + 1e-6);
    if (!obstacle) assert(Math.abs(length - speed * step.delta) < 1e-6, id + ' pace');
    if (step.supportId.startsWith('timber-')) {
      assert(Math.abs(step.footY - timberHeight(step.z)) < 1e-6, 'Timber profile');
    }
    activeSeconds += step.delta;
    if (step.supportId !== visited.at(-1)) {
      visited.push(step.supportId);
      transitions.push({ activeSeconds, x: step.x, z: step.z, footY: step.footY, supportId: step.supportId });
    }
    previous = step;
  }
  assert.deepEqual(visited, supports);
  assert.equal(after.support.supportId, supports.at(-1));
  const [endX, , endZ] = after.pose.position;
  const distance = Math.hypot(endX - x, endZ - z);
  const remaining = target - distance;
  assert(Math.abs((endX - x) * (tz - z) - (endZ - z) * (tx - x)) < 1e-6);
  assert(distance > 0);
  if (obstacle) {
    assert(after.support.rejectedSteps > 0);
    assert.equal(after.support.lastRejection, obstacle);
    assert(remaining >= PLAYER.radius - 1e-6 && remaining < PLAYER.radius + PLAYER.maxStep + 1e-6,
      id + ' stopped outside the expected player-radius band');
  } else {
    assert.equal(after.support.rejectedSteps, 0);
    assert(Math.hypot(endX - tx, endZ - tz) < .85);
  }
  return { id, lod, shift, speed, from: before.pose.position, to: after.pose.position, target: [tx, tz],
    distance, activeSeconds, elapsedMs: trace.at(-1).time - trace[0].time, frames: trace.length,
    supports: visited, transitions, rejectedSteps: after.support.rejectedSteps, collision: after.support.lastRejection };
}

await mkdir(output, { recursive: true });
const site = await serveSite({ root, port: 0, mount: '/course/paintings/', quiet: true });
let browser;
try {
  browser = await chromium.launch({ channel });
  const page = await browser.newPage({ viewport, deviceScaleFactor: 1 });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', entry => { if (entry.type() === 'error') errors.push(entry.text()); });
  page.on('response', response => { if (response.status() >= 400) errors.push(new URL(response.url()).pathname); });
  assert((await page.goto(site.url + '?painting=qingming-riverside&review=1&environment-motion=off')).ok());
  await page.locator('#stage[data-ready="true"]:not([inert])').waitFor();
  const initial = await state(page);
  const report = { channel, version: browser.version(), headless: true, viewport, dpr: 1,
    backend: initial.backend, quality: initial.quality, water: initial.river.actualMode, journeys: [], barriers: [], errors };
  const box = await page.locator('#world').boundingBox();
  const cx = box.x + box.width / 2, cy = box.y + box.height / 2;
  await page.mouse.move(cx, cy);
  await page.mouse.down();
  await page.mouse.move(cx + 60, cy - 20, { steps: 5 });
  await page.mouse.up();
  report.drag = { from: initial.pose, to: (await state(page)).pose };
  assert.notEqual(report.drag.from.yaw, report.drag.to.yaw);
  assert.notEqual(report.drag.from.pitch, report.drag.to.pitch);

  await page.locator('#learning > summary').click();
  await page.locator('#learning-demo > summary').click();
  await page.locator('[data-demo="five"]').click();
  await page.waitForFunction(() => window.__skyReview.state().learning.activeIds.length === 5);
  await page.locator('#learning > summary').click();
  for (const trip of journeys) {
    console.log(channel, 'walk', ...trip);
    report.journeys.push(await approach(page, ...trip));
  }
  await page.waitForFunction(() => window.__skyReview.state().markers.nearestId === 'Q05');
  await page.locator('#world').focus();
  await page.keyboard.press('x');
  await page.locator('#question-dialog').waitFor();
  report.question = (await state(page)).learning.questionId;
  assert.equal(report.question, 'Q05');
  await page.screenshot({ path: join(output, channel + '-q05.jpg'), type: 'jpeg', quality: 88 });
  await page.locator('#question-close').click();
  await page.waitForFunction(() => window.__skyReview.state().learning.questionId === null);
  for (const [id, from, target, support, obstacle] of barriers) {
    console.log(channel, 'probe', id, from, obstacle);
    report.barriers.push(await approach(page, id, from, target, [support], false, obstacle));
  }
  assert.deepEqual(errors, []);
  await writeFile(join(output, channel + '-collisions.json'), JSON.stringify(report, null, 2) + '\n');
  console.log(channel, journeys.length, 'walks and', barriers.length, 'boundary checks passed');
} finally {
  await browser?.close();
  await new Promise(resolve => site.server.close(resolve));
}
