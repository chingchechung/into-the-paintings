import { strict as assert } from 'node:assert';
import { mkdir,writeFile } from 'node:fs/promises';
import { chromium } from 'playwright-core';
import { serveSite } from '../scripts/serve.mjs';
import { profile } from '../scripts/architecture/modular-profile.mjs';

const [channel='chrome',output='.review-output/phase-12c1/samples/'+channel, mode='all'] = process.argv.slice(2);
const viewport = {width:1600,height:900};
const site = await serveSite({root:'.review-output/phase-12c1/gallery',port:0,mount:'/review/phase-12c1/',quiet:true});
const base = site.url+'?painting=qingming-riverside&review=1&environment-motion=off&modular=';
const browser = await chromium.launch({channel});
const report = {channel,version:browser.version(),viewport,dpr:1,shots:[],walks:[],errors:[],checks:[]};
await mkdir(output,{recursive:true});
const page = await browser.newPage({viewport,deviceScaleFactor:1});
const samples = [];
page.on('pageerror',error=>report.errors.push(error.message));
page.on('request',r=>{if (r.url().includes('/samples/')) samples.push(r.url().split('/').at(-1));});
const frames = ()=>page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(done)))));
const state = ()=>page.evaluate(()=>window.__modular.state(true));
async function wait() {
  await frames();
  await page.waitForFunction(()=>window.__modular.state().settled && !window.__skyReview.state().landmarks.pending);
  await frames();
}
async function enter(id) {
  await page.goto(base+id);
  await page.locator('#stage[data-ready="true"]').waitFor({timeout:12000});
  await wait();
}
async function choose(options) {
  await page.evaluate(options=>{
    for (const [id,v] of Object.entries(options)) {
      const field = document.getElementById('study-'+id);
      field.value = v;
      if (field.value !== v) throw new Error('Unknown '+v);
      field.dispatchEvent(new Event('change'));
    }
  },options);
  await wait();
}
const shot = async (name,options={},save=true)=>{
  await choose(options);
  const s = await page.evaluate(()=>window.__skyReview.state());
  const {strategy,level,cells,loads} = await state();
  assert(!s.contextLost && loads.every(r=>r.status==='ready'));
  const active = cells.filter(c=>c.batches);
  const placements = active.flatMap(c=>c.placements).filter(p=>p.lod!==null);
  assert.equal(placements.length>0,strategy!=='proxy');
  assert(active.every(c=>c.visible && c.reflective===s.handscroll.reflectiveCells.includes(c.id)));
  assert(placements.every(p=>p.proxyRows===0));
  assert.equal(s.prototype.time,6);
  const view = await page.locator('#study-view').inputValue();
  const record = {name,view,strategy,level,pose:s.pose,fov:s.fov,quality:s.quality,water:s.river.actualMode,
    prototype:s.prototype,lods:Object.fromEntries(placements.map(p=>[p.id,p.lod]))};
  if (save) {
    await page.screenshot({path:output+'/'+name+'.jpg',quality:93});
    report.shots.push(record);
  }
  return record;
};

async function capture() {
  await enter('stage-village-farmhouse');
  await page.screenshot({path:output+'/interface.jpg',quality:93});
  const pose = ()=>page.evaluate(()=>window.__skyReview.state().pose.position);
  const first = await pose();
  await page.mouse.move(720,415);
  await page.mouse.down();
  await page.mouse.move(875,395,{steps:6});
  await page.mouse.up();
  const rotated = await pose();
  assert.notDeepEqual(rotated,first);
  await page.mouse.wheel(0,-200);
  await frames();
  assert.notDeepEqual(await pose(),rotated);
  report.checks.push('turntable drag and zoom');
  await page.evaluate(()=>window.__skyReview.setCapture(true));
  for (const {id} of profile) {
    await shot(id,{subject:id,view:'orbit',lod:'0'});
    if (['stage-village-farmhouse','west-quay-store'].includes(id)) {
      for (const lod of ['1','2']) await shot(id+'-lod'+lod,{lod});
      for (const view of ['side','water','walk','close']) await shot(id+'-'+view,{view,lod:'0'});
    }
  }
  for (const subject of ['river','street']) {
    for (const view of ['walk','reverse','overview','side','water','close']) {
      let match;
      for (const strategy of ['proxy','individual','instanced','static']) {
        const record = await shot([subject,view,strategy].join('-'),{subject,view,strategy,lod:'auto'},
          view==='walk' || view==='reverse' || strategy==='static' || strategy==='proxy');
        if (match) {
          for (const k of ['pose','quality','water','prototype','fov']) assert.deepEqual(record[k],match[k]);
          if (strategy !== 'individual') assert.deepEqual(record.lods,match.lods);
        }
        match = record;
      }
    }
    await choose({quality:'low',view:'walk'});
    assert.equal((await shot(subject+'-low')).water,'a');
    await choose({quality:'review'});
    console.log('Matched',subject);
  }
  assert.equal(samples.length,new Set(samples).size);
  assert.equal(report.shots.length,56);
  const {textures,materials,geometries,sourceBytes,loads} = await state();
  report.tour = {textures,materials,geometries,sourceBytes,loads};
}

