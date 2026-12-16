// Grounded review starts use an isolated site and the existing engineering API.
import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
import {serveSite} from '../serve.mjs';
import {gardenViews} from '../../tests/garden-probes.mjs';
import {waterfrontViews} from '../../tests/waterfront-probes.mjs';
import {cavalryView,cityViews} from '../../tests/city-probes.mjs';

const garden=process.argv.includes('--garden');
const waterfront=garden||process.argv.includes('--waterfront');
const [start=garden?'gateway':waterfront?'approach':'field',channel='chrome']=process.argv.slice(2).filter(v=>!v.startsWith('--'));
const check=process.argv.includes('--check');
const base=garden?'.review-output/phase-12c4g/':waterfront?'.review-output/phase-12c4f/':'.review-output/phase-12c4e/cavalry/';
assert((waterfront?(garden?gardenViews:waterfrontViews).some(([name])=>name===start):['cavalry','field','gate','shops','entry','court','gallery','C2'].includes(start))&&['chrome','msedge'].includes(channel));
const density='B';
const root=base+'local-review';
const site=await serveSite({root,port:0,quiet:true});
let browser;
try{
  browser=await chromium.launch({channel,headless:check});
  const page=await browser.newPage({viewport:null});
  await page.goto(site.url+'?painting=qingming-riverside'+(start==='C2'?'':'&review=1'));
  await page.waitForSelector('#handscroll-overview[data-source=artwork]');
  if(start!=='C2'){
    await page.waitForFunction(()=>window.__skyReview?.state().buildings.settled);
    const pose=!waterfront&&start==='cavalry'?cavalryView:(garden?gardenViews:waterfront?waterfrontViews:cityViews).find(([n])=>n===start);
    const actual=await page.evaluate(([,x,z,tx,tz,pitch])=>{
      const api=window.__skyReview;
      api.stepCamera(.03,1);
      api.stepCamera(1.6);
      api.resumeCamera();
      api.setGroundedPose({position:[x,0,z],yaw:Math.atan2(x-tx,z-tz),pitch});
      document.getElementById('qingming-review').hidden=true;
      document.getElementById('world').focus();
      return api.state().market.density;
    },pose);
    assert.equal(actual,density);
    if(check){
      await page.keyboard.down('w');
      const region=garden?({seam:'R4',landing:'R4',riders:'R3'}[start]??'R5'):waterfront&&start!=='fromcity'?'R4':'R3';
      await page.waitForFunction(({pose:[,x,z],region})=>{
        const s=window.__skyReview.state(),[a,,b]=s.pose.position;
        return s.fov===62&&s.handscroll.region===region&&Math.hypot(x-a,z-b)>.22;
      },{pose,region});
      await page.keyboard.up('w');
    }
  }else if(check)assert(await page.evaluate(()=>!window.__skyReview));
  console.log(channel,start,density,check?'checked':'關閉視窗即可停止本機驗收。');
  if(!check)await new Promise(done=>{browser.once('disconnected',done);page.once('close',done);});
}finally{
  await browser?.close();
  site.server.close();
}
