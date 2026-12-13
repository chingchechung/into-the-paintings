// First run the accepted site intact. Only the separate study copy loads the controls below.
import assert from 'node:assert/strict';
import { cp, mkdir, readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { cpus, release } from 'node:os';
import { join } from 'node:path';
import { chromium } from 'playwright-core';
import { serveSite } from '../scripts/serve.mjs';

const [pass='baseline'] = process.argv.slice(2);
const out = '.review-output/phase-12c1/investigation';
const accepted = '.review-output/phase-12b/production/verification/static';
const inventory = JSON.parse(await readFile('docs/evidence/phase-12b/production/runtime-inventory.json'));
const zip = await readFile(join(accepted,'..',inventory.archive));
assert.equal(createHash('sha256').update(zip).digest('hex'),inventory.zipSha256);
assert.equal(inventory.files.length,149);
for (const {path,sha256} of inventory.files)
  assert.equal(createHash('sha256').update(await readFile(join(accepted,path))).digest('hex'),sha256);
const baseline = pass==='baseline';
const root = baseline ? accepted : join(out,pass+'-study');
const viewport = {width:1920,height:1080};
const trials = [];
const errors = [];
const report = {pass,archive:inventory.zipSha256,headless:true,viewport,dpr:1,os:release(),cpu:cpus()[0].model,trials,errors};
const pick=(o,keys)=>Object.fromEntries(keys.split(' ').map(k=>[k,o[k]]));
await mkdir(out,{recursive:true});
if(!baseline) await prepare();
const site = await serveSite({root,port:0,mount:'/study/'});
const browser = await chromium.launch({channel:'chrome',headless:true});
const page = await browser.newPage({viewport,deviceScaleFactor:1});
const pause=async()=>{
  await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(done)))));
  await page.waitForFunction(()=>!window.__skyReview.state().landmarks.pending);
  await page.waitForTimeout(450);
};
const position=async (position,target)=>{
  await page.evaluate(({position,target})=>{
    const [x,y,z]=target.map((v,i)=>v-position[i]);
    window.__skyReview.setPose({position,yaw:Math.atan2(-x,-z),pitch:Math.atan2(y,Math.hypot(x,z))});
    window.__skyReview.setTime(6);
  },{position,target});
  await pause();
};
const palace=async()=>{
  // Reproduce the hysteresis history of the accepted street-to-pool benchmarks.
  await position([426,8.4,34],[449,2,48]);
  await position([481,9,67],[476,5,49]);
};
async function sample(name,repeat,ms) {
  const s=await page.evaluate(d=>window.__skyReview.measure(d),ms);
  assert(!s.contextLost && !s.landmarks.pending && !s.gpuDisjoint && s.gpuSamples>3);
  assert.equal(s.prototype.style,'l2');
  assert.equal(s.fov,50);
  assert.equal(s.prototype.time,6);
  assert.equal(s.prototype.motion,false);
  assert.equal(s.prototype.population,'medium');
  assert.equal(s.prototype.technique,'batched');
  assert(Object.values(s.landmarks.placements).every(p=>p.assets.every(a=>a.status==='ready')));
  const record={name,repeat,...pick(s,'durationMs samples gpuMedianMs gpuP95Ms gpuP99Ms gpuSamples gpuDisjoint cpuSubmitMedianMs drawCallMedian triangleMedian allocations res pose fov quality'),
    ...pick(s.timing,'mainDrawsMedian mainTrianglesMedian reflectionDrawsMedian reflectionTrianglesMedian submittedIntervals cpuSubmit hiddenCallbacks overMs'),
    renderer:s.gpu,population:s.population.visibleCount,prototype:s.prototype,water:s.river.actualMode,
    cells:s.handscroll.visibleCells,reflection:s.river.reflectionTarget,
    active:Object.fromEntries(Object.entries(s.landmarks.placements).filter(([,p])=>p.activeLod!==null).map(([id,p])=>[id,p.activeLod]))};
  if(baseline || name==='full'){
    const views=JSON.parse(await readFile('docs/evidence/phase-12b/production/chrome-headless.json')).sites.production.trials;
    const ref=views.find(v=>v.name===(name==='C2'?'C2':'palace') && v.quality===s.quality);
    for (const key of ['pose','res','drawCallMedian','triangleMedian','water','population','active']) assert.deepEqual(record[key],ref[key],key);
  }
  trials.push(record);
  console.log(s.quality,name,repeat,s.drawCallMedian,s.triangleMedian,s.gpuMedianMs);
}
try {
  report.browser=browser.version();
  const cdp=await browser.newBrowserCDPSession();
  report.devices=(await cdp.send('SystemInfo.getInfo')).gpu.devices;
  await cdp.detach();
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',e=>{if(e.type()==='error') errors.push(e.text());});
  await page.goto(site.url+'?painting=qingming-riverside&review=1&environment-motion=off');
  await page.locator('#stage[data-ready="true"][data-bridge-state="ready"]').waitFor();
  await pause();
  report.cold=await page.evaluate(()=>{
    const s=window.__skyReview.state();
    return {firstRenderMs:s.firstRenderMs,firstSubmitMs:s.firstSubmitMs,bytes:performance.getEntriesByType('resource').reduce((n,r)=>n+r.transferSize,0)};
  });
  if (baseline) {
    for(const quality of ['review','low']){
      if(quality==='low'){
        await page.locator('#restore').click();
        await page.locator('#quality').evaluate(el=>{el.value='low';el.dispatchEvent(new Event('change'));});
        await pause();
      }
      for(const name of ['C2','palace']){
        if(name==='palace') await palace();
        await page.waitForTimeout(600);
        for(const repeat of [1,2]) await sample(name,repeat,quality==='review'?30000:6000);
      }
    }
  } else await investigation();
  report.transfers=await page.evaluate(()=>performance.getEntriesByType('resource')
    .filter(r=>r.name.endsWith('.glb')).map(r=>({path:new URL(r.name).pathname,transfer:r.transferSize,body:r.encodedBodySize,duration:r.duration})));
  assert.deepEqual(errors,[]);
  await writeFile(join(out,pass+'.json'),JSON.stringify(report,null,2)+'\n');
} finally {
  await browser.close();
  await new Promise(resolve=>site.server.close(resolve));
}

