// Attribute requests during a deliberately slow document handover. The
// existing unthrottled lifecycle assertion stays independent of this probe.
import assert from 'node:assert/strict';
import {writeFile} from 'node:fs/promises';
import {setTimeout as delay} from 'node:timers/promises';
import {chromium} from 'playwright-core';
import {serveSite} from '../scripts/serve.mjs';

const remaining=process.argv.includes('--remaining');
const root=remaining?'.review-output/phase-12c3a/verification/static':'.review-output/phase-12c2/fixed-lod-study/verification/static';
const output=remaining?'docs/evidence/phase-12c3a/cancellation.json':'docs/evidence/phase-12c2/fixed-lod-study/cancellation.json';
const site=await serveSite({root,port:0,mount:'/probe/',quiet:true});
const results=[];
async function probe(browser,channel,mode){
  const page=await browser.newPage();
  const client=await page.context().newCDPSession(page);
  await client.send('Network.enable');
  const docs={},requests=[];
  client.on('Network.requestWillBeSent',event=>{
    const url=new URL(event.request.url);
    if(event.type==='Document') docs[url.searchParams.get('painting')]=event.loaderId;
    if(url.pathname.includes('/ordinary/') || url.pathname.endsWith('/building-far.bin')){
      requests.push({loader:event.loaderId,late:!!docs['starry-night']});
    }
  });
  // Keep a model outstanding while the other worker can continue streaming.
  const held=Promise.withResolvers(),release=Promise.withResolvers();
  await page.route(remaining?'**/ordinary/rainbow-far-east-10-lod0.glb':'**/ordinary/city-shop-189-lod0.glb',async route=>{
    held.resolve();
    await release.promise;
    await route.continue().catch(()=>{});
  });
  await page.route(url=>url.searchParams.get('painting')==='starry-night',async route=>{
    await delay(150);
    await route.continue();
  });
  await page.goto(site.url+'?painting=qingming-riverside&review=1&building-lod='+mode);
  await page.locator('#stage[data-ready="true"]:not([inert])').waitFor();
  if(mode==='auto') await page.evaluate(()=>window.__skyReview.setPose({position:[189,3.7,-26],yaw:Math.PI,pitch:.04}));
  await Promise.race([held.promise,delay(12000,null,{ref:false}).then(()=>{throw Error('No model request');})]);
  await page.evaluate(()=>{
    window.addEventListener('pagehide',()=>{
      const b=window.__skyReview.buildingReport();
      sessionStorage.setItem('stopped',JSON.stringify({keys:b.cache.keys.length,images:b.cache.uniqueImages,
        refs:b.cache.refs,bytes:b.cache.sourceBytes+b.cache.mergedBytes+b.far.sourceBytes,batches:b.batches}));
    },{once:true});
  });
  await page.click('#painting-selection');
  await page.click('[data-painting-id="starry-night"]');
  await page.waitForURL(u=>u.searchParams.get('painting')==='starry-night');
  release.resolve();
  await page.locator('#stage[data-ready="true"]:not([inert])').waitFor();
  await page.waitForLoadState('networkidle');
  const stopped=await page.evaluate(()=>JSON.parse(sessionStorage.getItem('stopped')));
  const source=docs['qingming-riverside'],target=docs['starry-night'];
  assert(source && target && source!==target && requests.length);
  const row={channel,mode,delayMs:150,requests:requests.length,
    oldDocumentAfterNavigationRequest:requests.filter(r=>r.late && r.loader===source).length,
    newDocumentRequests:requests.filter(r=>r.loader===target).length,stopped};
  results.push(row);
  console.log(row);
  assert(requests.every(r=>r.loader===source));
  assert(Object.values(stopped).every(n=>n===0));
  await page.close();
}
try {
  for(const channel of ['chrome','msedge']){
    const browser=await chromium.launch({channel});
    try { for(const mode of ['auto','lod0']) await probe(browser,channel,mode); }
    finally { await browser.close(); }
  }
  await writeFile(output,JSON.stringify(results,null,2)+'\n');
} finally { site.server.close(); }
