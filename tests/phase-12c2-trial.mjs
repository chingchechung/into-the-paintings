import assert from 'node:assert/strict';
import { mkdir, copyFile, cp, writeFile, readFile } from 'node:fs/promises';
import { chromium } from 'playwright-core';
import { serveSite } from '../scripts/serve.mjs';

const dir = '.review-output/phase-12c2', root = dir+'/resource-trial/site', w='src/worlds/qingming-riverside/';
await cp(dir+'/verification/baseline/vendor',root+'/vendor',{recursive:true});
await copyFile(w+'modular-building-resources.js',root+'/'+w+'modular-building-resources.js');
await writeFile(root+'/index.html','<link rel="icon" href="data:,"><script type="importmap">'+
  JSON.stringify({imports:{three:'./vendor/three/three.module.js','three/addons/':'./vendor/three/addons/'}})+'</script>');
const report = JSON.parse(await readFile(dir+'/resource-trial/size.json'));
const server = await serveSite({root,mount:'/nested/trial/',port:0,quiet:true});
const browser = await chromium.launch({channel:'chrome'});
try {
  report.chrome=browser.version();
  for (const fault of ['none','missing','corrupt']) {
    const page = await browser.newPage();
    const requests = [];
    page.on('request',r=>{if(r.url().endsWith('.png'))requests.push(r.url().split('/').at(-1));});
    if (fault!=='none') await page.route('**/grain-normal.png',r=>r.fulfill({status:fault==='missing'?404:200,body:'bad'}));
    await page.goto(server.url);
    report[fault] = await page.evaluate(async ({w,fault})=>{
      const {buildings,directory} = await import('./'+w+'modular-building-registry.js');
      const {createResources} = await import('./'+w+'modular-building-resources.js');
      const {GLTFLoader} = await import('three/addons/loaders/GLTFLoader.js');
      const T = await import('three');
      const pool = createResources(new AbortController().signal);
      if (fault!=='none') {
        try { await pool.load(buildings[0],0); } catch (error) {return {error:error.message,...pool.state()};}
        throw Error('Broken image loaded');
      }
      const scene=new T.Scene(), camera=new T.PerspectiveCamera(46,1.5,.1,50);
      const renderer=new T.WebGLRenderer({antialias:true});
      renderer.setSize(900,600);
      camera.position.set(5.6,6.7,16);
      camera.lookAt(0,2,0);
      const sun=new T.DirectionalLight(0xffedcc,2);
      sun.position.set(3,8,10);
      scene.add(new T.HemisphereLight(0xfffefe,0xaabbaa,1.5),sun);
      function render(model) {
        scene.add(model);
        renderer.render(scene,camera);
        const gl=renderer.getContext(), data=new Uint8Array(900*600*4);
        gl.readPixels(0,0,900,600,gl.RGBA,gl.UNSIGNED_BYTE,data);
        scene.remove(model);
        return data;
      }
      const pairs=[], jobs=[];
      for (const p of buildings) for (const lod of [0,1,2]) {
        const before=await new GLTFLoader().loadAsync(directory+'embedded-'+p.files[lod].file);
        const after=await pool.load(p,lod);
        jobs.push(after);
        const a=render(before.scene),b=render(after.scene);
        const changed=a.reduce((n,v,i)=>n+(v!==b[i]),0);
        const diff=a.map((v,i)=>Math.abs(v-b[i]));
        const peak=diff.reduce((x,y)=>Math.max(x,y),0);
        const mean=diff.reduce((x,y)=>x+y,0)/diff.length;
        for (const root of [before.scene,after.scene]) {
          let order = 0;
          root.traverse(n=>{if(n.isMesh)n.renderOrder=++order;});
        }
        const c=render(before.scene), d=render(after.scene);
        const orderedChanges=c.reduce((n,v,i)=>n+(v!==d[i]),0);
        pairs.push({id:p.id,lod,changed,peak,mean,orderedChanges,nonBlack:a.filter((v,i)=>i%4!==3 && v).length,readyMs:after.readyMs});
      }
      const alive=pool.state();
      pool.close();
      jobs.forEach(j=>j.release());
      return {alive,closed:pool.state(),pairs};
    },{w,fault});
    report[fault].requests=requests;
    await page.close();
    assert.equal(new Set(requests).size,6);
    assert.equal(requests.length,6);
    if (fault==='none') {
      assert.equal(report.none.alive.refs,6);
      assert.equal(report.none.closed.uniqueImages,0);
      for (const x of report.none.pairs) assert(x.nonBlack>10000 && !x.orderedChanges && x.changed<216 && x.mean<.001,JSON.stringify(x));
    } else assert(report[fault].error && !report[fault].uniqueImages);
  }
  const evidence='docs/evidence/phase-12c2';
  await mkdir(evidence,{recursive:true});
  await writeFile(evidence+'/resource-trial.json',JSON.stringify(report,null,2)+'\n');
  console.log('Matched embedded and local renders, 6 images, 6 pairs, missing and corrupt fallbacks');
} finally { await browser.close(); server.server.close(); }
