// Run the public entry uninstrumented first. Only the route/canvas probes
// use the existing developer interface. All evidence stays outside the site.
import assert from 'node:assert/strict';
import {mkdir,writeFile,readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {chromium} from 'playwright-core';
import {serveSite} from '../scripts/serve.mjs';
import {gardenPaths} from './garden-probes.mjs';
import {routePoints} from '../src/worlds/qingming-riverside/handscroll-layout.js';
import {anchors,courtyard,locate} from '../src/worlds/qingming-riverside/handscroll-mapping.js';
import {walkingSpeed} from '../src/world/walking.js';

const cavalry=process.argv.includes('--cavalry');
const garden=process.argv.includes('--garden');
const waterfront=garden||process.argv.includes('--waterfront');
const city=waterfront||cavalry||process.argv.includes('--city');
const market=city||process.argv.includes('--market');
const riverside=market||process.argv.includes('--riverside');
const base=garden?'.review-output/phase-12c4g':waterfront?'.review-output/phase-12c4f':cavalry?'.review-output/phase-12c4e/cavalry':city?'.review-output/phase-12c4e':market?'.review-output/phase-12c4d':riverside?'.review-output/phase-12c4c':process.argv.includes('--rural')?'.review-output/phase-12c4b':'.review-output/phase-12c4a';
const [channel='chrome',run='check']=process.argv.slice(2);
assert(['chrome','msedge'].includes(channel) && /^[a-z0-9-]+$/.test(run));
const dir=base+'/'+run+'-'+channel;
await mkdir(dir);
const viewport={width:1920,height:1080}, frame={width:1250,height:1000};
const browser=await chromium.launch({channel});
const report={channel,version:browser.version(),screens:[],errors:[],checks:[]};
const photo='local-scroll.jpg', scroll='#handscroll-overview';
const wait=p=>p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
const visible=p=>p.locator(scroll).isVisible();
const state=p=>p.evaluate(()=>window.__skyReview.state());
async function settle(p){
  await wait(p);
  await p.waitForFunction(()=>{
    const s=window.__skyReview.state();
    return s.buildings.settled && !s.landmarks.pending && s.bridge.status==='ready';
  });
  await wait(p);
}
async function settings(p,id){
  await p.click('#settings summary');
  await p.locator('#'+id).click();
  await p.click('#settings summary');
}
async function shot(p,name){
  const rect=await p.locator(scroll).boundingBox();
  const windowBox=await p.locator('.scroll-window').boundingBox();
  assert(Math.abs(rect.x*2+rect.width-p.viewportSize().width)<1);
  assert(rect.y>0 && rect.y+rect.height<p.viewportSize().height);
  assert(windowBox.x>=rect.x-.5 && windowBox.x+windowBox.width<=rect.x+rect.width+.5);
  assert(await p.locator('.scroll-strip').evaluate(e=>{
    const r=e.getBoundingClientRect(), t=document.querySelector('.title').getBoundingClientRect();
    return r.y>t.bottom && document.elementFromPoint(r.x+r.width/2,r.y+2).id==='world';
  }));
  report.screens.push({name,rect,windowBox});
  await p.screenshot({path:dir+'/'+name+'.png'});
}
async function select(p,id){
  await p.click('#painting-selection');
  await Promise.all([p.waitForURL(u=>u.search==='?painting='+id),
    p.click('[data-painting-id="'+id+'"]')]);
  await p.waitForSelector('#stage[data-ready=true]');
}
async function checkUI(p){
  assert(await visible(p));
  assert.equal(await p.locator('.scroll-caption span').textContent(),'R2b');
  assert(await p.isChecked('#handscroll-toggle'));
  assert.equal(await p.evaluate(()=>typeof window.__skyReview),'undefined');
  await shot(p,'entry');
  await p.click('.scroll-strip button');
  assert(!await visible(p) && !await p.isChecked('#handscroll-toggle'));
  await p.keyboard.press('v');
  await p.click('#show-controls');
  assert(!await visible(p));
  await settings(p,'handscroll-toggle');
  await p.click('#clean');
  assert(!await visible(p));
  await p.click('#show-controls');
  assert(await visible(p));
  await p.click('#fullscreen');
  await p.waitForFunction(()=>document.fullscreenElement?.id==='stage');
  await wait(p);
  await shot(p,'fullscreen');
  await p.click('#fullscreen');
  await p.waitForFunction(()=>!document.fullscreenElement);
  await settings(p,'handscroll-toggle');
  assert(!await visible(p));
  await settings(p,'handscroll-toggle');
  await p.setViewportSize(frame);
  await settings(p,'composition');
  assert(await p.locator('#stage.composition').count());
  await shot(p,'frame');
  await p.setViewportSize({width:960,height:660});
  await shot(p,'resized');
  await p.setViewportSize(viewport);
  await settings(p,'composition');
  await p.evaluate(()=>window.addEventListener('pagehide',()=>{
    sessionStorage.setItem('remaining',String(document.querySelectorAll(
      '#handscroll-overview,#handscroll-toggle,link[href*="handscroll-overview.css"]').length));
  }));
  await select(p,'starry-night');
  assert.equal(await p.evaluate(()=>sessionStorage.getItem('remaining')),'0');
  assert.equal(await p.locator(scroll+',#handscroll-toggle').count(),0);
  assert(!await p.evaluate(()=>performance.getEntriesByType('resource').some(r=>/handscroll-|local-scroll/.test(r.name))));
  await select(p,'qingming-riverside');
  await p.waitForSelector(scroll);
  assert(await p.isChecked('#handscroll-toggle'));
  report.checks.push('production, Settings, Clean, Fullscreen, size, selection, teardown');
}

function checkBuildings(s,rebuilds) {
  const b=s.buildings;
  assert.deepEqual([b.selected,b.ordinaryReady,b.ready,b.theaterReady,b.rebuilds.count],
    ['lod0',55,56,true,rebuilds]);
  assert(Object.values(b.placements).every(h=>h.activeLod===0 && !h.proxyVisible));
  assert.equal(s.river.actualMode,s.quality==='low'?'a':'b');
  assert.deepEqual([s.prototype.style,s.prototype.population],['l2','medium']);
}
async function checkMap(p){
  const sample=await p.evaluate(()=>{
    const [x,,z]=window.__skyReview.state().pose.position;
    const cursor=document.querySelector('.scroll-cursor');
    const left=cursor.style.transform.slice('translateX('.length),width=cursor.firstElementChild.style.width;
    const box=cursor.firstElementChild.getBoundingClientRect(),strip=cursor.parentElement.getBoundingClientRect();
    if(Math.abs((box.x-strip.x)-parseFloat(left)*strip.width/100)>.05) throw Error('Cursor offset');
    return {x,z,left:parseFloat(left)/100,width:parseFloat(width)/100,region:document.querySelector('.scroll-caption span').textContent};
  });
  const t=locate(sample.x,sample.z);
  assert.equal(sample.region,t.region);
  assert(Math.abs(t.left-sample.left)<.000001 && Math.abs(t.right-t.left-sample.width)<.000001,JSON.stringify(sample));
  return sample;
}
async function traverse(p,reverse,rebuilds,branch='',path=routePoints){
  const points=reverse?path.toReversed():path;
  const samples=await p.evaluate(async ({points,speed,reverse})=>{
    const api=window.__skyReview;
    const [x0,z0]=points[0];
    api.setGroundedPose({position:[x0,0,z0],yaw:0,pitch:0});
    const data=[];
    for(const [i,[x,z]] of points.entries()){
      if(!i) continue;
      const [a,b]=points[i-1];
      const length=Math.hypot(x-a,z-b), n=Math.ceil(length/(speed*.08));
      api.orient(Math.atan2(a-x,b-z),-.04);
      for(let j=1;j<=n;j++){
        api.stepCamera(length/(speed*n),1,0,reverse);
        if(j%12 && j!==n) continue;
        await new Promise(requestAnimationFrame);
        const s=api.state(),[wx,,wz]=s.pose.position;
        const cursor=document.querySelector('.scroll-cursor');
        const left=cursor.style.transform.slice('translateX('.length),width=cursor.firstElementChild.style.width;
        data.push({wx,wz,error:Math.hypot(wx-a-(x-a)*j/n,wz-b-(z-b)*j/n),
          region:document.querySelector('.scroll-caption span').textContent,
          u:parseFloat(left)/100,w:parseFloat(width)/100,support:s.support.supportId,
          rebuilds:s.buildings.rebuilds.count,ready:s.buildings.ready,
          fixed:Object.values(s.buildings.placements).every(h=>h.activeLod===0)});
      }
    }
    return data;
  },{points,speed:walkingSpeed(reverse),reverse});
  await writeFile(dir+'/'+branch+(reverse?'return.json':'out.json'),JSON.stringify(samples));
  let prev;
  for(const s of samples){
    const t=locate(s.wx,s.wz);
    assert(s.error<1e-5 && s.region===t.region && Math.abs(t.left-s.u)<1e-6 &&
      Math.abs(t.right-t.left-s.w)<1e-6,JSON.stringify(s));
    assert(s.ready===56 && s.fixed && s.rebuilds===rebuilds);
    if(prev&&!branch) assert((s.u-prev.u)*(reverse?1:-1)>=-1e-6);
    prev=s;
  }
  const surfaces=new Set(samples.map(s=>s.support));
  if(branch){
    const needed={
      'drill-ground':['drill-ground','far-inland'], 'estate-garden':['estate-garden','city-inland'],
      'garden-courts':['pool-backwalk','garden-court-rise','garden-courts'],
      'garden-twins':['pool-west','garden-dam-rise','garden-twins'],
      tower:['garden-courts'],east:['garden-bank','pool-east'],island:['pool-causeway','pool-island'],
    };
    assert(needed[branch].every(id=>surfaces.has(id)),[branch,...surfaces].join());
    assert(samples.every(s=>s.region===(gardenPaths[branch]?'R5':'R3')));
    report.checks.push({branch,reverse,samples:samples.length,maxError:Math.max(...samples.map(s=>s.error))});
    return;
  }
  assert(surfaces.has('bridge-deck') && surfaces.has('timber-deck'));
  assert.equal(new Set(samples.map(s=>s.region)).size,6);
  report.checks.push({reverse,samples:samples.length,maxError:Math.max(...samples.map(s=>s.error))});
}
async function review(p){
  await p.evaluate(()=>window.__skyReview.setTime(6));
  await settle(p);
  const s=await state(p), rebuilds=s.buildings.rebuilds.count;
  checkBuildings(s,rebuilds);
  const original=await checkMap(p);
  const pixels=async name=>{
    const bytes=await p.locator('#world').screenshot({
      style:'#stage > :not(#viewport) { visibility: hidden !important; }',path:dir+'/canvas-'+name+'.png'});
    return createHash('sha256').update(bytes).digest('hex');
  };
  report.canvas=[await pixels('on')];
  await settings(p,'handscroll-toggle');
  assert(!await visible(p));
  report.canvas.push(await pixels('off'));
  assert.equal(report.canvas[0],report.canvas[1]);
  await settings(p,'handscroll-toggle');
  const box=await p.locator('.scroll-window').boundingBox();
  await p.mouse.move(box.x+8,box.y+6); await p.mouse.down();
  await p.mouse.move(box.x+78,box.y+10,{steps:4}); await p.mouse.up();
  await wait(p);
  assert(Math.abs((await state(p)).pose.yaw-s.pose.yaw)>.1);
  assert.deepEqual(await checkMap(p),original);
  await p.evaluate(()=>window.__skyReview.setGroundedPose({position:[0,0,5],yaw:0,pitch:0,supportId:'bridge-deck'}));
  await p.focus('#world');
  await p.keyboard.down('w');
  await p.waitForFunction(()=>window.__skyReview.state().pose.position[2]<4);
  await p.keyboard.up('w');
  const z=(await state(p)).pose.position[2];
  await p.keyboard.down('Shift'); await p.keyboard.down('ArrowDown');
  await p.waitForFunction(t=>window.__skyReview.state().pose.position[2]>t+1,z);
  await p.keyboard.up('ArrowDown'); await p.keyboard.up('Shift');
  await wait(p);
  assert.equal((await checkMap(p)).region,'R2b');
  await traverse(p,false,rebuilds);
  await traverse(p,true,rebuilds);
  if(riverside||process.argv.includes('--rural')){
    for(const [x,z] of [[-249,30],[-224,33.9],[-192,25.6],[-190.2,38],[-168,31],[-168,39.2],[-157,33.9]]){
      await p.evaluate(([x,z])=>window.__skyReview.setGroundedPose({position:[x,0,z],yaw:0,pitch:0}),[x,z]);
      await wait(p);
      assert.equal((await checkMap(p)).region,'R1');
      checkBuildings(await state(p),rebuilds);
    }
    report.checks.push('Seven R1 waypoints including the front aisle');
  }
  if(riverside){
    for(const [x,z] of [[-151.4,24],[-137,24],[-113,15.9],[-113,8.49],[-109.02,13.45],
      [-100.55,-17.2],[-86.4,28],[-78.23,21.45],[-72.5,24],[-53,24]]){
      await p.evaluate(([x,z])=>window.__skyReview.setGroundedPose({position:[x,0,z],yaw:0,pitch:0}),[x,z]);
      await wait(p);
      assert.equal((await checkMap(p)).region,'R2a');
      checkBuildings(await state(p),rebuilds);
    }
    report.checks.push('Ten R2a waypoints including pier, raft and towpath');
  }
  if(market){
    for(const [x,z] of [[-44,22.5],[-19.4,18.5],[-12,22.3],[0,23],[0,12],[0,0],[0,-11],[0,-24],[14,-23.9],[36,-24]]){
      await p.evaluate(([x,z])=>window.__skyReview.setGroundedPose({position:[x,0,z],yaw:0,pitch:0}),[x,z]);
      await wait(p);
      assert.equal((await checkMap(p)).region,'R2b');
      checkBuildings(await state(p),rebuilds);
    }
    report.checks.push('Ten R2b waypoints from the approach to the bend');
  }
  if(city){
    for(const reverse of [false,true]){
      await traverse(p,reverse,rebuilds,'drill-ground',[[67,-24],[67,-57],[70,-62],[70,-71]]);
      await traverse(p,reverse,rebuilds,'estate-garden',[[231,-24],[231,-40],[233,-40],[233,-55],
        [244,-56],[244,-69],[244,-56],[231.9,-56],[231.9,-75]]);
    }
    for(const [x,z] of [[67,-50],[67,-53.6],[61.6,-57.3],[70,-62],[99.8,-24],[148,-24],
      [233,-43.1],[233,-55],[244,-63.3],[231.9,-66],[237,-69],[254,-71]]){
      await p.evaluate(([x,z])=>window.__skyReview.setGroundedPose({position:[x,0,z],yaw:0,pitch:0}),[x,z]);
      await wait(p);
      assert.equal((await checkMap(p)).region,'R3');
      checkBuildings(await state(p),rebuilds);
    }
    report.checks.push('Twelve R3 map positions including both lateral seams');
  }
  if(garden){
    for(const reverse of [false,true])for(const [branch,path] of Object.entries(gardenPaths)){
      if(branch!=='promenade')await traverse(p,reverse,rebuilds,branch,path);
    }
    for(const [x,z] of [[386,24],[398,46],[419,49],[439,47],[427,74],[427,88],[454,82],[465,41],[487,24]]){
      await p.evaluate(([x,z])=>window.__skyReview.setGroundedPose({position:[x,0,z],yaw:0,pitch:0}),[x,z]);
      await wait(p);
      assert.equal((await checkMap(p)).region,'R5');
      checkBuildings(await state(p),rebuilds);
    }
    report.checks.push('Nine R5 positions and five reversible walks');
  }
  if(waterfront){
    for(const [x,z] of [[273,-24],[303,-25],[320,-20],[320,0],[320,20],[330,25],[353,22.7],[362,15.6],[366,24]]){
      await p.evaluate(([x,z])=>window.__skyReview.setGroundedPose({position:[x,0,z],yaw:0,pitch:0}),[x,z]);
      await wait(p);
      assert.equal((await checkMap(p)).region,'R4');
      checkBuildings(await state(p),rebuilds);
    }
    report.checks.push('Nine R4 positions including the deck, Q04 and landing');
  }
  for(const [x,z] of [[-113,10.5],[-12,-23],[12,24],[243,-39],[238,-38],[300,11],[320,0],[439,40],[439,46],[484,24]]){
    await p.evaluate(([x,z])=>window.__skyReview.setGroundedPose({position:[x,0,z],yaw:0,pitch:0}),[x,z]);
    await wait(p); await checkMap(p);
  }
  await p.click('#restore');
  await settle(p);
  assert.deepEqual(await checkMap(p),original);
  await p.click('#settings summary'); await p.selectOption('#quality','low'); await p.click('#settings summary');
  await settle(p);
  const low=await state(p);
  assert.equal(low.quality,'low');
  checkBuildings(low,rebuilds);
  assert.deepEqual(await checkMap(p),original);
  report.checks.push({rebuilds,original,anchorCount:anchors.length+Number(Boolean(courtyard))});
}

async function exercise(kind){
  const local=kind==='artwork' || kind==='missing';
  const root=base+(local?'/local-review':'/final/static');
  const site=await serveSite({root,port:0,mount:'/teaching/art/'});
  const p=await browser.newPage({viewport});
  const urls=[];
  p.on('pageerror',e=>report.errors.push(e.message));
  p.on('request',r=>urls.push(r.url()));
  p.on('response',r=>{
    if(r.status()>=400 && !(kind==='missing' && r.url().endsWith(photo))) report.errors.push(r.url());
  });
  try{
    if(kind==='missing') await p.route('**/'+photo,r=>r.fulfill({status:404}));
    await p.goto(site.url+'?painting=qingming-riverside'+(kind==='review'?'&review=1&environment-motion=off':''));
    await p.waitForSelector('#stage[data-ready=true]');
    await p.waitForSelector(scroll+'[data-source='+(kind==='artwork'?'artwork':'diagram')+']');
    if(kind==='entry') await checkUI(p);
    if(kind==='review') await review(p);
    if(kind==='artwork'){
      for(const v of [viewport,frame]){
        await p.setViewportSize(v);
        if(v===frame) await settings(p,'composition');
        for(const layout of ['wide','compact']){
          await p.locator(scroll).evaluate((e,layout)=>e.dataset.size=layout,layout);
          await shot(p,'artwork-'+v.width+'-'+layout);
        }
      }
      await p.setViewportSize(viewport);
      await settings(p,'composition');
      await p.locator(scroll).evaluate(e=>delete e.dataset.size);
      for(const n of [2048,4096,8192]){
        const bytes=await readFile(base+'/artwork/'+n+'.jpg');
        await p.route('**/compare-'+n+'.jpg',r=>r.fulfill({contentType:'image/jpeg',body:bytes}));
        await p.locator('.scroll-strip img').evaluate(async (e,n)=>{
          e.src='compare-'+n+'.jpg';await e.decode();
        },n);
        await p.locator(scroll).screenshot({path:dir+'/detail-'+n+'.png'});
      }
    }
    if(kind==='missing'){
      await p.waitForFunction(()=>performance.getEntriesByType('resource').some(r=>r.name.endsWith('local-scroll.jpg')));
      assert.equal(await p.locator('.scroll-strip img').count(),0);
      await shot(p,'missing');
    }
    assert(!urls.some(url=>/npm-original|research-data|\/tiles\//.test(url)));
    assert.equal(urls.filter(url=>url.endsWith(photo)).length,Number(local));
    report.checks.push(kind);
    console.log(kind,'passed');
  }finally{await p.close();site.server.close();}
}
try{
  for(const kind of ['entry','artwork','missing','review']) await exercise(kind);
  assert.deepEqual(report.errors,[]);
}finally{
  await browser.close();
  await writeFile(dir+'/summary.json',JSON.stringify(report,null,2));
}
