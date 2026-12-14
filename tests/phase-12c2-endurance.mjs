// Movement and timing follow tests/phase-11b-browser.mjs. Keep that historical runner independent.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { cpus, release } from 'node:os';
import { join } from 'node:path';
import { chromium } from 'playwright-core';
import { serveSite } from '../scripts/serve.mjs';
import { profile } from '../scripts/architecture/ordinary-profile.mjs';
import { demoAssignments } from '../src/education/demo.js';
import { PLAYER } from '../src/player-config.js';
import { regionAt, routePoints } from '../src/worlds/qingming-riverside/handscroll-layout.js';
import { percentile } from '../src/measure.js';

const [mode='chrome'] = process.argv.slice(2);
if(mode==='replay'){
  await replayEdge();
  for(const channel of ['chrome','msedge']) await traceLongIntervals(channel);
  process.exit(0);
}
assert(['baseline','preflight','chrome','msedge'].includes(mode));
const continuous = mode === 'chrome', baseline = mode === 'baseline';
const channel = mode === 'msedge' ? 'msedge' : 'chrome';
const base = '.review-output/phase-12c2';
const root = baseline ? '.review-output/phase-12b/production/verification/static' :
  join(base,process.argv[3]==='candidate' ? 'production/static' : 'verification/static');
const output = join(base,'benchmarks/endurance',mode);
const viewport = {width:1920,height:1080};
const digest = buffer => createHash('sha256').update(buffer).digest('hex');
const project = 'qingming-riverside';
const ids = profile.map(p=>p.id).sort();
const report = {mode,channel,viewport,dpr:1,headless:true,cpu:cpus()[0].model,os:release(),
  startUTC:new Date().toISOString(),errors:[],routes:[],switches:[]};
const resourceRequests = [];
const write = (file,data) => writeFile(join(output,file),JSON.stringify(data,null,2)+'\n');
const csv = ['name,t_ms,delta_s,x_m,eye_y_m,z_m,foot_y_m,support,region,collision,rejected'];
const counts = values => Object.fromEntries([50,100,250].map(ms=>[ms,values.filter(v=>v>ms).length]));
function stats(values) {
  return {count:values.length,p50:percentile(values,.5),p95:percentile(values,.95),max:percentile(values,1)};
}
function summarize(direction, points, start, end) {
  let [x,,z] = start.pose.position;
  let foot = start.support.footY, distance=0, activeSeconds=0, gradeResidual=0;
  const transitions=[], regions=[];
  for (const [i,p] of points.entries()) {
    const step = Math.hypot(p.x-x,p.z-z);
    assert(Math.abs(p.y-p.footY-PLAYER.eyeHeight)<1e-7);
    gradeResidual = Math.max(gradeResidual,Math.abs(p.footY-foot)-step*PLAYER.maxGrade);
    distance += step;
    activeSeconds += p.delta;
    if(p.supportId!==transitions.at(-1)?.id)
      transitions.push({id:p.supportId,frame:i,distance});
    const region=regionAt(p.x).id;
    if(region!==regions.at(-1)) regions.push(region);
    const row=[p.time,p.delta,p.x,p.y,p.z,p.footY].map(n=>n.toFixed(5));
    csv.push([direction,...row,p.supportId,region,p.lastRejection??'',p.rejectedSteps].join(','));
    x=p.x; z=p.z; foot=p.footY;
  }
  assert(points.length>1 && gradeResidual<.002);
  assert.equal(end.support.rejectedSteps,0);
  assert.equal(end.support.transitionCount,transitions.length-1);
  if(['forward','reverse'].includes(direction)){
    const expected=['R1','R2a','R2b','R3','R4','R5'];
    assert.deepEqual(regions,direction==='forward'?expected:expected.toReversed());
    assert(distance>832 && distance<860);
    assert.equal(transitions.length,17);
    for(const id of ['rural-crossing','bridge-deck','gate-crossing','timber-deck','waterfront-crossing','garden-terrace'])
      assert(transitions.some(t=>t.id===id),id);
  }
  return {direction,regions,transitions,distance,activeSeconds,gradeResidual,rejected:end.support.rejectedSteps,
    frames:points.length,firstMs:points[0].time,lastMs:points.at(-1).time,start:start.pose,end:end.pose};
}

