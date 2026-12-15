// Grounded review starts use an isolated site and the existing engineering API.
import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
import {serveSite} from '../serve.mjs';
import {marketViews} from '../../tests/market-probes.mjs';

const [start='near',channel='chrome',density='B']=process.argv.slice(2);
const check=process.argv.includes('--check');
const base='.review-output/phase-12c4d/';
assert(['near','deck','far','C2'].includes(start)&&['chrome','msedge'].includes(channel));
assert(['A','B'].includes(density));
const root=base+(density==='A'?'local-a':'local-review');
const site=await serveSite({root,port:0,quiet:true});
let browser;
try{
  browser=await chromium.launch({channel,headless:check});
  const page=await browser.newPage({viewport:null});
  await page.goto(site.url+'?painting=qingming-riverside'+(start==='C2'?'':'&review=1'));
  await page.waitForSelector('#handscroll-overview[data-source=artwork]');
  if(start!=='C2'){
    await page.waitForFunction(()=>window.__skyReview?.state().buildings.settled);
    const pose=marketViews.find(([n])=>n===(start==='deck'?'up':start));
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
      await page.waitForFunction(([,x,z])=>{
        const s=window.__skyReview.state(),[a,,b]=s.pose.position;
        return s.fov===62&&s.handscroll.region==='R2b'&&Math.hypot(x-a,z-b)>.22;
      },pose);
      await page.keyboard.up('w');
    }
  }else if(check)assert(await page.evaluate(()=>!window.__skyReview));
  console.log(channel,start,density,check?'checked':'關閉視窗即可停止本機驗收。');
  if(!check)await new Promise(done=>{browser.once('disconnected',done);page.once('close',done);});
}finally{
  await browser?.close();
  site.server.close();
}
