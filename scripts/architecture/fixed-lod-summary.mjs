// Render the evidence tables from successful local runs, retaining raw
// callbacks, per-host changes, per-pass draw audits and timer distributions.
import assert from 'node:assert/strict';
import {readFile,writeFile} from 'node:fs/promises';
import {percentile} from '../../src/measure.js';

const folder='docs/evidence/phase-12c2/fixed-lod-study/';
const modes=['auto','lod0','lod1','lod2','lod3'];
const fetchRun=async (name,mode)=>{
  const file=name+'-headed/'+mode+'.json';
  const r=JSON.parse(await readFile(folder+file));
  assert(r.passed && !r.errors.length && r.mode===mode && r.display==='headed',file);
  return {...r,file};
};
const lines=['# Fixed LOD · measured runs','',
  'The site uses the same 1920 × 1080 viewport and DPR 1 throughout. The Low buffer is 1382 × 777. Each row links to the complete record. All timings are in ms. Counts of intervals above the three thresholds are strict.',''];
const fmt=n=>Number(n.toFixed(2));
const tuple=(...values)=>values.map(fmt).join(' / ');
const dist=a=>tuple(a.p50Ms,a.p95Ms,a.p99Ms,a.maxMs);
const thresholds=a=>[50,100,250].map(k=>a[k]).join(' / ');
const link=r=>'['+r.mode+']('+r.file+')';
const header=labels=>lines.push('| '+labels+' |','|'+labels.split('|').map(()=>'---').join('|')+'|');
const row=values=>lines.push('| '+values.join(' | ')+' |');
const title=s=>lines.push('','## '+s,'');
const views=await Promise.all(modes.map(m=>fetchRun('views',m)));
title('Cold visits');
lines.push('One new browser context per policy per run, in a shared Chrome process. The table uses the five fixed-view visits. Ready is the first observed settled state since navigation. Body and transfer here count only the ordinary GLB, PNG and far binary requests. Startup batches include hidden cells. The last column is p95 of the initial cell callbacks.','');
header('Mode | First render | Ready | Requests | Body B | Transfer B | Prepared B | Merged B | Instance B | Geometry / texture allocations | Batches | Builds | p95');
for(const r of views){
  const s=r.initial,b=r.startup;
  row([link(r),fmt(s.firstRenderMs),fmt(r.readiness.at),b.files.length,b.body,b.wire,s.sourceBytes+s.farBytes,
    s.mergedBytes,s.instanceBytes,s.allocations.geometries+' / '+s.allocations.textures,s.batches,
    b.builds.length,fmt(percentile(b.builds.map(c=>c.ms),.95))]);
}
title('Submitted geometry');
lines.push('Each pair gives draw calls / triangles. All scene submissions are counted. The ordinary columns isolate registered model draws with the Three.js submission audit on one additional frame. The procedural fallback stays in the scene count. Each pass agrees with the median counters in its adjacent timing run.','');
header('Mode | View | Quality | Main | Main ordinary | Reflection | Reflection ordinary | Cell-visible / prepared hosts | Cell batches / prepared');
for(const r of views) for(const [i,t] of r.tests.entries()){
  const control=views[0].tests[i],b=t.resources;
  for(const key of ['pose','quality','water','res','name','fov']) assert.deepEqual(t[key],control[key]);
  row([link(r),t.name,t.quality,...['main','reflection'].flatMap(k=>['total','ordinary'].map(j=>t.audit[k][j].join(' / '))),
    b.inCells+' / '+b.activeCount,b.cellBatches+' / '+b.batches]);
}
const walks=[];
for(const [key,policies] of [['gate',modes],['swap',modes.slice(0,2)],['dense',modes.slice(0,2)],['repeat',modes.slice(0,2)],['long',['lod0']]]){
  for(const m of policies) walks.push(await fetchRun(key,m));
}
title('Movement after readiness');
lines.push('The movement trace covers the complete leg. Timing samples cover the interior of that leg. Cumulative ordinary changes are counted over all registered hosts. Independent landmark events include the bridge. Cell events count changes to the visible set. Events do not establish which changes were perceptible. Bytes exclude GPU allocations.','');
header('Mode | Run | Leg | Speed | Distance | Ordinary / landmark / cell changes | Builds / p95 ms | Peak prepared B | Peak merged B | Peak geometries / textures | Peak active / cell batches');
for(const r of walks) for(const t of r.tests){
  const b=t.log.peak;
  if(r.mode!=='auto') assert.equal(t.ordinaryChanges+t.builds.length,0);
  row([link(r),r.study,t.name,t.speed,fmt(t.distance),
    tuple(t.ordinaryChanges,t.events.landmarks.length,t.events.cells.length),
    t.builds.length+' / '+(t.builds.length?fmt(percentile(t.builds.map(e=>e.ms),.95)):'—'),
    b.sourceBytes,b.mergedBytes,tuple(b.geometries,b.textures),tuple(b.activeBatches,b.inCellBatches)]);
}
for(const [titleText,group] of [['Walking performance',walks],['Fixed-view performance',views]]){
  title(titleText);
  lines.push('GPU columns give p50 / p95 / p99. CPU render submission, submitted intervals and browser callback intervals give p50 / p95 / p99 / max. Slow counts give >50 / >100 / >250. Each main or reflection pair gives median draws / median triangles.','');
  header('Mode | Run | Leg or view | Quality | Duration | GPU | CPU | Submitted | Slow | Callbacks | Slow | Main | Reflection');
  for(const r of group) for(const t of r.tests){
    const s=t.timing;
    assert(s.gpuSamples>0 && !s.hiddenCallbacks);
    row([link(r),r.study,t.name,t.quality,fmt(s.durationMs),tuple(s.gpuMedianMs,s.gpuP95Ms,s.gpuP99Ms),
      dist(s.cpuSubmit),dist(s.submittedIntervals),thresholds(s.overMs),dist(s.callbackIntervals),
      thresholds(s.callbackOverMs),tuple(s.mainDrawsMedian,s.mainTrianglesMedian),tuple(s.reflectionDrawsMedian,s.reflectionTrianglesMedian)]);
  }
}
const positions={};
for(const mode of modes) {
  const r=await fetchRun('pictures',mode);
  assert.equal(r.tests.length,10);
  positions[mode]=r.tests.map(t=>[+t.x.toFixed(4),t.shop174]);
}
await writeFile(folder+'frames.js','const positions = '+JSON.stringify(positions)+';\n');
await writeFile(folder+'measurements.md',lines.join('\n')+'\n');
console.log('Audited',views.flatMap(r=>r.tests).length,'static samples and',walks.flatMap(r=>r.tests).length,'legs.');
