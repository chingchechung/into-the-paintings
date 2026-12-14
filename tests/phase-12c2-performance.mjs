// Matched static sites. Keep the GPU timing intervals free of instrumentation.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { cpus, release } from 'node:os';
import { join } from 'node:path';
import { chromium } from 'playwright-core';
import { serveSite } from '../scripts/serve.mjs';
import { percentile } from '../src/measure.js';

const [display='headless',folder='.review-output/phase-12c2/benchmarks/performance']=process.argv.slice(2);
assert(['smoke','headed','headless','lod'].includes(display));
const lod=display==='lod';
const work='.review-output/phase-12c2/refinement/';
const variants=['prefetch','extended60','extended80','extended100','silhouette'];
const headed=display==='headed', smoke=display==='smoke';
const roots=lod?{baseline:'.review-output/phase-12c2/verification/static',
  ...Object.fromEntries(variants.map(k=>[k,work+k])),production:work+'verification/static'}:{baseline:'.review-output/phase-12b/production/verification/static',
  production:'.review-output/phase-12c2/verification/static'};
const viewport={width:1920,height:1080};
const views=[
  ['C2'],
  ['rural',[-192,2.86,34],[-190.3,3,45]],
  ['river',[-143,2.86,24],[-111,3,25]],
  ['quay',[-121,2.86,27.1],[-121,3.15,33.3]],
  ['bridgeward',[-62.5,2.86,24],[-72.5,3.5,31.5]],
  ['gate',[94,4.6,-24],[111,6,-24]],
  ['street',[151,2.86,-24],[180,3,-24]],
  ['side',[158,2.86,-40],[179,3.6,-38.5]],
  ['reverse',[186,2.86,-24],[155,3.45,-24]],
  ['timber',[288,9,17],[320,2.8,0]],
  ['waterfront',[306,4.4,17],[286,2,-5]],
  ['gateway',[376,2.86,24],[395,4,24]],
  ['pool',[426,8.4,34],[449,2,48]],
  ['palace',[481,9,67],[476,5,49]],
  ['outlook',[487,4.46,26.2],[458,2.3,56]],
  ...(lod?[
    ['approach',[-172,2.86,24],[-160,2.86,24]],
    ['across',[-113,2.86,22],[-113,2.86,10]],
    ['junction',[142,2.86,-40],[155,2.86,-40]],
    ['working',[252,2.86,-24],[265,2.86,-24]],
  ]:[]),
  ['return'],
].filter(([key])=>lod?['C2','approach','across','bridgeward','street','junction','working','return'].includes(key):!headed && !smoke || ['C2','bridgeward','street','river','palace','return'].includes(key));
const report={display,viewport,dpr:1,roots,views,cpu:cpus()[0].model,os:release(),
  startedUTC:new Date().toISOString(),errors:[],snapshots:{},runs:[],comparisons:[]};
const pick=(obj,keys)=>Object.fromEntries(keys.split(' ').map(key=>[key,obj[key]]));
const stats=v=>({n:v.length,p50:percentile(v,.5),p95:percentile(v,.95),p99:percentile(v,.99),max:percentile(v,1)});
const save=()=>writeFile(join(folder,display+'.json'),JSON.stringify(report,null,2)+'\n');
const frames=page=>page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))));
async function verifySnapshot(root,id) {
  const record=lod?'phase-12c2/'+(id==='baseline'?'':'refinement/')+'verification':id==='production'?'phase-12c2/verification':'phase-12b/production';
  const {files,zipSha256}=JSON.parse(await readFile('docs/evidence/'+record+'/runtime-inventory.json'));
  const paths=(await readdir(root,{recursive:true,withFileTypes:true})).filter(e=>e.isFile());
  assert.equal(paths.length,files.length);
  for (const {path,sha256} of files) {
    const bytes=await readFile(join(root,path));
    if (lod && variants.includes(id) && path.endsWith('/visual-prototype.js')) {
      const range=id.startsWith('extended')?Number(id.slice(8)):44;
      const variant='policy:{bands:()=>[18,34,'+range+'],anticipation'+(id==='silhouette'?',loadFar':'')+'}';
      assert.equal(bytes.toString().replace(variant,'policy:{bands,anticipation,loadFar}').replaceAll('\r\n','\n'),
        (await readFile(join(roots.production,path),'utf8')).replaceAll('\r\n','\n'));
      continue;
    }
    if (lod && variants.includes(id) && path.endsWith('.js')) {
      assert.equal(bytes.toString().replaceAll('\r\n','\n'),
        (await readFile(join(roots.production,path),'utf8')).replaceAll('\r\n','\n'),path);
      continue;
    }
    assert.equal(createHash('sha256').update(bytes).digest('hex'),sha256,path);
  }
  report.snapshots[id]={zipSha256,verifiedFiles:paths.length,variant:variants.includes(id)};
}