async function prepare(){
  assert(['preflight','ablation'].includes(pass));
  await cp(accepted,root,{recursive:true});
  await cp('review/phase-12c1/palace.js',join(root,'palace.js'));
  const file=join(root,'src/worlds/qingming-riverside/visual-prototype.js');
  let script=await readFile(file,'utf8');
  const inject=(needle,replacement)=>{
    assert.equal(script.split(needle).length,2);
    script=script.replace(needle,replacement);
  };
  const gl='const { renderer, backend, context } = openWebGL(canvas);';
  inject(gl,gl+"\n  watchCompilation(context);");
  inject('let refreshLandmarks,', 'const study = window.__palace = install(scene,camera,renderer,models);\n  let refreshLandmarks,');
  inject('probe?.timer?.begin();', "if(study.timing!=='main') probe?.timer?.begin();");
  inject('probe?.timer?.end();', "if(study.timing!=='reflection') probe?.timer?.end();");
  const reflection='river.renderReflection({ renderer, scene, camera, quality });';
  inject(reflection,reflection+"\n    if(study.timing==='reflection') probe?.timer?.end();\n    if(study.timing==='main') probe?.timer?.begin();");
  await writeFile(file,"import {install,watchCompilation} from '../../../palace.js';\n"+script);
}

async function investigation() {
  const check=pass==='preflight';
  await palace();
  const run=async(name,index,ms)=>{
    const mode=['lod0','lod1','lod2','proxy'].includes(name)?name:'auto';
    await page.evaluate(m=>window.__palace.level(m),mode);
    await page.waitForFunction(()=>!window.__skyReview.state().landmarks.pending);
    if(mode!=='proxy') await page.evaluate(test=>window.__palace.apply(test),name);
    await pause();
    await sample(name,index,check?700:ms);
    assert.deepEqual(trials.at(-1).pose,trials[0].pose);
    assert.equal(trials.at(-1).water,'b');
    if(['full','no-normal','unlit','no-maps','nearest','base-only','half','roof-first',
      'roof-only','wall-only','split','main','reflection'].includes(name)){
      assert.equal(trials.at(-1).triangleMedian,74992);
      if(name!=='split') assert.equal(trials.at(-1).drawCallMedian,143);
    }
    if(name==='split') assert(trials.at(-1).drawCallMedian>143);
  };
  report.coverage=await page.evaluate(()=>window.__palace.coverage());
  report.frameDraws=await page.evaluate(async()=>{
    const p=window.__palace;
    const draws=p.inspect();
    await new Promise(done=>requestAnimationFrame(done));
    p.clear();
    return draws;
  });
  report.shaderWarmup=await page.evaluate(async()=>{
    const p=window.__palace;
    const results=[];
    for (const test of ['full','no-normal','unlit','no-maps','nearest','base-only','full']) {
      p.clear();
      const before=p.programs();
      const start=performance.now();
      p.apply(test);
      await new Promise(done=>requestAnimationFrame(done));
      results.push({test,msUntilNextFrame:performance.now()-start,before,after:p.programs()});
    }
    p.clear();
    return results;
  });
  const screens=['main','reflection','proxy','hide-family','no-palace','no-wing','no-south',
    'lod0','lod1','lod2','no-roof_tile','no-corbel_trim','no-colored_timber','lattice',
    'no-warm_wall','no-stone_podium','unlit','no-maps','base-only','nearest','half','split','no-normal','roof-only','wall-only'];
  if(check) {
    await run('full',1);
    await run('roof-first',1);
    for(const name of screens) await run(name,1);
  } else {
    // Interleave controls and a fixed-geometry submission-order change. Reverse the short test order.
    for(const repeat of [1,2]){
      await run(repeat===1?'full':'roof-first',repeat,30000);
      for(const name of repeat===1?screens:screens.toReversed()) await run(name,repeat,2400);
      await run(repeat===1?'roof-first':'full',repeat,30000);
    }
  }
  await page.evaluate(()=>window.__palace.clear());
  await pause();
  // Trace separately so tracing overhead is excluded from the timer runs.
  const cdp=await page.context().newCDPSession(page);
  const events={};
  cdp.on('Tracing.dataCollected',({value})=>{
    for(const {name,dur} of value) if(Number.isFinite(dur) && /DrawFrame|GPUTask|AnimationFrame::Render|FireAnimationFrame|SubmitCompositorFrame|RasterTask/.test(name)) {
      const e=(events[name]??={count:0,totalUs:0,maxUs:0});
      e.count++; e.totalUs+=dur; e.maxUs=Math.max(e.maxUs,dur);
    }
  });
  const completed=new Promise(resolve=>cdp.once('Tracing.tracingComplete',resolve));
  await cdp.send('Tracing.start',{categories:'devtools.timeline,gpu,cc',transferMode:'ReportEvents'});
  await page.waitForTimeout(1600);
  await cdp.send('Tracing.end');
  await completed;
  report.trace={windowTargetMs:1600,events};
  report.compilation=await page.evaluate(()=>window.__compilation);
  await cdp.detach();
  for (const test of ['full','roof-first','full-repeat']) {
    await page.evaluate(mode=>{
      window.__palace.clear();
      window.__palace.apply(mode);
    },test);
    await pause();
    await page.screenshot({path:join(out,test+'.png')});
  }
}
