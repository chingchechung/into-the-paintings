// The study uses a fresh context per policy. Timing windows, frame audits
// and JPEG readbacks are separate. Use a foreground window for headed runs.
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {cpus,release} from 'node:os';
import {chromium} from 'playwright-core';
import {serveSite} from '../scripts/serve.mjs';
import {auditFrame} from './phase-12c2-pass-audit.mjs';
import {routePoints,regionAt} from '../src/worlds/qingming-riverside/handscroll-layout.js';
import {buildings} from '../src/worlds/qingming-riverside/modular-building-registry.js';

const args=process.argv.slice(2);
const revision=args[0]==='--remaining'?args.splice(0,2)[1]:null;
if(revision) assert(['before','after'].includes(revision));
const [study='views',display='headed',...targets]=args;
const modes=['auto','lod0','lod1','lod2','lod3'];
const totals=[103460,36196,13930,9270];
const viewport={width:1920,height:1080};
const root=revision==='before'?'.review-output/phase-12c2/final/verification/static':
  revision==='after'?'.review-output/phase-12c3a/verification/static':'.review-output/phase-12c2/fixed-lod-study/verification/static';
const hosts=revision==='after'?(await import('../src/worlds/qingming-riverside/architecture-catalog.js')).structures:buildings;
const count=hosts.length;
if(revision==='after'){
  assert.equal(count,56);
  const report=JSON.parse(await (await import('node:fs/promises')).readFile('docs/evidence/phase-12c3a/validation.json'));
  totals[0]+=report.triangles;
}
const dir=revision?'docs/evidence/phase-12c3a/performance/'+revision:'docs/evidence/phase-12c2/fixed-lod-study/'+study+'-'+display;
const frames=p=>p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
const snap=p=>p.evaluate(()=>window.__skyReview.state());
const pick=(obj,keys)=>Object.fromEntries(keys.split(' ').map(k=>[k,obj[k]]));
function resources(s) {
  const b=s.buildings,c=b.cache;
  return {...pick(b,'selected ready settled activeCount inCells batches cellBatches instances triangles started busy peak pending hits rebuilds'),
    ...pick(c,'uniqueTextures uniqueImages refs sourceBytes mergedBytes instanceBytes recentBytes mipBytes'),
    farBytes:b.far.sourceBytes,allocations:s.allocations,levels:Object.values(b.placements).reduce((a,p)=>{
      const key=p.activeLod??'proxy'; a[key]=(a[key]??0)+1;return a;
    },{})};
}
function check(s,mode) {
  assert.deepEqual([s.prototype.style,s.prototype.population,s.prototype.technique,s.prototype.time,s.prototype.motion],
    ['l2','medium','batched',6,false]);
  assert(!s.contextLost && s.river.actualMode===(s.quality==='review'?'b':'a'));
  const b=s.buildings;
  assert.equal(b.selected,mode);
  assert(b.peak<=2 && !b.errors.length && !b.far.error);
  const all=Object.values(b.placements);
  assert.equal(all.length,count);
  assert(all.every(p=>p.visibleModels+Number(p.proxyVisible)===1));
  if(mode!=='auto'){
    assert.equal(b.triangles,totals[mode.at(-1)]);
    assert(b.settled && b.ready===count && all.every(p=>p.activeLod===Number(mode.at(-1))));
  }
}
function timing(m) {
  assert(!m.timing.hiddenCallbacks && !m.gpuDisjoint && !m.contextLost);
  return {...pick(m,'durationMs samples gpuSamples gpuMedianMs gpuP95Ms gpuP99Ms cpuSubmitMedianMs drawCallMedian triangleMedian walkingSamples'),
    ...pick(m.timing,'submittedIntervals callbackIntervals cpuSubmit overMs mainDrawsMedian reflectionDrawsMedian mainTrianglesMedian reflectionTrianglesMedian intentionalSkips hiddenCallbacks'),
    callbackOverMs:Object.fromEntries([50,100,250].map(ms=>[ms,m.timing.raw.callbackMs.filter(n=>n>ms).length]))};
}
async function settle(p) {
  await frames(p);
  await p.waitForFunction(()=>{
    const s=window.__skyReview.state();
    return s.buildings.settled && !s.landmarks.pending && s.bridge.status==='ready';
  },null,{timeout:20000});
  await frames(p);
  return snap(p);
}
async function pose(p,[x,z,yaw],quality='review',supportId){
  await p.evaluate(({x,z,yaw,quality,supportId})=>{
    const r=window.__skyReview, menu=document.getElementById('quality');
    if(menu.value!==quality) {menu.value=quality;menu.dispatchEvent(new Event('change'));}
    r.setGroundedPose({position:[x,0,z],yaw,pitch:-.03,supportId});
  },{x,z,yaw,quality,supportId});
  return settle(p);
}
async function enter(p,r) {
  const mode=r.mode;
  await p.addInitScript(()=>performance.setResourceTimingBufferSize(1500));
  await p.goto(site.url+'?painting=qingming-riverside&review=1&environment-motion=off&building-lod='+mode);
  await p.locator('#stage[data-ready=true]').waitFor();
  r.readiness=await p.evaluate(async()=>{
    const api=window.__skyReview;
    api.setCapture(true);
    api.setTime(6);
    return new Promise((resolve,reject)=>{
      const samples=[];
      function poll(){
        const s=api.state(), b=s.buildings;
        if(b.errors.length || b.far.error || performance.now()>30000) return reject(Error('Readiness '+JSON.stringify(b.errors)));
        if(samples.at(-1)?.[1]!==b.ready) samples.push([performance.now(),b.ready,b.busy,b.batches]);
        if(b.settled) return resolve({at:performance.now(),samples});
        requestAnimationFrame(poll);
      }
      poll();
    });
  });
  const s=await settle(p);
  check(s,mode);
  r.initial={...resources(s),firstRenderMs:s.firstRenderMs,pose:s.pose,gpu:s.gpu,water:s.river.actualMode,
    visibleCells:s.handscroll.visibleCells,totalCells:s.handscroll.totalCells,prototype:s.prototype};
  r.startup=await p.evaluate(()=>{
    const api=window.__skyReview,b=api.buildingReport();
    const all=performance.getEntriesByType('resource');
    const files=all.filter(f=>f.name.includes('/ordinary/')||f.name.endsWith('building-far.bin'))
      .map(f=>({name:f.name.split('/').at(-1),bytes:f.encodedBodySize,wire:f.transferSize}));
    return {now:performance.now(),files,body:files.reduce((t,f)=>t+f.bytes,0),wire:files.reduce((t,f)=>t+f.wire,0),
      allTransfer:all.reduce((t,f)=>t+f.transferSize,performance.getEntriesByType('navigation')[0].transferSize),
      builds:b.callbacks,migrations:b.migrations,far:b.far};
  });
  const files=r.startup.files.map(f=>f.name);
  assert.equal(files.length,new Set(files).size);
  if (['lod0','lod1','lod2'].includes(mode)) {
    assert.equal(files.length,count+6);
    assert.equal(files.filter(n=>n.endsWith('.png')).length,6);
    for(const b of hosts) assert(files.includes(b.files[mode.at(-1)].file));
    assert.equal(s.buildings.cache.uniqueImages,6);
    assert.equal(s.buildings.cache.refs,count);
  } else assert.deepEqual(files,['building-far.bin']);
  if(mode!=='auto') assert.equal(r.startup.builds.length,new Set(hosts.map(p=>p.cell)).size);
}
async function views(p,r) {
  const east=-Math.PI/2;
  const poses=[['C2'],['riverside',[-143,24,east]],['gate',[85,-24,east]],
    ['street',[151,-24,east]],['reverse',[189,-24,-east]],['side',[151,-40,east]]];
  if(revision) poses.push(['near',[-14,23.4,-.68]],['far',[0,-22,-1.35]],['deck',[0,0,-.4]],
    ['theater',[-168,32,Math.PI]],['waterfront',[337,24,Math.PI]]);
  for(const quality of ['review','low']) for (const [name,position] of poses) {
    if(position) await pose(p,position,quality);
    else {
      await p.evaluate(quality=>{
        document.getElementById('restore').click();
        const menu=document.getElementById('quality');
        menu.value=quality;menu.dispatchEvent(new Event('change'));
      },quality);
      await settle(p);
    }
    const m=await p.evaluate(()=>window.__skyReview.measure(1450,{raw:true}));
    check(m,r.mode);
    assert.equal(m.quality,quality);
    const audit=await p.evaluate(auditFrame);
    for (const pass of ['main','reflection']){
      assert.deepEqual(audit[pass].total,[m.timing[pass+'DrawsMedian'],m.timing[pass+'TrianglesMedian']]);
      assert(audit[pass].ordinary[1]<=m.buildings.triangles);
    }
    r.tests.push({name,quality,pose:m.pose,fov:m.fov,res:m.res,water:m.river.actualMode,
      audit,timing:timing(m),resources:resources(m)});
  }
  if(r.mode!=='auto') {
    assert(r.tests.every(t=>t.audit.main.ordinary[1]<t.resources.triangles));
    assert(r.tests.some(t=>t.audit.main.ordinary[0]<t.resources.cellBatches));
    assert(r.tests.every(t=>t.resources.rebuilds.count===r.initial.rebuilds.count));
  }
}

