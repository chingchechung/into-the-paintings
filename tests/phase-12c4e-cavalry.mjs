// Run on an extracted verification site. Keep the sequence outside the ZIP.
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {chromium} from 'playwright-core';
import {serveSite} from '../scripts/serve.mjs';
import {cavalryView} from './city-probes.mjs';
import {inspect} from './visible-actors.mjs';
import {cavalryPeriod} from '../src/worlds/qingming-riverside/city-cavalry.js';

const base=process.argv.includes('--garden')?'.review-output/phase-12c4g':process.argv.includes('--waterfront')?'.review-output/phase-12c4f':'.review-output/phase-12c4e/cavalry';
const [channel='chrome',run='sequence',root=base+'/final/static']=process.argv.slice(2);
assert(/^[a-z0-9-]+$/.test(run));
const out=base+'/'+run;
await mkdir(out);
const site=await serveSite({root,port:0,mount:'/r3/',quiet:true});
let browser;
try{
  browser=await chromium.launch({channel,headless:true});
  const errors=[],frames=[],checks=[];
  for(const quality of ['review','low']){
    const page=await browser.newPage({viewport:{width:1600,height:900}});
    page.on('pageerror',e=>errors.push(e.message));
    await page.goto(site.url+'?painting=qingming-riverside&review=1&quality='+quality);
    await page.waitForFunction(()=>window.__skyReview?.state().buildings.settled);
    await page.evaluate(([,x,z,tx,tz,pitch])=>{
      const api=window.__skyReview;
      api.setCapture(true);
      api.stepCamera(.03,1);
      api.stepCamera(1.6);
      api.resumeCamera();
      api.setGroundedPose({position:[x,0,z],yaw:Math.atan2(x-tx,z-tz),pitch});
      api.setEnvironmentMotion(true);
    },cavalryView);
    await page.waitForFunction(()=>{
      const s=window.__skyReview.state();
      return s.buildings.settled&&!s.landmarks.pending&&s.bridge.status==='ready';
    });
    const result=await page.evaluate(async ()=>{
      const {Scene}=await import(new URL('vendor/three/three.module.js',location.href).href);
      const api=window.__skyReview,proto=Scene.prototype;
      const prev=Object.getOwnPropertyDescriptor(proto,'onBeforeRender'),before=proto.onBeforeRender;
      let timeout;
      const mesh=await new Promise((resolve,reject)=>{
        timeout=setTimeout(()=>reject(Error('Missing live cavalry batch')),8000);
        proto.onBeforeRender=function(renderer,...rest){
          before.call(this,renderer,...rest);
          const body=this.getObjectByName('city-horse-body');
          if(body&&!renderer.getRenderTarget())resolve(body);
        };
      }).finally(()=>{
        clearTimeout(timeout);
        if(prev)Object.defineProperty(proto,'onBeforeRender',prev);
        else delete proto.onBeforeRender;
      });
      const initial=api.state(),m=mesh.instanceMatrix;
      const sample=async()=>{
        const start=m.array.slice(),version=m.version;
        await new Promise(resolve=>setTimeout(resolve,800));
        return {writes:m.version-version,changed:start.some((n,i)=>m.array[i]!==n)};
      };
      const live=await sample();
      api.setEnvironmentMotion(false);
      const paused=await sample();
      api.setEnvironmentMotion(true);
      const resumed=await sample();
      const s=api.state();
      return {live,paused,resumed,city:s.city,quality:s.quality,water:s.river.actualMode,
        support:s.support.supportId,fov:s.fov,mode:s.buildings.selected,market:s.market.density,
        rebuilds:s.buildings.rebuilds.count-initial.buildings.rebuilds.count};
    });
    assert.equal(result.quality,quality);
    assert.equal(result.water,quality==='review'?'b':'a');
    assert.deepEqual([result.support,result.fov,result.mode,result.market,result.rebuilds],
      ['drill-ground',62,'lod0','B',0]);
    assert.deepEqual([result.city.static,result.city.dynamic],[140,6]);
    assert(result.live.changed&&result.resumed.changed&&result.paused.writes===0);
    console.log(quality,result.live,result.paused,result.resumed);
    for(const t of (quality==='review'?Array.from({length:20},(_,i)=>i):[0,5,10,15])){
      await page.evaluate(t=>window.__skyReview.setTime(t),t);
      await page.waitForTimeout(140);
      if(quality==='review'){
        const file=String(t).padStart(2,'0')+'.jpg';
        await page.locator('#world').screenshot({path:out+'/'+file,quality:95});
        frames.push(`<figure><a href="${file}"><img src="${file}" alt="${t} s"></a><figcaption>${t} s</figcaption></figure>`);
      }
      if(t%5===0){
        const stats=await page.evaluate(inspect);
        // The riders sector also includes three spectators. Count only the
        // six original mounted IDs after the admitted moving population.
        const first=stats.admitted+288;
        const pixels=stats.coverage.slice(first,first+6);
        assert.equal(pixels.length,6);
        assert(pixels.every(n=>n>=16));
        checks.push({quality,t,result,pixels,groups:stats.groups,resources:stats.resources});
      }
    }
    if(quality==='review'&&process.argv.includes('--film')){
      // Sample the actual WebGL scene at an even cadence for offline playback.
      // Use one full circuit with no repeated endpoint or frame interpolation.
      await mkdir(out+'/frames');
      const framesPerLap=Math.round(30*cavalryPeriod);
      for(let i=0;i<framesPerLap;i++){
        const data=await page.evaluate(async seconds=>{
          window.__skyReview.setTime(seconds);
          await new Promise(requestAnimationFrame);
          return document.querySelector('#world').toDataURL('image/jpeg',.96);
        },i*cavalryPeriod/framesPerLap);
        const jpg=Buffer.from(data.split(',')[1],'base64');
        assert(jpg.length>45000,'No painted frame at '+i);
        await writeFile(out+'/frames/'+String(i).padStart(4,'0')+'.jpg',jpg);
      }
      console.log('Review loop frames',framesPerLap);
    }
    await page.close();
  }
  assert.deepEqual(errors,[]);
  await writeFile(out+'/report.json',JSON.stringify({channel,checks,errors},null,2));
  await writeFile(out+'/index.html',`<!doctype html><html lang="zh-Hant"><meta charset="utf-8">
<title>校場騎隊 · 連續畫面</title><style>body{background:#202328;color:#f8f3df;font:18px system-ui;margin:3vw}
main{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(560px,100%),1fr));gap:1rem}
figure{margin:0}img{width:100%}</style><h1>校場騎隊 · 兩組往返</h1>
<p>步行視角 · Review Water B · 每秒一張，點圖放大。</p><main>${frames.join('')}</main></html>`);
}finally{
  await browser?.close();
  site.server.close();
}