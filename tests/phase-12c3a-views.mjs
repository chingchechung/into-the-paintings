import assert from 'node:assert/strict';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {chromium} from 'playwright-core';
import {serveSite} from '../scripts/serve.mjs';
import {remaining,samples} from '../scripts/architecture/remaining-profile.mjs';

const [revision,...retake]=process.argv.slice(2);
const root={before:'.review-output/phase-12c2/final/verification/static',samples:'.review-output/phase-12c3a/study-site',after:'.review-output/phase-12c3a/verification/static'}[revision];
assert(root);
const base='docs/evidence/phase-12c3a/views/', out=base+revision+'/';
await mkdir(out,{recursive:true});
const site=await serveSite({root,mount:'/nested/scroll/',port:0,quiet:true});
const browser=await chromium.launch({channel:'chrome'});
const page=await browser.newPage({viewport:{width:1250,height:1000},deviceScaleFactor:1});
const records=[],errors=[];
page.on('pageerror',e=>errors.push(e.message));
page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
const frames=()=>page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
const control=revision==='before'?[]:JSON.parse(await readFile(base+'before/index.json'));
async function shot(id,region,position,target) {
  if(retake.length&&!retake.includes(id)){
    const prior=JSON.parse(await readFile(out+'index.json'));
    const record=prior.find(e=>e.id===id);
    assert(record);
    records.push(record);
    return;
  }
  if(position){
    const [x,y,z]=position.map((v,i)=>v-target[i]);
    await page.evaluate(pose=>window.__skyReview.setPose(pose),
      {position,yaw:Math.atan2(x,z),pitch:Math.atan2(-y,Math.hypot(x,z))});
  }
  await frames();
  await page.waitForFunction(()=>{
    const s=window.__skyReview.state();
    return !s.landmarks.pending && !s.buildings.busy && !s.buildings.pending && s.bridge.status==='ready';
  });
  await frames();
  const s=await page.evaluate(()=>window.__skyReview.state());
  const {pose,fov,prototype:p,buildings:b}=s;
  assert.deepEqual(b.errors,[]);
  assert.equal(b.ready,{samples:40,before:34,after:56}[revision]);
  assert(Object.values(b.placements).every(e=>e.activeLod===0 && !e.proxyVisible && e.visibleModels===1));
  assert.deepEqual([p.style,p.population,p.technique,p.time,p.motion,s.river.actualMode],['l2','medium','batched',6,false,'b']);
  if(!position){
    assert.equal(fov,50);
    assert.deepEqual(pose.position,[-22.6,4.521078860522236,23.4]);
  }
  const record={id,region,pose,fov,viewport:page.viewportSize(),time:p.time,style:p.style,water:s.river.actualMode,population:p.population};
  if(control.length)assert.deepEqual(record,control.find(e=>e.id===id));
  await page.screenshot({path:out+id+'.jpg',quality:89});
  records.push(record);
}
try {
  await page.goto(site.url+'?painting=qingming-riverside&review=1&environment-motion=off');
  await page.locator('#stage[data-ready=true]').waitFor({timeout:15000});
  await page.evaluate(()=>{window.__skyReview.setCapture(true);window.__skyReview.setTime(6);});
  await shot('C2-1250','R2b');
  await page.setViewportSize({width:1920,height:1080});
  await shot('C2-1920','R2b');
  await page.setViewportSize({width:1280,height:800});
  for(const args of [
    ['near-bank','R2b',[-4,2.86,22],[-21,4,33]],
    ['far-bank','R2b',[-3,2.86,-17],[15,4,-29]],
    ['deck','R2b',[0,7.4,3],[0,3,-28]],
    ['deck-shops','R2b',[0,7.4,-3],[-20,3,-28]],
    ['waterline','R2b',[24,.85,1],[12,4,-29]],
    ['across','R2b',[22,2.86,-17],[9,4,32]],
    ['backdrop-16','R2b',[6,12,-42],[16,4,-54]],
    ['backdrop-28','R2b',[39,12,-47],[28,4,-57]],
    ['riverside','R2a',[-112,5,-10],[-137,3,-26]],
    ['side-lane','R3',[144,2.86,-40],[168,3.8,-44]],
    ['yard','R4',[327,4,18],[350,3,34]],
    ['north-wharf','R4',[342,8.8,-18],[340,4,-37]],
    ['audience','R1',[-154,2.86,28],[-168,4,42]]
  ])await shot(...args);
  for(const p of remaining){
    if(revision==='samples'&&!samples.includes(p.id))continue;
    const {pivot:[x,y,z],width:w,height:h,depth:d,region,id}=p, c=Math.cos(p.yaw), rear=x===28;
    const front=z+c*d/2;
    // Above the opposite row in the narrow alley. Keep the tree at the eastern landing.
    const lane=region==='R3', oblique=x===10;
    const inspection={
      'rainbow-near-west-34':[-30,5.8,24],
      'rainbow-far-west-22':[-26.5,6,-17],
      'rainbow-far-east-26p8':[24.5,5.7,-17.4]
    }[id]??[x+(oblique?-5:c*w*.31),y+h*(lane?1.52:rear?1.32:oblique?1.11:.74),front+c*(lane?5.1:Math.max(w*.77,h*1.08))];
    await shot(id,region,inspection,[x,y+h*.46,z+c*d*.28]);
    const offset=rear?-5.45:oblique?-4.4:-w*.18;
    const street={
      'rainbow-near-west-34':[-31.4,2.86,24.8],
      'rainbow-far-west-8p6':[-5,2.86,-23.5],
      'rainbow-far-east-10':[4.6,2.86,-22.7]
    }[id]??[x+offset,y+1.66,front+c*(rear?4.15:region==='R3'?3.12:6.4)];
    await shot(id+'-eye',region,street,[x,y+Math.min(3.2,h*.45),front]);
  }
  assert.deepEqual(errors,[]);
  await writeFile(out+'index.json',JSON.stringify(records,null,2)+'\n');
  console.log(revision,records.length,'matched views');
} finally {await browser.close();site.server.close();}
