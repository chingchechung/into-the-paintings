import assert from 'node:assert/strict';
import { mkdir,writeFile } from 'node:fs/promises';
import { chromium } from 'playwright-core';
import { serveSite } from '../scripts/serve.mjs';
import { buildings } from '../src/worlds/qingming-riverside/modular-building-registry.js';

const output = 'docs/evidence/phase-12c2/views';
await mkdir(output,{recursive:true});
const site = await serveSite({root:'.review-output/phase-12c2/verification/static',mount:'/nested/scroll/',port:0,quiet:true});
const browser = await chromium.launch({channel:'chrome'});
const viewport = {width:1600,height:900};
const page = await browser.newPage({viewport,deviceScaleFactor:1});
const shots = [], errors = [], requests = [];
page.on('pageerror',e=>errors.push(e.message));
page.on('console',m=>{if (m.type()==='error') errors.push(m.text());});
page.on('request',r=>{if (r.url().includes('/ordinary/')) requests.push(r.url().split('/').at(-1));});
const frame = ()=>page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))));
const state = ()=>page.evaluate(()=>window.__skyReview.state());
async function settle() {
  await frame();
  await page.waitForFunction(()=>{
    const {buildings:b,landmarks:l} = window.__skyReview.state();
    return !b.busy && !b.pending && !l.pending;
  });
  await frame();
  const s = await state();
  assert(!s.contextLost);
  assert.deepEqual(s.buildings.errors,[]);
  for (const [id,p] of Object.entries(s.buildings.placements)) {
    assert.equal(p.activeLod,p.desiredLod,id);
    assert.equal(p.visibleModels+Number(p.proxyVisible),1,id);
    if (p.activeLod!==null) assert.equal(p.reflective,s.handscroll.reflectiveCells.includes(buildings.find(b=>b.id===id).cell));
  }
  return s;
}
function aim(position,target) {
  const [x,y,z] = target.map((v,i)=>v-position[i]);
  return {position,yaw:Math.atan2(-x,-z),pitch:Math.atan2(y,Math.hypot(x,z))};
}
async function compose(pose,mode='auto',id) {
  await page.evaluate(({pose,mode,id})=>{
    const api = window.__skyReview;
    for (const name of Object.keys(api.state().buildings.placements)) api.setBuildingMode(name,id && name!==id?'auto':mode);
    if (pose) api.setPose(pose);
  },{pose,mode,id});
}
async function record(name) {
  const s = await settle();
  const {pose,quality,fov,prototype,buildings:b} = s;
  const lods = Object.fromEntries(Object.entries(b.placements).filter(([,p])=>p.activeLod!==null).map(([id,p])=>[id,p.activeLod]));
  assert.equal(prototype.time,6);
  assert.equal(prototype.style,'l2');
  assert.equal(s.river.actualMode,quality==='low'?'a':'b');
  const data = {name,pose,quality,fov,prototype,water:s.river.actualMode,lods,batches:b.batches,instances:b.instances};
  await page.screenshot({path:output+'/'+name+'.jpg',quality:90});
  shots.push(data);
  return data;
}
async function match(name,pose,id) {
  await compose(pose,'proxy');
  const a = await record(name+'-proxy');
  assert.deepEqual(a.lods,{});
  await compose(pose);
  const b = await record(name);
  for (const k of ['pose','quality','fov','water','prototype']) assert.deepEqual(a[k],b[k]);
  if (id) assert.equal(b.lods[id],0,name);
  else if (name!=='canonical') assert(Object.keys(b.lods).length);
}
function front(p,r,up,side=0,focus=.43,near=0) {
  const {pivot:[x,y,z],yaw,envelope:[,h]} = p;
  const c = Math.cos(yaw), s = Math.sin(yaw);
  return aim([x+r*s+side*c,y+up,z+r*c-side*s],[x+near*s,y+h*focus,z+near*c]);
}
async function capture() {
  await page.goto(site.url+'?painting=qingming-riverside&review=1&environment-motion=off');
  await page.locator('#stage[data-ready="true"][data-bridge-state="ready"]').waitFor({timeout:12000});
  await page.evaluate(()=>{window.__skyReview.setTime(6);window.__skyReview.setCapture(true);});
  await match('canonical');
  assert.equal(requests.length,0);
  for (const p of buildings) {
    const {id,envelope:[w,h,d]} = p;
    const r = Math.max(w*.70,h*1.15)+d/2;
    const elevated = p.type==='court' || p.type==='dome';
    const up = elevated ? h*.7+4.4 : .64*h;
    // Keep existing trees and the opposite roof out of the sightline.
    const trees = ['far-bank-outlying-shops','bridgeward-shop-row'].includes(id);
    const pose = p.type==='court' ? front(p,9.4,9.5,1.5,.38) :
      trees ? front(p,12.4,7.7,-8,.45,d*.18) : front(p,r,up,Math.min(2,w*.16),.46,d*.23);
    await match(id,pose,id);
    if (p.policy!=='individual') continue;
    for (const [label,view,lod] of [
      ['street',front(p,d/2+4.7,1.66,-2.3,.39,d*.44),0],
      ['detail',front(p,d/2+3.9,h*.72,1.6,.65,d*.41),0],
      ['roof',front(p,d/2+5,h+5.7,-5.8,.63),0],
      ['middle',front(p,21,17,-7),1],
      ['far',front(p,37,28,-10),2],
    ]) {
      await compose(view,'lod'+lod,id);
      const s = await record(id+'-'+label);
      assert.equal(s.lods[id],lod);
    }
  }
  for (const [name,position,target] of [
    ['fields',[-246,15,24],[-215,2,43]],['village',[-204,12,31],[-183,2,46]],
    ['settlement',[-148,18,7],[-120,3,28]],['store-workshop',[-143,2.86,24],[-111,3,25]],
    ['water',[-116,3,-14],[-126,1,24]],['street-east',[151,2.86,-24],[180,3,-24]],
    ['street-west',[196,2.86,-24],[161,3,-24]],['side-street',[155,2.86,-40],[193,3,-40]],
    ['posted',[185,2.86,-24],[189,3,-18]],['working-bank',[287,10,-33],[299,3,-16]],
  ]) await match(name,aim(position,target));
  const p = buildings.find(p=>p.id==='far-bank-outlying-shops');
  for (const [i,d] of [16,21,24,37,40,46,49,46,43,35,33,19,17].entries()) {
    await compose(front(p,d*.8,8,-d*.6,.4));
    const s = await record('transition-'+String(i+1).padStart(2,'0'));
    assert.equal(s.lods[p.id]??null,[0,0,1,1,2,2,null,null,2,2,1,1,0][i]);
  }
  const water = aim([-116,3,-14],[-126,1,24]);
  await compose(water);
  await page.locator('#quality').evaluate(el=>{el.value='low';el.dispatchEvent(new Event('change'));});
  await record('water-low');
  await page.locator('#quality').evaluate(el=>{el.value='review';el.dispatchEvent(new Event('change'));});
  await page.evaluate(()=>window.__skyReview.setCapture(false));
  await page.click('#settings > summary');
  await page.selectOption('#qingming-building-id','city-shop-189');
  await page.selectOption('#qingming-building-lod','lod0');
  await page.selectOption('#qingming-building-strategy','individual');
  await page.getByText('Inspect building',{exact:true}).click();
  const view = await record('review-controls');
  assert.equal(view.lods['city-shop-189'],0);
  assert.equal((await state()).buildings.strategy,'individual');
  await page.selectOption('#qingming-building-strategy','auto');
  await page.selectOption('#qingming-building-lod','auto');
  await page.click('#settings > summary');
  await compose(aim([151,2.86,-24],[180,3,-24]));
  await page.click('#clean');
  await record('clean');
  await page.click('#show-controls');
  await page.click('#learning > summary');
  await page.click('#learning-demo > summary');
  await page.click('[data-demo="five"]');
  await page.waitForFunction(()=>window.__skyReview.state().learning.activeIds.length===5);
  await page.click('#learning > summary');
  await page.evaluate(()=>{
    const api = window.__skyReview;
    api.setGroundedPose({position:[176,2.86,-24],yaw:-Math.PI/2,pitch:0});
    api.stepCamera(.05,1);
    for(let i=0;i<40;i++) api.stepCamera(.05);
  });
  await page.waitForFunction(()=>window.__skyReview.state().markers.nearestId==='Q03',null,{timeout:6000});
  await page.locator('#world').focus();
  await page.keyboard.press('x');
  await page.locator('#question-dialog').waitFor({timeout:4000});
  await record('education');
  assert.equal((await state()).learning.questionId,'Q03');
  assert.equal(requests.length,new Set(requests).size);
  assert.deepEqual(errors,[]);
}
try {
  await capture();
  console.log('Verified matched views, detail, transitions and controls',shots.length);
} finally {
  const report = {chrome:browser.version(),viewport,dpr:1,shots,requests,errors};
  await writeFile(output+'/captures.json',JSON.stringify(report,null,2)+'\n');
  await browser.close();
  site.server.close();
}
