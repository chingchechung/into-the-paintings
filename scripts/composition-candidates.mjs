import { cp, mkdir, mkdtemp, readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { chromium } from 'playwright-core';
import { serveSite } from './serve.mjs';

const baselineRevision = '8837b8c74a46511ca316a332877567641bc99697';
const frame = { width: 1250, height: 1000 };
const skyTime = 8;
const options = parseArgs({ options: {
  baseline: { type: 'string', default: '.review-output/phase-3-baseline-dist' },
  output: { type: 'string', default: '.review-output/phase-3-candidates' },
} }).values;

const nearerVillage = {
  church: { towerHeight: 13.3, spireHeight: 7.0 },
  entries: [
    { id: 'approach-west-house', z: -16.5, roofRise: 2.5 },
    { id: 'approach-east-house', z: -18.5, roofRise: 2.3 },
  ],
};
const candidates = [
  {
    id: 'p1', label: 'Camera framing', start: { x: 0, z: 116, yaw: 0 },
    lens: { fov: 46.5, pitch: 0.205 },
  },
  {
    id: 'p2', label: 'Nearer village and pointed tower', start: { x: 0, z: 93, yaw: -0.012 },
    lens: { fov: 49.5, pitch: 0.18 }, village: nearerVillage,
  },
  {
    id: 'p3', label: 'Coordinated hillside and village', start: { x: 0, z: 82, yaw: -0.012 },
    lens: { fov: 49.5, pitch: 0.18 }, village: nearerVillage,
    cypress: { x: -4.95, z: 68, height: 12.25, breadth: 1.57 },
    eastRoofline: [
      { id: 'east-back-1', x: 50, z: -40, roofRise: 2.4 },
      { id: 'east-back-2', x: 49.5, z: -56, roofRise: 2.3 },
    ],
    nearRidge: { rightRise: 17, rightPeak: 0.55, centerLowering: 9 },
    roadBend: { extent: 0.32, offset: 3.55 },
  },
];

function replace(source, original, edited) {
  if (!source.includes(original)) throw new Error(`Expected the Phase 2.1 baseline text: ${original}`);
  return source.replace(original, edited);
}

async function edit(root, path, change) {
  const target = join(root, path);
  await writeFile(target, change(await readFile(target, 'utf8')));
}

async function applyCandidate(root, candidate) {
  const { start, lens, village, cypress, eastRoofline, nearRidge, roadBend } = candidate;
  await edit(root, 'src/world/config.js', (code) => {
    const line = 'export const HILLSIDE_START = Object.freeze({ x: 0, z: 116, yaw: 0 });';
    return replace(code, line, [
      `export const HILLSIDE_START = Object.freeze({ x: ${start.x}, z: ${start.z}, yaw: ${start.yaw} });`,
      `export const PAINTING_CAMERA = Object.freeze({ pitch: ${lens.pitch}, fov: ${lens.fov} });`,
    ].join('\n'));
  });
  await edit(root, 'src/main.js', (code) =>
    replace(code, 'import { PLAYER }', 'import { PAINTING_CAMERA, PLAYER }').replaceAll('FRAME.fov', 'PAINTING_CAMERA.fov'));
  await edit(root, 'src/viewpoints.js', (code) =>
    replace(code, 'HILLSIDE_START, PLAYER, VILLAGE_ENTRY', 'HILLSIDE_START, PAINTING_CAMERA, PLAYER, VILLAGE_ENTRY')
      .replace('FRAME.pitch', 'PAINTING_CAMERA.pitch'));

  // The hill crest stays at its authored elevation and location as the road origin moves.
  await edit(root, 'src/world/terrain.js', (code) =>
    replace(code, 'HILLSIDE_START.z - VILLAGE_ENTRY.z', '116 - VILLAGE_ENTRY.z'));
  if (village) {
    await edit(root, 'src/world/village.js', (code) => {
      const [west, east] = village.entries;
      return replace(code, 'towerHeight: 13.1, spireHeight: 5.7',
        `towerHeight: ${village.church.towerHeight}, spireHeight: ${village.church.spireHeight}`)
        .replace("['approach-west-house', -18, -20, 8.2, 6.7, .45, 5.5, 2.0",
          `['${west.id}', -18, ${west.z}, 8.2, 6.7, .45, 5.5, ${west.roofRise}`)
        .replace("['approach-east-house', 17, -22, 6.6, 7.6, -.37, 4.0, 1.9",
          `['${east.id}', 17, ${east.z}, 6.6, 7.6, -.37, 4.0, ${east.roofRise}`);
    });
  }
  if (cypress) {
    await edit(root, 'src/world/landscape.js', (code) =>
      replace(code, '[-5.55, 101.8, 12.1, 1.85, 0.35,', `[${cypress.x}, ${cypress.z}, ${cypress.height}, ${cypress.breadth}, 0.35,`));
  }
  if (eastRoofline) {
    const [first, second] = eastRoofline;
    await edit(root, 'src/world/village.js', (code) =>
      replace(replace(code, "['east-back-1', 42.8, -49.1, 7.5, 8.0, .28, 6.2, 2.1",
        `['${first.id}', ${first.x}, ${first.z}, 7.5, 8.0, .28, 6.2, ${first.roofRise}`),
      "['east-back-2', 44.0, -65.5, 8.7, 7.6, -.23, 5.25, 1.95",
      `['${second.id}', ${second.x}, ${second.z}, 8.7, 7.6, -.23, 5.25, ${second.roofRise}`));
  }
  if (nearRidge) {
    await edit(root, 'src/world/ridges.js', (code) => replace(code, '  return foothills +',
      `  const sideRidge = layer === 0
    ? front * (${nearRidge.rightRise} * Math.exp(-((Math.sin(angle) - ${nearRidge.rightPeak}) ** 2) / 0.05)
      - ${nearRidge.centerLowering} * Math.exp(-(Math.sin(angle) ** 2) / 0.065))
    : 0;
  return foothills + sideRidge +`));
  }
  if (roadBend) {
    await edit(root, 'src/world/roads.js', (code) => replace(code, '    const x = THREE.MathUtils.lerp(roadNodes.start[0], roadNodes.entry[0], t) + drift;',
      `    const vergeProgress = Math.min(1, t / ${roadBend.extent});
    const vergeCurve = ${roadBend.offset} * 6.75 * vergeProgress * (1 - vergeProgress) ** 2;
    const x = THREE.MathUtils.lerp(roadNodes.start[0], roadNodes.entry[0], t) + drift + vergeCurve;`));
  }
}

const output = resolve(options.output);
const workspace = resolve('.review-output');
await mkdir(output, { recursive: true });
await mkdir(workspace, { recursive: true });
const session = await mkdtemp(join(workspace, 'composition-study-'));
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const evidence = [];
try {
  for (const candidate of candidates) {
    const root = join(session, candidate.id);
    await cp(resolve(options.baseline), root, { recursive: true, errorOnExist: true, force: false });
    await applyCandidate(root, candidate);
    const { server, url } = await serveSite({ port: 0, mount: '/review/study/', root });
    const context = await browser.newContext({ viewport: frame, deviceScaleFactor: 1 });
    try {
      const page = await context.newPage();
      const urlParams = new URLSearchParams({ review: '1', sky: 'C', frame: 'painting', motion: 'off', quality: 'review' });
      await page.goto(`${url}?${urlParams}`);
      await page.waitForFunction(() => window.__skyReview?.state().firstRenderMs > 0);
      await page.evaluate(async (time) => {
        const review = window.__skyReview;
        review.setTime(time);
        review.setCapture(true);
        await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
      }, skyTime);
      const state = await page.evaluate(() => window.__skyReview.state());
      if (state.backend !== 'WebGL 2' || state.fov !== candidate.lens.fov || state.contextLost) {
        throw new Error(`Unexpected render state in ${candidate.id}: ${JSON.stringify(state)}`);
      }
      const image = `candidate-${candidate.id}.jpg`;
      await page.locator('#world').screenshot({ path: join(output, image), type: 'jpeg', quality: 88 });
      evidence.push({ ...candidate, image, camera: state.pose, drawCalls: state.drawCalls, triangles: state.triangles });
      console.log(`${candidate.id} · ${image} · camera ${JSON.stringify(state.pose)}`);
    } finally {
      await context.close();
      await new Promise((done) => server.close(done));
    }
  }
  await writeFile(join(output, 'candidate-parameters.json'), `${JSON.stringify({
    baselineRevision, frame, skyTime, mode: 'C', backend: 'WebGL 2', quality: 'review',
    browser: browser.version(), candidates: evidence,
  }, null, 2)}\n`);
} finally {
  await browser.close();
}
