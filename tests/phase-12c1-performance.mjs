// Directly exercise the existing frame scheduler, CPU and disjoint GPU timers.
import { strict as assert } from 'node:assert';
import { mkdir, writeFile } from 'node:fs/promises';
import { cpus, release } from 'node:os';
import { chromium } from 'playwright-core';
import { serveSite } from '../scripts/serve.mjs';

const [display='headless', output='.review-output/phase-12c1/benchmarks', focus='30000', other='1100'] = process.argv.slice(2);
const headless = display==='headless', smoke = display==='smoke';
const viewport = {width:1920,height:1080};
const methods = ['control','individual','instanced','static'];
const views = [
  ['C2'], ['gate',[94,4.6,-24],[111,6,-24]], ['street',[151,2.86,-24],[180,3,-24]],
  ['timber',[288,9,17],[320,2.8,0]], ['waterfront',[306,4.4,17],[286,2,-5]],
  ['gateway',[376,2.86,24],[395,4,24]], ['pool',[426,8.4,34],[449,2,48]],
  ['palace',[481,9,67],[476,5,49]], ['outlook',[487,4.46,26.2],[458,2.3,56]],
  ['river',[-143,2.86,24],[-111,3,25]],
];
const report = {display,viewport,dpr:1,os:release(),cpu:cpus()[0].model,views,errors:[],runs:[]};
const pick = (o,keys)=>Object.fromEntries(keys.split(' ').map(k=>[k,o[k]]));
const frames = p=>p.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(done)))));
const digest = state=>state && ({
  ...pick(state,'textures materials geometries sourceBytes peak'),
  batches:state.cells.filter(c=>c.batches).map(({members,placements,...cell})=>cell),
  placements:Object.fromEntries(state.cells.flatMap(c=>c.placements).filter(p=>p.lod!==null).map(p=>[p.id,p.lod])),
  transferBody:state.loads.reduce((n,r)=>n+r.bytes,0),
});
async function run(method,repeat) {
  const ordinary = method==='control';
  const site = await serveSite({root:'.review-output/phase-12c1/'+(ordinary?'verification/static':'gallery'),
    port:0,mount:'/perf/',quiet:true});
  const page = await browser.newPage({viewport,deviceScaleFactor:1});
  const run = {method,repeat,startedUTC:new Date().toISOString(),trials:[]};
  report.runs.push(run);
  page.on('pageerror',e=>report.errors.push(e.message));
  page.on('console',m=>{if (m.type()==='error') report.errors.push(m.text());});
  try {
    await page.goto(site.url+'?painting=qingming-riverside&review=1&environment-motion=off'+(ordinary?'':'&modular=C2'));
    await page.locator('#stage[data-ready=true][data-bridge-state=ready]').waitFor({timeout:15000});
    if (!ordinary) await page.selectOption('#study-strategy',method);
    await page.evaluate(()=>window.__skyReview.setCapture(true));
    for (const quality of smoke || !headless ? ['review'] : ['review','low']) {
      if (quality==='low') await page.evaluate(()=>{
        document.getElementById('restore').click();
        const el = document.getElementById('quality');
        el.value = 'low'; el.dispatchEvent(new Event('change'));
      });
      for (const [name,position,target] of views) {
        const cluster = name==='river' || name==='street';
        if (!headless && !cluster && !['C2','palace'].includes(name)) continue;
        const start = await page.evaluate(({position,target})=>{
          if (position) {
            const [x,y,z] = target.map((v,i)=>v-position[i]);
            window.__skyReview.setPose({position,yaw:Math.atan2(-x,-z),pitch:Math.atan2(y,Math.hypot(x,z))});
          }
          window.__skyReview.setTime(6);
          return performance.now();
        },{position,target});
        await frames(page);
        await page.waitForFunction(()=>!window.__skyReview.state().landmarks.pending &&
          (!window.__modular || window.__modular.state().settled) &&
          document.getElementById('stage').dataset.bridgeState==='ready');
        const readyMs = await page.evaluate(start=>performance.now()-start,start);
        await page.waitForTimeout(smoke ? 50 : 350);
        const duration = Number(cluster && quality==='review' ? focus : other);
        const {sample,s,transfer} = await page.evaluate(async duration=>{
          const s = await window.__skyReview.measure(duration);
          return {s,sample:window.__modular?.state(),
            transfer:performance.getEntriesByType('resource').reduce((n,r)=>n+r.transferSize,0)};
        },duration);
        assert(s.samples>3 && !s.contextLost && !s.landmarks.pending);
        assert.equal(s.quality,quality);
        assert.equal(s.river.actualMode,quality==='review'?'b':'a');
        assert.deepEqual([s.prototype.style,s.prototype.population,s.prototype.technique,s.prototype.time,s.fov],
          ['l2','medium','batched',6,50]);
        assert(Object.values(s.landmarks.placements).every(p=>p.assets.every(a=>a.status==='ready')));
        assert.equal(sample?.strategy,ordinary ? undefined : method);
        if (sample) assert(sample.settled && sample.loads.every(r=>r.status==='ready'));
        const trial = {name,quality,readyMs,transfer,sample:digest(sample),
          ...pick(s,'durationMs samples gpuMedianMs gpuP95Ms gpuP99Ms gpuSamples gpuDisjoint cpuSubmitMedianMs drawCallMedian triangleMedian allocations res firstRenderMs firstSubmitMs pose fov'),
          ...pick(s.timing,'mainDrawsMedian mainTrianglesMedian reflectionDrawsMedian reflectionTrianglesMedian submittedIntervals cpuSubmit hiddenCallbacks overMs'),
          gpu:s.gpu, population:s.population.visibleCount,prototype:s.prototype,water:s.river.actualMode,
          cells:s.handscroll.visibleCells,reflect:s.handscroll.reflectiveCells,bridge:s.bridge.activeLod,
          landmarks:Object.fromEntries(Object.entries(s.landmarks.placements).map(([id,r])=>[id,r.activeLod]))};
        const match = report.runs[0].trials[run.trials.length];
        if (match) for (const k of ['name','quality','res','pose','fov','prototype','cells','reflect','water','bridge','landmarks','population'])
          assert.deepEqual(trial[k],match[k],method+'/'+name+' '+k);
        if (sample && method!=='individual') {
          const a = report.runs[1].trials[run.trials.length].sample;
          assert.deepEqual(trial.sample.placements,a.placements);
          const count = sample=>sample.batches.reduce((n,c)=>n+c.triangles,0);
          assert.equal(count(trial.sample),count(a));
        }
        if (name==='C2' && quality==='review') {
          assert.equal(trial.drawCallMedian,217);
          assert.equal(trial.triangleMedian,309798);
        }
        if (sample && cluster) assert(trial.sample.batches.length>0);
        console.log(method,repeat,quality,name,trial.drawCallMedian,trial.triangleMedian,s.gpuMedianMs);
        run.trials.push(trial);
        run.objects = sample && pick(sample,'loads migrations');
        await writeFile(output+'/'+display+'.json',JSON.stringify(report,null,2)+'\n');
      }
    }
    run.files = await page.evaluate(()=>performance.getEntriesByType('resource')
      .filter(r=>r.name.endsWith('.glb')).map(r=>({file:r.name.split('/').at(-1),
        transferBytes:r.transferSize,encoded:r.encodedBodySize,duration:r.duration})));
    if (ordinary) assert(!run.files.some(f=>/shop-|farmhouse|dwelling|workshop|quay-store|storage-wing/.test(f.file)));
  } finally {
    await page.close();
    site.server.close();
  }
}

await mkdir(output,{recursive:true});
const browser = await chromium.launch({channel:'chrome',headless:headless || smoke});
try {
  report.version = browser.version();
  const session = await browser.newBrowserCDPSession();
  report.devices = (await session.send('SystemInfo.getInfo')).gpu.devices;
  await session.detach();
  for (let i=1;i<=(smoke?1:2);i++)
    for (const method of i===1 ? methods : methods.slice().reverse()) await run(method,i);
  assert.deepEqual(report.errors,[]);
  report.passed = true;
  await writeFile(output+'/'+display+'.json',JSON.stringify(report,null,2)+'\n');
} finally { await browser.close(); }
