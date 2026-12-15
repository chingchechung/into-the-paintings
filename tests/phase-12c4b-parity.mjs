// Compare uncompressed canvas pixels. Keep control repeats to expose raster noise.
import {chromium} from 'playwright-core';
import {serveSite} from '../scripts/serve.mjs';
import {mkdir,writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
import {pixelDifference} from './compare-canvas.mjs';

const base='.review-output/phase-12c4b';
const [channel='chrome',label='parity']=process.argv.slice(2);
assert(['chrome','msedge'].includes(channel)&&/^[a-z0-9-]+$/.test(label));
const out=base+'/'+label+'-'+channel;
await mkdir(out);
const browser=await chromium.launch({channel});
const screens=new Map(),errors=[],report={errors,checks:[]};
async function capture(which){
  const root=(which==='r1'?base:'.review-output/phase-12c4a')+'/final/static';
  const site=await serveSite({root,port:0,mount:'/nested/view/',quiet:true});
  const p=await browser.newPage({viewport:{width:1920,height:1080},deviceScaleFactor:1});
  p.on('pageerror',e=>errors.push(e.message));
  try{
    await p.goto(site.url+'?painting=qingming-riverside&review=1&environment-motion=off');
    await p.locator('#stage[data-ready=true]').waitFor();
    const settle=async()=>{
      await p.waitForTimeout(350);
      await p.waitForFunction(()=>{
        const s=window.__skyReview.state();
        return s.buildings.settled&&!s.landmarks.pending&&s.bridge.status==='ready';
      });
      await p.waitForTimeout(250);
    };
    await settle();
    const cases=[['C2'],['R2a',-116,24],['R3',90,-24],['R4',337,24],['R5',386,24]];
    for(const [name,x,z] of cases){
      await p.evaluate(({name,x,z})=>{
        const api=window.__skyReview;
        api.setCapture(true);api.setTime(6);
        if(name!=='C2')api.setGroundedPose({position:[x,0,z],yaw:-Math.PI/2,pitch:0});
      },{name,x,z});
      await settle();
      const image=await p.locator('#world').screenshot({path:out+'/'+which+'-'+name+'.png'});
      if(which==='control')screens.set(name,image);
      else report.checks.push({which,name,...await pixelDifference(p,screens.get(name),image)});
    }
    if(which==='r1'){
      report.rotation=await p.evaluate(async()=>{
        const api=window.__skyReview,initial=api.state(),bad=[];
        api.setEnvironmentMotion(true);
        for(let i=0;i<48;i++){
          api.setGroundedPose({position:[-168,0,31.2],yaw:i*Math.PI/6,pitch:-.03});
          await new Promise(requestAnimationFrame);
          const s=api.state();
          if(s.rural.batches!==initial.rural.batches||s.rural.semi+s.rural.static!==48||
            s.buildings.rebuilds.count!==initial.buildings.rebuilds.count||
            Object.values(s.buildings.placements).some(h=>h.activeLod!==0||h.proxyVisible))bad.push(i);
        }
        return {frames:48,bad};
      });
      assert.deepEqual(report.rotation.bad,[]);
    }
  }finally{await p.close();site.server.close();}
}
try{
  for(const sample of ['control','repeat','r1'])await capture(sample);
  console.log(report);
  assert.deepEqual(errors,[]);
  assert(report.checks.every(c=>c.meanRgb<.1));
}finally{
  await writeFile(out+'/summary.json',JSON.stringify(report,null,2));
  await browser.close();
}