async function walk() {
  await enter('C2');
  assert.equal((await state()).loads.length,0);
  for (const [subject,x,z] of [['river',-143,24],['street',151,-24]]) {
    await choose({subject,view:'walk',strategy:'instanced',lod:'auto'});
    await page.evaluate(({x,z})=>{
      const api = window.__skyReview;
      api.setGroundedPose({position:[x,2.86,z],yaw:-Math.PI/2,pitch:0});
      api.startWalkingTrace();
      document.getElementById('world').focus();
    },{x,z});
    await wait();
    const measure = page.evaluate(()=>window.__skyReview.measure(6500));
    await page.keyboard.down('Shift');
    for (const key of ['w','s']) {
      await page.keyboard.down(key);
      await page.waitForFunction(({x,key})=>{
        const delta = window.__skyReview.state().pose.position[0]-x;
        return key==='w' ? delta>=30 : delta<=.5;
      },{x,key},{timeout:16500});
      await page.keyboard.up(key);
    }
    await page.keyboard.up('Shift');
    const metrics = await measure;
    const trace = await page.evaluate(()=>window.__skyReview.stopWalkingTrace());
    assert(trace.length>20 && trace.every(r=>r.supportId && Math.abs(r.y-2.86)<.01 && Math.abs(r.z-z)<.01));
    assert(Math.abs(trace.at(-1).x-x)<2);
    const {migrations} = await state();
    assert(migrations.length>4);
    report.walks.push({subject,steps:trace.length, supports:[...new Set(trace.map(r=>r.supportId))],
      first:trace[0],last:trace.at(-1),farthest:Math.max(...trace.map(r=>r.x)),migrations,
      windowMs:metrics.durationMs,timing:metrics.timing,gpu:[metrics.gpuMedianMs,metrics.gpuP95Ms,metrics.gpuP99Ms]});
    console.log(subject,trace.length,trace.at(-1).x);
  }
  await choose({subject:'street',strategy:'instanced',view:'walk',lod:'0'});
  const all = await state();
  const city = all.cells.find(c=>c.id==='city-market');
  assert.equal(city.batches,5);
  assert(city.instances>10 && new Set(city.members.map(i=>i.id)).size===5);
  assert.equal(new Set(city.members.map(i=>i.color.join())).size,5);
  assert.equal(all.textures.uniqueTextures,6);
  report.city = city;
  for (let i=0;i<4;i++) {
    await choose({subject:'C2'});
    assert((await state()).cells.every(c=>!c.batches));
    await choose({subject:'street'});
    assert.deepEqual((await state()).cells.find(c=>c.id==='city-market'),city);
    assert.equal((await state()).loads.length,all.loads.length);
  }
  report.checks.push('four reentries, identical matrices and colors, no extra transfers');
}

async function faults() {
  const file = '**/samples/city-shop-153-lod0.glb';
  for (const malformed of [false,true]) {
    await page.route(file,r=>r.fulfill({status:malformed?200:404,body:'test'}));
    await enter('street');
    const s = await state();
    assert.equal(s.loads.filter(r=>r.status==='fallback').length,1);
    const items = s.cells.find(c=>c.id==='city-market').placements;
    assert(items[0].proxyRows>0 && items.slice(1).every(p=>p.proxyRows===0));
    await page.unroute(file);
  }
  report.checks.push('404 and invalid bytes affect only the selected placement');
  let resume;
  const hold = new Promise(done=>{resume=done;});
  await page.route(file,async r=>{ await hold; await r.continue().catch(()=>{}); });
  await page.goto(base+'street');
  await page.waitForFunction(()=>window.__modular?.state().busy && window.__modular.state().loads.length>=3);
  await page.evaluate(()=>{window.studyBeforeStop=window.__modular.state;});
  await page.click('#painting-selection');
  await page.click('[data-painting-id="starry-night"]');
  await page.waitForURL(u=>u.searchParams.get('painting')==='starry-night');
  resume();
  const requests = samples.length;
  await page.locator('#stage[data-ready=true]:not([inert])').waitFor();
  await frames();
  const stopped = await page.evaluate(()=>window.studyBeforeStop?.());
  if (stopped) assert(stopped.stopped && !stopped.textures.uniqueTextures && !stopped.loads.length);
  assert.equal(await page.locator('#building-study').count(),0);
  assert.equal(samples.length,requests);
  await page.goto(site.url+'?painting=qingming-riverside');
  await page.locator('#stage[data-ready=true]').waitFor();
  assert.equal(await page.locator('#building-study').count(),0);
  assert.equal(samples.length,requests);
  report.checks.push('pending switch, no requests from Starry Night or plain Qingming');
  report.sameDocumentDisposal = stopped ?? 'navigation replaced document';
  await enter('river');
  report.pagehide = await page.evaluate(()=>{
    const state = window.__modular.state;
    const before = state().textures.uniqueTextures;
    window.dispatchEvent(new PageTransitionEvent('pagehide'));
    return {before,after:state()};
  });
  const {before,after} = report.pagehide;
  assert.equal(before,6);
  assert(after.stopped && !after.geometries && !after.materials && !after.loads.length &&
    !after.textures.uniqueTextures && after.cells.every(c=>!c.batches));
  report.checks.push('explicit pagehide releases all sample references');
}
try {
  if (mode!=='check') await capture();
  if (mode!=='capture') { await walk(); await faults(); }
  assert.deepEqual(report.errors,[]);
  report.passed = true;
} finally {
  await writeFile(output+'/gallery.json',JSON.stringify(report,null,2)+'\n');
  await browser.close();
  site.server.close();
}