// For one *additional* frame, observe Three's actual draw counters before and
// after each direct submission. Both sites keep procedural meshes as direct
// cell children. The production builder marks its material buckets as owned
// or borrowed, with an optional instanced stile mesh in the same group.
async function auditFrame() {
  const {Scene,REVISION}=await import(new URL('vendor/three/three.module.js',location.href).href);
  if (REVISION!=='187') throw Error('Unexpected Three.js build');
  const proto=Scene.prototype;
  const before=proto.onBeforeRender,after=proto.onAfterRender;
  const original=['onBeforeRender','onAfterRender'].map(k=>Object.getOwnPropertyDescriptor(proto,k));
  const counts=()=>({total:[0,0],cell:[0,0],ordinary:[0,0],instanced:[0,0]});
  const record={main:counts(),reflection:counts()};
  let restore;
  try {
    return await new Promise((resolve,reject)=>{
      const timeout=setTimeout(()=>reject(Error('No submitted frame for the draw audit')),5000);
      proto.onBeforeRender=function(renderer,...args) {
        before.call(this,renderer,...args);
        if (!this.getObjectByName('Handscroll landscape cells')) return;
        const pass=renderer.getRenderTarget()?record.reflection:record.main;
        const counters=renderer.info.render;
        const submit=renderer.renderBufferDirect;
        restore=()=>{renderer.renderBufferDirect=submit;};
        renderer.renderBufferDirect=function(...a) {
          const draws=counters.calls,triangles=counters.triangles;
          const result=submit.apply(this,a);
          const object=a[4];
          const add=pair=>{pair[0]+=counters.calls-draws;pair[1]+=counters.triangles-triangles;};
          add(pass.total);
          if (object.parent?.parent?.name==='Handscroll landscape cells') add(pass.cell);
          const member=object.isInstancedMesh && object.parent?.children.some(m=>Object.hasOwn(m.userData,'owned'));
          if (member || Object.hasOwn(object.userData,'owned')) add(pass.ordinary);
          if (member) add(pass.instanced);
          return result;
        };
      };
      proto.onAfterRender=function(renderer,...args) {
        after.call(this,renderer,...args);
        if (!restore) return;
        restore();
        restore=null;
        if (!renderer.getRenderTarget()) {
          clearTimeout(timeout);
          resolve(record);
        }
      };
    });
  } finally {
    restore?.();
    ['onBeforeRender','onAfterRender'].forEach((k,i)=>{
      if (original[i]) Object.defineProperty(proto,k,original[i]);
      else delete proto[k];
    });
  }
}

async function settle(page) {
  await frames(page);
  await page.waitForFunction(()=>{
    const {landmarks,buildings}=window.__skyReview.state();
    return !landmarks.pending && !buildings?.pending && !buildings?.busy &&
      document.getElementById('stage').dataset.bridgeState==='ready';
  },null,{timeout:15000});
  await frames(page);
}

function ordinary(b) {
  if (!b) return;
  assert(!b.pending && !b.busy && b.peak<=2);
  assert.deepEqual(b.errors,[]);
  const active={};
  const distribution=b.far?[0,0,0,0]:[0,0,0];
  for (const [id,row] of Object.entries(b.placements)) {
    assert.equal(row.activeLod,row.desiredLod);
    assert.equal(row.visibleModels+Number(row.proxyVisible),1);
    if (row.activeLod!==null) {
      active[id]=row.activeLod;
      distribution[row.activeLod]++;
    }
  }
  const {keys,...cache}=b.cache;
  return {...pick(b,'strategy batches instances triangles started peak hits'),cache,
    far:b.far,keys:keys.length,distribution,active,count:Object.keys(active).length,
    row:b.placements['bridgeward-shop-row']};
}