let page, browser, canonical;
const snap = () => page.evaluate(()=>window.__skyReview.state());
const frames = () => page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))));
const ready = () => page.locator('#stage[data-ready="true"]:not([inert])').waitFor();
const click = selector => page.locator(selector).click();
async function settled() {
  await frames();
  await page.waitForFunction(()=>{
    const {landmarks:l,buildings:b} = window.__skyReview.state();
    return !l.pending && (!b || (!b.pending && !b.busy));
  });
  await frames();
  const s=await snap();
  assert(!s.contextLost && s.landmarks.peak<=2);
  for(const p of Object.values(s.landmarks.placements)){
    assert.equal(p.visibleModels+Number(p.proxyVisible),1);
    assert(p.assets.every(a=>a.status==='ready'));
  }
  if(!baseline){
    assert.deepEqual(Object.keys(s.buildings.placements).sort(),ids);
    assert.deepEqual(s.buildings.errors,[]);
    for(const p of Object.values(s.buildings.placements)){
      assert.equal(p.visibleModels+Number(p.proxyVisible),1);
      assert.equal(p.activeLod,p.desiredLod);
    }
  }
  return s;
}
async function setQuality(quality) {
  await page.locator('#quality').evaluate((el,value)=>{
    el.value=value;
    el.dispatchEvent(new Event('change',{bubbles:true}));
  },quality);
  await page.waitForFunction(q=>{
    const s=window.__skyReview.state();
    return s.quality===q && s.river.actualMode===(q==='review'?'b':'a');
  },quality);
}
function resources(s) {
  const b=s.buildings;
  const c=b?.cache;
  return {quality:s.quality,water:s.river.actualMode,draws:s.drawCalls,triangles:s.triangles,
    allocations:s.allocations,landmarkJobs:s.landmarks.started,landmarkMaps:s.landmarks.cache.uniqueTextures,
    buildingJobs:b?.started,hits:b?.hits,keys:c?.keys.length,source:c?.sourceBytes,merged:c?.mergedBytes,
    recent:c?.recentBytes,instanceBytes:c?.instanceBytes,materials:c?.materials,images:c?.uniqueImages,textures:c?.uniqueTextures,
    visibleCells:s.handscroll.visibleCells.length};
}
async function restore() {
  const before=await snap();
  await click('#restore');
  const s=await settled();
  assert.deepEqual(s.pose,canonical.pose);
  assert.equal(s.support.supportId,'near-bank');
  assert.equal(s.fov,50);
  assert.equal(s.cameraMode,'PAINTING_VIEW');
  assert.deepEqual(s.learning.passedIds,before.learning.passedIds);
  assert.deepEqual(s.handscroll.visibleCells,canonical.handscroll.visibleCells);
  assert.equal(s.quality,before.quality);
  assert.deepEqual(s.prototype,before.prototype);
  return {...resources(s),passed:s.learning.passedIds};
}
async function answer(id,retry=false) {
  await page.waitForFunction(q=>window.__skyReview.state().markers.nearestId===q,id,{timeout:8000});
  await page.locator('#world').focus();
  await page.keyboard.press('x');
  await page.locator('#question-dialog').waitFor();
  assert.equal((await snap()).learning.questionId,id);
  const q=demoAssignments.five.questions.find(question=>question.id===id);
  const submit=async letter=>{
    await page.locator('#question-options input[value="'+letter+'"]').check();
    await click('#question-submit');
  };
  if(retry){
    await submit('ABCD'.slice(0,q.options.length).split('').find(letter=>!q.correctOptions.includes(letter)));
    assert(!(await snap()).learning.passedIds.includes(id));
  }
  await submit(q.correctOptions[0]);
  assert((await snap()).learning.passedIds.includes(id));
  await click('#question-close');
  await page.waitForFunction(()=>!window.__skyReview.state().learning.questionId);
}

