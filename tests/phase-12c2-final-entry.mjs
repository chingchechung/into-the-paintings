// Functional observation of the extracted website. A conditional debugger
// breakpoint samples the actual submitted frames without rewriting any
// response or enabling the engineering API. No timings are taken here.
import assert from 'node:assert/strict';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {chromium} from 'playwright-core';
import {serveSite} from '../scripts/serve.mjs';
import {ordinaryEntryFiles} from './landmark-paths.mjs';

const remaining=process.argv.includes('--remaining');
const count=remaining?56:34;
const triangles=remaining?103460+JSON.parse(await readFile('docs/evidence/phase-12c3a/validation.json')).triangles:103460;
const root=remaining?'.review-output/phase-12c3a/verification/static':'.review-output/phase-12c2/final/verification/static';
const output=remaining?'docs/evidence/phase-12c3a':'docs/evidence/phase-12c2/final';
const script='src/worlds/qingming-riverside/visual-prototype.js';
const lines=(await readFile(root+'/'+script,'utf8')).split('\n');
const lineNumber=lines.findIndex(s=>s.trim()==='if (!firstRender) {');
assert(lineNumber>0);
const site=await serveSite({root,port:0,mount:'/school/paintings/',quiet:true});
const entry=site.url+'?painting=qingming-riverside';
const expected=ordinaryEntryFiles(root);
assert.equal(expected.length,count+6);
await mkdir(output,{recursive:true});

