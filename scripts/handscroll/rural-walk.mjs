// Optional private review shortcut. No new URL handling or files on the site.
import {chromium} from 'playwright-core';
import {serveSite} from '../serve.mjs';
import assert from 'node:assert/strict';

const [start='lane',channel='chrome',mode]=process.argv.slice(2);
const riverside=['river','dock'].includes(start);
const points={river:[-151.4,24,-Math.PI/2,0],dock:[-113,15.9,Math.atan2(3,7.4),-.08],lane:[-254,24,-Math.PI/2,0],stage:[-168,30.2,Math.PI,.032]};
assert(Object.hasOwn(points,start)&&['chrome','msedge'].includes(channel));
const check=mode==='--check';
const root=riverside?'.review-output/phase-12c4c/local-review':'.review-output/phase-12c4b/local-review';
const site=await serveSite({root,port:0,quiet:true});
let browser;
try{
  browser=await chromium.launch({channel,headless:check});
  const page=await browser.newPage({viewport:null});
  await page.goto(site.url+'?painting=qingming-riverside&review=1');
  await page.waitForFunction(()=>window.__skyReview?.state().buildings.settled);
  await page.evaluate(([x,z,yaw,pitch])=>{
    const api=window.__skyReview;
    api.stepCamera(.03,1);
    api.stepCamera(1.6);
    api.resumeCamera();
    api.setGroundedPose({position:[x,0,z],yaw,pitch});
    document.getElementById('qingming-review').hidden=true;
    document.getElementById('world').focus();
  },points[start]);
  await page.waitForSelector('#handscroll-overview[data-source=artwork]');
  await page.waitForFunction(r=>window.__skyReview.state().handscroll.region===r,riverside?'R2a':'R1');
  if(check){
    const [x,z]=points[start];
    await page.keyboard.down('w');
    await page.waitForFunction(([x,z])=>{
      const s=window.__skyReview.state(),[a,,b]=s.pose.position;
      return s.fov===62&&s.support.eyeHeight===1.66&&Math.hypot(x-a,z-b)>.2;
    },[x,z]);
    await page.keyboard.up('w');
    console.log(channel,start,'walked');
  }else{
    console.log('關閉此驗收視窗即可停止本機伺服器。');
    await new Promise(done=>{browser.once('disconnected',done);page.context().on('close',done);page.once('close',done);});
  }
}finally{
  await browser?.close();
  site.server.close();
}