// A real drag turns the camera by 0.18 rad for the first leg. The review API
// steers subsequent turns. Position and height changes all use held keys.
async function walk(path,fast,drag=false) {
  const [x,,z]=(await snap()).pose.position;
  const yaw=Math.atan2(x-path[0][0],z-path[0][1]);
  await page.evaluate(angle=>window.__skyReview.orient(angle,-.03),yaw+(drag ? .18 : 0));
  if(drag){
    await page.mouse.move(960,540);
    await page.mouse.down();
    await page.mouse.move(1020,540,{steps:5});
    await page.mouse.up();
    assert(Math.abs((await snap()).pose.yaw-yaw)<.001);
  }
  await page.locator('#world').focus();
  const started=await page.evaluate(()=>performance.now());
  if(fast) await page.keyboard.down('Shift');
  await page.keyboard.down('w');
  try {
    const result=await page.evaluate(waypoints=>new Promise((resolve,reject)=>{
      const review=window.__skyReview;
      const stats={frames:0,changes:0,levels:{},peaks:{}};
      const previous={};
      let index=0,best=Infinity,changed=performance.now();
      function steer(now){
        const s=review.state(), b=s.buildings, [x,,z]=s.pose.position;
        if(s.contextLost) return reject(new Error('WebGL context lost'));
        if(b){
          let active=0;
          const visible={};
          for(const [id,p] of Object.entries(b.placements)){
            if(Number(p.proxyVisible)+p.visibleModels!==1) return reject(new Error('Invalid ownership '+id));
            if(id in previous && previous[id]!==p.activeLod) stats.changes++;
            previous[id]=p.activeLod;
            if(p.activeLod===null) continue;
            active++;
            visible[id]=p.activeLod;
            const levels=(stats.levels[id]??=[]);
            if(!levels.includes(p.activeLod)) levels.push(p.activeLod);
          }
          const c=b.cache;
          for(const [key,value] of Object.entries({active,batches:b.batches,triangles:b.triangles,
            source:c.sourceBytes,merged:c.mergedBytes,instanceBytes:c.instanceBytes,instances:b.instances,recent:c.recentBytes,keys:c.keys.length})){
            if(!(key in stats.peaks) || value>stats.peaks[key].value)
              stats.peaks[key]={value,now,x,z,visible};
          }
        }
        stats.frames++;
        const [tx,tz]=waypoints[index];
        const distance=Math.hypot(x-tx,z-tz);
        if(distance<=.29){
          best=Infinity;
          if(++index===waypoints.length) return resolve(stats);
        } else if(distance<best-.025) {
          best=distance;
          changed=now;
        } else if(now-changed>4500){
          return reject(new Error('No progress '+JSON.stringify({tx,tz,x,z,support:s.support})));
        }
        const [nx,nz]=waypoints[index];
        review.orient(Math.atan2(x-nx,z-nz),-.03);
        requestAnimationFrame(steer);
      }
      requestAnimationFrame(steer);
    }),path);
    result.heldMs=[started,await page.evaluate(()=>performance.now())];
    return result;
  } finally {
    await page.keyboard.up('w');
    if(fast) await page.keyboard.up('Shift');
  }
}
const forward = [...routePoints.slice(0,-1),[483,24],routePoints.at(-1)];
const detours = [
  ['side-street',[142,-24,'city-bank'],[[142,-40],[231,-40],[231,-24]],'city-bank'],
  ['landing',[-113,24,'near-bank'],[[-113,9.2],[-113,24]],'near-bank'],
  ['island',[439,24,'garden-bank'],[[439,46]],'pool-island'],
  ['field',[-249,24,'rural-bank'],[[-249,34],[-224,34],[-224,24]],'rural-bank'],
  ['palace',[481,67,'pool-east'],[[466,67],[481,67],[481,56]],'pool-east'],
  ['boundary',[180,-24,'city-bank'],[[220,-24],[180,-24],[220,-24],[180,-24]],'city-bank'],
  ['gate',[121,-24,'city-bank'],[[80,-24],[121,-24],[80,-24],[121,-24]],'city-bank'],
  ['opposite-cottage',[-259,-33,'far-bank'],[[-219,-33]],'far-bank'],
  ['opposite-shops',[-143,-32,'far-bank'],[[-94,-32]],'far-bank'],
  ['theater',[-209,33.8,'near-bank'],[[-172,33.8]],'near-bank'],
  ['working-shore',[323,-24,'city-bank'],[[362,-24]],'city-bank'],
];
const focused = [
  ['practice',[-197,24,'near-bank'],[[-192,24]],'near-bank'],
  ['rainbow',[0,24,'near-bank'],[[0,-24]],'far-bank'],
  ['timber',[320,-24,'city-bank'],[[320,24]],'near-bank'],
  ['shops',[175,-24,'city-bank'],[[207,-24],[175,-24]],'city-bank'],
  ['alley',[142,-24,'city-bank'],[[142,-40],[159,-40]],'city-inland'],
  detours[1],detours[4],
];
async function route([name,[x,z,supportId],path,endSupport],fast,quality,round=0) {
  const animated=!['forward','reverse'].includes(name);
  await setQuality(quality);
  await page.evaluate(({x,z,supportId,animated})=>{
    const r=window.__skyReview;
    r.setEnvironmentMotion(animated);
    r.setGroundedPose({position:[x,0,z],supportId,yaw:0,pitch:0});
  },{x,z,supportId,animated});
  const start=await settled();
  const legs=[];
  await page.evaluate(()=>window.__skyReview.startWalkingTrace());
  if(name==='forward'){
    let next=0;
    for(const [station,question] of [[-192,'Q02'],[177,'Q03'],[483,'Q05']]){
      const stop=path.findIndex(([x])=>x===station);
      assert(stop>=next);
      legs.push(await walk(path.slice(next,stop+1),false,next===0));
      await answer(question,next===0);
      next=stop+1;
    }
    legs.push(await walk(path.slice(next),false));
  } else {
    legs.push(await walk(path,fast,true));
    if(name==='practice') await answer('Q02',true);
  }
  const trace=await page.evaluate(()=>window.__skyReview.stopWalkingTrace());
  const end=await settled();
  assert.equal(end.support.supportId,endSupport);
  assert.deepEqual(end.learning.passedIds,continuous?['Q02','Q03','Q05']:['Q02']);
  if(animated){
    assert(end.prototype.time>start.prototype.time);
    await page.evaluate(()=>window.__skyReview.setEnvironmentMotion(false));
  }
  const result=summarize(round?name+'-'+round:name,trace,start,end);
  if(!baseline && name==='boundary') assert(legs[0].changes>0);
  const home=await restore();
  report.routes.push({...result,fast,legs,home,reached:resources(end)});
  console.log(channel,result.direction,result.distance.toFixed(2)+'m',result.activeSeconds.toFixed(2)+'s',home.keys,'keys');
  await write('progress.json',report);
  await writeFile(join(output,'walk.csv'),csv.join('\n')+'\n');
}

