// Offline diagnostics on a verified extraction. No changes to the delivered site.
import assert from 'node:assert/strict';
import { mkdir,writeFile } from 'node:fs/promises';
import { chromium } from 'playwright-core';
import { serveSite } from '../scripts/serve.mjs';
import { regionalTracks,regions } from '../src/worlds/qingming-riverside/handscroll-layout.js';

const root=process.argv[2]??'.review-output/phase-12c3a/verification/static';
const dir='.review-output/phase-12c4a/population';
const viewport={width:1920,height:1080};
const east=-Math.PI/2;
const cases=[
  ['C2'],['stage',-168,32,Math.PI],['theater-road',-182,24,east],
  ['landing',-134,20,east],['near-market',-14,23.4,-.68],['deck',0,0,-.4],
  ['far-market',0,-22,-1.35],['gate',85,-24,east],['street',151,-24,east],
  ['side-lane',151,-40,east],['timber',320,0,Math.PI],['waterfront',337,24,Math.PI],
  ['garden',386,24,east],['pool',439,42,Math.PI]
];
const site=await serveSite({root,port:0,mount:'/baseline/site/',quiet:true});
const browser=await chromium.launch({channel:'chrome'});
const page=await browser.newPage({viewport,deviceScaleFactor:1});
const wait=()=>page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))));
const report={root,viewport,dpr:1,browser:browser.version(),utc:new Date().toISOString(),runs:[],errors:[]};
page.on('pageerror',e=>report.errors.push(e.message));

