import assert from 'node:assert/strict';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { chromium } from 'playwright-core';
import { serveSite } from '../scripts/serve.mjs';
import { landmarks } from '../src/worlds/qingming-riverside/landmark-registry.js';

const [root,output,channel='chrome'] = process.argv.slice(2);
assert(root && output);
await mkdir(output,{recursive:true});
const site = await serveSite({root,port:0,mount:'/worlds/review/',quiet:true});
const url = site.url+'?painting=qingming-riverside&review=1&environment-motion=off';
const gate = landmarks.find(s=>s.id==='gate');
const viewport = {width:1920,height:1080};
const frames = page=>page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(r)))));
const snap = page=>page.evaluate(()=>window.__skyReview.state());
const wait = async page=>{
  await frames(page);
  await page.waitForFunction(()=>!window.__skyReview.state().landmarks.pending);
  await frames(page);
  const s = await snap(page);
  assert(!s.contextLost);
  assert(s.landmarks.peak<=2);
  for(const [id,o] of Object.entries(s.landmarks.placements)){
    assert.equal(o.visibleModels+Number(o.proxyVisible),1);
    if (o.activeLod!==null) {
      assert.equal(o.activeLod,o.desiredLod);
      const spec=landmarks.find(l=>l.id===id);
      assert(s.handscroll.visibleCells.includes(spec.cell));
      assert.equal(o.reflective,s.handscroll.reflectiveCells.includes(spec.cell));
    }
  }
  return s.landmarks;
};
async function position(page,x,z){
  await page.evaluate(([x,z])=>window.__skyReview.setPose({position:[x,5,z],yaw:-Math.PI/2,pitch:0}),[x,z]);
  await frames(page);
}
async function switchTo(page,painting) {
  await page.locator('#painting-selection').click();
  await page.locator('[data-painting-id="'+painting+'"]').click();
  await page.waitForURL(u=>u.searchParams.get('painting')===painting);
  await page.locator('#stage[data-ready="true"]:not([inert])').waitFor();
}
const report={channel,failures:[],errors:[],viewport};
let browser;
function observe(page,kind) {
  const paths=[];
  page.on('request',r=>{const p=new URL(r.url()).pathname;if(p.endsWith('.glb')) paths.push(p);});
  page.on('pageerror',e=>report.errors.push([kind,e.message]));
  page.on('console',entry=>{
    if (entry.type()==='error' && !(kind.startsWith('missing') && entry.text().includes('404')))
      report.errors.push([kind,entry.text().replace(/http:\/\/localhost:\d+/g,'')]);
  });
  return paths;
}
async function visit(page) {
  await page.goto(url,{waitUntil:'domcontentloaded'});
  await page.locator('#stage[data-ready="true"]').waitFor();
}
async function success(){
  const page=await browser.newPage({viewport});
  const paths=observe(page,'ordinary');
  await visit(page);
  const home=await wait(page);
  assert.equal(home.started,3);
  assert.equal(home.placements.gate.activeLod,2);
  assert.equal(home.placements.palace.activeLod,null);
  assert.equal(home.cache.uniqueTextures,6);
  const cycles=[];
  for (let round=0;round<3;round++) {
    for (const [x,z] of [[95,-24],[320,0],[468,46]]) {
      await position(page,x,z);
      for (const mode of ['lod0','lod1','lod2','auto']) {
        await page.evaluate(m=>window.__skyReview.setLandmarkMode('all',m),mode);
        const {started,placements,cache}=await wait(page);
        assert.equal(cache.uniqueTextures,6);
        assert.equal(cache.uniqueImages,6);
        for (const a of Object.values(placements)) assert(a.assets.every(r=>r.status==='ready'));
        cycles.push({round,x,z,mode,started,levels:Object.values(placements).map(s=>s.activeLod),cache});
      }
    }
    await page.locator('#restore').click();
    const after=await wait(page);
    assert.equal(after.started,33);
    assert.equal(after.cache.refs.reduce((a,b)=>a+b),180);
    assert.equal(after.placements.gate.activeLod,2);
  }
  const requests=paths.filter(p=>p.includes('/landmarks/'));
  assert.equal(requests.length,33);
  assert.equal(new Set(requests).size,33);
  const all=await wait(page);
  report.success={paths,home,cycles,all};
  await page.close();
}

