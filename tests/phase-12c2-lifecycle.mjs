import assert from 'node:assert/strict';
import { mkdir,readFile,writeFile } from 'node:fs/promises';
import { chromium } from 'playwright-core';
import { serveSite } from '../scripts/serve.mjs';
import { buildings,maps,directory } from '../src/worlds/qingming-riverside/modular-building-registry.js';

const args = process.argv.slice(2);
const fixed = args[0]==='--fixed-study';
if (fixed) args.shift();
const study = fixed?'fixed-lod-study':'refinement';
const root = '.review-output/phase-12c2/'+study+'/verification/static';
const farFile = 'assets/worlds/qingming-riverside/building-far.bin';
const output = 'docs/evidence/phase-12c2/'+study+'/lifecycle';
await mkdir(output,{recursive:true});
const allow = new Set([...maps,...buildings.flatMap(p=>p.files)].map(f=>directory+f.file));
const id = 'city-shop-189', other = 'city-shop-182';
const frames = page=>page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))));
const snap = page=>page.evaluate(()=>window.__skyReview.state().buildings);
const visit = async (page,url)=>{
  await page.goto(url);
  await page.locator('#stage[data-ready="true"]:not([inert])').waitFor({timeout:12000});
};
async function stable(page) {
  await frames(page);
  await page.waitForFunction(()=>{
    const {buildings:b,landmarks:l} = window.__skyReview.state();
    return !b.busy && !b.pending && !l.pending;
  });
  await frames(page);
  const b = await snap(page);
  assert(b.peak<=2);
  for (const p of Object.values(b.placements)) {
    assert.equal(p.visibleModels+Number(p.proxyVisible),1);
    if (p.status!=='failed') assert.equal(p.activeLod,p.desiredLod);
  }
  return b;
}
async function run(channel,mount) {
  const site = await serveSite({root,port:0,mount,quiet:true});
  const browser = await chromium.launch({channel});
  const report = {channel,version:browser.version(),mount,cases:[],errors:[]};
  const review = site.url+'?painting=qingming-riverside&review=1&environment-motion=off';
  async function observe(kind) {
    const page = await browser.newPage({viewport:{width:1440,height:810}});
    const paths = [];
    page.on('request',r=>{
      if (!r.url().startsWith('http')) return;
      if (!r.url().startsWith(site.url)) report.errors.push('Unexpected resource outside mount');
      const path = new URL(r.url()).pathname.slice(mount.length);
      paths.push(path);
      if (/gallery|samples|review\/phase-|research-data/.test(path) ||
        (path.includes('/ordinary/') && !allow.has(path))) report.errors.push(path);
    });
    page.on('pageerror',e=>report.errors.push(e.message));
    page.on('console',m=>{
      if (m.type()==='error' && !(kind.includes('missing') && m.text().includes('404'))) report.errors.push(m.text());
    });
    return {page,paths};
  }
  try {
    for (const world of ['starry-night','qingming-riverside']) {
      const {page,paths} = await observe(world);
      for (let i=0;i<2;i++) {
        await visit(page,site.url+'?painting='+world);
        await page.waitForLoadState('networkidle');
        assert.equal(await page.locator('#qingming-building-id').count(),0);
        assert.equal(await page.evaluate(()=>typeof window.__skyReview),'undefined');
        assert(!paths.some(p=>p.includes('/ordinary/')));
      }
      if (world==='starry-night') {
        assert(paths.some(p=>p.endsWith('church.glb')));
        assert(!paths.some(p=>p.includes('qingming')));
      } else {
        assert(paths.some(p=>p.endsWith('rainbow-bridge.glb')));
        assert(paths.includes(farFile));
        assert(!paths.some(p=>/starry-night|assets\/(sky|models)\//.test(p)));
      }
      report.cases.push({world,entries:2,paths:[...new Set(paths)]});
      await page.close();
    }
    for (const kind of ['missing-library','corrupt-library','delayed-library']) {
      const {page,paths} = await observe(kind);
      const release = Promise.withResolvers();
      await page.route('**/building-far.bin',async route=>{
        if (kind==='missing-library') return route.fulfill({status:404,body:'absent'});
        if (kind==='corrupt-library') {
          const bytes = await readFile(root+'/'+farFile);
          bytes[3] ^= 1;
          return route.fulfill({status:200,body:bytes});
        }
        await release.promise;
        await route.continue();
      });
      await visit(page,review);
      const entry = {kind};
      if (kind==='delayed-library') {
        const b = await snap(page);
        assert(b.far.busy && !b.started && Object.values(b.placements).every(p=>p.proxyVisible));
        release.resolve();
      }
      const b = await stable(page);
      assert.equal(paths.filter(p=>p===farFile).length,1);
      entry.far = b.far;
      if (kind==='delayed-library') {
        assert(!b.far.error && b.far.hosts===34 && b.placements[id].activeLod===3);
      } else {
        assert(b.far.error && !b.far.hosts && Object.values(b.placements).every(p=>p.proxyVisible));
        await page.evaluate(()=>window.__skyReview.setPose({position:[189,3.7,-26],yaw:Math.PI,pitch:.04}));
        entry.near = (await stable(page)).placements[id];
        assert.equal(entry.near.activeLod,0);
      }
      report.cases.push(entry);
      await page.close();
    }
    for (const kind of ['loading','missing-model','corrupt-model','missing-map','corrupt-map','cancel-model','cancel-map','cancel-prefetch','migration']) {
      const {page,paths} = await observe(kind);
      const map = kind.endsWith('-map');
      const file = map ? 'mineral-albedo.png' : id+(kind==='cancel-prefetch'?'-lod2.glb':kind==='migration'?'-lod1.glb':'-lod0.glb');
      const delayed = Promise.withResolvers(), release = Promise.withResolvers();
      await page.route('**/ordinary/'+file,async route=>{
        delayed.resolve();
        if (kind.startsWith('missing')) return route.fulfill({status:404,body:'absent'});
        if (kind.startsWith('corrupt')) {
          const bytes = await readFile(root+'/'+directory+file);
          bytes[bytes.length-1] ^= 1;
          return route.fulfill({status:200,body:bytes});
        }
        await release.promise;
        await route.continue().catch(()=>{});
      });
      await visit(page,review);
      assert.equal((await stable(page)).started,0);
      await page.evaluate(kind=>{
        const api = window.__skyReview;
        api.setTime(6);
        if (kind==='cancel-prefetch') api.setGroundedPose({position:[138,2.86,-24],yaw:-Math.PI/2,pitch:0});
        else api.setPose({position:[189,3.7,-26],yaw:Math.PI,pitch:.04});
      },kind);
      if (kind==='migration') {
        assert.equal((await stable(page)).placements[id].activeLod,0);
        await page.evaluate(id=>window.__skyReview.setBuildingMode(id,'lod1'),id);
      }
      await Promise.race([delayed.promise,page.waitForTimeout(12000).then(()=>{throw Error('No request '+file);})]);
      const entry = {kind,file};
      if (kind.startsWith('cancel')) {
        const b = await snap(page);
        assert(b.busy>0);
        if (kind==='cancel-prefetch') {
          entry.held = b.placements[id];
          assert.equal(entry.held.desiredLod,3);
          assert.equal(entry.held.activeLod,3);
        }
        await page.evaluate(()=>{
          window.addEventListener('pagehide',()=>{
            const b = window.__skyReview.buildingReport();
            sessionStorage.setItem('stopped',JSON.stringify({keys:b.cache.keys.length,images:b.cache.uniqueImages,
              refs:b.cache.refs,bytes:b.cache.sourceBytes+b.cache.mergedBytes+b.far.sourceBytes,batches:b.batches}));
          },{once:true});
        });
        // The old painting continues to stream while its picker is open.
        // Attribute entries from the Starry Night document request onward.
        let start;
        page.on('request',r=>{
          if (r.isNavigationRequest() && new URL(r.url()).searchParams.get('painting')==='starry-night')
            start = paths.length-1;
        });
        await page.click('#painting-selection');
        await page.click('[data-painting-id="starry-night"]');
        await page.waitForURL(u=>u.searchParams.get('painting')==='starry-night');
        release.resolve();
        await page.locator('#stage[data-ready="true"]:not([inert])').waitFor();
        await page.waitForLoadState('networkidle');
        entry.stopped = await page.evaluate(()=>JSON.parse(sessionStorage.getItem('stopped')));
        assert(Object.values(entry.stopped).every(n=>n===0));
        assert(Number.isInteger(start));
        entry.newDocument = paths.slice(start);
        assert.deepEqual(entry.newDocument.filter(p=>p.includes('/ordinary/') || p===farFile),[],
          kind+' requested Qingming models after the Starry Night navigation request');
      } else {
        if (kind==='loading' || kind==='migration') {
          await frames(page);
          entry.held = (await snap(page)).placements[id];
          assert.equal(entry.held.activeLod,kind==='loading'?3:0);
          assert.equal(entry.held.proxyVisible,false);
          if (channel==='chrome' && kind==='loading') {
            await page.evaluate(()=>window.__skyReview.setCapture(true));
            await page.screenshot({path:output+'/waiting.jpg',quality:90});
          }
          release.resolve();
        }
        const s = await stable(page);
        entry.target = s.placements[id];
        entry.neighbor = s.placements[other];
        entry.failures = s.errors;
        entry.cache = s.cache;
        if (map) {
          assert(s.errors.length && s.cache.mapError && !s.cache.uniqueImages && !s.cache.refs);
          assert(entry.target.proxyVisible && entry.neighbor.proxyVisible);
          for (const p of Object.values(s.placements)) {
            // The independent, map-free silhouette has no failed dependency.
            if (p.desiredLod===3) assert.equal(p.activeLod,3);
            else assert(p.proxyVisible && (p.desiredLod===null || p.status==='failed'));
          }
        } else {
          assert.equal(entry.neighbor.activeLod,0);
          assert.equal(s.cache.uniqueImages,6);
          if (kind.endsWith('-model')) {
            assert.equal(s.errors.length,1);
            assert(entry.target.proxyVisible);
            assert.equal(entry.target.status,'failed');
          } else {
            assert.deepEqual(s.errors,[]);
            assert.equal(entry.target.activeLod,kind==='migration'?1:0);
          }
        }
        if (channel==='chrome' && ['loading','missing-model','missing-map'].includes(kind)) {
          await page.evaluate(()=>window.__skyReview.setCapture(true));
          await page.screenshot({path:output+'/'+kind+'.jpg',quality:90});
        }
      }
      entry.requests = paths.filter(p=>allow.has(p)).map(p=>p.slice(directory.length));
      assert.equal(entry.requests.length,new Set(entry.requests).size);
      report.cases.push(entry);
      await page.close();
    }
    assert.deepEqual(report.errors,[]);
    console.log(channel,mount,report.cases.length,'lifecycle checks passed');
  } finally {
    await writeFile(output+'/'+channel+'.json',JSON.stringify(report,null,2)+'\n');
    await browser.close();
    site.server.close();
  }
}
for (const c of args.length ? args : ['chrome','msedge']) {
  await run(c,c==='chrome'?'/nested/worlds/':'/');
}