async function switching() {
  if(!baseline) await page.evaluate(()=>{
    // Capture the synchronous disposal in the outgoing document. No state
    // from coursework is written to the isolated test browser session.
    window.addEventListener('pagehide',()=>{
      const {cache:c,pending,busy}=window.__skyReview.buildingReport();
      sessionStorage.setItem('endurance-disposed',JSON.stringify({source:c.sourceBytes,merged:c.mergedBytes,
        keys:c.keys.length,images:c.uniqueImages,textures:c.uniqueTextures,pending,busy}));
    },{once:true});
  });
  for(const painting of ['starry-night',project,'starry-night',project]){
    const first=resourceRequests.length;
    await click('#painting-selection');
    await click('[data-painting-id="'+painting+'"]');
    await page.waitForURL(u=>u.search==='?painting='+painting);
    await ready();
    assert.equal(await page.locator('html').getAttribute('data-painting'),painting);
    assert.equal(await page.evaluate(()=>typeof window.__skyReview),'undefined');
    assert.equal(await page.locator('#learning-demo').isVisible(),false);
    await click('#learning > summary');
    assert(await page.locator('#learning-demo').isVisible());
    await click('#learning > summary');
    if(painting===project) await page.locator('#stage[data-bridge-state="ready"]').waitFor();
    await page.waitForTimeout(400);
    const paths=resourceRequests.slice(first);
    if(painting==='starry-night') assert(!paths.some(path=>path.includes(project)));
    else assert(!paths.some(path=>path.includes('starry-night')));
    report.switches.push({painting,requests:paths.length});
  }
  if(!baseline){
    report.disposed=await page.evaluate(()=>JSON.parse(sessionStorage.getItem('endurance-disposed')));
    for(const key of ['keys','images','textures','source','merged']) assert.equal(report.disposed[key],0,key);
  }
}
async function conduct() {
  report.browser=browser.version();
  const cdp=await browser.newBrowserCDPSession();
  report.devices=(await cdp.send('SystemInfo.getInfo')).gpu.devices;
  await cdp.detach();
  page=await browser.newPage({viewport,deviceScaleFactor:1,reducedMotion:'reduce'});
  page.on('pageerror',e=>report.errors.push(e.message));
  page.on('console',e=>{if(e.type()==='error') report.errors.push(e.text());});
  page.on('response',r=>{if(r.status()>=400) report.errors.push([new URL(r.url()).pathname,r.status()]);});
  page.on('requestfailed',r=>report.errors.push([new URL(r.url()).pathname,r.failure()?.errorText]));
  page.on('request',r=>{
    if(/^https?:/.test(r.url())) resourceRequests.push(new URL(r.url()).pathname);
  });
  await page.addInitScript(()=>performance.setResourceTimingBufferSize(1000));
  const open=async()=>{
    assert((await page.goto(site.url+'?painting='+project+'&review=1&environment-motion=off')).ok());
    await ready();
    await page.locator('#stage[data-bridge-state="ready"][data-bridge-lod="0"]').waitFor();
    return settled();
  };
  canonical=await open();
  assert.equal(canonical.prototype.style,'l2');
  assert.equal(canonical.prototype.camera,'c2-refined');
  assert.equal(canonical.prototype.time,6);
  report.initial={...resources(canonical),pose:canonical.pose,gpu:canonical.gpu,res:canonical.res};
  await click('#learning > summary');
  await click('#learning-demo > summary');
  await click('[data-demo="five"]');
  await page.waitForFunction(()=>window.__skyReview.state().learning.activeIds.length===5);
  await click('#learning > summary');
  const duration=continuous?905000:channel==='msedge'?45000:9000;
  const start=performance.now();
  const measurement=page.evaluate(async ms=>{
    const sample=window.__skyReview.measure(ms,{raw:true});
    // Anchor the raw intervals to the same animation clock as the movement trace.
    const first=await new Promise(resolve=>requestAnimationFrame(resolve));
    return {first,m:await sample};
  },duration);
  void measurement.catch(()=>{});
  await frames();
  if(continuous){
    await route(['forward',[-257,24,'rural-bank'],forward.slice(1),'garden-terrace'],false,'review');
    await route(['reverse',[487,24,'garden-terrace'],routePoints.toReversed().slice(1),'rural-bank'],true,'review');
    // Repeat the same focused bridge and storefront navigation on both browsers.
    for(const [i,point] of focused.entries()) {
      if(i>0) await route(point,true,i%2?'low':'review');
    }
    // Complete all required detours, then repeat until the continuous window is full.
    // Leave time at the end to collect a stable C2 resource snapshot.
    for(let i=0;i<detours.length*2 || performance.now()-start<duration-45000;i++){
      const point=detours[i%detours.length];
      await route(point,i%2===1,i%2?'review':'low',i+1);
      if(performance.now()-start<duration-5000) await page.waitForTimeout(3500);
    }
  } else {
    for(const [i,point] of (channel==='msedge'?focused:focused.slice(0,1)).entries())
      await route(point,i!==0,i%2?'low':'review');
  }
  const {m,first}=await measurement;
  const {raw,...timing}=m.timing;
  report.measured={durationMs:m.durationMs,samples:m.samples,timing,callbackOverMs:counts(raw.callbackMs),
    cpuSubmitMedianMs:m.cpuSubmitMedianMs,gpuMedianMs:m.gpuMedianMs,gpuP95Ms:m.gpuP95Ms,
    gpuP99Ms:m.gpuP99Ms,gpuDisjoint:m.gpuDisjoint,gpuSamples:m.gpuSamples};
  assert.deepEqual(counts(raw.submittedMs),Object.fromEntries([50,100,250].map(k=>[k,timing.overMs[k]])));
  assert.equal(timing.hiddenCallbacks,0);
  assert(!m.contextLost && !m.gpuDisjoint && m.gpuSamples>0);
  if(continuous) assert(m.durationMs>=900000 && m.durationMs<=1200000);
  await setQuality('review');
  const home=await settled();
  report.elapsedSeconds=(performance.now()-start)/1000;
  report.final={...resources(home),passed:home.learning.passedIds,landmarks:home.landmarks};
  if(continuous){
    assert(home.landmarks.cache.uniqueTextures===6);
    for(const p of Object.values(home.landmarks.placements)) assert(p.assets.length>0);
  }
  const transfers=await page.evaluate(()=>performance.getEntriesByType('resource')
    .filter(e=>/^https?:/.test(e.name)).map(e=>({path:new URL(e.name).pathname,body:e.encodedBodySize,
      transfer:e.transferSize,duration:e.duration})));
  report.transfers=transfers;
  assert(!resourceRequests.some(path=>/starry-night|samples|gallery/.test(path)));
  const files=resourceRequests.filter(path=>path.includes('/assets/'));
  assert.equal(new Set(files).size,files.length,'Repeated asset request');
  if(!baseline){
    const b=await page.evaluate(()=>window.__skyReview.buildingReport());
    await write('buildings.json',b);
    const legs=report.routes.flatMap(r=>r.legs);
    const movement=({at})=>legs.some(({heldMs:[from,to]})=>at>=from && at<=to);
    const joined = field=>stats(b.migrations.filter(movement).map(m=>m[field]));
    report.movement={callbacks:stats(b.callbacks.filter(movement).map(c=>c.ms)),
      rebuilds:joined('ms'),queue:joined('queueMs'),peaks:{},changes:0};
    // Correlate rebuild clocks with the next submitted interval. Its duration
    // also includes unrelated GPU, scheduling and browser work.
    let at=first, next=0;
    const withRebuild=[],withoutRebuild=[],tasks=b.callbacks.filter(movement);
    const long=[];
    for(const gap of raw.submittedMs){
      const begin=at;
      at+=gap;
      if(!movement({at:begin})) continue;
      let total=0;
      while(next<tasks.length && tasks[next].at<at){
        const t=tasks[next++];
        if(t.at>=begin) total+=t.ms;
      }
      (total ? withRebuild : withoutRebuild).push(gap);
      if(gap>50) long.push({at:begin,gap,total});
    }
    report.movement.intervals={withRebuild:stats(withRebuild),withoutRebuild:stats(withoutRebuild),
      aboveMs:counts([...withRebuild,...withoutRebuild]),slowest:long.sort((a,b)=>b.gap-a.gap).slice(0,10)};
    for(const leg of legs){
      report.movement.changes+=leg.changes;
      for(const [key,peak] of Object.entries(leg.peaks)){
        if(peak.value>(report.movement.peaks[key]?.value??-1)) report.movement.peaks[key]=peak;
      }
    }
    if(continuous){
      const hosts=new Set(legs.flatMap(l=>Object.keys(l.levels)));
      assert.deepEqual([...hosts].sort(),ids);
    }
    assert(b.cache.keys.length<=102 && b.cache.keys.length===new Set(b.cache.keys).size);
    assert.equal(b.cache.uniqueTextures,6);
    assert.equal(b.cache.uniqueImages,6);
  }
  await write('progress.json',report);
  await switching();
  assert.deepEqual((await open()).learning.passedIds,[]);
  assert.deepEqual(report.errors,[]);
  report.endUTC=new Date().toISOString();
  await write('session.json',report);
}