function corrupt(bytes,kind) {
  const n=bytes.readUInt32LE(12);
  const data=JSON.parse(bytes.subarray(20,20+n));
  const root=data.nodes[data.scenes[0].nodes[0]];
  if(kind==='identity') root.extras.assetId='other';
  if(kind==='root') root.scale=[2,2,2];
  if(kind==='bounds') for(const i of root.children) if(data.nodes[i].mesh!==undefined)
    data.nodes[i].translation=[40,0,0];
  const text=JSON.stringify(data);
  const json=Buffer.from(text.padEnd(text.length+(4-text.length%4)%4));
  const out=Buffer.concat([bytes.subarray(0,20),json,bytes.subarray(20+n)]);
  out.writeUInt32LE(out.length,8);
  out.writeUInt32LE(json.length,12);
  return out;
}

async function scenario(kind){
  const page=await browser.newPage({viewport,reducedMotion:'reduce'});
  const paths=observe(page,kind);
  const level=kind==='missing-near'?0:2;
  const file=gate.files[level];
  const pending=Promise.withResolvers(), intercepted=Promise.withResolvers();
  await page.route('**/'+file,async route=>{
    intercepted.resolve();
    await pending.promise;
    if(kind.startsWith('missing')) return route.fulfill({status:404,body:'missing'});
    if(['delayed','switch'].includes(kind)) return route.continue().catch(()=>{});
    const body=kind==='malformed'?Buffer.from('broken'):corrupt(await readFile(join(root,file)),kind);
    await route.fulfill({contentType:'model/gltf-binary',body});
  });
  try {
    await visit(page);
    if(level===0) {
      await wait(page);
      await position(page,94,-24);
    }
    await intercepted.promise;
    await page.waitForFunction(()=>window.__skyReview.state().landmarks.placements.north.status==='ready');
    const before=(await snap(page)).landmarks.placements.gate;
    assert.equal(before.status,'loading');
    if(level===2) assert(before.proxyVisible);
    if(kind==='switch'){
      await switchTo(page,'starry-night');
      pending.resolve();
      await frames(page);
      const offset=paths.length;
      await switchTo(page,'qingming-riverside');
      await page.waitForFunction(()=>performance.getEntriesByType('resource').some(r=>r.name.endsWith('gate-lod2.glb')));
      assert(paths.slice(offset).some(s=>s.endsWith('gate-lod2.glb')));
      assert.equal(await page.locator('#qingming-landmark').count(),0);
      assert.equal(await page.evaluate(()=>typeof window.__skyReview),'undefined');
      report.switched={paths,offset};
      return;
    }
    if(kind==='delayed'){
      const original=await snap(page);
      await page.locator('#world').focus();
      await page.keyboard.down('w');
      try { await page.waitForFunction(x=>Math.abs(window.__skyReview.state().pose.position[0]-x)>1,original.pose.position[0]); }
      finally { await page.keyboard.up('w'); }
      await page.locator('#restore').click();
      await frames(page);
      assert.deepEqual((await snap(page)).pose,original.pose);
    }
    pending.resolve();
    const after=await wait(page);
    const g=after.placements.gate;
    assert.equal(g.status,kind==='delayed'?'ready':'fallback');
    assert.equal(g.proxyVisible,kind!=='delayed');
    assert.equal(after.placements.wall.status,'ready');
    assert.equal(after.placements.north.status,'ready');
    if (kind==='bounds') assert.match(g.assets[0].error,/bounds/);
    if (kind==='root'||kind==='identity') assert.match(g.assets[0].error,/identity/);
    if(kind==='missing-near'){
      await page.evaluate(()=>window.__skyReview.setCapture(true));
      await frames(page);
      await page.screenshot({path:join(output,channel+'-fallback.jpg'),type:'jpeg',quality:88});
    }
    report.failures.push({kind,paths,before,after:g,cache:after.cache});
  } finally {pending.resolve();await page.close();}
}
try {
  browser=await chromium.launch({channel});
  report.version=browser.version();
  await success();
  for(const kind of ['missing-near','missing-far','malformed','root','identity','bounds','delayed','switch']){
    console.log(channel,kind);
    await scenario(kind);
  }
  assert.deepEqual(report.errors,[]);
  await writeFile(join(output,channel+'-lifecycle.json'),JSON.stringify(report,null,2)+'\n');
} finally {await browser?.close();await new Promise(done=>site.server.close(done));}