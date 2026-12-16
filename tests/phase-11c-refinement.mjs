import {pixelDifference} from './compare-canvas.mjs';
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { parseArgs } from 'node:util';
import { chromium } from 'playwright-core';
import { ordinaryEntryFiles, awaitOrdinaryEntry } from './landmark-paths.mjs';
import { serveSite } from '../scripts/serve.mjs';

const { values } = parseArgs({ options: {
  root: { type: 'string' }, baseline: { type: 'string' }, output: { type: 'string' },
  browser: { type: 'string' }, 'city-baseline': {type:'boolean'}, 'garden-baseline': {type:'boolean'}, 'waterfront-baseline': {type:'boolean'}, 'market-baseline': { type: 'string' },
} });
assert(values.root && values.baseline && values.output, 'Supply the isolated site, verified reviewed extraction and evidence output.');
const mount = '/review/phase-11c/refinement/';
const viewport = { width: 1920, height: 1080 };
const comparisonStyle = '#stage > :not(#viewport) { visibility: hidden !important; }';
const state = (page) => page.evaluate(() => window.__skyReview.state());
const settle = (page) => page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));

async function open(page, site, query = '') {
  assert((await page.goto(site.url + '?painting=qingming-riverside' + query)).ok());
  await page.locator('#stage[data-ready="true"]:not([inert])').waitFor();
  if(site.root) {
    await awaitOrdinaryEntry(page,site.root);
    if(query.includes('review=1'))await page.waitForFunction(()=>window.__skyReview.state().buildings.settled);
  }
  await settle(page);
}

const canvas = (page) => page.locator('#world').screenshot({ type: 'png', style: comparisonStyle });
const setting = (page) => page.locator('#settings > summary');


function assertComposition(frame, width, height) {
  assert.deepEqual(frame.prototype, { camera: 'c2-refined', fov: 50, style: 'l2', water: 'b', population: 'medium',
    technique: 'batched', time: 6, motion: false });
  assert.deepEqual(frame.res, [width, height]);
  assert.equal(frame.fov, 50);
  assert.equal(frame.support.supportId, 'near-bank');
  assert.equal(frame.pose.position[0], -22.6);
  assert.equal(frame.pose.position[2], 23.4);
  assert(Math.abs(frame.pose.position[1] - 4.521078860522236) < 1e-8);
  assert(Math.abs(frame.pose.yaw - Math.atan2(-22.8, 22)) < 1e-8);
  assert(Math.abs(frame.pose.pitch - Math.atan2(2.35 - frame.pose.position[1], Math.hypot(22.8, 22))) < 1e-8);
  assert.equal(frame.river.actualMode, 'b');
  assert.equal(frame.river.reflectionPasses, 1);
  assert.equal(frame.population.count + frame.population.configuredRegional, 117);
}

function observeErrors(page, errors) {
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
  page.on('response', (response) => { if (response.status() >= 400) errors.push(`${response.status()} ${response.url()}`); });
}

async function ordinaryTiming(page) {
  return page.evaluate(() => new Promise((resolve) => {
    const intervals = [];
    let start;
    let previous;
    function tick(now) {
      start ??= now;
      if (previous !== undefined) intervals.push(now - previous);
      previous = now;
      if (now - start < 5000) return requestAnimationFrame(tick);
      intervals.sort((a, b) => a - b);
      const at = (p) => intervals[Math.min(intervals.length - 1, Math.ceil(intervals.length * p) - 1)];
      resolve({ durationMs: now - start, callbacks: intervals.length, p50Ms: at(.5), p95Ms: at(.95),
        p99Ms: at(.99), maxMs: intervals.at(-1), visible: !document.hidden });
    }
    requestAnimationFrame(tick);
  }));
}