function metrics(s) {
  assert(!s.contextLost && s.samples>3 && !s.landmarks.pending && !s.timing.hiddenCallbacks);
  assert.deepEqual([s.prototype.style,s.prototype.population,s.prototype.technique,s.prototype.time,s.fov],
    ['l2','medium','batched',6,50]);
  assert.equal(s.river.actualMode,s.quality==='review'?'b':'a');
  assert(Object.values(s.landmarks.placements).every(p=>p.assets.every(a=>a.status==='ready')));
  return {...pick(s,'durationMs samples gpuMedianMs gpuP95Ms gpuP99Ms gpuSamples gpuDisjoint cpuSubmitMedianMs drawCallMedian triangleMedian allocations'),
    ...pick(s.timing,'mainDrawsMedian mainTrianglesMedian reflectionDrawsMedian reflectionTrianglesMedian submittedIntervals cpuSubmit overMs')};
}

function comparison(a,b) {
  const result={name:b.name,quality:b.quality,strategy:b.strategy};
  for (const k of ['name','quality','pose','res','fov','water','prototype','cells','reflect','bridge','landmarks','population'])
    assert.deepEqual(b[k],a[k],b.name+' '+k);
  for (const pass of ['main','reflection']) {
    const prior=a.audit[pass], next=b.audit[pass];
    const delta=(x,y)=>x.map((n,i)=>n-y[i]);
    const displaced=delta(prior.cell,next.cell);
    const net=delta(next.total,prior.total);
    const ordinary=next.ordinary;
    const other=delta(net,delta(ordinary,displaced));
    result[pass]={ordinary,displaced,net,other,instanced:next.instanced};
  }
  return result;
}

async function trial(page,run,quality,pose,strategy='auto') {
  const [name,position,target]=pose;
  const start=await page.evaluate(({position,target,name,strategy})=>{
    const r=window.__skyReview;
    const at=performance.now();
    r.setBuildingStrategy?.(strategy);
    if (position) {
      const [x,y,z]=target.map((v,i)=>v-position[i]);
      r.setPose({position,yaw:Math.atan2(-x,-z),pitch:Math.atan2(y,Math.hypot(x,z))});
    } else if (name==='return') {
      r.setCapture(false);
      document.getElementById('restore').click();
      r.setCapture(true);
    }
    r.setTime(6);
    return at;
  },{position,target,name,strategy});
  await settle(page);
  const ready=await page.evaluate(()=>performance.now());
  const focus=quality==='review' && ['street','river'].includes(name) && strategy==='auto';
  const ms=lod?1150:smoke?520:headed?1500:focus?30000:850;
  const trials=[];
  let s;
  for (let i=0;i<(headed || smoke || lod?1:2);i++) {
    s=await page.evaluate(duration=>window.__skyReview.measure(duration),ms);
    assert.equal(s.quality,quality);
    trials.push(metrics(s));
  }
  const audit=await page.evaluate(auditFrame);
  const b=ordinary(s.buildings);
  assert.equal(b?.strategy,lod || run.id==='production'?strategy:undefined);
  const result={name,quality,strategy,start,ready,readyMs:ready-start,trials,audit,building:b,
    ...pick(s,'gpu res fov pose prototype firstRenderMs firstSubmitMs'),water:s.river.actualMode,
    cells:s.handscroll.visibleCells,reflect:s.handscroll.reflectiveCells,bridge:s.bridge.activeLod,
    population:s.population.visibleCount,
    landmarks:Object.fromEntries(Object.entries(s.landmarks.placements).map(([k,r])=>[k,r.activeLod]))};
  const last=trials.at(-1);
  for (const pass of ['main','reflection']) {
    const counters=[last[pass+'DrawsMedian'],last[pass+'TrianglesMedian']];
    assert.deepEqual(audit[pass].total,counters,name+' '+pass+' submission audit');
    if (b) assert(audit[pass].ordinary[0]<=b.batches && audit[pass].ordinary[1]<=b.triangles);
  }
  if (name==='C2' && quality==='review') {
    run.cold=await page.evaluate(()=>({at:performance.now(),
      ordinary:performance.getEntriesByType('resource').filter(r=>r.name.includes('/ordinary/')).length,
      transfer:performance.getEntriesByType('resource').reduce((n,r)=>n+r.transferSize,0)}));
    run.cold.readyAtMs=ready;
  }
  if (name==='return') {
    const initial=run.views.find(v=>v.name==='C2' && v.quality===quality);
    assert.deepEqual(result.pose,initial.pose);
    if (b) assert(run.views.some(v=>v.name==='bridgeward' && v.building.row.activeLod!==null));
  }
  if (b && ['C2','return'].includes(name)) {
    result.bridgewardRequests=await page.evaluate(()=>performance.getEntriesByType('resource')
      .filter(r=>r.name.includes('/ordinary/bridgeward-shop-row-')).map(r=>r.name.split('/').at(-1)));
    result.bridgewardDistanceM=Math.hypot(s.pose.position[0]+72.5,s.pose.position[2]-31.5);
  }
  if (strategy==='individual') {
    const auto=run.views.at(-1);
    assert.deepEqual(auto.building.active,b.active);
    assert.equal(auto.building.triangles,b.triangles);
    await page.evaluate(()=>window.__skyReview.setBuildingStrategy('auto'));
    await settle(page);
  }
  run.views.push(result);
  if (b) {
    const a=report.runs[0].views.find(v=>v.name===name && v.quality===quality);
    report.comparisons.push(comparison(a,result));
  }
  console.log(display,run.id,quality,name,strategy,last.drawCallMedian,last.triangleMedian,trials.map(t=>t.gpuMedianMs));
  await save();
}

