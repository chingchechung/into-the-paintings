// Run alone in the foreground. The CPU submit timer excludes DOM work.
// CDP TaskDuration includes main-thread script, style and layout overhead.
import assert from 'node:assert/strict';
import {writeFile,mkdir} from 'node:fs/promises';
import {release,cpus} from 'node:os';
import {chromium} from 'playwright-core';
import {serveSite} from '../scripts/serve.mjs';

const [channel='chrome',run='timing']=process.argv.slice(2);
assert(['chrome','msedge'].includes(channel) && /^[a-z0-9-]+$/.test(run));
const dir='.review-output/phase-12c4a';
const out=dir+'/'+run+'-'+channel;
await mkdir(out);
const viewport={width:1920,height:1080};
const browser=await chromium.launch({channel,headless:false,args:['--start-maximized']});
const report={channel,utc:new Date().toISOString(),viewport,dpr:1,version:browser.version(),cpu:cpus()[0].model,os:release(),cold:[],warm:[]};
const session=await browser.newBrowserCDPSession();
const {gpu}=await session.send('SystemInfo.getInfo');
report.devices=gpu.devices.map(({deviceString,driverVersion})=>({deviceString,driverVersion}));
const metrics=async c=>Object.fromEntries((await c.send('Performance.getMetrics')).metrics.map(m=>[m.name,m.value]));
async function bench(local,off,full){
  const root=dir+(local?'/local-review':'/final/static');
  const site=await serveSite({root,port:0,mount:'/test/paintings/'});
  const p=await browser.newPage({viewport,deviceScaleFactor:1});
  try{
    const c=await p.context().newCDPSession(p);
    await c.send('Performance.enable');
    await p.addInitScript(off=>{
      performance.setResourceTimingBufferSize(2000);
      const watch=new MutationObserver(()=>{
        const toggle=document.getElementById('handscroll-toggle');
        if(toggle && off && toggle.checked) toggle.click();
        if(document.getElementById('stage')?.dataset.ready==='true'){
          window.firstAt=performance.now();
          watch.disconnect();
        }
      });
      watch.observe(document,{subtree:true,attributes:true,attributeFilter:['data-ready'],childList:true});
    },off);
    await p.goto(site.url+'?painting=qingming-riverside&review=1&environment-motion=off');
    await p.bringToFront();
    await p.waitForFunction(()=>window.firstAt && window.__skyReview.state().buildings.settled &&
      !window.__skyReview.state().landmarks.pending && window.__skyReview.state().bridge.status==='ready');
    const cold=await p.evaluate(()=>{
      const {firstRenderMs,buildings,gpu}=window.__skyReview.state();
      const entries=[...performance.getEntriesByType('navigation'),...performance.getEntriesByType('resource')];
      const scroll=entries.filter(e=>/handscroll-(overview|mapping|image|diagram)|local-scroll/.test(e.name));
      const sum=(list,field)=>list.reduce((n,e)=>n+e[field],0);
      return {gpu,firstRenderMs,firstAt:window.firstAt,readyAt:performance.now(),buildings:buildings.ready,
        requests:entries.length,transfer:sum(entries,'transferSize'),body:sum(entries,'encodedBodySize'),
        scroll:scroll.map(e=>[e.name.split('/').pop(),e.encodedBodySize,e.transferSize])};
    });
    assert.equal(await p.locator('#handscroll-overview').isVisible(),!off);
    const heap=await c.send('Runtime.getHeapUsage');
    report.cold.push({local,off,...cold,heap});
    if(!full) return;
    await p.evaluate(()=>window.__skyReview.setTime(6));
    for(const quality of ['review','low']){
      await p.selectOption('#quality',quality,{force:true,timeout:2000}).catch(()=>p.evaluate(q=>{
        const el=document.getElementById('quality');
        el.value=q;
        el.dispatchEvent(new Event('change'));
      },quality));
      for(const visible of [true,false,false,true]){
        await p.evaluate(show=>{
          const toggle=document.querySelector('#handscroll-toggle');
          if(toggle.checked!==show) toggle.click();
        },visible);
        await p.waitForTimeout(450);
        assert.equal(await p.locator('#handscroll-overview').isVisible(),visible);
        const a=await metrics(c);
        const m=await p.evaluate(()=>window.__skyReview.measure(2400,{raw:true}));
        const b=await metrics(c);
        assert(!m.timing.hiddenCallbacks && !m.contextLost && !m.gpuDisjoint);
        assert.equal(m.quality,quality);
        assert.equal(m.buildings.ready,56);
        const {durationMs,samples,gpuSamples,gpuMedianMs,gpuP95Ms,cpuSubmitMedianMs,drawCallMedian,triangleMedian,allocations,timing}=m;
        const perFrame=(key)=>(b[key]-a[key])*1000/(samples+1);
        report.warm.push({local,quality,visible,durationMs,samples,gpuSamples,gpuMedianMs,gpuP95Ms,cpuSubmitMedianMs,
          drawCallMedian,triangleMedian,allocations,timing,taskMs:perFrame('TaskDuration'),
          layoutMs:perFrame('LayoutDuration'),styleMs:perFrame('RecalcStyleDuration'),heap:await c.send('Runtime.getHeapUsage')});
      }
      const pairs=report.warm.slice(-4);
      for(const k of ['drawCallMedian','triangleMedian']) assert.equal(new Set(pairs.map(s=>s[k])).size,1);
    }
  }finally{await p.close();site.server.close();}
}
try{
  for(const local of [false,true]){
    for(const [i,off] of [false,true,true,false].entries()) await bench(local,off,i===3);
    console.log(channel,local?'artwork':'diagram',report.cold.length,report.warm.length);
  }
}finally{
  await browser.close();
  await writeFile(out+'/samples.json',JSON.stringify(report,null,2));
}
