// Run against the isolated static build. No modifications to the site or assignments.
import assert from 'node:assert/strict';
import {mkdir, writeFile} from 'node:fs/promises';
import {chromium} from 'playwright-core';
import {serveSite} from '../scripts/serve.mjs';
import {demoAssignments} from '../src/education/demo.js';
import {ordinaryEntryFiles} from './landmark-paths.mjs';

const args=process.argv.slice(2);
const remaining=args[0]==='--remaining';
const count=remaining?56:34;
const final=remaining||args[0]==='--final';
if (final) args.shift();
const folder=final?'final':'fixed-lod-study';
const root=remaining?'.review-output/phase-12c3a/verification/static':'.review-output/phase-12c2/'+folder+'/verification/static';
const output=remaining?'docs/evidence/phase-12c3a':'docs/evidence/phase-12c2/'+folder;
const counts=[103460,36196,13930,9270].map(n=>remaining?n+72440:n);
const frames=page=>page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))));
const state=page=>page.evaluate(()=>window.__skyReview.state());
const policy='#qingming-building-policy', individual='#qingming-building-lod';
async function settle(page,mode) {
  await frames(page);
  await page.waitForFunction(mode=>{
    const s=window.__skyReview.state();
    return !s.landmarks.pending && s.buildings.selected===mode && s.buildings.settled;
  },mode,{timeout:20000});
  await frames(page);
  const b=(await state(page)).buildings;
  assert.equal(b.ready,count);
  if(remaining){
    assert(b.theaterReady && b.singleReady===22 && b.ordinaryReady===55);
    assert.equal(Object.values(b.placements).filter(p=>p.levels).length,22);
    for(const [id,p] of Object.entries(b.placements))if(p.levels){
      assert.equal(p.activeLod,0);
      assert.deepEqual(b.cache.keys.filter(k=>k.startsWith(id+'-lod')),[id+'-lod0']);
    }
  }
  assert(b.peak<=2 && !b.pending && !b.busy && !b.far.error);
  assert.deepEqual(b.errors,[]);
  for (const p of Object.values(b.placements)) {
    assert.equal(Number(p.proxyVisible)+p.visibleModels,1);
    assert.equal(p.activeLod,p.desiredLod);
    if(mode!=='auto') assert.equal(p.activeLod,p.levels?0:Number(mode.at(-1)));
  }
  if (mode!=='auto') {
    assert.equal(b.activeCount,count);
    assert.equal(b.triangles,counts[mode.at(-1)]);
    assert(b.inCells<count && b.inCells>0);
  }
  return b;
}
async function run(channel) {
  const site=await serveSite({root,port:0,mount:'/study/sub/',quiet:true});
  const browser=await chromium.launch({channel});
  const base=site.url+'?painting=qingming-riverside&environment-motion=off';
  const report={channel,version:browser.version(),modes:[],errors:[]};
  const open=async()=>{
    const page=await browser.newPage({viewport:{width:1440,height:900}});
    page.on('pageerror',e=>report.errors.push(e.message));
    page.on('console',m=>{if (m.type()==='error' && !m.text().includes('404')) report.errors.push(m.text());});
    return page;
  };
  try {
    const page=await open();
    await page.goto(base+'&building-lod='+(final?'lod3':'lod0'));
    // An idle network can occur between the two-worker queue's waves.
    if(final) await page.waitForFunction(n=>performance.getEntriesByType('resource')
      .filter(r=>r.name.includes('/ordinary/')).length>=n,count+6);
    await page.waitForLoadState('networkidle');
    assert.equal(await page.locator(policy).count(),0);
    assert.equal(await page.evaluate(()=>typeof window.__skyReview),'undefined');
    report.production=await page.evaluate(()=>performance.getEntriesByType('resource')
      .map(r=>r.name).filter(s=>s.includes('/ordinary/') || s.endsWith('building-far.bin')).map(s=>s.split('/').at(-1)));
    const expected=final?ordinaryEntryFiles(root).map(f=>f.split('/').at(-1)):['building-far.bin'];
    assert.deepEqual(report.production.slice().sort(),expected);
    page.on('response',r=>{if(r.url().includes('/ordinary/') && !r.ok() && r.status()!==304)report.errors.push(r.url());});
    await page.goto(base+'&review=1&building-lod=invalid');
    await page.locator('#stage[data-ready=true]').waitFor();
    await settle(page,final?'lod0':'auto');
    const settings=page.locator('#settings > summary');
    await settings.click();
    assert.deepEqual(await page.locator(policy+' option').allTextContents(),
      ['Automatic','Fixed LOD0','Fixed LOD1','Fixed LOD2','Fixed LOD3']);
    if(final){
      assert.equal(await page.inputValue(policy),'lod0');
      assert(await page.isDisabled(individual));
      await page.selectOption(policy,'auto');
      await settle(page,'auto');
      await page.waitForFunction(()=>!document.getElementById('qingming-building-lod').disabled);
    }
    await page.selectOption(individual,'lod1');
    const override=await settle(page,'auto');
    assert(Object.values(override.placements).some(p=>p.mode==='lod1' && p.activeLod===1));
    if(remaining){
      await page.selectOption('#qingming-building-id','rainbow-far-east-10');
      await page.selectOption(individual,'lod3');
      const mixed=await settle(page,'auto');
      assert.equal(mixed.placements['rainbow-far-east-10'].mode,'lod3');
    }
    for (const mode of ['lod0','lod3','lod2','lod1','lod0','auto']) {
      await page.selectOption(policy,mode);
      const b=await settle(page,mode);
      assert(Object.values(b.placements).every(p=>p.mode==='auto'));
      assert.equal(await page.isDisabled(individual),mode!=='auto');
      if (mode==='auto') assert(Object.values(b.placements).some(p=>p.proxyVisible));
      else await page.waitForFunction(n=>document.querySelector('#qingming-building-progress').textContent.includes(n+'/'+n+' ready'),count);
      if(remaining && mode!=='lod0')await page.waitForFunction(()=>document.querySelector('#qingming-building-progress').textContent.includes('22/22 LOD0 only'));
      report.modes.push({mode,active:b.activeCount,inCells:b.inCells,batches:b.batches,triangles:b.triangles,
        started:b.started,peak:b.peak,textures:b.cache.uniqueTextures,refs:b.cache.refs,ready:b.ready});
      assert.equal(b.cache.uniqueTextures,6);
      assert.equal(b.started,b.cache.refs);
    }
    assert.equal(report.modes.at(-1).started,remaining?124:102);
    await page.selectOption(policy,'lod0');
    await settle(page,'lod0');
    await page.locator('#diagnostics-toggle').check();
    await page.waitForFunction(()=>document.getElementById('diagnostics').textContent.includes('Fixed LOD0'));
    await page.waitForTimeout(750); // Capture a complete live GPU-query window.
    report.diagnostics=await page.locator('#diagnostics').innerText();
    assert(report.diagnostics.includes('GPU') && report.diagnostics.includes('in frustum'));
    await page.locator(policy).scrollIntoViewIfNeeded();
    if (channel==='chrome') await page.screenshot({path:output+'/settings.jpg',quality:91});
    await page.locator('#diagnostics-toggle').uncheck();
    await settings.click();
    assert(await page.locator('#diagnostics').isHidden());
    await page.click('#learning > summary');
    await page.click('#learning-demo > summary');
    await page.click('[data-demo="five"]');
    await page.waitForFunction(()=>window.__skyReview.state().learning.activeIds.length===5);
    await page.click('#learning > summary');
    await page.evaluate(()=>window.__skyReview.setGroundedPose({position:[172,0,-24],supportId:'city-bank',yaw:-Math.PI/2,pitch:0}));
    await page.locator('#world').focus();
    await page.keyboard.down('w');
    await page.waitForFunction(()=>window.__skyReview.state().pose.position[0]>=176.9);
    await page.keyboard.up('w');
    await page.waitForFunction(()=>{
      const s=window.__skyReview.state();
      return s.cameraMode==='WALKING_VIEW' && s.markers.nearestId==='Q03';
    });
    await page.keyboard.press('x');
    const answer=demoAssignments.five.questions.find(q=>q.id==='Q03').correctOptions[0];
    await page.locator('#question-options input[value="'+answer+'"]').check();
    await page.click('#question-submit');
    await page.click('#question-close');
    await page.click('#restore');
    await settle(page,'lod0');
    const restored=await state(page);
    assert.equal(restored.cameraMode,'PAINTING_VIEW');
    assert.equal(restored.fov,50);
    assert.deepEqual(restored.learning.passedIds,['Q03']);
    report.afterReturn={pose:restored.pose,policy:restored.buildings.selected,passed:restored.learning.passedIds};
    await page.evaluate(()=>window.addEventListener('pagehide',()=>{
      const b=window.__skyReview.buildingReport(),c=b.cache;
      sessionStorage.setItem('released',JSON.stringify({images:c.uniqueImages,refs:c.refs,batches:b.batches,
        keys:c.keys.length,bytes:b.far.sourceBytes+c.sourceBytes+c.mergedBytes+c.instanceBytes+c.recentBytes}));
    },{once:true}));
    await page.click('#painting-selection');
    await page.click('[data-painting-id="starry-night"]');
    await page.waitForURL(u=>u.searchParams.get('painting')==='starry-night');
    await page.locator('#stage[data-ready=true]').waitFor();
    report.stopped=await page.evaluate(()=>JSON.parse(sessionStorage.getItem('released')));
    assert(Object.values(report.stopped).every(x=>x===0));
    await page.close();

    const bad=await open();
    const gate=Promise.withResolvers(), release=Promise.withResolvers();
    await bad.route('**/ordinary/city-shop-189-lod0.glb',async route=>{
      gate.resolve();
      await release.promise;
      await route.fulfill({status:404,body:'missing'});
    });
    await bad.goto(base+'&review=1&building-lod=lod3');
    await bad.locator('#stage[data-ready=true]').waitFor();
    const far=await settle(bad,'lod3');
    assert.equal(far.started,remaining?22:0);
    await bad.evaluate(()=>window.__skyReview.setBuildingPolicy('lod0'));
    await Promise.race([gate.promise,bad.waitForTimeout(15000).then(()=>{throw Error('Missing delay probe');})]);
    await frames(bad);
    report.held=(await state(bad)).buildings.placements['city-shop-189'];
    assert.equal(report.held.activeLod,3);
    assert(!report.held.proxyVisible);
    release.resolve();
    await bad.waitForFunction(n=>{
      const b=window.__skyReview.state().buildings;
      return !b.pending && !b.busy && b.ready===n-1 && !!document.querySelector('#qingming-building-errors').textContent;
    },count);
    const failed=(await state(bad)).buildings;
    assert(!failed.settled && failed.placements['city-shop-189'].proxyVisible);
    assert.equal(failed.errors.length,1);
    report.failure={ready:failed.ready,error:failed.errors[0],message:await bad.locator('#qingming-building-errors').textContent()};
    await bad.close();
    if(remaining){
      const damaged=await open();
      await damaged.route('**/ordinary/grain-normal.png',r=>r.fulfill({status:404,body:'missing'}));
      await damaged.goto(base+'&review=1');
      await damaged.locator('#stage[data-ready=true]').waitFor();
      await damaged.waitForFunction(n=>{
        const b=window.__skyReview.state().buildings;
        return !b.pending && !b.busy && b.errors.length===n;
      },count);
      const b=(await state(damaged)).buildings;
      assert(!b.settled && !b.ready && !b.cache.refs && !b.cache.uniqueImages);
      assert(Object.values(b.placements).every(p=>p.proxyVisible && p.visibleModels===0));
      report.textureFailure={errors:b.errors.length,proxies:count,leases:b.cache.refs,images:b.cache.uniqueImages};
      await damaged.close();
    }
    assert.deepEqual(report.errors,[]);
    report.passed=true;
    console.log(channel,'policies, override reset, diagnostics, Q03, return, disposal and fallback passed');
  } finally {
    await writeFile(output+'/controls-'+channel+'.json',JSON.stringify(report,null,2)+'\n');
    await browser.close();
    site.server.close();
  }
}
await mkdir(output,{recursive:true});
for (const channel of args.length?args:['chrome','msedge']) await run(channel);
