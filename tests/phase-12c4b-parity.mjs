// Compare uncompressed canvas pixels. Keep control repeats to expose raster noise.
import {chromium} from 'playwright-core';
import {serveSite} from '../scripts/serve.mjs';
import {mkdir,writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
import {pixelDifference} from './compare-canvas.mjs';

const cavalry=process.argv.includes('--cavalry');
const garden=process.argv.includes('--garden');
const waterfront=garden||process.argv.includes('--waterfront');
const city=waterfront||cavalry||process.argv.includes('--city');
const market=city||process.argv.includes('--market');
const riverside=process.argv.includes('--riverside');
const base=garden?'.review-output/phase-12c4g':waterfront?'.review-output/phase-12c4f':cavalry?'.review-output/phase-12c4e/cavalry':city?'.review-output/phase-12c4e':market?'.review-output/phase-12c4d':riverside?'.review-output/phase-12c4c':'.review-output/phase-12c4b';
const [channel='chrome',label='parity']=process.argv.slice(2);
assert(['chrome','msedge'].includes(channel)&&/^[a-z0-9-]+$/.test(label));
const out=base+'/'+label+'-'+channel;
await mkdir(out);
const browser=await chromium.launch({channel});
const screens=new Map(),errors=[],report={errors,checks:[]};
async function capture(which){
  const control=garden?'.review-output/phase-12c4f':waterfront?'.review-output/phase-12c4e/cavalry':cavalry?'.review-output/phase-12c4e':city?'.review-output/phase-12c4d':market?'.review-output/phase-12c4c':riverside?'.review-output/phase-12c4b':'.review-output/phase-12c4a';
  const root=(which==='control'||which==='repeat'?control:base)+'/final/static';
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
    const west=market?[['theater',-168,30.2,Math.PI],['farm',-190.8,33.9,-Math.PI+.13],
      ['transfer',-113,15.9,Math.atan2(3,7.4)],['store',-134,24,Math.PI]]:riverside?[['theater',-168,30.2,Math.PI],['farm',-190.8,33.9,-Math.PI+.13]]:[['R2a',-116,24]];
    const cases=[...market&&!city?[]:[['C2']],...west,...city?[['market',14,-23.9,1.21],['near',-18,24,1.5]]:[['R3',90,-24]],
      ...waterfront?[['riders',70,-62],['estate',244,-63.3,0],['gate',122,-24,Math.PI/2]]:[['R4',337,24]],
      ...garden?[['R4-west',303,-25,0],['net',313,-16,Math.atan2(4,-4)],['reverse',320,24,0]]:[['R5',386,24]]];
    for(const [name,x,z,yaw=-Math.PI/2] of cases){
      await p.evaluate(({name,x,z,yaw})=>{
        const api=window.__skyReview;
        api.setCapture(true);api.setTime(6);
        if(name!=='C2')api.setGroundedPose({position:[x,0,z],yaw,pitch:0});
      },{name,x,z,yaw});
      await settle();
      const image=await p.locator('#world').screenshot({path:out+'/'+which+'-'+name+'.png'});
      if(which==='control')screens.set(name,image);
      else report.checks.push({which,name,...await pixelDifference(p,screens.get(name),image)});
    }
    if(which==='r1'||which==='r2a'||which==='market'){
      report.rotation=await p.evaluate(async ({riverside,market,city,waterfront,garden})=>{
        const api=window.__skyReview,initial=api.state(),bad=[];
        api.setEnvironmentMotion(true);
        for(let i=0;i<48;i++){
          api.setGroundedPose({position:garden?(i<24?[398,0,48]:[427,0,85]):waterfront?(i<24?[320,0,0]:[353,0,24]):city?(i<24?[70,0,-62]:[244,0,-63.3]):market?[0,0,1]:riverside?[-113,0,15.9]:[-168,0,31.2],yaw:i*Math.PI/6,pitch:-.03});
          await new Promise(requestAnimationFrame);
          const s=api.state();
          if((garden&&(s.garden.static!==84||s.garden.semi!==7||s.garden.batches!==initial.garden.batches))||
            (waterfront&&(s.waterfront.static!==108||s.waterfront.semi!==6||s.waterfront.batches!==initial.waterfront.batches))||
            (city&&(s.city.static!==initial.city.static||s.city.batches!==initial.city.batches||s.market.density!=='B'))||(market&&(s.market.batches!==initial.market.batches||s.market.static!==initial.market.static||
            s.market.semi!==initial.market.semi||s.riverside.static+s.riverside.semi!==48))||(riverside&&(s.riverside.batches!==initial.riverside.batches||s.riverside.static+s.riverside.semi!==48))||
            s.rural.batches!==initial.rural.batches||s.rural.semi+s.rural.static!==48||
            s.buildings.rebuilds.count!==initial.buildings.rebuilds.count||
            Object.values(s.buildings.placements).some(h=>h.activeLod!==0||h.proxyVisible))bad.push(i);
        }
        return {frames:48,bad};
      },{riverside,market,city,waterfront,garden});
      assert.deepEqual(report.rotation.bad,[]);
    }
  }finally{await p.close();site.server.close();}
}
try{
  for(const sample of ['control','repeat',market?'market':riverside?'r2a':'r1'])await capture(sample);
  console.log(report);
  assert.deepEqual(errors,[]);
  assert(report.checks.every(c=>c.meanRgb<.1));
}finally{
  await writeFile(out+'/summary.json',JSON.stringify(report,null,2));
  await browser.close();
}
