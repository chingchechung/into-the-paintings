// Survey viewpoints, including some elevated cameras for compound silhouettes.
// The review camera never installs a new viewpoint in the ordinary website.
import {mkdir,writeFile} from 'node:fs/promises';
import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
import {serveSite} from '../serve.mjs';

const views=[
  [[-256,5,22],[-230,2,41],'田間環路'],
  [[-226,5,23],[-215,1.6,24],'鄉野小橋'],
  [[-206,5,26],[-184,3,35],'村路與農舍'],
  [[-163,3.4,28],[-168,5.3,44],'戲臺正面'],
  [[-104,5,18],[-115,2,11],'西碼頭'],
  [[-92,5,19],[-86,3,36],'河岸民居'],
  [[-70,3.7,20],[-72.5,3.8,31],'通往市集的街屋'],
  [null,null,'虹橋原畫視角 C2'],
  [[17,12,-17],[43,3,-32],'虹橋與城門之間的現況，校場 MISSING'],
  [[78,7,-20],[100,6,-24],'城門前小橋'],
  [[84,3.6,-24],[111,8.7,-24],'城牆與城門'],
  [[230,11,-35],[243,4,-46],'府院現有體量'],
  [[178,11,-34],[193,5,-46],'異式屋頂'],
  [[226,3,-24],[245,3,-24],'商業街東段'],
  [[286,16,25],[308,3,-12],'大木橋與松竹軒候選區'],
  [[324,4,24],[337,3,34],'水岸店宅'],
  [[332,5,22],[349,2,25],'小拱橋與貨岸'],
  [[371,3,24],[386,4,24],'園林牌樓'],
  [[427,5,35],[439,3.7,47],'湖心亭與堤岸'],
  [[446,11,63],[470,5,52],'皇家園林現有側翼'],
  [[454,12,32],[475,6,48],'宮殿建築群'],
  [[463,6,24],[480,5,25],'卷尾觀景臺'],
];
const output='.review-output/phase-12c4a/gallery';
const picks=process.argv.slice(2).map(Number);
assert(picks.every(n=>Number.isInteger(n) && n>=1 && n<=22));
const dir=output+'/world';
await mkdir(dir,{recursive:true});
const site=await serveSite({root:'.review-output/phase-12c4a/final/static',port:0,mount:'/survey/scroll/'});
const browser=await chromium.launch({channel:'chrome'});
const errors=[];
const viewport={width:1440,height:900};
try{
  const p=await browser.newPage({viewport});
  p.on('pageerror',e=>errors.push(e.message));
  await p.goto(site.url+'?painting=qingming-riverside&review=1&environment-motion=off');
  await p.waitForSelector('#stage[data-ready=true]');
  await p.evaluate(()=>{window.__skyReview.setTime(6); window.__skyReview.setCapture(true);});
  for(const [i,[eye,target,title]] of views.entries()){
    if(picks.length && !picks.includes(i+1)) continue;
    const file=dir+'/'+String(i+1).padStart(2,'0');
    await p.evaluate(async ([eye,target])=>{
      const api=window.__skyReview;
      if(eye){
        const [dx,dy,dz]=eye.map((n,k)=>n-target[k]);
        api.setPose({position:eye,yaw:Math.atan2(dx,dz),pitch:Math.atan2(-dy,Math.hypot(dx,dz))});
      } else document.getElementById('restore').click();
      await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
    },[eye,target]);
    await p.waitForFunction(()=>{
      const s=window.__skyReview.state();
      return s.buildings.settled && !s.landmarks.pending && s.bridge.status==='ready';
    });
    await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
    const {pose,buildings,quality,prototype}=await p.evaluate(()=>window.__skyReview.state());
    assert.equal(buildings.ready,56);
    assert.equal(quality,'review');
    assert.equal(prototype.time,6);
    await p.locator('#world').screenshot({path:file+'.jpg',quality:92});
    await writeFile(file+'.json',JSON.stringify({tile:i+1,title,pose,target,quality,viewport,chrome:browser.version()},null,2));
  }
  assert.deepEqual(errors,[]);
}finally{await browser.close();site.server.close();}
