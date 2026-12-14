import assert from 'node:assert/strict';
import {cp,copyFile,mkdir,readFile,writeFile} from 'node:fs/promises';
import {chromium} from 'playwright-core';
import {serveSite} from '../scripts/serve.mjs';
import {folder,samples} from '../scripts/architecture/ordinary-far.mjs';
import {buildings} from '../src/worlds/qingming-riverside/modular-building-registry.js';

const root = folder+'/prototype', dir = 'src/worlds/qingming-riverside/';
const output = 'docs/evidence/phase-12c2/refinement';
await mkdir(output+'/representatives',{recursive:true});
await cp('.review-output/phase-12c2/verification/static',root,{recursive:true});
for (const f of ['modular-building-far.js','modular-building-resources.js']) await copyFile(dir+f,root+'/'+dir+f);
// Isolated adapter. Use the reviewed manager's actual ownership mask,
// role assembly, attachment and reflection path for the seven far samples.
const path = root+'/'+dir+'modular-building-assets.js';
const source = await readFile(path,'utf8');
await writeFile(path,source.replace("'lod1','lod2'","'lod1','lod2','lod3'")
  .replace("const item = level===null","if(level===3) cache.set(key(e,3),window.prototypes.get(e.spec.id));\n      const item = level===null"));
const server = await serveSite({root,mount:'/prototypes/',port:0,quiet:true});
const browser = await chromium.launch({channel:'chrome'});
const report = {version:browser.version(),viewport:{width:1280,height:720},hosts:[]};
try {
  const page = await browser.newPage({viewport:report.viewport});
  await page.goto(server.url+'?painting=qingming-riverside&review=1&environment-motion=off');
  await page.locator('#stage[data-ready="true"]').waitFor({timeout:12000});
  await page.evaluate(async dir=>{
    const {loadFar}=await import('./'+dir+'modular-building-far.js');
    const {entries}=await loadFar(new AbortController().signal);
    const api=window.__skyReview;
    api.setCapture(true);
    api.setTime(6);
    window.prototypes=entries;
    window.pixelData = {};
  },dir);
  for(const id of samples) {
    const p = buildings.find(p=>p.id===id);
    const [x,y,z] = p.pivot;
    const [w,h] = p.envelope;
    const distance = 24;
    const angle = p.yaw+.22;
    const height = p.type==='court'?24:p.type==='dome'?19:16;
    const pose = {position:[x+distance*Math.sin(angle),y+height,z+distance*Math.cos(angle)],
      pitch:Math.atan2(h*.43-height,distance),yaw:angle};
    const item = {id,pose};
    for (const mode of ['lod2','proxy','far','lod1','lod0']) {
      await page.evaluate(({id,pose,mode})=>{
        const api=window.__skyReview;
        for(const name of Object.keys(api.state().buildings.placements))
          api.setBuildingMode(name,name===id?(mode==='far'?'lod3':mode):'proxy');
        api.setPose(pose);
      },{id,pose,mode});
      await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))));
      await page.waitForFunction(()=>{
        const s=window.__skyReview.state();
        return !s.landmarks.pending && !s.buildings.pending;
      });
      const result = await page.evaluate(async ({id,mode})=>{
        const api=window.__skyReview;
        const s=api.state();
        const row=s.buildings.placements[id];
        if(mode==='far' && (!row.reflective || row.activeLod!==3)) throw Error('Missing far mesh');
        const canvas=document.getElementById('world'),gl=canvas.getContext('webgl2');
        const data=new Uint8Array(canvas.width*canvas.height*4);
        await new Promise(resolve=>requestAnimationFrame(()=>{
          gl.readPixels(0,0,canvas.width,canvas.height,gl.RGBA,gl.UNSIGNED_BYTE,data);
          resolve();
        }));
        window.pixelData[mode]=data;
        function compare(other) {
          let error=0,pixels=0;
          for(let i=0;i<data.length;i+=4){
            let sum=0;
            for(let j=0;j<3;j++) sum+=Math.abs(data[i+j]-other[i+j]);
            error+=sum;
            if(sum>24)pixels++;
          }
          return {error,pixels};
        }
        return {actual:row.activeLod,water:s.river.actualMode,draws:s.drawCalls,triangles:s.triangles,
          ...compare(window.pixelData.lod2),...(mode==='lod0'?{vsLod1:compare(window.pixelData.lod1)}:{})};
      },{id,mode});
      assert.equal(result.water,'b');
      assert.equal(result.actual,mode.startsWith('lod')?Number(mode.at(-1)):mode==='far'?3:null);
      item[mode]=result;
      if(['proxy','lod2','far'].includes(mode)) await page.screenshot({path:output+'/representatives/'+id+'-'+mode+'.jpg',quality:93});
    }
    console.log(id,item.proxy.error,item.far.error);
    report.hosts.push(item);
  }
  await writeFile(output+'/representatives.json',JSON.stringify(report,null,2)+'\n');
  assert(report.hosts.every(p=>p.far.error<p.proxy.error && p.proxy.pixels>1000));
} finally {await browser.close();server.server.close();}