// Observe the real submitted frame, then use an independent untimed ID pass.
// In batched mode every actor contributes one coat and one head in roster order.
async function inspect(){
  const T=await import(new URL('vendor/three/three.module.js',location.href).href);
  const proto=T.Scene.prototype,old=Object.getOwnPropertyDescriptor(proto,'onBeforeRender');
  const before=proto.onBeforeRender;
  let captured;
  try{
    captured=await new Promise((resolve,reject)=>{
      const timeout=setTimeout(()=>reject(Error('No main population submission')),5000);
      proto.onBeforeRender=function(renderer,scene,camera,...rest){
        before.call(this,renderer,scene,camera,...rest);
        const group=this.getObjectByName('Instanced costume and load parts');
        if(renderer.getRenderTarget()||!group)return;
        clearTimeout(timeout);
        const orig=renderer.renderBufferDirect;
        const draws={calls:0,triangles:0};
        renderer.renderBufferDirect=function(...args){
          const c=renderer.info.render,calls=c.calls,triangles=c.triangles;
          const result=orig.apply(this,args);
          if(args[4].parent===group){draws.calls+=c.calls-calls;draws.triangles+=c.triangles-triangles;}
          return result;
        };
        resolve({renderer,camera,scene:this,group,draws,orig});
      };
    });
  }finally{
    if(old)Object.defineProperty(proto,'onBeforeRender',old);
    else delete proto.onBeforeRender;
  }
  const {renderer,camera,scene,group,draws,orig}=captured;
  renderer.renderBufferDirect=orig;
  const roster=window.__skyReview.state().population;
  const admitted=roster.visibleCount+roster.visibleRegional;
  const size=renderer.getDrawingBufferSize(new T.Vector2());
  const target=new T.WebGLRenderTarget(size.x,size.y);
  const background=scene.background,cache=[];
  const ids=new T.MeshBasicMaterial({toneMapped:false,fog:false});
  const occluder=new T.MeshBasicMaterial({color:0,toneMapped:false,fog:false,side:T.DoubleSide});
  let matched=0;
  try{
    scene.background=new T.Color(0);
    scene.traverse(m=>{
      if(!m.isMesh)return;
      cache.push([m,m.material,m.instanceColor]);
      if(m.parent===group&&/ · (head|coat)$/.test(m.name)){
        if(m.count!==admitted)throw Error('Slot mismatch');
        matched++;
        m.instanceColor=m.instanceColor.clone();
        for(let i=0;i<m.count;i++)m.instanceColor.setXYZ(i,(i+1)/255,1,0);
        m.instanceColor.needsUpdate=true;
        m.material=ids;
      }else m.material=occluder;
    });
    if(matched!==2)throw Error('Missing head or coat buckets');
    renderer.setRenderTarget(target);
    renderer.render(scene,camera);
    const pixels=new Uint8Array(size.x*size.y*4);
    renderer.readRenderTargetPixels(target,0,0,size.x,size.y,pixels);
    const coverage=Array(admitted).fill(0);
    for(let i=0;i<pixels.length;i+=4){
      if(pixels[i+1]===255&&pixels[i+2]===0&&pixels[i]>0&&pixels[i]<=admitted)coverage[pixels[i]-1]++;
    }
    return {admitted,core:roster.visibleCount,regional:roster.visibleRegional,draws,
      depthVisible:coverage.filter(n=>n>0).length,atLeast16px:coverage.filter(n=>n>=16).length,
      width:size.x,height:size.y,coverage};
  }finally{
    renderer.setRenderTarget(null);
    scene.background=background;
    for(const [m,material,c] of cache){m.material=material;if(m.isInstancedMesh)m.instanceColor=c;}
    target.dispose();ids.dispose();occluder.dispose();
  }
}
try{
  await mkdir(dir,{recursive:true});
  await page.goto(site.url+'?painting=qingming-riverside&review=1&environment-motion=off');
  await page.locator('#stage[data-ready=true]').waitFor();
  await page.waitForFunction(()=>window.__skyReview.state().buildings.settled);
  const s=await page.evaluate(()=>window.__skyReview.state());
  const pop=s.population;
  assert.equal(pop.density,'medium');
  assert.equal(pop.technique,'batched');
  assert.equal(pop.count+pop.configuredRegional,117);
  report.gpu=s.gpu;
  report.allocations={geometry:pop.geometryBytes,instances:pop.instanceBytes,buckets:pop.batchCount};
  report.configured=Object.fromEntries(regions.map(({id})=>[id,id==='R2b'?pop.count:
    regionalTracks.filter(t=>t.region===id).reduce((n,t)=>n+t.count,0)]));
  for(const quality of ['review','low'])for(const [name,x,z,yaw] of cases){
    await page.evaluate(({name,x,z,yaw,quality})=>{
      const r=window.__skyReview,q=document.getElementById('quality');
      if(q.value!==quality){q.value=quality;q.dispatchEvent(new Event('change'));}
      r.setTime(6);
      if(name==='C2')document.getElementById('restore').click();
      else r.setGroundedPose({position:[x,0,z],yaw,pitch:-.03});
    },{name,x,z,yaw,quality});
    await wait();
    await page.waitForFunction(()=>!window.__skyReview.state().landmarks.pending);
    await wait();
    const frame=await page.evaluate(inspect);
    assert(frame.depthVisible<=frame.admitted);
    const {pose,fov,support}=await page.evaluate(()=>window.__skyReview.state());
    await page.evaluate(()=>window.__skyReview.setEnvironmentMotion(true));
    await wait();
    const m=await page.evaluate(()=>window.__skyReview.measure(1100,{gpu:false}));
    assert(m.prototype.motion && !m.contextLost && !m.timing.hiddenCallbacks);
    const timing=m.timing.actorUpdate;
    const row={quality,name,pose,fov,support:support.supportId,...frame,timing};
    report.runs.push(row);
    console.log(quality,name,frame.admitted,frame.depthVisible,frame.draws.calls,frame.draws.triangles,timing.p50Ms,timing.p95Ms);
  }
  assert.deepEqual(report.errors,[]);
  report.passed=true;
} finally {
  await writeFile(dir+'/probe.json',JSON.stringify(report,null,2)+'\n');
  await browser.close();
  site.server.close();
}
