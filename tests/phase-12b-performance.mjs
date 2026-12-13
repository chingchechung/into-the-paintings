// Compare complete, independently mounted sites. No GPU switches, cache hacks or scheduler overrides.
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { cpus, release } from 'node:os';
import { join } from 'node:path';
import { chromium } from 'playwright-core';
import { serveSite } from '../scripts/serve.mjs';

const [baseline, candidate, output, channel='chrome', display='headless', focus='30000', other='3000'] = process.argv.slice(2);
assert(baseline && candidate && output && ['headed','headless'].includes(display));
const headless = display === 'headless';
const viewport = {width:1920, height:1080};
const views = [
  ['C2'], ['gate',[94,4.6,-24],[111,6,-24]], ['street',[151,2.86,-24],[180,3,-24]],
  ['timber',[288,9,17],[320,2.8,0]], ['waterfront',[306,4.4,17],[286,2,-5]],
  ['gateway',[376,2.86,24],[395,4,24]], ['pool',[426,8.4,34],[449,2,48]],
  ['palace',[481,9,67],[476,5,49]], ['outlook',[487,4.46,26.2],[458,2.3,56]],
];
const report = {channel, headless, viewport, dpr:1, os:release(), cpu:cpus()[0].model, errors:[], sites:{}};
const tick = page => page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(done)))));
const pick = (obj, keys) => Object.fromEntries(keys.split(' ').map(k=>[k,obj[k]]));
await mkdir(output,{recursive:true});

function summarize(s) {
  const lm = s.landmarks;
  const active = Object.fromEntries(Object.entries(lm?.placements ?? {}).filter(([,p])=>p.activeLod!==null)
    .map(([id,p])=>[id,p.activeLod]));
  const cells = s.handscroll.visibleCells;
  return {
    ...pick(s,'durationMs samples gpuMedianMs gpuP95Ms gpuP99Ms gpuSamples gpuDisjoint cpuSubmitMedianMs drawCallMedian triangleMedian allocations res firstRenderMs pose fov'),
    ...pick(s.timing,'mainDrawsMedian mainTrianglesMedian reflectionDrawsMedian reflectionTrianglesMedian submittedIntervals cpuSubmit hiddenCallbacks overMs'),
    renderer:s.gpu, population:s.population.visibleCount, prototype:s.prototype, water:s.river.actualMode,
    activeCells:cells.length, cells, reflect:s.handscroll.reflectiveCells, bridge:s.bridge.activeLod,
    active, count:Object.keys(active).length, cache:lm?.cache, pending:lm?.pending, started:lm?.started, peak:lm?.peak,
  };
}

async function run(browser, root, id) {
  const site = await serveSite({root,port:0,mount:'/measure/',quiet:true});
  const page = await browser.newPage({viewport,deviceScaleFactor:1});
  const result = report.sites[id] = {trials:[]};
  page.on('pageerror',e=>report.errors.push(e.message));
  page.on('console',e=>{if(e.type()==='error') report.errors.push(e.text());});
  try {
    await page.goto(site.url+'?painting=qingming-riverside&review=1&environment-motion=off');
    await page.locator('#stage[data-ready="true"][data-bridge-state="ready"]').waitFor();
    for(const quality of ['review','low']) {
      if (quality==='low') {
        await page.locator('#restore').click();
        await page.locator('#quality').evaluate(el=>{el.value='low';el.dispatchEvent(new Event('change'));});
      }
      for(const [name,position,target] of views) {
        if(position) await page.evaluate(({position,target})=>{
          const [x,y,z] = target.map((v,i)=>v-position[i]);
          window.__skyReview.setPose({position,yaw:Math.atan2(-x,-z),pitch:Math.atan2(y,Math.hypot(x,z))});
          window.__skyReview.setTime(6);
        },{position,target});
        await tick(page);
        await page.waitForFunction(()=>!window.__skyReview.state().landmarks?.pending);
        await page.locator('#stage[data-bridge-state="ready"]').waitFor();
        await page.waitForTimeout(350);
        const important = ['C2','palace'].includes(name) && quality==='review';
        if(name==='C2' && important) result.startup = await page.evaluate(()=>{
          const s=window.__skyReview.state();
          return {firstRenderMs:s.firstRenderMs, bridge:s.bridge,landmarks:s.landmarks,
            transferBytes:performance.getEntriesByType('resource').reduce((n,r)=>n+r.transferSize,0)};
        });
        for(let repeat=1;repeat<=(important?2:1);repeat++) {
          const ms=Number(important?focus:other);
          const s=await page.evaluate(duration=>window.__skyReview.measure(duration),ms);
          assert(!s.contextLost && s.samples>3 && !s.landmarks?.pending);
          assert.equal(s.quality,quality);
          assert.equal(s.river.actualMode,quality==='low'?'a':'b');
          assert.equal(s.prototype.time,6);
          assert.equal(s.prototype.style,'l2');
          assert.equal(s.prototype.population,'medium');
          assert.equal(s.prototype.technique,'batched');
          if(id==='production') assert(s.landmarks && Object.values(s.landmarks.placements)
            .every(p=>p.assets.every(a=>a.status==='ready')));
          const data = summarize(s);
          if(id==='production') {
            const match=report.sites.control.trials[result.trials.length];
            for(const key of ['res','pose','fov','prototype','cells','water']) assert.deepEqual(data[key],match[key]);
          }
          console.log(id, quality,name,repeat,data.drawCallMedian,data.triangleMedian,s.gpuMedianMs);
          result.trials.push({name,quality,repeat,...data});
        }
      }
    }
    result.final=await page.evaluate(()=>{
      const resources=performance.getEntriesByType('resource');
      const glbs=resources.filter(r=>r.name.endsWith('.glb')).map(r=>({
        path:new URL(r.name).pathname, transfer:r.transferSize,body:r.encodedBodySize, duration:r.duration,
      }));
      return {landmarks:window.__skyReview.state().landmarks,glbs,transferBytes:resources.reduce((n,r)=>n+r.transferSize,0)};
    });
  } finally {
    await page.close();
    await new Promise(done=>site.server.close(done));
  }
}

const browser = await chromium.launch({channel, headless});
try {
  report.version=browser.version();
  const session=await browser.newBrowserCDPSession();
  const {gpu}=await session.send('SystemInfo.getInfo');
  report.devices=gpu.devices;
  await session.detach();
  await run(browser,baseline,'control');
  await run(browser,candidate,'production');
  assert.deepEqual(report.errors,[]);
  await writeFile(join(output,channel+'-'+display+'.json'), JSON.stringify(report,null,2)+'\n');
} finally { await browser.close(); }
