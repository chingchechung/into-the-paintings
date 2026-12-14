// Sequential readbacks are deliberately separate from all timed walks.
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {chromium} from 'playwright-core';
import {serveSite} from '../scripts/serve.mjs';

const dir='docs/evidence/phase-12c3a/views/motion/';
await mkdir(dir,{recursive:true});
const site=await serveSite({root:'.review-output/phase-12c3a/verification/static',port:0,mount:'/motion/',quiet:true});
const browser=await chromium.launch({channel:'chrome'});
const page=await browser.newPage({viewport:{width:1280,height:800}});
const records=[];
try {
  await page.goto(site.url+'?painting=qingming-riverside&review=1&environment-motion=off');
  await page.locator('#stage[data-ready=true]').waitFor();
  for(const [place,x,z,supportId] of [['bridge',-43,22.5,'near-bank'],['street',143,-24,'city-bank']]){
    await page.evaluate(({x,z,supportId})=>{
      const api=window.__skyReview;
      api.setCapture(true);
      api.setTime(6);
      api.setGroundedPose({position:[x,0,z],yaw:-Math.PI/2,pitch:.03,supportId});
    },{x,z,supportId});
    await page.waitForFunction(()=>window.__skyReview.state().buildings.settled);
    await page.locator('#world').focus();
    await page.keyboard.down('w');
    try {
      const frames=await page.evaluate(start=>new Promise((resolve,reject)=>{
        const shots=[],t0=performance.now(),initial=window.__skyReview.state().buildings.rebuilds.count;
        function loop(now){
          const s=window.__skyReview.state(),b=s.buildings;
          if(!b.settled||b.rebuilds.count!==initial||b.ready!==56||Object.values(b.placements)
            .some(p=>p.activeLod!==0||p.proxyVisible||p.visibleModels!==1))return reject(Error('Representation changed'));
          if(now-t0>12000)return reject(Error('Walking capture stalled at '+s.pose.position));
          if(s.pose.position[0]>=start+2+shots.length*1.2){
            const image=document.getElementById('world').toDataURL('image/jpeg',.89).split(',')[1];
            shots.push({pose:s.pose,ms:now-t0,active:b.activeCount,level:0,rebuilds:b.rebuilds.count,water:s.river.actualMode,image});
          }
          if(shots.length===14)return resolve(shots);
          requestAnimationFrame(loop);
        }
        requestAnimationFrame(loop);
      }),x);
      for(const [n,{image,...frame}] of frames.entries()){
        const id=place+'-'+String(n+1).padStart(2,'0');
        assert.equal(frame.water,'b');
        assert.equal(frame.active,56);
        await writeFile(dir+id+'.jpg',Buffer.from(image,'base64'));
        records.push({id,place,...frame});
      }
    } finally {await page.keyboard.up('w');}
  }
  await writeFile(dir+'index.json',JSON.stringify(records,null,2)+'\n');
  console.log(records.length,'walking frames, no substitutions or rebuilds');
} finally {await browser.close();site.server.close();}
