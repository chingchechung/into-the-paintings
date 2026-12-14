// Input-driven comparative walks. Each pose is an entry to one path.
// From that point the existing keyboard controller moves the camera.
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {chromium} from 'playwright-core';
import {serveSite} from '../scripts/serve.mjs';
import {buildings} from '../src/worlds/qingming-riverside/modular-building-registry.js';
import {bands} from '../src/worlds/qingming-riverside/modular-building-policy.js';

const [label='baseline',channel='chrome',only] = process.argv.slice(2);
const phase = '.review-output/phase-12c2', work = phase+'/refinement';
const final = label==='final', baseline = label==='baseline';
const root = baseline ? phase+'/verification/static' : final ? work+'/verification/static' : work+'/'+label;
const dest = 'docs/evidence/phase-12c2/refinement/walks/'+label+'-'+channel;
const viewport = {width:1280,height:720};
const paths = [
  ['riverside',-172,24,-160,24,'west-quay-store'],
  ['bridgeward',-123,24,-111,24,'bridgeward-shop-row'],
  ['street-east',138,-24,151,-24,'city-shop-189'],
  ['street-west',240,-24,228,-24,'city-shop-189'],
  ['junction',142,-40,155,-40,'city-domed-pavilion'],
  ['working',252,-24,265,-24,'working-bank-shop'],
  ...(only==='continuous'?[['continuous',130,-24,207,-24,'city-shop-189']]:[]),
  ['across',-113,22,-113,10,'far-bank-outlying-shops'],
];
const stats = values=>{
  const a = values.sort((x,y)=>x-y);
  return {n:a.length,p50:a[Math.floor(.5*a.length)],p95:a[Math.floor(.95*a.length)],max:a.at(-1),
    over50:a.filter(x=>x>50).length,over100:a.filter(x=>x>100).length,over250:a.filter(x=>x>250).length};
};
const tick = page=>page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))));
async function settle(page) {
  await tick(page);
  await page.waitForFunction(()=>{
    const {buildings:b,landmarks:l} = window.__skyReview.state();
    return !b.pending && !b.busy && !l.pending;
  },null,{timeout:12000});
  await tick(page);
}
const ownerCells = Object.fromEntries(buildings.map(p=>[p.id,p.cell]));
const positions = Object.fromEntries(buildings.map(p=>[p.id,p.pivot]));
const server = await serveSite({root,port:0,mount:'/walk/painting/',quiet:true});
const browser = await chromium.launch({channel});
const errors = [];
await mkdir(dest,{recursive:true});
async function run([name,x,z,tx,tz,id]) {
  const page = await browser.newPage({viewport,deviceScaleFactor:1});
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error') errors.push(m.text());});
  const entry = {name,label,channel,version:browser.version(),viewport,id,x,z,tx,tz,legs:[]};
  await page.addInitScript(()=>performance.setResourceTimingBufferSize(2000));
  await page.goto(server.url+'?painting=qingming-riverside&review=1&environment-motion=off');
  await page.locator('#stage[data-bridge-state="ready"][data-ready="true"]').waitFor({timeout:12000});
  await page.evaluate(({x,z,tx,tz})=>{
    const api = window.__skyReview;
    api.setCapture(true);
    api.setTime(6);
    api.setGroundedPose({position:[x,2.86,z],yaw:Math.atan2(x-tx,z-tz),pitch:0});
  },{x,z,tx,tz});
  await settle(page).catch(async error=>{
    console.log(errors.slice(0,4),await page.evaluate(()=>{
      const b=window.__skyReview.state().buildings;
      return {pending:b.pending,far:b.far,busy:b.busy,errors:b.errors,
        waiting:Object.entries(b.placements).filter(([,p])=>p.desiredLod!==p.activeLod).slice(0,4)};
    }));
    throw error;
  });
  await page.locator('#world').focus();
  const duration = Math.hypot(tx-x,tz-z);
  const cold = (baseline || final) && channel==='chrome';
  for (const [leg,fast,back,quality] of [
    ['approach',false,false,'review'],['retreat',false,true,'review'],
    ['shift',true,false,'review'],['low',true,true,'low'],
  ]) {
    await page.locator('#quality').evaluate((el,q)=>{el.value=q;el.dispatchEvent(new Event('change'));},quality);
    await settle(page);
    const outer = bands(buildings.find(p=>p.id===id))[2];
    const snap = name!=='continuous' && leg==='approach' && channel==='chrome' && (cold || ['across','riverside','junction'].includes(name));
    const key = back?'s':'w';
    if (fast) await page.keyboard.down('Shift');
    await page.keyboard.down(key);
    // No framebuffer readback on the extended street traverse. Measure
    // submitted times separately from the callback-level residency trace.
    const measurement = name==='continuous' ? page.evaluate(async ms=>{
      const m=await window.__skyReview.measure(ms,{raw:true});
      const {timing,durationMs,gpuSamples,gpuMedianMs,gpuP95Ms,gpuDisjoint,walkingSamples}=m;
      return {timing,durationMs,gpuSamples,gpuMedianMs,gpuP95Ms,gpuDisjoint,walkingSamples};
    },fast?12000:18500) : null;
    const r = await page.evaluate(({x,z,tx,tz,id,back,duration,positions,snap,outer,final,ownerCells})=>new Promise((resolve,reject)=>{
      const api=window.__skyReview, t0=performance.now();
      const frames=[], changes=[], pictures=[], seam=[], previous={}, start=api.buildingReport();
      let oldTime, crossed=0;
      const [u,,v]=positions[id];
      function step(at) {
        const s=api.state(), b=s.buildings;
        const [a,,c]=s.pose.position, progress=((a-x)*(tx-x)+(c-z)*(tz-z))/duration;
        if(s.contextLost || b.errors.length || !s.support.supportId) return reject(Error(JSON.stringify([s.support,b.errors])));
        const dist=Math.hypot(a-u,c-v);
        const line=[at,a,c,b.batches,b.triangles,b.cache.mergedBytes,b.cache.sourceBytes,b.busy,s.drawCalls,s.triangles];
        if(oldTime!==at) frames.push(line);
        oldTime=at;
        for(const [host,p] of Object.entries(b.placements)){
          if(Number(p.proxyVisible)+p.visibleModels!==1) return reject(Error('Overlap '+host));
          if (p.reflective!==(!p.proxyVisible && s.handscroll.reflectiveCells.includes(ownerCells[host])))
            return reject(Error('Reflection mismatch '+host));
          const [px,,pz]=positions[host];
          const d=Math.hypot(a-px,c-pz);
          const repr=[p.desiredLod,p.activeLod,p.status,p.reflective];
          if(previous[host]!==String(repr)){
            if(previous[host]!==undefined || d<166) changes.push({at,host,d,desired:p.desiredLod,active:p.activeLod,
              status:p.status,reflective:p.reflective});
            previous[host]=String(repr);
          }
        }
        // Read consecutive rendered frames around the original 44 m seam.
        if(snap && dist<44.30 && crossed<8) {
          pictures.push({at,d:dist,level:b.placements[id].activeLod,
            image:document.getElementById('world').toDataURL('image/jpeg',.9).split(',')[1]});
          crossed++;
        }
        if(snap && final && dist<outer+.24 && dist>outer-.65 && seam.length<8) {
          seam.push({at,d:dist,level:b.placements[id].activeLod,
            image:document.getElementById('world').toDataURL('image/jpeg',.9).split(',')[1]});
        }
        if(back ? progress<.27 : progress>duration-.27){
          return resolve({frames,changes,pictures,seam,t0,at,water:s.river.actualMode,quality:s.quality,position:s.pose.position,
            initialKeys:start.cache.keys.length,finalKeys:b.cache.keys.length});
        }
        if(performance.now()-t0>Math.max(8500,duration*550)) return reject(Error(JSON.stringify({id,a,c,progress,back})));
        requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    }),{x,z,tx,tz,id,back,duration,positions,snap,outer,final,ownerCells});
    await page.keyboard.up(key);
    if (measurement) {
      r.measurement=await measurement;
      assert(r.measurement.walkingSamples>100 && !r.measurement.timing.hiddenCallbacks);
    }
    if(fast) await page.keyboard.up('Shift');
    await settle(page);
    assert.equal(r.water,quality==='low'?'a':'b');
    if(snap) assert.equal(r.pictures.length,8);
    for(const group of ['pictures','seam']) for(const [index,pic] of r[group].entries()) {
      const data = Buffer.from(pic.image,'base64');
      assert(data.length>8000,'Unavailable framebuffer '+name+' '+data.length);
      pic.file=name+(group==='seam'?'-seam-':'-')+index+'.jpg';
      await writeFile(dest+'/'+pic.file,data);
      delete pic.image;
    }
    const intervals = r.frames.slice(1).map(([t],i)=>t-r.frames[i][0]);
    r.intervals = stats(intervals);
    r.leg = leg;
    r.fast = fast;
    r.key = key;
    entry.legs.push(r);
  }
  await page.evaluate(()=>{
    const api=window.__skyReview;
    api.orient(api.state().pose.yaw+Math.PI,0);
  });
  await settle(page);
  entry.turn = await page.evaluate(()=>{
    const {pose,buildings:b}=window.__skyReview.state();
    return {pose,active:Object.values(b.placements).filter(p=>!p.proxyVisible).length,errors:b.errors};
  });
  await page.evaluate(()=>{window.__skyReview.setCapture(false);});
  await page.click('#restore');
  await settle(page);
  const result = await page.evaluate(()=>{
    const s=window.__skyReview.state(), b=window.__skyReview.buildingReport();
    const files=performance.getEntriesByType('resource').filter(x=>x.name.includes('/ordinary/') || x.name.includes('building-far'))
      .map(x=>({file:x.name.split('/').at(-1),start:x.startTime,end:x.responseEnd,bytes:x.encodedBodySize}));
    return {files,far:b.far,loads:b.loads,migrations:b.migrations,callbacks:b.callbacks,cache:b.cache,errors:b.errors,
      restored:{pose:s.pose,mode:s.cameraMode,fov:s.fov,quality:s.quality,draws:s.drawCalls,triangles:s.triangles}};
  });
  if (final || label==='silhouette') assert(result.far.hosts===34 && !result.far.error);
  assert.equal(result.restored.mode,'PAINTING_VIEW');
  assert.equal(result.restored.fov,50);
  assert.deepEqual([...result.errors,...errors],[]);
  assert.equal(new Set(result.files.map(r=>r.file)).size,result.files.length);
  // Persist frame times and positions compactly. All selected / committed changes stay lossless.
  for (const r of entry.legs) r.frames = r.frames.map(f=>f.map(x=>+x.toFixed(4)));
  await writeFile(dest+'/'+name+'.json',JSON.stringify({...entry,...result})+'\n');
  console.log(name,entry.legs.map(r=>r.frames.length),entry.legs[0].pictures.map(p=>p.level??'P').join(''));
  await page.close();
}
try {
  for(const path of paths) if(!only || new RegExp(only).test(path[0])) await run(path);
} finally {await browser.close();server.server.close();}