async function run(channel, site, baseline) {
  const browser = await chromium.launch({ channel });
  const context = await browser.newContext({ viewport, deviceScaleFactor: 1, reducedMotion: 'reduce' });
  const page = await context.newPage();
  const errors = [];
  observeErrors(page, errors);
  const images = [];
  async function image(name, { canvasOnly = false } = {}) {
    if (channel !== 'chrome') return;
    const filename = name + '.jpg';
    const options = { path: join(values.output, filename), type: 'jpeg', quality: 90 };
    if (canvasOnly) await page.locator('#world').screenshot({ ...options, style: comparisonStyle });
    else await page.screenshot(options);
    images.push(filename);
  }
  try {
    const matches = [];
    for (const [width, height] of [[1250, 1000], [1920, 1080]]) {
      const frame = width === 1250 ? '&frame=painting' : '';
      await open(page, site, frame);
      assert.equal(await page.evaluate(() => typeof window.__skyReview), 'undefined');
      await setting(page).click();
      assert.equal(await page.locator('#qingming-review').isVisible(), false);
      assert.equal(await page.locator('#environment-motion').isChecked(), false);
      await setting(page).click();
      const ordinary = await canvas(page);
      await image(`ordinary-${width}x${height}`, { canvasOnly: true });
      await open(page, site, frame + '&review=1');
      assertComposition(await state(page), width, height);
      await setting(page).click();
      const options = await page.locator('#qingming-camera option').evaluateAll((nodes) => nodes.map(({ value }) => value));
      assert.deepEqual(options, ['c1', 'c2', 'c3', 'c2-refined']);
      assert.equal(await page.locator('#qingming-camera').inputValue(), 'c2-refined');
      await page.locator('#qingming-camera').selectOption('c2');
      await page.locator('#qingming-camera').selectOption('c2-refined');
      await setting(page).click();
      const reference = await state(page);
      const explicit = await canvas(page);
      if (width === 1920) await image('review-explicit-1920x1080', { canvasOnly: true });
      // Recreate the historical shells for the historical pixel check.
      // Keep the current market in both ordinary and explicit captures above.
      let comparable=ordinary,exteriors=ordinary;
      if(site.root&&!values['city-baseline']){
        if(marketBaseline){
          assert.equal(reference.market.density,'B');
          // The 12B.2 reference predates the market. Isolate just these new
          // groups for this historical frame, including the two boat children.
          const hidden=await page.evaluate(async()=>{
            const {Scene}=await import(new URL('vendor/three/three.module.js',location.href).href);
            const before=Scene.prototype.onBeforeRender;
            return new Promise((resolve,reject)=>{
              const timeout=setTimeout(()=>reject(Error('Missing market groups')),5000);
              Scene.prototype.onBeforeRender=function(...args){
                before.call(this,...args);
                if(!this.getObjectByName('R2b · cargo'))return;
                clearTimeout(timeout);
                Scene.prototype.onBeforeRender=before;
                const roots=[];
                this.traverse(node=>{
                  if(node.isGroup&&node.name.startsWith('R2b · '))roots.push(node);
                });
                for(const root of roots)root.visible=false;
                resolve({sectors:roots.length,batches:roots.reduce((n,g)=>n+g.children.length,0)});
              };
            });
          });
          assert.equal(hidden.sectors,reference.market.sectors);
          assert.equal(hidden.batches,reference.market.batches);
          await settle(page);
          exteriors=await canvas(page);
        }

        await page.evaluate(()=>{
          const api=window.__skyReview;
          api.setBuildingPolicy('auto');
          for(const [id,p] of Object.entries(api.state().buildings.placements))
            api.setBuildingMode(id,p.levels?'proxy':'lod0');
        });
        await page.waitForFunction(()=>{
          const b=window.__skyReview.state().buildings;
          return b.settled && b.activeCount===34 && Object.values(b.placements)
            .every(p=>p.levels?p.proxyVisible:p.activeLod===0);
        });
        await settle(page);
        const control=await state(page);
        assert.deepEqual(control.pose,reference.pose);
        assert.deepEqual(control.prototype,reference.prototype);
        comparable=await canvas(page);
      }
      await open(page, baseline, frame + '&review=1');
      await page.evaluate(() => window.__skyReview.setPrototype({ camera: 'c2-refined' }));
      await settle(page);
      const historical = await state(page);
      assert.deepEqual(historical.pose, reference.pose);
      if(values['city-baseline']){
        assert.equal(historical.market.density,'B');
        if(values['garden-baseline']){
          assert.equal(historical.garden,undefined);
          assert.deepEqual(reference.waterfront,historical.waterfront);
          assert.equal(reference.city.dynamic,6);
          assert.equal(reference.garden.static,84);
          assert.equal(reference.garden.semi,7);
        }else if(values['waterfront-baseline']){
          assert.equal(historical.waterfront,undefined);
          assert.equal(historical.city.dynamic,6);
          assert.equal(reference.city.dynamic,6);
          assert.equal(reference.waterfront.static,108);
        }else assert.equal(historical.city,undefined);
        assert.equal(reference.market.density,'B');
        assert(reference.city.static>0);
      }
      const ordinaryToExplicit = await pixelDifference(page, ordinary, explicit);
      const previous=await canvas(page);
      const ordinaryToReviewed = await pixelDifference(page, ordinary, previous);
      const shellsToReviewed = await pixelDifference(page, comparable, previous);
      if(values['city-baseline']){
        assert(ordinaryToReviewed.meanRgb<.1 && ordinaryToReviewed.changedPixels<width*height*.05);
      }
      // Historical mode keeps its original full-frame check. The separate
      // market comparison uses the unmodified, accepted PR #22 extraction.
      let marketDelta=null,backgroundDelta=null,exteriorDelta=ordinaryToReviewed;
      if(marketBaseline){
        await open(page,marketBaseline,frame+'&review=1');
        const prior=await state(page);
        assertComposition(prior,width,height);
        assert.deepEqual(prior.pose,reference.pose);
        assert.equal(prior.market,undefined);
        const priorImage=await canvas(page);
        marketDelta=await pixelDifference(page,ordinary,priorImage);
        backgroundDelta=await pixelDifference(page,exteriors,priorImage);
        exteriorDelta=await pixelDifference(page,exteriors,previous);
        assert(backgroundDelta.meanRgb<.1);
      }
      console.log({width,ordinaryToExplicit,ordinaryToReviewed,shellsToReviewed,backgroundDelta,marketDelta,exteriorDelta});
      assert(ordinaryToExplicit.meanRgb < .1 && shellsToReviewed.meanRgb < .1,
        'Ordinary and explicit must agree, as must the reviewed and restored historical shells.');
      if(site.root&&!values['city-baseline']){
        // Bound the two independent changes at the original threshold apiece.
        // Keep the aggregate delta in the report for comparison with 12B.2.
        for(const delta of [exteriorDelta,marketDelta].filter(Boolean)){
          assert(delta.changedPixels>0 && delta.changedPixels<width*height*.05);
        }
      }
      matches.push({ width, height, pose: reference.pose, support: reference.support.supportId, settings: reference.prototype,
        ordinaryToExplicit, ordinaryToReviewed, shellsToReviewed, backgroundDelta, exteriorDelta, marketDelta });
    }

    await open(page, site);
    const opening = await canvas(page);
    const callbackTiming = await ordinaryTiming(page);
    assert(callbackTiming.visible && callbackTiming.callbacks > 60 && callbackTiming.p95Ms < 100);
    await page.locator('#world').focus();
    await page.keyboard.down('w');
    try { await page.waitForTimeout(1200); } finally { await page.keyboard.up('w'); }
    const departure = await pixelDifference(page, opening, await canvas(page));
    assert(departure.meanRgb > 1);
    await image('ordinary-walking');
    await page.locator('#restore').click();
    assert((await pixelDifference(page, opening, await canvas(page))).meanRgb < .1);
    await page.locator('#clean').click();
    assert(await page.locator('#show-controls').isVisible());
    assert(!(await page.locator('#restore').isVisible()));
    await image('ordinary-clean-view');
    await page.locator('#show-controls').click();
    await setting(page).click();
    await page.locator('#environment-motion').check();
    await setting(page).click();
    await page.waitForTimeout(1200);
    const motion = await pixelDifference(page, opening, await canvas(page));
    assert(motion.meanRgb > .1);
    await image('ordinary-motion-enabled');
    await open(page, site, '&quality=low');
    await setting(page).click();
    assert.equal(await page.locator('#quality').inputValue(), 'low');
    await page.locator('#diagnostics-toggle').check();
    await setting(page).click();
    await page.waitForFunction(() => document.getElementById('diagnostics').textContent.includes('River A · 0 reflection passes'));
    await image('ordinary-low-water-a');

    await open(page, site, '&review=1');
    const canonical = await state(page);
    assertComposition(canonical, viewport.width, viewport.height);
    const refined = await canvas(page);
    // Hold the pose constant so this comparison exercises scenery and porter, not viewpoint framing.
    await page.evaluate((pose) => {
      window.__skyReview.setPrototype({ camera: 'c2' });
      window.__skyReview.setGroundedPose({ ...pose, supportId: 'near-bank' });
    }, canonical.pose);
    await settle(page);
    const withoutRefinement = await pixelDifference(page, refined, await canvas(page));
    assert(withoutRefinement.meanRgb > .02);
    await setting(page).click();
    await page.getByRole('button', { name: 'Reset comparison', exact: true }).click();
    await setting(page).click();
    await settle(page);
    assertComposition(await state(page), viewport.width, viewport.height);
    const reset = await pixelDifference(page, refined, await canvas(page));
    assert(reset.meanRgb < .1);
    const warmed = await state(page);
    for (let repeat = 0; repeat < 6; repeat += 1) {
      await page.locator('#restore').click();
      await settle(page);
    }
    const afterReturns = await state(page);
    assert.deepEqual(afterReturns.allocations, warmed.allocations);
    assert.equal(afterReturns.drawCalls, warmed.drawCalls);
    assert.equal(afterReturns.triangles, warmed.triangles);
    assert.deepEqual(afterReturns.pose, canonical.pose);
    const reviewTiming = await page.evaluate(() => window.__skyReview.measure(5000));
    assert(reviewTiming.samples > 60 && reviewTiming.p95Ms < 100 && !reviewTiming.contextLost);
    assert.deepEqual(errors, []);
    return { channel, version: browser.version(), headless: true, viewport, matches, images, departure, motion,
      sceneryAndPorterAtSamePose: withoutRefinement, reset, repeatedReturns: 6,
      afterReturns: { allocations: afterReturns.allocations, drawCalls: afterReturns.drawCalls, triangles: afterReturns.triangles },
      ordinaryCallbacks: callbackTiming, reviewSubmitted: { gpu: reviewTiming.gpu, durationMs: reviewTiming.durationMs,
        samples: reviewTiming.samples, p50Ms: reviewTiming.medianMs, p95Ms: reviewTiming.p95Ms, p99Ms: reviewTiming.p99Ms,
        maxMs: reviewTiming.timing.submittedIntervals.maxMs, gpuMedianMs: reviewTiming.gpuMedianMs,
        reflectionPasses: reviewTiming.reflectionPassesTotal }, errors };
  } finally {
    await browser.close();
  }
}

await mkdir(values.output, { recursive: true });
const site = await serveSite({ port: 0, root: values.root, mount, quiet: true });
if(ordinaryEntryFiles(values.root).length===62)site.root=values.root;
const baseline = await serveSite({ port: 0, root: values.baseline, mount, quiet: true });
if(values['city-baseline'])baseline.root=values.baseline;
const priorRoot=values['market-baseline'];
const marketBaseline=priorRoot?await serveSite({port:0,root:priorRoot,mount,quiet:true}):null;
if(marketBaseline)marketBaseline.root=priorRoot;
try {
  for (const channel of values.browser ? [values.browser] : ['chrome', 'msedge']) {
    const report = await run(channel, site, baseline);
    await writeFile(join(values.output, channel + '-refinement.json'), JSON.stringify(report, null, 2) + '\n');
    console.log(channel, report.version, 'accepted composition and performance sanity passed');
  }
} finally {
  await Promise.all([site, baseline, marketBaseline].filter(Boolean).map(({ server }) => new Promise((close) => server.close(close))));
}
