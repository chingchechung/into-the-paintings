// Aggregate recorded callbacks. Use the runtime's submitted-frame timings
// separately on continuous walks. Never treat a player's rAF as a GPU sample.
import {readFile,readdir,writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
import {buildings} from '../../src/worlds/qingming-riverside/modular-building-registry.js';
import {bands} from '../../src/worlds/qingming-riverside/modular-building-policy.js';

const base='docs/evidence/phase-12c2/refinement/';
const json=async f=>JSON.parse(await readFile(base+f,'utf8'));
const sum=a=>a.reduce((n,v)=>n+v,0);
const round=v=>v==null?null:+v.toFixed(3);
function quant(values) {
  const a=values.filter(Number.isFinite).sort((a,b)=>a-b);
  return {n:a.length,min:round(a[0]),median:round(a[Math.floor(a.length*.5)]),
    p95:round(a[Math.floor(a.length*.95)]),max:round(a.at(-1))};
}
function reduceWalk(r) {
  const target=r.id;
  const dx=r.tx-r.x, dz=r.tz-r.z;
  // A centre bearing is a reproducible screen-width estimate. This cannot
  // distinguish occluded hosts or facades that only partially enter the frame.
  const forwardLimit=Math.cos(Math.atan(Math.tan(25*Math.PI/180)*r.viewport.width/r.viewport.height));
  const changes=[], callbacks=[], queue=[], intervals=[];
  for (const leg of r.legs) {
    const prev={};
    for (const e of leg.changes) {
      const p=prev[e.host];
      if(p && (e.desired!==p.desired || e.active!==p.active)){
        const switching=e.desired!==p.desired;
        const [,x,z]=leg.frames.find(f=>f[0]>=e.at-.001)??leg.frames.at(-1);
        const [u,,v]=buildings.find(b=>b.id===e.host).pivot;
        const forward=((u-x)*dx+(v-z)*dz)/Math.hypot(dx,dz)/e.d>forwardLimit;
        changes.push({forward,leg:leg.leg,host:e.host,d:round(e.d),before:p.active,after:e.active,desired:e.desired,
          switching,late:switching && e.desired!==e.active,waiting:e.status!=='ready' && e.status!=='proxy'});
      }
      prev[e.host]=e;
    }
    for(const m of r.migrations) if(m.at>=leg.t0 && m.at<=leg.at) queue.push(m.queueMs);
    for(const c of r.callbacks) if(c.at>=leg.t0 && c.at<=leg.at){
      assert.equal(c.count,1);
      callbacks.push(c.ms);
    }
    for (let i=1;i<leg.frames.length;i++) intervals.push(leg.frames[i][0]-leg.frames[i-1][0]);
  }
  const approach=r.legs[0];
  const selected=approach.changes.filter(e=>e.host===target);
  const request=r.loads.find(e=>e.id===target+'-lod2');
  const first=selected.find(e=>e.desired===2), active=selected.find(e=>e.active===2);
  const p=buildings.find(p=>p.id===target);
  const targetLoad=request && {host:target,bands:bands(p).map(round),prefetch:request.prefetch??false,
    requestM:round(request.requestDistance??(first?.status==='loading'?first.d:null)),
    readyM:round(request.readyDistance),
    selectedM:round(first?.d),activeM:round(active?.d),initial:first===selected[0],
    queueMs:round(request.queueMs),readyMs:round(request.readyMs),
    firstWaitMs:first && active?round(active.at-first.at):null};
  const files=r.files.filter(x=>/\.(glb|png|bin)$/.test(x.file));
  const trans=changes.filter(c=>c.before!==c.after);
  return {targetLoad,bytes:sum(files.map(f=>f.bytes)),requests:files.length,
    extraWarmKeys:r.legs.at(-1).finalKeys-r.legs[1].initialKeys,
    warmStartKeys:r.legs[1].initialKeys,shiftKeys:r.legs[2].finalKeys-r.legs[2].initialKeys,
    keys:r.cache.keys.length,loads:r.loads,far:r.far,changes:changes.filter(c=>c.switching),
    executed:trans.length,up:trans.filter(c=>c.before===null).length,down:trans.filter(c=>c.after===null).length,
    other:trans.filter(c=>c.before!==null && c.after!==null).length,callbacks,queue,intervals,
    initial:selected[0]?.active??null,restored:r.restored,turn:r.turn};
}
const runs={}, frames={};
for(const name of (await readdir(base+'walks')).sort()){
  const data={};
  for(const file of (await readdir(base+'walks/'+name)).filter(f=>f.endsWith('.json')).sort()){
    const r=await json('walks/'+name+'/'+file);
    if (r.name==='continuous'){
      const a=reduceWalk(r);
      runs[name+'-continuous']={coldBytes:a.bytes,changes:a.changes.length,
        late:a.changes.filter(x=>x.late).length,proxyIn:a.up,proxyOut:a.down,rebuildMs:quant(a.callbacks),
        stages:r.legs.map(l=>({key:l.key,shift:l.fast,quality:l.quality,water:l.water,
          added:l.finalKeys-l.initialKeys,gpu:round(l.measurement.gpuMedianMs),
          cpu:round(l.measurement.timing.cpuSubmit.p50Ms),ms:l.measurement.timing.submittedIntervals,
          gaps:l.measurement.timing.overMs}))};
    } else {
      data[r.name]=reduceWalk(r);
      if (r.legs[0].pictures.length) {
        const record=frames[r.name]??={};
        for(const key of ['pictures','seam']){
          const group=r.legs[0][key];
          if (group?.length) record[key==='seam'?'seam':r.label]=group.map(s=>[
            'walks/'+name+'/'+s.file,round(s.d),s.level,round(s.at-group[0].at)]);
        }
      }
    }
  }
  const all=Object.values(data);
  if(!all.length) continue;
  const loads=all.flatMap(a=>a.loads), changes=all.flatMap(a=>a.changes);
  const moving=all.flatMap(a=>a.intervals);
  const total=k=>sum(all.map(a=>a[k]));
  const prefetch=loads.filter(a=>a.prefetch);
  const perPath=Object.fromEntries(Object.entries(data).map(([name,a])=>[name,{
    ...a.targetLoad,bytes:a.bytes,requests:a.requests,shiftKeys:a.shiftKeys,extraWarmKeys:a.extraWarmKeys,
    proxyIn:a.up,proxyOut:a.down,other:a.other,late:a.changes.filter(c=>c.late).length}]));
  runs[name]={paths:all.length,perPath,bytes:total('bytes'),requests:total('requests'),levels:loads.length,
    speculative:prefetch.length,prefetchQueueMs:quant(prefetch.map(a=>a.queueMs)),readyMs:quant(loads.map(a=>a.readyMs)),
    farMs:quant(all.map(a=>a.far?.readyMs)),cellQueueMs:quant(all.flatMap(a=>a.queue)),
    rebuildMs:quant(all.flatMap(a=>a.callbacks)),rafMs:quant(moving),over250:moving.filter(x=>x>250).length,
    requestsOnShift:total('shiftKeys'),extraWarmKeys:total('extraWarmKeys'),changes:changes.length,
    late:changes.filter(c=>c.late).length,waiting:changes.filter(c=>c.waiting).length,
    forward:changes.filter(c=>c.forward).length,forwardLate:changes.filter(c=>c.forward&&c.late).length,
    proxyIn:total('up'),proxyOut:total('down'),other:total('other'),
    transitions:Object.fromEntries(['approach','retreat','shift','low'].map(k=>{
      const group=changes.filter(c=>c.leg===k);
      return [k,{total:group.length,late:group.filter(c=>c.late).length}];
    }))};
}
const summary={runs,representatives:(await json('representatives.json')).hosts.map(h=>({
  id:h.id,proxy:h.proxy.error,far:h.far.error,lod1:h.lod1.error,near:h.lod0.vsLod1.error,
  reduction:round(100*(1-h.far.error/h.proxy.error))}))};
const costs=await json('costs/lod.json');
assert(costs.passed);
summary.costs=costs.runs.map(r=>{
  const read=quality=>{
    const rows=r.views.filter(v=>v.quality===quality && v.name!=='return');
    const avg=fn=>round(sum(rows.map(fn))/rows.length);
    const passes={};
    for (const pass of ['main','reflection']) {
      const values=k=>[0,1].map(i=>avg(v=>v.audit[pass][k][i]));
      passes[pass]={total:values('total'),ordinary:values('ordinary')};
    }
    return {views:rows.length,...passes,gpu:avg(v=>v.trials[0].gpuMedianMs),
      cpu:avg(v=>v.trials[0].cpuSubmitMedianMs),over250:sum(rows.map(v=>v.trials[0].overMs[250])),
      cold:[rows[0].trials[0].drawCallMedian,rows[0].trials[0].triangleMedian]};
  };
  return {name:r.id,review:read('review'),low:read('low'),glbAndPng:sum(r.resources.files.map(f=>f.body)),
    readyAt:round(r.cold.readyAtMs),initialOrdinary:r.cold.ordinary,requests:r.resources.files.length};
});
await writeFile(base+'frames.js','const frames = '+JSON.stringify(frames,null,2)+';\n');
await writeFile(base+'comparison.json',JSON.stringify(summary,null,2)+'\n');
for(const [id,r] of Object.entries(runs)) console.log(id,r.bytes??r.coldBytes,r.changes,r.late,r.proxyIn,r.proxyOut,r.rebuildMs);