// Only the initial pose is placed. Every route position is reached by W
// with the real navigation solver. Steer by yaw at each recorded waypoint.
async function walk(p,r,name,path,fast,ms) {
  const before=await settle(p);
  const [x,,z]=before.pose.position;
  await p.evaluate(yaw=>window.__skyReview.orient(yaw,-.03),Math.atan2(x-path[0][0],z-path[0][1]));
  await settle(p);
  await p.locator('#world').focus();
  await p.evaluate(()=>window.__skyReview.startWalkingTrace());
  if(fast) await p.keyboard.down('Shift');
  await p.keyboard.down('w');
  let trace,log;
  const timed=p.evaluate(ms=>window.__skyReview.measure(ms,{raw:true}),ms);
  void timed.catch(()=>{});
  try {
    log=await p.evaluate(({path,mode,fast})=>new Promise((resolve,reject)=>{
      const api=window.__skyReview, start=performance.now();
      const stats={ordinary:[],landmarks:[],cells:[],peak:{},visibleMin:Infinity,visibleMax:0};
      let i=0,best=Infinity,last=start,prev,frames=0;
      function step(at){
        const s=api.state(),b=s.buildings,[x,,z]=s.pose.position;
        const fail=message=>reject(Error(message+' '+JSON.stringify([i,x,z,s.support])));
        if(!s.support.supportId || s.contextLost || b.errors.length || b.peak>2) return fail('Walking state');
        if(Math.abs(s.walkSpeed-(fast?5.7:3.8))>.001) return fail('Speed');
        for(const [id,item] of Object.entries(b.placements)){
          if(item.visibleModels+Number(item.proxyVisible)!==1) return fail('Ownership '+id);
          if(mode!=='auto' && (item.activeLod!==Number(mode.at(-1)) || !b.settled)) return fail('Fixed selection '+id);
          const previous=prev?.buildings.placements[id].activeLod;
          if(prev && previous!==item.activeLod) stats.ordinary.push([at,x,z,id,previous,item.activeLod]);
        }
        if(prev) {
          for (const [id,item] of Object.entries(s.landmarks.placements)){
            const old=prev.landmarks.placements[id].activeLod;
            if(item.activeLod!==old) stats.landmarks.push([at,x,z,id,old,item.activeLod]);
          }
          if(s.bridge.activeLod!==prev.bridge.activeLod)
            stats.landmarks.push([at,x,z,'Rainbow Bridge',prev.bridge.activeLod,s.bridge.activeLod]);
          if(String(prev.handscroll.visibleCells)!==String(s.handscroll.visibleCells))
            stats.cells.push([at,x,z,s.handscroll.visibleCells]);
        }
        stats.visibleMin=Math.min(stats.visibleMin,b.inCells);
        stats.visibleMax=Math.max(stats.visibleMax,b.inCells);
        const c=b.cache;
        for(const [k,n] of Object.entries({draws:s.drawCalls,triangles:s.triangles,geometries:s.allocations.geometries,
          textures:s.allocations.textures,mergedBytes:c.mergedBytes,sourceBytes:c.sourceBytes+b.far.sourceBytes,
          activeBatches:b.batches,inCellBatches:b.cellBatches,instances:b.instances})) stats.peak[k]=Math.max(stats.peak[k]??0,n);
        prev=s;
        frames++;
        const [u,v]=path[i], d=Math.hypot(u-x,v-z);
        if(d<.25){
          best=Infinity;
          if(++i===path.length) return resolve({...stats,frames,start,end:at});
        } else if (d<best-.01){
          best=d;
          last=at;
        } else if(performance.now()-last>4000) return fail('No progress');
        const [nx,nz]=path[i];
        api.orient(Math.atan2(x-nx,z-nz),-.03);
        requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    }),{path,mode:r.mode,fast});
  } finally {
    await p.keyboard.up('w');
    if(fast) await p.keyboard.up('Shift');
    trace=await p.evaluate(()=>window.__skyReview.stopWalkingTrace());
  }
  const m=await timed;
  const end=await settle(p);
  check(end,r.mode);
  assert.equal(end.support.rejectedSteps,0);
  assert(m.walkingSamples>.97*m.samples);
  const regions=[],supports=[];
  let a=x,c=z,distance=0,seconds=0;
  for(const t of trace){
    distance+=Math.hypot(t.x-a,t.z-c);
    seconds+=t.delta;
    a=t.x;c=t.z;
    const region=regionAt(a).id;
    if(region!==regions.at(-1)) regions.push(region);
    if(t.supportId!==supports.at(-1)) supports.push(t.supportId);
  }
  const b=await p.evaluate(()=>window.__skyReview.buildingReport());
  const builds=b.callbacks.filter(q=>q.at>=log.start && q.at<=log.end);
  if(r.mode!=='auto'){
    assert.equal(log.ordinary.length,0);
    assert.equal(end.buildings.rebuilds.count,r.initial.rebuilds.count);
    assert.equal(end.buildings.started,r.initial.started);
    assert(!builds.length);
  }
  const events={};
  for(const key of ['ordinary','landmarks','cells']){
    events[key]=log[key].map(([t,x,z,...values])=>[+(t-log.start).toFixed(1),+x.toFixed(2),+z.toFixed(2),...values]);
    delete log[key];
  }
  r.tests.push({name,quality:m.quality,water:m.river.actualMode,res:m.res,fast,speed:fast?5.7:3.8,
    start:before.pose,end:end.pose,waypoints:path,regions,supports,seconds,distance,rejections:end.support.rejectedSteps,
    timing:timing(m),events,log,builds,ordinaryChanges:events.ordinary.length,resources:resources(end)});
  console.log(r.mode,name,Math.round(distance),m.gpuMedianMs,m.timing.submittedIntervals.p95Ms,events.ordinary.length);
}
async function gate(p,r) {
  const swap=r.study==='swap';
  await pose(p,[82,-24,-Math.PI/2],swap?'low':'review','far-bank');
  await walk(p,r,'through-gate',[[93,-24],[99,-24],[142,-24],[177,-24],[186,-24]],swap,swap?17000:26000);
  await p.evaluate(quality=>{
    const menu=document.getElementById('quality');
    menu.value=quality;menu.dispatchEvent(new Event('change'));
  },swap?'review':'low');
  await walk(p,r,'junction-return',[[142,-24],[142,-40],[156,-40],[142,-40],[142,-24],[99,-24],[93,-24],[82,-24]],!swap,swap?41000:27000);
  assert(r.tests.every(t=>t.supports.includes('gate-crossing')));
  assert(r.tests[1].supports.includes('city-inland'));
}
async function dense(p,r) {
  await pose(p,[127,-24,-Math.PI/2],'review','city-bank');
  await walk(p,r,'east',[[244,-24]],false,30000);
  await walk(p,r,'west',[[127,-24]],false,30000);
}
async function long(p,r) {
  await pose(p,[-257,24,-Math.PI/2],'review','rural-bank');
  await walk(p,r,'scroll',[...routePoints.slice(1,-1),[483,24],routePoints.at(-1)],true,144000);
  const t=r.tests[0];
  assert.deepEqual(t.regions,['R1','R2a','R2b','R3','R4','R5']);
  assert(t.distance>832 && t.distance<860 && t.supports.length===17);
}

// Separate input-driven frame strip at the shop-174 near boundary. These
// readbacks are deliberately excluded from timed walking windows.
async function pictures(p,r) {
  await pose(p,[143,-24,-Math.PI/2],'review','city-bank');
  await p.locator('#world').focus();
  await p.keyboard.down('w');
  let shots;
  try {
    shots=await p.evaluate(()=>new Promise((resolve,reject)=>{
      const shots=[], start=performance.now();
      function tick(now){
        const s=window.__skyReview.state(),[x,,z]=s.pose.position;
        if(now-start>9000) return reject(Error('Capture stalled'));
        if(x>=155.5){
          const image=document.getElementById('world').toDataURL('image/jpeg',.93).split(',')[1];
          shots.push({x,z,now,fov:s.fov,water:s.river.actualMode,quality:s.quality,
            shop174:s.buildings.placements['city-shop-174'].activeLod,levels:Object.fromEntries(
              Object.entries(s.buildings.placements).map(([k,v])=>[k,v.activeLod])),image});
          if(shots.length===10) return resolve(shots);
        }
        requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    }));
  } finally {await p.keyboard.up('w');}
  for(const [i,shot] of shots.entries()){
    shot.file=r.mode+'-'+i+'.jpg';
    const data=Buffer.from(shot.image,'base64');
    assert(data.length>30000 && shot.water==='b' && shot.fov===62);
    await writeFile(dir+'/'+shot.file,data);
    delete shot.image;
  }
  if(r.mode==='auto') {
    assert.equal(shots[0].shop174,1);
    assert.equal(shots.at(-1).shop174,0);
  } else assert(shots.every(s=>Object.values(s.levels).every(n=>n===Number(r.mode.at(-1)))));
  r.tests.push(...shots);
}
async function bridgeWalk(p,r){
  await pose(p,[-46,22.5,-Math.PI/2],'review','near-bank');
  const route=[[-34,22.5],[-27,24],[0,24],[0,-24],[30,-24]];
  await walk(p,r,'outbound',route,false,30000);
  await walk(p,r,'return',[[0,-24],[0,24],[-27,24],[-34,22.5],[-46,22.5]],false,30000);
  for(const yaw of [0,Math.PI,Math.PI/2,-Math.PI/2,0]){
    await p.evaluate(y=>window.__skyReview.orient(y,-.05),yaw);
    await frames(p);
    check(await snap(p),r.mode);
  }
  await p.evaluate(()=>document.getElementById('restore').click());
  const warm=await settle(p);
  check(warm,r.mode);
  assert.equal(warm.cameraMode,'PAINTING_VIEW');
  assert.equal(warm.buildings.started,r.initial.started);
  assert.equal(warm.buildings.rebuilds.count,r.initial.rebuilds.count);
  r.warmReturn=resources(warm);
}
const studies={views,gate,swap:gate,dense,repeat:dense,long,pictures,bridgeWalk};
await mkdir(dir,{recursive:true});
const site=await serveSite({root,port:0,mount:'/study/qingming/',quiet:true});
const browser=await chromium.launch({channel:'chrome',headless:display!=='headed'});
try {
  const session=await browser.newBrowserCDPSession();
  const devices=(await session.send('SystemInfo.getInfo')).gpu.devices;
  await session.detach();
  for(const mode of targets.length?targets:modes) {
    assert(modes.includes(mode));
    const p=await browser.newPage({viewport,deviceScaleFactor:1});
    const r={study,mode,display,version:browser.version(),viewport,dpr:1,devices,cpu:cpus()[0].model,os:release(),
      startedUTC:new Date().toISOString(),tests:[],errors:[]};
    p.on('pageerror',e=>r.errors.push(e.message));
    p.on('console',m=>{if(m.type()==='error') r.errors.push(m.text());});
    try {
      await p.bringToFront();
      await enter(p,r);
      console.log(mode,'ready',Math.round(r.readiness.at),r.initial.batches,r.initial.triangles);
      await studies[study](p,r);
      assert.deepEqual(r.errors,[]);
      r.passed=true;
    } catch(error) {r.failure=error.message;throw error;}
    finally{
      r.finishedUTC=new Date().toISOString();
      await writeFile(dir+'/'+(revision?study:mode)+'.json',JSON.stringify(r,null,2)+'\n');
      await p.close();
    }
  }
} finally {
  await browser.close();
  site.server.close();
}
