import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { cpus, release } from 'node:os';
import { chromium } from 'playwright-core';
import { serveSite } from '../scripts/serve.mjs';

const [root,output,channel='chrome',mode='capture'] = process.argv.slice(2);
assert(root && output && ['capture','measure','smoke'].includes(mode));
await mkdir(output,{recursive:true});
const site = await serveSite({root,port:0,mount:'/local/review/',quiet:true});
const viewport = {width:1920,height:1080};
const frames = page=>page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(done)))));
const state = page=>page.evaluate(()=>{
  const {pose,fov,quality,prototype,river,drawCalls,triangles,bridge}=window.__skyReview.state();
  return {pose,fov,quality,time:prototype.time,style:prototype.style,water:river.actualMode,drawCalls,triangles,
    bridgeLod:bridge.activeLod,submissions:window.landmarkReview.counts};
});
let browser;
try {
  browser=await chromium.launch({channel});
  const page=await browser.newPage({viewport,deviceScaleFactor:1});
  const errors=[];
  page.on('pageerror',e=>{errors.push(e.message);console.error(e);});
  page.on('console',m=>{if(m.type()==='error') {console.error(m.text()); errors.push(m.text());}});
  page.on('response',res=>{if (res.status()>=400) errors.push(res.url());});
  await page.goto(site.url);
  await page.waitForSelector('#gallery',{timeout:15000});
  await page.waitForSelector('#stage[data-ready="true"]');
  await frames(page);
  const {studies,timings}=await page.evaluate(()=>window.landmarkReview);
  const {gpu,backend,res}=await page.evaluate(()=>window.__skyReview.state());
  const report={channel,version:browser.version(),cpu:cpus()[0].model,os:release(),headless:true,
    viewport,deviceScaleFactor:1,gpu,backend,res,timings,captures:[],runs:[]};
  const select=(id,value)=>page.selectOption('#'+id,value);
  const save=async(name)=>{
    const s=await state(page);
    assert.equal(s.fov,50);
    assert.equal(s.time,6);
    assert.equal(s.style,'l2');
    assert.equal(s.water,s.quality==='low'?'a':'b');
    if (mode==='capture') {
      await page.screenshot({path:join(output,name+'.jpg'),type:'jpeg',quality:90});
      report.captures.push({name,...s});
    }
    return s;
  };
  if (mode==='capture') await save('gallery');
  const initial=await state(page);
  await page.mouse.move(970,510);
  await page.mouse.down();
  await page.mouse.move(1050,546,{steps:4});
  await page.mouse.up();
  await frames(page);
  const moved=await state(page);
  assert.notDeepEqual(initial.pose,moved.pose);
  await page.mouse.wheel(0,-180);
  await page.waitForTimeout(150);
  assert.notDeepEqual(moved.pose,(await state(page)).pose);
  await page.click('#reframe');
  assert.deepEqual((await state(page)).pose,initial.pose);
  await page.keyboard.press('h');
  assert(await page.isHidden('#gallery'));
  // Changing the review panel with the keyboard between captures also exercises focus.
  async function change(control,value) {
    await page.keyboard.press('h');
    await select(control,value);
    await page.keyboard.press('h');
    await frames(page);
  }
  for (const [id,[,,views]] of Object.entries(studies)) {
    await change('landmark',id);
    if (id==='reference') {
      await page.waitForSelector('#stage[data-bridge-state="ready"][data-bridge-lod="0"]');
      await frames(page);
    }
    const eye=await save(id+'-overview');
    if (id==='reference') {
      assert.equal(eye.bridgeLod,0);
    } else {
      assert(eye.submissions[id].mainDraws>0, id+' not submitted');
      if (mode==='measure') {
        await page.waitForTimeout(500);
        const s=await page.evaluate(()=>window.__skyReview.measure(4000));
        const {mainDrawsMedian,mainTrianglesMedian,reflectionDrawsMedian,reflectionTrianglesMedian}=s.timing;
        report.runs.push({id,...eye,durationMs:s.durationMs,gpuSamples:s.gpuSamples,gpuMedianMs:s.gpuMedianMs,
          gpuP95Ms:s.gpuP95Ms,cpuSubmitMedianMs:s.cpuSubmitMedianMs,mainDrawsMedian,mainTrianglesMedian,
          reflectionDrawsMedian,reflectionTrianglesMedian});
      }
      await change('variant','proxy');
      const proxy=await save(id+'-proxy');
      assert.deepEqual(proxy.pose,eye.pose);
      assert.equal(proxy.submissions[id].mainDraws,0);
      await change('variant','solo');
      const solo=await save(id+'-solo');
      assert.deepEqual(solo.pose,eye.pose);
      assert.equal(solo.submissions[id].mainDraws,eye.submissions[id].mainDraws);
      await change('variant','sample');
    }
    if (mode==='capture') for (const name of Object.keys(views).slice(1)) {
      await change('angle',name);
      await save(id+'-'+name);
    }
    console.log(id,eye.submissions[id],eye.water);
  }
  await change('landmark','timber');
  await change('preset','low');
  await page.waitForTimeout(250);
  const low=await save('timber-low');
  assert.equal(low.water,'a');
  await change('preset','review');
  await frames(page);
  assert.equal((await state(page)).water,'b');
  assert.deepEqual(errors,[]);
  report.checks={orbit:true,zoom:true,reset:true,matchedProxyPairs:8,solo:8,low:low.water,restored:'b',errors};
  await writeFile(join(output,channel+'-'+mode+'.json'),JSON.stringify(report,null,2)+'\n');
} finally {
  await browser?.close();
  await new Promise(resolve=>site.server.close(resolve));
}
