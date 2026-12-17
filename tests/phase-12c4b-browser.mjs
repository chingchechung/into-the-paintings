// Use a new output name for each sample. Never run timings concurrently.
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {chromium} from 'playwright-core';
import {serveSite} from '../scripts/serve.mjs';
import {inspect} from './visible-actors.mjs';

import {marketViews,marketSamples,probeMarket} from './market-probes.mjs';

import {cityViews,citySamples,probeCity} from './city-probes.mjs';
import {gardenSamples,gardenViews,gardenEye} from './garden-probes.mjs';
import {waterfrontSamples,waterfrontViews} from './waterfront-probes.mjs';
const waterfront=process.argv.includes('--waterfront');
const garden=process.argv.includes('--garden');
const city=garden||waterfront||process.argv.includes('--city');
const subset=process.argv.find(v=>v.startsWith('--only='))?.slice(7).split(',');
const market=process.argv.includes('--market');
const riverside=process.argv.includes('--riverside');
const base=garden?'.review-output/phase-12c4g':waterfront?'.review-output/phase-12c4f':city?'.review-output/phase-12c4e':market?'.review-output/phase-12c4d':riverside?'.review-output/phase-12c4c':'.review-output/phase-12c4b';
const [run,root=base+'/final/static',mode='views',channel='chrome']=process.argv.slice(2).filter(v=>!v.startsWith('--'));
assert(/^[a-z0-9-]+$/.test(run)&&['views','perf','preview','front'].includes(mode));
const dir=base+'/'+run;
await mkdir(dir);
const views=garden?gardenViews:waterfront?waterfrontViews:city?cityViews:market?marketViews:riverside?[
  ['05',-113,15.9,-116,8.5,-.08],['06',-106.4,13.53,-103,7,-.045],
  ['07',-79.6,17,-75,10,-.035],['transfer',-110.54,14.19,-116,10.38,-.007],
  ['raft',-109.02,13.45,-102,9.3,-.185],['berth',-78.23,21.45,-82,8.5,.008],
  ['alongside',-113,8.49,-123.79,6.28,.057],['wheel',-119.13,23.84,-123,28,-.137],
  ['crossbank',-100.55,-17.2,-105.5,-14.6,-.05],
  ['entry',-154,24,-131,24,0],
  ['forward',-141,24,-114,25,-.02],['reverse',-94,24,-125,22,0],
  ['dock',-113,9.4,-121,7.6,-.1],['cargo',-118,21.2,-117,14,-.1],
  ['store',-134,24,-134,31,-.075],['workshop',-121,24,-128,19,-.08],
  ['inn',-102.7,23,-101,29,-.06],['shop',-71.9,22.6,-72,28,-.067],
  ['tow',-100.4,13.63,-102,-15,0],['lane',-86,24,-76,24,-.03],
  ['market',-58,24,-35,22,0],['C2'],['stage-control',-168,30.2,-168,43,.032],
  ['farm-control',-190.8,33.9,-190,40,-.065],['gate',85,-24,101,-24,0],['garden',386,24,399,24,0],
]:[
  ['01',-249,25,-241,30,-.062],['02',-228.1,23,-224,31,.179],
  ['03',-207,24,-203,29.7,-.016],['04',-168,30.2,-168,43,.032],
  ['forward',-254,24,-229,26,0],['reverse',-219,24,-235,25,-.015],
  ['bank',-233,24,-228,19,-.09],['yard',-190.8,33.9,-190,40,-.065],
  ['approach',-187,33.9,-169,39,.016],['side',-177.6,33.9,-169,39,-.003],
  ['aisle',-168,35.21,-168,41,.115],['departure',-157,27,-142,24,0],
  ['C2'],['gate',85,-24,101,-24,0],['garden',386,24,399,24,0],
];
const repeat=market&&mode==='perf'&&process.argv.includes('--repeat-walk');
const incline=market&&mode==='perf'&&process.argv.includes('--low-incline');
const perf=mode==='perf',viewport={width:1920,height:1080};
const site=await serveSite({root,port:0,mount:'/teaching/r1/',quiet:true});
const browser=await chromium.launch({channel,headless:!perf,args:perf?['--window-size=1920,1080']:[]});
const report={root,run,viewport,channel,browser:browser.version(),utc:new Date().toISOString(),runs:[],loads:[],errors:[]};
const save=()=>writeFile(dir+'/report.json',JSON.stringify(report,null,2));
async function session(quality){
  const p=await browser.newPage({viewport,deviceScaleFactor:1});
  p.on('pageerror',e=>report.errors.push(e.message));
  p.on('response',r=>{if(r.status()>=400)report.errors.push([r.status(),r.url()]);});
  const state=()=>p.evaluate(()=>window.__skyReview.state());
  const settle=async()=>{
    await p.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))));
    await p.waitForFunction(()=>{
      const s=window.__skyReview.state();
      return s.buildings.settled&&!s.landmarks.pending&&s.bridge.status==='ready';
    });
    await p.waitForTimeout(perf?600:135);
  };
  await p.addInitScript(()=>performance.setResourceTimingBufferSize(2000));
  if(perf)await p.addInitScript(()=>{
    // Include world update and submission. Count only rendered rAF callbacks,
    // excluding intentional low-quality skips, without a synchronous GPU read.
    const gl=WebGL2RenderingContext.prototype,clear=gl.clear,request=requestAnimationFrame;
    let rendered=false;
    gl.clear=function(mask){rendered=true;return clear.call(this,mask);};
    window.frameTimes=[];
    window.requestAnimationFrame=fn=>request.call(window,time=>{
      rendered=false;
      const start=performance.now();
      fn(time);
      if(rendered)window.frameTimes.push(performance.now()-start);
    });
  });
  await p.goto(site.url+'?painting=qingming-riverside&review=1&quality='+quality+(perf?'':'&environment-motion=off'));
  await p.locator('#stage[data-ready=true]').waitFor();
  await p.evaluate(quality=>{
    const q=document.getElementById('quality');
    if(q.value!==quality){q.value=quality;q.dispatchEvent(new Event('change'));}
    window.__skyReview.setCapture(true);
  },quality);
  await settle();
  const s=await state();
  assert.equal(s.population.count+s.population.configuredRegional,117);
  assert.equal(s.quality,quality);
  report.gpu=s.gpu;report.rural=s.rural;report.riverside=s.riverside;report.market=s.market;report.city=s.city;report.waterfront=s.waterfront;report.garden=s.garden;
  report.loads.push({quality,first:s.firstRenderMs,assets:s.assetReadyMs,river:s.river,buildings:s.buildings,
    ...await p.evaluate(()=>{
      const files=[...performance.getEntriesByType('navigation'),...performance.getEntriesByType('resource')];
      return {files:files.length,bodyBytes:files.reduce((n,f)=>n+f.decodedBodySize,0),lastResponse:Math.max(...files.map(f=>f.responseEnd))};
    })});
  // Separate reverse-order Review sample for the newly visible raft sightline
  // and the long walk. The default matrix still covers both qualities.
  const samples=city?(perf?(garden?gardenSamples:waterfront?waterfrontSamples:citySamples):views).filter(([n])=>!subset||subset.includes(n)):incline?Array(3).fill(views.find(v=>v[0]==='up')):repeat?[views[0],views.find(v=>v[0]==='raft'),marketSamples.find(v=>v[0]==='normal')]:
    market&&perf?marketSamples:perf&&riverside?[views[0],views[1],views[2],views.find(v=>v[0]==='shop'),
    ['normal',-164,24,-43,24,0],['shift',-164,24,-43,24,0]]:perf?[views[0],views[2],views[3],['normal',-191,24,-154,24,0],['shift',-207,24,-153,24,0]]:mode==='front'?[['stage',-168,32,-168,43,-.03]]:views;
  const includeRaft=market&&perf&&!repeat&&quality==='review'&&process.argv.includes('--raft');
  const poses=includeRaft?[...samples,views.find(v=>v[0]==='raft')]:samples;
  for(const [name,x,z,tx,tz,pitch,seconds,fast] of poses){
    await p.evaluate(({name,x,z,tx,tz,pitch,perf,city,eye})=>{
      const api=window.__skyReview;
      if(!perf)api.setTime(6);
      if(name==='C2')document.getElementById('restore').click();
      else {
        if(name!=='stage'&&api.state().cameraMode!=='WALKING_VIEW'){
          api.stepCamera(.03,1);
          api.stepCamera(1.6);
          api.resumeCamera();
        }
        if(eye!==null)api.setPose({position:[x,eye,z],yaw:Math.atan2(x-tx,z-tz),pitch});
        else if(city&&z< -51&&!api.state().city)api.setPose({position:[x,2.86,z],yaw:Math.atan2(x-tx,z-tz),pitch});
        else api.setGroundedPose({position:[x,0,z],yaw:Math.atan2(x-tx,z-tz),pitch});
      }
    },{name,x,z,tx,tz,pitch,perf,city,eye:garden&&!s.garden?gardenEye(x,z):null});
    await settle();
    const a=await state();
    const row={quality,name,pose:a.pose,fov:a.fov,region:a.handscroll.region,support:a.support,allocations:a.allocations,water:a.river.actualMode};
    if(city&&a.city&&x!==undefined&&(!garden||s.garden||gardenEye(x,z)===null))assert(a.support.supportId,name);
    if(x!==undefined)assert(a.fov===(name==='stage'?50:62)&&Math.hypot(a.pose.position[0]-x,a.pose.position[2]-z)<.05,name);
    assert.equal(row.water,quality==='review'?'b':'a');
    assert.equal(a.buildings.selected,'lod0');
    assert.equal(a.buildings.rebuilds.count,s.buildings.rebuilds.count);
    assert(Object.values(a.buildings.placements).every(b=>b.activeLod===0&&!b.proxyVisible));
    if(!perf){
      if(quality==='review')await p.locator('#world').screenshot({path:dir+'/'+name+'.jpg',quality:94});
      if(mode==='views'||mode==='front')row.count=await p.evaluate(inspect);
      console.log(quality,name,row.count?.depthVisible,row.count?.groups[garden?'R5':waterfront?'R4':city?'R3':market?'R2b':riverside?'R2a':'audience']?.visible);
    }else{
      const sprint=city?fast:name==='shift';
      const walk=city?!!seconds:['normal','shift'].includes(name);
      await p.locator('#world').focus();
      if(sprint)await p.keyboard.down('Shift');
      if(walk)await p.keyboard.down('w');
      const b=city?await p.evaluate(probeCity,{name,seconds,waterfront,garden}):market?await p.evaluate(probeMarket,name):await p.evaluate(async ms=>{
        window.frameTimes=[];
        const value=await window.__skyReview.measure(ms);
        const t=window.frameTimes.sort((a,b)=>a-b);
        value.timing.frameCPU={samples:t.length,p50Ms:t[Math.floor(t.length*.5)],p95Ms:t[Math.floor(t.length*.95)]};
        return value;
      },walk?(riverside?(name==='shift'?20500:30700):8000):4000);
      assert(b.timing.frameCPU.samples>10);
      if(walk)await p.keyboard.up('w');
      if(sprint)await p.keyboard.up('Shift');
      const {timing,drawCallMedian,triangleMedian,gpuMedianMs,durationMs,pose,buildings,river}=b;
      Object.assign(row,{timing,drawCallMedian,triangleMedian,gpuMedianMs,durationMs,end:pose,buildings,river});
      console.log(quality,name,pose.position[0],drawCallMedian,timing.submittedIntervals);
      assert.equal(timing.hiddenCallbacks,0);
      if(garden&&walk){
        assert(timing.visited.length>=2);
        assert(['garden-ramp','garden-terrace','garden-bank'].every(id=>timing.supports.includes(id)));
      }else if(waterfront&&walk){
        assert(timing.visited.length>=7,JSON.stringify(timing.visited));
        assert(timing.supports.includes('timber-deck')&&timing.supports.includes('waterfront-crossing'));
      }else if(city&&walk){
        const full=['long','sprint'].includes(name);
        if(full)assert.equal(timing.visited.length,6);
        assert((full||name==='through'?pose.position[0]>272:Math.abs(pose.position[0]-tx)<8)&&
          Math.abs(pose.position[2]+24)<.45,JSON.stringify(pose));
      }else if(walk&&market){
        assert.equal(timing.visited.length,6);
        assert(pose.position[0]>52&&Math.abs(pose.position[2]+24)<.2,JSON.stringify(pose));
      }else if(walk)assert(pose.position[0]>(riverside?-52:x+8));
      assert.equal(buildings.rebuilds.count,s.buildings.rebuilds.count);
      assert(Object.values(buildings.placements).every(p=>p.activeLod===0));
    }
    report.runs.push(row);
    await save();
  }
  await p.close();
}
try{
  for(const quality of incline?['low']:repeat||mode==='preview'?['review']:['review','low'])await session(quality);
  assert.deepEqual(report.errors,[]);
}finally{
  await save();
  await browser.close();site.server.close();
}