await mkdir(output,{recursive:true});
assert.deepEqual(JSON.parse(await readFile(join(root,'assignments/manifest.json'))),{schemaVersion:1,units:[]});
report.runtimeSha256=digest(await readFile(join(root,'src/worlds/qingming-riverside/visual-prototype.js')));
if(baseline){
  const inventory=JSON.parse(await readFile('docs/evidence/phase-12b/production/runtime-inventory.json'));
  assert.equal(digest(await readFile(join(root,'..',inventory.archive))),inventory.zipSha256);
  for(const {path,sha256} of inventory.files) assert.equal(digest(await readFile(join(root,path))),sha256,path);
}
const site=await serveSite({root,port:0,mount:'/review/course/into-the-paintings/'});
try {
  browser=await chromium.launch({channel,headless:true});
  await conduct();
  console.log(mode,'passed',report.elapsedSeconds,'s');
} catch(error) {
  const current=page ? await snap().catch(()=>null) : null;
  await write('failure.json',{message:error.stack,current,report});
  throw error;
} finally {
  await browser?.close();
  await new Promise(done=>site.server.close(done));
}

// Retain only adjacent movement samples inside a common held-key interval.
// Matching timestamps can show coincidence but cannot establish causality.
async function traceLongIntervals(channel) {
  const prefix='docs/evidence/phase-12c2/endurance/'+channel+'-';
  const session=JSON.parse(await readFile(prefix+'session.json'));
  const {callbacks}=JSON.parse(await readFile(prefix+'buildings.json'));
  const rows=(await readFile(prefix+'walk.csv','utf8')).trim().split(/\r?\n/).slice(1);
  const routes=new Map(session.routes.map(r=>[r.direction,r]));
  const out=['name,quality,fromMs,toMs,gapMs,x,z,clampedDelta,callbackMs,count'];
  let previous;
  for(const row of rows){
    const [name,t,dt,x,,z]=row.split(',');
    const end=Number(t);
    const start=previous?.end;
    const adjacent=name===previous?.name;
    const point=previous;
    previous={name,x:Number(x),z:Number(z),end};
    if(!adjacent || end-start<=50) continue;
    const route=routes.get(name);
    if(!route.legs.some(({heldMs:[a,b]})=>start>=a && end<=b)) continue;
    const jobs=callbacks.filter(({at})=>at>=start && at<end);
    const total=jobs.reduce((n,job)=>n+job.ms,0);
    out.push([name,route.home.quality,start,end,+(end-start).toFixed(2),point.x,point.z,
      Number(dt),+total.toFixed(3),jobs.length].join(','));
  }
  const path=join('.review-output/phase-12c2/benchmarks/endurance',channel);
  await mkdir(path,{recursive:true});
  await writeFile(join(path,'long-intervals.csv'),out.join('\n')+'\n');
}