async function runSite(browser,id) {
  const site=await serveSite({root:roots[id],mount:'/measure/',port:0});
  const page=await browser.newPage({viewport,deviceScaleFactor:1});
  const run={id,startedUTC:new Date().toISOString(),views:[]};
  report.runs.push(run);
  page.on('pageerror',err=>report.errors.push(err.message));
  page.on('console',msg=>{if (msg.type()==='error') report.errors.push(msg.text());});
  try {
    await page.addInitScript(()=>performance.setResourceTimingBufferSize(2000));
    await page.goto(site.url+'?painting=qingming-riverside&review=1&environment-motion=off');
    await page.locator('#stage[data-ready=true][data-bridge-state=ready]').waitFor();
    await page.evaluate(()=>window.__skyReview.setCapture(true));
    for (const quality of headed?['review']:['review','low']) {
      if (quality==='low') await page.evaluate(()=>{
        document.getElementById('restore').click();
        const el=document.getElementById('quality');
        el.value='low';
        el.dispatchEvent(new Event('change'));
      });
      for (const pose of views) {
        if (pose[0]==='return') {
          // Re-enter an active row immediately before restoring C2. A stale
          // active LOD in the hysteresis interval would be visible here.
          await page.evaluate(()=>{
            window.__skyReview.setPose({position:[-62.5,2.86,24],yaw:1.9,pitch:0});
          });
          await settle(page);
          if (id==='production') assert(await page.evaluate(()=>window.__skyReview.state()
            .buildings.placements['bridgeward-shop-row'].activeLod!==null));
        }
        await trial(page,run,quality,pose);
        if (!lod && id==='production' && pose[0]==='street') await trial(page,run,quality,pose,'individual');
      }
    }
    run.resources=await page.evaluate(()=>{
      const rows=performance.getEntriesByType('resource');
      return {transfer:rows.reduce((n,r)=>n+r.transferSize,0),files:rows.filter(r=>r.name.includes('/ordinary/'))
        .map(r=>({file:r.name.split('/').at(-1),transfer:r.transferSize,body:r.encodedBodySize,duration:r.duration}))};
    });
    if (lod || id==='production') {
      const b=await page.evaluate(()=>window.__skyReview.buildingReport());
      assert.equal(b.loads.length,b.started);
      assert.equal(new Set(b.loads.map(e=>e.id)).size,b.started);
      assert.equal(run.resources.files.length,b.started+6);
      const count=field=>stats(b.migrations.map(r=>r[field]));
      run.builds={...pick(b,'started hits peak loads callbacks migrations'),commitMs:count('ms'),queueMs:count('queueMs'),
        callbackMs:stats(b.callbacks.map(r=>r.ms)),reused:b.migrations.filter(r=>r.reuse).length};
    } else assert.equal(run.resources.files.length,0);
  } finally {
    await page.close();
    await new Promise(resolve=>site.server.close(resolve));
  }
}

await mkdir(folder,{recursive:true});
for (const [id,root] of Object.entries(roots)) await verifySnapshot(root,id);
const browser=await chromium.launch({channel:'chrome',headless:!headed});
try {
  report.version=browser.version();
  const session=await browser.newBrowserCDPSession();
  report.devices=(await session.send('SystemInfo.getInfo')).gpu.devices;
  await session.detach();
  for (const id of Object.keys(roots)) await runSite(browser,id);
  assert.deepEqual(report.errors,[]);
  report.finishedUTC=new Date().toISOString();
  report.passed=true;
} catch (error) {
  report.failure=error.stack;
  throw error;
} finally {
  await save();
  await browser.close();
}
