// Offline diagnostics on a verified extraction. No changes to the delivered site.
import {inspect} from './visible-actors.mjs';
import assert from 'node:assert/strict';
import { mkdir,writeFile } from 'node:fs/promises';
import { chromium } from 'playwright-core';
import { serveSite } from '../scripts/serve.mjs';
import { regionalTracks,regions } from '../src/worlds/qingming-riverside/handscroll-layout.js';

const root=process.argv[2]??'.review-output/phase-12c3a/verification/static';
const dir='.review-output/phase-12c4a/population';
const viewport={width:1920,height:1080};
const east=-Math.PI/2;
const cases=[
  ['C2'],['stage',-168,32,Math.PI],['theater-road',-182,24,east],
  ['landing',-134,20,east],['near-market',-14,23.4,-.68],['deck',0,0,-.4],
  ['far-market',0,-22,-1.35],['gate',85,-24,east],['street',151,-24,east],
  ['side-lane',151,-40,east],['timber',320,0,Math.PI],['waterfront',337,24,Math.PI],
  ['garden',386,24,east],['pool',439,42,Math.PI]
];
const site=await serveSite({root,port:0,mount:'/baseline/site/',quiet:true});
const browser=await chromium.launch({channel:'chrome'});
const page=await browser.newPage({viewport,deviceScaleFactor:1});
const wait=()=>page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))));
const report={root,viewport,dpr:1,browser:browser.version(),utc:new Date().toISOString(),runs:[],errors:[]};
page.on('pageerror',e=>report.errors.push(e.message));

try{
  await mkdir(dir,{recursive:true});
  await page.goto(site.url+'?painting=qingming-riverside&review=1&environment-motion=off');
  await page.locator('#stage[data-ready=true]').waitFor();
  await page.waitForFunction(()=>window.__skyReview.state().buildings.settled);
  const s=await page.evaluate(()=>window.__skyReview.state());
  const pop=s.population;
  assert.equal(pop.density,'medium');
  assert.equal(pop.technique,'batched');
  assert.equal(pop.count+pop.configuredRegional,117);
  report.gpu=s.gpu;
  report.allocations={geometry:pop.geometryBytes,instances:pop.instanceBytes,buckets:pop.batchCount};
  report.configured=Object.fromEntries(regions.map(({id})=>[id,id==='R2b'?pop.count:
    regionalTracks.filter(t=>t.region===id).reduce((n,t)=>n+t.count,0)]));
  for(const quality of ['review','low'])for(const [name,x,z,yaw] of cases){
    await page.evaluate(({name,x,z,yaw,quality})=>{
      const r=window.__skyReview,q=document.getElementById('quality');
      if(q.value!==quality){q.value=quality;q.dispatchEvent(new Event('change'));}
      r.setTime(6);
      if(name==='C2')document.getElementById('restore').click();
      else r.setGroundedPose({position:[x,0,z],yaw,pitch:-.03});
    },{name,x,z,yaw,quality});
    await wait();
    await page.waitForFunction(()=>!window.__skyReview.state().landmarks.pending);
    await wait();
    const frame=await page.evaluate(inspect);
    assert(frame.depthVisible<=frame.admitted);
    const {pose,fov,support}=await page.evaluate(()=>window.__skyReview.state());
    await page.evaluate(()=>window.__skyReview.setEnvironmentMotion(true));
    await wait();
    const m=await page.evaluate(()=>window.__skyReview.measure(1100,{gpu:false}));
    assert(m.prototype.motion && !m.contextLost && !m.timing.hiddenCallbacks);
    const timing=m.timing.actorUpdate;
    const row={quality,name,pose,fov,support:support.supportId,...frame,timing};
    report.runs.push(row);
    console.log(quality,name,frame.admitted,frame.depthVisible,frame.draws.calls,frame.draws.triangles,timing.p50Ms,timing.p95Ms);
  }
  assert.deepEqual(report.errors,[]);
  report.passed=true;
} finally {
  await writeFile(dir+'/probe.json',JSON.stringify(report,null,2)+'\n');
  await browser.close();
  site.server.close();
}
