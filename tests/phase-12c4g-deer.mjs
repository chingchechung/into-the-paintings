// Run on an extracted verification site. Keep the sequence outside the ZIP.
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {chromium} from 'playwright-core';
import {serveSite} from '../scripts/serve.mjs';
import {gardenViews} from './garden-probes.mjs';
import {execFileSync} from 'node:child_process';
const base='.review-output/phase-12c4g';
const film=process.argv.includes('--film');
const deerView=gardenViews.find(([name])=>name==='stags');
const [channel='chrome',run='deer-'+channel,root=base+'/final/static']=process.argv.slice(2).filter(s=>s!=='--film');
assert(/^[a-z0-9-]+$/.test(run));
const out=base+'/'+run;
await mkdir(out);
const site=await serveSite({root,port:0,mount:'/r3/',quiet:true});
let browser;
try{
  browser=await chromium.launch({channel,headless:true});
  const errors=[],checks=[];
  for(const quality of ['review','low']){
    const page=await browser.newPage({viewport:{width:1280,height:720}});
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
    },deerView);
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
        timeout=setTimeout(()=>reject(Error('Missing live deer batch')),8000);
        proto.onBeforeRender=function(renderer,...rest){
          before.call(this,renderer,...rest);
          const body=this.getObjectByName('r5-deer-neck');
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
      return {live,paused,resumed,garden:s.garden,quality:s.quality,water:s.river.actualMode,
        support:s.support.supportId,fov:s.fov,mode:s.buildings.selected,market:s.market.density,
        rebuilds:s.buildings.rebuilds.count-initial.buildings.rebuilds.count};
    });
    assert.equal(result.quality,quality);
    assert.equal(result.water,quality==='review'?'b':'a');
    assert.deepEqual([result.support,result.fov,result.mode,result.market,result.rebuilds],
      ['pool-west',62,'lod0','B',0]);
    assert.deepEqual([result.garden.animals.graze,result.garden.animals.walk],[2,1]);
    assert(result.live.changed&&result.resumed.changed&&result.paused.writes===0);
    console.log(quality,result.live,result.paused,result.resumed);
    checks.push(result);
    if(film&&quality==='review'){
      const fps=24,total=40*fps;
      const first=await page.evaluate(()=>window.__skyReview.state().buildings.rebuilds.count);
      for(let i=0;i<total;i++){
        // Sample a whole motion cycle. Read on the rendering callback,
        // before WebGL discards the drawing buffer. No DOM or artwork.
        const url=await page.evaluate(async t=>{
          const api=window.__skyReview;
          api.setTime(t);
          if(t===9||t===27||t===34){
            const [x,z,tx,tz]=t===9?[396.19,53.55,388.3,53.1]:
              t===27?[396.35,49.1,389.9,49.3]:[397.1,52.4,390,53];
            api.setGroundedPose({position:[x,0,z],yaw:Math.atan2(x-tx,z-tz),pitch:-.111});
          }
          await new Promise(requestAnimationFrame);
          await new Promise(requestAnimationFrame);
          return document.querySelector('#world').toDataURL('image/jpeg',.94);
        },i/fps);
        const image=Buffer.from(url.split(',')[1],'base64');
        assert(image.length>24000,'Empty frame '+i);
        await writeFile(out+'/'+String(i).padStart(4,'0')+'.jpg',image);
      }
      assert.equal(await page.evaluate(()=>window.__skyReview.state().buildings.rebuilds.count),first);
      execFileSync('ffmpeg',['-hide_banner','-loglevel','error','-n','-framerate',String(fps),
        '-i',out+'/%04d.jpg','-c:v','libx264','-preset','fast','-crf','18','-pix_fmt','yuv420p',
        '-movflags','+faststart',base+'/r5-deer.mp4']);
    }
    await page.close();
  }
  assert.deepEqual(errors,[]);
  await writeFile(out+'/results.json',JSON.stringify({checks,errors},null,2));
}finally{
  await browser?.close();
  site.server.close();
}