// Offline counterfactual only. Replay each Edge migration against the actual
// indexed GLB streams, without a renderer or assumptions about time per byte.
async function replayEdge() {
  const {buildings,directory}=await import('../src/worlds/qingming-riverside/modular-building-registry.js');
  const log=JSON.parse(await readFile('docs/evidence/phase-12c2/endurance/msedge-buildings.json'));
  const assets=new Map();
  for(const key of log.cache.keys){
    const p=buildings.find(b=>b.id===key.split('-lod')[0]);
    const file=p.files[Number(key.at(-1))];
    const bytes=await readFile(join(directory,file.file));
    assert.equal(createHash('sha256').update(bytes).digest('hex'),file.sha256);
    const glb=JSON.parse(bytes.subarray(20,20+bytes.readUInt32LE(12)));
    const parts=glb.nodes.filter(n=>n.mesh!==undefined).map(n=>{
      const [prim]=glb.meshes[n.mesh].primitives;
      const attrs=Object.values(prim.attributes).map(i=>glb.accessors[i]);
      const stride=attrs.reduce((n,a)=>n+Number(a.type.at(-1))*(a.componentType===5126?4:2),0);
      assert.equal(stride,56);
      return {role:glb.materials[prim.material].name,vertices:attrs[0].count,
        indices:glb.accessors[prim.indices].count,stock:n.extras?.component==='screen-stile',
        owner:p.policy==='individual'?p.id:''};
    });
    assets.set(key,parts);
  }
  function cost(keys){
    const parts=keys.flatMap(k=>assets.get(k));
    const useInstances=parts.filter(p=>p.stock && !p.owner).length>=32;
    const groups=Object.groupBy(parts,p=>[p.owner,p.role,useInstances && p.stock && !p.owner].join(':'));
    let bytes=0;
    for(const rows of Object.values(groups)){
      if(useInstances && rows[0].stock && !rows[0].owner) bytes+=76*rows.length;
      else if(rows.length>1) {
        const vertices=rows.reduce((n,p)=>n+p.vertices,0);
        bytes+=56*vertices+(vertices<65535?2:4)*rows.reduce((n,p)=>n+p.indices,0);
      }
    }
    return {batches:Object.keys(groups).length,bytes};
  }
  const cap=1.5*1024*1024, events=[];
  const layouts=new Map();
  const left=k=>/^city-shop-(153|155)-/.test(k);
  const keysOf=s=>s?s.split('/').at(-1).split(',').filter(k=>k!=='-'):[];
  const policies=[1,2,3].map(slots=>({slots,hits:0,peakBytes:0,cache:[]}));
  let peak=0,splitPeak=0;
  for(const {signature,cell,ms,reuse,at} of log.migrations){
    const keys=keysOf(signature), prior=layouts.get(cell), old=keysOf(prior?.signature);
    const placement={...cost(keys),signature};
    const hit=policies.map(p=>{
      const index=p.cache.findIndex(item=>item.signature===signature);
      if(index>=0){p.cache.splice(index,1);p.hits++;}
      if(prior?.batches && prior.bytes<=cap) p.cache.unshift(prior);
      const total=()=>p.cache.reduce((n,v)=>n+v.bytes,0);
      while(p.cache.length>p.slots || total()>cap) p.cache.pop();
      p.peakBytes=Math.max(p.peakBytes,total());
      return index>=0;
    });
    assert.equal(hit[0],reuse,'Replay must match the observed one-slot policy.');
    if(cell==='city-market'){
      const first=cost(keys.filter(left)), rest=cost(keys.filter(k=>!left(k)));
      placement.split=first.batches+rest.batches;
      if(ms>=4) {
        const changed=keys.filter(k=>!old.includes(k));
        assert.equal(changed.length,1);
        events.push({at,ms,changed,hit,fullBytes:placement.bytes,subgroupBytes:left(changed[0])?first.bytes:rest.bytes,
          extraBatches:placement.split-placement.batches});
      }
    }
    layouts.set(cell,placement);
    peak=Math.max(peak,[...layouts.values()].reduce((n,v)=>n+v.batches,0));
    splitPeak=Math.max(splitPeak,[...layouts.values()].reduce((n,v)=>n+(v.split??v.batches),0));
  }
  const path='.review-output/phase-12c2/benchmarks/endurance/msedge';
  await mkdir(path,{recursive:true});
  await writeFile(join(path,'replay.json'),JSON.stringify({cap,policies:policies.map(({slots,hits,peakBytes})=>
    ({slots,hits,peakBytes})),events,peak,splitPeak},null,2)+'\n');
}
