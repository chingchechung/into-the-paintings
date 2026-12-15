// Compare to the actual retained #19 extraction, including every file hash.
// Also sample the task cost of updating the overlay while walking.
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {chromium} from 'playwright-core';
import {serveSite} from '../scripts/serve.mjs';
import old from '../docs/evidence/phase-12c3a/runtime-inventory.json' with {type:'json'};

const base='.review-output/phase-12c4a';
const baseline='.review-output/phase-12c3a/verification/static';
const sha=b=>createHash('sha256').update(b).digest('hex');
for(const f of old.files) assert.equal(sha(await readFile(baseline+'/'+f.path)),f.sha256);
const [channel='chrome',run='parity']=process.argv.slice(2);
assert(['chrome','msedge'].includes(channel) && /^[a-z0-9-]+$/.test(run));
const dir=base+'/'+run+'-'+channel;
await mkdir(dir);
const b=await chromium.launch({channel,headless:false,args:['--start-maximized']});
const report={channel,version:b.version(),hashes:{},movement:[]};
const viewport={width:1920,height:1080};
const metrics=async c=>Object.fromEntries((await c.send('Performance.getMetrics')).metrics.map(m=>[m.name,m.value]));
async function check(root,label){
  const site=await serveSite({root,port:0,mount:'/local/compare/'});
  const p=await b.newPage({viewport,deviceScaleFactor:1});
  try{
    await p.goto(site.url+'?painting=qingming-riverside&review=1&environment-motion=off');
    await p.waitForSelector('#stage[data-ready=true]');
    await p.evaluate(()=>window.__skyReview.setTime(6));
    await p.waitForFunction(()=>{
      const s=window.__skyReview.state();
      return s.buildings.settled && !s.landmarks.pending && s.bridge.status==='ready';
    });
    await p.bringToFront();
    for(const size of [{width:1250,height:1000},viewport]){
      await p.setViewportSize(size);
      for(const quality of ['review','low']){
        await p.evaluate(q=>{
          const el=document.getElementById('quality');
          if(el.value!==q){el.value=q; el.dispatchEvent(new Event('change'))}
        },quality);
        await p.waitForTimeout(400);
        const id=size.width+'-'+quality;
        const png=await p.locator('#world').screenshot({style:'#stage > :not(#viewport){visibility:hidden!important}',
          path:dir+'/'+label+'-'+id+'.png'});
        const pair=report.hashes[id]??={};
        pair[label]=sha(png);
        // Keep timing evidence even if a pixel comparison fails. Assert all
        // four pairs together at the end, without a tolerance.
      }
    }
    if(label!=='current') return;
    const c=await p.context().newCDPSession(p);
    await c.send('Performance.enable');
    // Reverse the opening condition and double the sample count on the repeat.
    const order=run.startsWith('repeat')?[false,true,true,false,true,false,false,true]:[true,false,false,true];
    for(const quality of ['review','low']) for(const show of order){
      await p.evaluate(({quality,show})=>{
        const el=document.getElementById('quality');
        if(el.value!==quality){el.value=quality;el.dispatchEvent(new Event('change'))}
        const t=document.querySelector('#handscroll-toggle');
        if(t.checked!==show)t.click();
        window.__skyReview.setGroundedPose({position:[0,0,8],yaw:0,pitch:-.04});
        document.getElementById('world').focus();
      },{quality,show});
      await p.waitForTimeout(500);
      const before=await metrics(c);
      await p.keyboard.down('w');
      const m=await p.evaluate(()=>window.__skyReview.measure(2400,{raw:true}));
      await p.keyboard.up('w');
      const after=await metrics(c);
      const {durationMs,gpuMedianMs,gpuP95Ms,drawCallMedian,triangleMedian,walkingSamples,pose,samples,timing}=m;
      assert(!m.timing.hiddenCallbacks && !m.contextLost && !m.gpuDisjoint && walkingSamples>50 && pose.position[2]<0);
      assert.equal(await p.locator('#handscroll-overview').isVisible(),show);
      const delta=k=>(after[k]-before[k])*1000/(samples+1);
      report.movement.push({quality,show,durationMs,gpuMedianMs,gpuP95Ms,drawCallMedian,triangleMedian,
        walkingSamples,pose,samples,timing,taskMs:delta('TaskDuration'),layoutMs:delta('LayoutDuration'),styleMs:delta('RecalcStyleDuration')});
    }
  }finally{await p.close();site.server.close();}
}
try{
  await check(baseline,'previous');
  await check(base+'/final/static','current');
  for(const [id,pair] of Object.entries(report.hashes)) assert.equal(pair.current,pair.previous,id);
  console.log(channel,'four matching canvas pairs and',report.movement.length,'walking intervals');
}finally{
  await b.close();
  await writeFile(dir+'/results.json',JSON.stringify(report,null,2));
}