function sample(s,count,triangles){
  const b=s.buildings, hosts=Object.values(b.placements);
  const t=window.finalTrace??={frames:0,changes:0,violations:0,qualities:{},supports:[],landmarks:{},water:[],
    minInCells:count,maxInCells:0};
  t.latest={selected:b.selected,ready:b.ready,settled:b.settled,errors:b.errors,peak:b.peak,started:b.started,
    active:b.activeCount,triangles:b.triangles,maps:b.cache.uniqueTextures,refs:b.cache.refs,
    batches:b.batches,builds:b.rebuilds.count,quality:s.quality,pose:s.pose,pending:b.pending,busy:b.busy,
    proxies:hosts.filter(i=>i.proxyVisible).length};
  if(!t.initial && !b.settled) return;
  t.initial??=t.latest;
  t.frames++;
  t.qualities[s.quality]=(t.qualities[s.quality]??0)+1;
  if(!t.water.includes(s.river.actualMode)) t.water.push(s.river.actualMode);
  if(s.support.supportId!==t.supports.at(-1)) t.supports.push(s.support.supportId);
  t.minInCells=Math.min(t.minInCells,b.inCells);
  t.maxInCells=Math.max(t.maxInCells,b.inCells);
  for(const [id,p] of Object.entries({...s.landmarks.placements,rainbow:s.bridge})){
    const lod=p.activeLod??null;
    const history=t.landmarks[id]??=[];
    if(!history.length || history.at(-1)!==lod) history.push(lod);
  }
  const levels=hosts.map(p=>p.activeLod);
  t.changes+=levels.filter((level,i)=>t.previous && level!==t.previous[i]).length;
  t.previous=levels;
  if(!b.settled || b.ready!==count || hosts.length!==count ||
    (count===56 && (b.ordinaryReady!==55 || !b.theaterReady || b.singleReady!==22)) || b.selected!=='lod0' || b.errors.length ||
    b.started!==count || b.rebuilds.count!==t.initial.builds || b.cache.refs!==count ||
    b.cache.uniqueTextures!==6 || b.triangles!==triangles || b.peak>2 || s.contextLost ||
    hosts.some(p=>p.activeLod!==0 || p.desiredLod!==0 || p.visibleModels!==1 || p.proxyVisible)) t.violations++;
}
async function observe(browser,query,missing=false){
  const page=await browser.newPage({viewport:{width:1440,height:900}});
  const client=await page.context().newCDPSession(page);
  await client.send('Debugger.enable');
  await client.send('Debugger.setBreakpointByUrl',{url:site.url+script,lineNumber,
    condition:'(('+sample.toString()+')(readState(),'+count+','+triangles+'),false)'});
  const files=[],errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('request',r=>{
    if(!r.url().startsWith(site.url)) return;
    const path=r.url().slice(site.url.length);
    if(path.includes('/ordinary/')||path.endsWith('building-far.bin'))files.push(path);
  });
  if(missing) await page.route(remaining?'**/ordinary/rainbow-near-west-17-lod0.glb':'**/ordinary/city-shop-189-lod0.glb',r=>r.fulfill({status:404,body:'absent'}));
  assert((await page.goto(entry+query)).ok());
  await page.locator('#stage[data-ready=true]').waitFor();
  assert.equal(await page.evaluate(()=>typeof window.__skyReview),'undefined');
  assert.equal(await page.locator('#qingming-building-policy,#qingming-building-lod').count(),0);
  await page.waitForFunction(({missing,count})=>{
    const b=window.finalTrace?.latest;
    return b && (missing ? !b.pending && !b.busy && b.errors.length && b.ready===count-1 : b.settled);
  },{missing,count},{timeout:20000});
  assert.deepEqual(files.slice().sort(),expected);
  return {page,files,errors};
}
async function walk(page,yaw,axis,limit){
  const heading=await page.evaluate(()=>window.finalTrace.latest.pose.yaw);
  const dx=Math.round((heading-yaw)/.003);
  await page.mouse.move(720,500);
  await page.mouse.down();
  await page.mouse.move(720+dx,500);
  await page.mouse.up();
  await page.keyboard.down('Shift');
  await page.keyboard.down('w');
  try {
    await page.waitForFunction(({axis,limit})=>{
      const p=window.finalTrace.latest.pose.position;
      return axis===0 ? p[axis]>=limit : p[axis]<=limit;
    },{axis,limit},{timeout:45000});
  } finally {
    await page.keyboard.up('w');
    await page.keyboard.up('Shift');
  }
  return page.evaluate(()=>window.finalTrace.latest.pose.position);
}
async function run(channel){
  const browser=await chromium.launch({channel});
  const report={channel,version:browser.version(),query:'?painting=qingming-riverside'};
  try {
    const {page,files,errors}=await observe(browser,'');
    assert.equal(await page.locator('#quality').inputValue(),'review');
    report.positions=[];
    report.positions.push(await walk(page,-Math.PI/2,0,-.25));
    report.positions.push(await walk(page,0,2,-23.75));
    await page.click('#settings > summary');
    await page.selectOption('#quality','low');
    await page.click('#settings > summary');
    report.positions.push(await walk(page,-Math.PI/2,0,146));
    await page.click('#restore');
    await page.waitForFunction(()=>window.finalTrace.latest.pose.position[0]===-22.6);
    const t=report.walk=await page.evaluate(()=>window.finalTrace);
    assert.equal(t.changes,0);
    assert.equal(t.violations,0);
    assert.equal(t.initial.builds,remaining?9:8);
    assert(t.qualities.review && t.qualities.low && t.minInCells<t.maxInCells);
    assert(t.supports.includes('bridge-deck') && t.supports.includes('gate-crossing'));
    assert.deepEqual(t.water,['b','a']);
    assert.equal(Object.keys(t.landmarks).length,12);
    assert(Object.values(t.landmarks).some(levels=>levels.length>1));
    assert.deepEqual(files.sort(),expected);
    assert.deepEqual(errors,[]);
    report.files=files;
    await page.close();

    const low=await observe(browser,'&quality=low&building-lod=auto');
    const first=report.low=await low.page.evaluate(()=>window.finalTrace);
    assert.equal(first.initial.quality,'low');
    assert.equal(first.violations,0);
    assert.deepEqual(low.errors,[]);
    await low.page.close();

    const fault=await observe(browser,'',true);
    const failed=report.fallback=await fault.page.evaluate(()=>window.finalTrace.latest);
    assert.equal(failed.active,count-1);
    assert.equal(failed.proxies,1);
    assert.equal(failed.errors.length,1);
    assert(!failed.settled);
    assert.deepEqual(fault.errors,[]);
    await fault.page.close();
    report.passed=true;
    console.log(channel,t.frames,t.supports,t.qualities,t.changes,'changes, low entry and 404 passed');
  } finally {
    await writeFile(output+'/production-'+channel+'.json',JSON.stringify(report,null,2)+'\n');
    await browser.close();
  }
}
try {
  const channels=process.argv.slice(2).filter(x=>x!=='--remaining');
  for(const channel of channels.length?channels:['chrome','msedge'])await run(channel);
} finally {site.server.close();}
