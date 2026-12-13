// Planning only. Estimate working sets from the registered origins along
// the real alignment in both directions. Does not create models or render.
import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
import { records, reaches, profile } from './modular-profile.mjs';
import { routePoints } from '../../src/worlds/qingming-riverside/handscroll-layout.js';
import { detail } from '../../review/phase-12c1/modular-batches.js';

const evidence = 'docs/evidence/phase-12c1/';
const {assets,maps} = JSON.parse(await readFile(evidence+'authoring/validation.json'));
const imageBytes = maps.reduce((sum,m)=>sum+m.bytes,0);
const inventory = JSON.parse(await readFile('docs/asset-specifications/qingming-riverside/asset-inventory.json'));
const kinds = ['rural-houses','riverside-shop-modules','commercial-buildings','inns-and-restaurants','courtyard-buildings'];
const roles = Object.fromEntries(inventory.assetClasses.map(c=>[c.id,c.requiredMaterialSlots]));
const [fields,village,landing,lane,gate,market,east] = reaches.flatMap(r=>r.cells.map(c=>c.id));
function owner({worldOriginM:[x],region}) {
  if (region==='R1') return x<-200 ? fields : village;
  if (region==='R2a') return x<-112 ? landing : lane;
  if (region==='R3') return x<127 ? gate : x<201 ? market : east;
  assert.equal(region,'R4');
  return 'working-waterfront';
}

const costs = [];
for (const a of assets) {
  const file = await readFile('review/phase-12c1/models/'+a.glb.split('/').at(-1));
  const j = JSON.parse(file.subarray(20,20+file.readUInt32LE(12)).toString());
  const {family} = profile.find(p=>p.id===a.id);
  const imageViews = new Set(j.images.map(i=>i.bufferView));
  const meshBytes = j.bufferViews.reduce((sum,v,i)=>sum+(imageViews.has(i) ? 0 : v.byteLength),0);
  costs.push({family,id:a.id,lod:a.lod,meshBytes,bytes:a.bytes,triangles:a.triangles});
}
const points = records.filter(r=>kinds.includes(r.category)).map(r=>{
  const {proxyId:id,worldOriginM:[x,,z],category} = r;
  const cell = owner(r);
  const sample = profile.find(p=>p.id===id);
  if (sample) assert.equal(sample.cell,cell);
  const family = sample?.family ?? (category===kinds[0] ? kinds[0] : kinds[1]);
  const weight = [1,1,1,1.5,1.75][kinds.indexOf(category)];
  const lods = [0,1,2].map(lod=>{
    const items = costs.filter(a=>a.lod===lod && (sample ? a.id===id : a.family===family));
    const avg = k=>items.reduce((sum,a)=>sum+a[k],0)/items.length;
    return {lod, triangles:Math.ceil(avg('triangles')*weight),meshBytes:Math.ceil(avg('meshBytes')*weight),
      bytes:imageBytes+Math.ceil((avg('bytes')-imageBytes)*weight)};
  });
  return {id,x,z,category,family,cell,weight,lods};
});
assert.equal(points.length,34);
const loaded = new Set();
function consider([x,z],previous,visit=false) {
  const counts = [0,0,0], cells = new Map(), ids = {};
  let triangles = 0, meshBytes = 0, individual = 0;
  for (const p of points) {
    const distance = Math.hypot(x-p.x,z-p.z);
    const lod = detail(previous.get(p.id) ?? null,distance);
    previous.set(p.id,lod);
    if (lod===null) continue;
    const row = p.lods[lod];
    if (visit) loaded.add(row);
    ids[p.id] = lod;
    counts[lod]++;
    triangles += row.triangles;
    meshBytes += row.meshBytes;
    if (!cells.has(p.cell)) cells.set(p.cell,{kit:new Set(),separate:new Set()});
    const {kit,separate} = cells.get(p.cell);
    // Use separate slots for unresolved larger families in both scenarios.
    const simplified = p.weight===1 ? p.family : p.category;
    individual += roles[simplified].length;
    for (const role of roles[simplified]) kit.add(role);
    for (const role of roles[p.category]) separate.add(role);
  }
  const sum = field=>[...cells.values()].reduce((n,c)=>n+c[field].size,0);
  return {x,z,counts,active:Object.keys(ids).length,ids,cells:[...cells.keys()],individual,
    merged:sum('kit'),inventory:sum('separate'),triangles,meshBytes};
}
const route = [];
for (let i=1;i<routePoints.length;i++) {
  const [x,z] = routePoints[i-1], dx = routePoints[i][0]-x, dz = routePoints[i][1]-z;
  const n = Math.ceil(Math.hypot(dx,dz));
  for (let j=0;j<n;j++) route.push([x+j*dx/n,z+j*dz/n]);
}
route.push(routePoints.at(-1));
const walk = [];
for (const path of [route,route.toReversed()]) {
  const previous = new Map();
  walk.push(...path.map(p=>consider(p,previous,true)));
}
const summary = {};
for (const key of ['active','individual','merged','inventory','triangles','meshBytes','cells']) {
  const score = s=>key==='cells' ? s.cells.length : s[key];
  const sorted = walk.toSorted((a,b)=>score(a)-score(b));
  const percentile = f=>score(sorted[Math.ceil(f*sorted.length)-1]);
  summary[key] = {p50:percentile(.50),p95:percentile(.95),max:percentile(1),peak:sorted.at(-1)};
}
function cost(rows) {
  const sum = k=>rows.reduce((n,p)=>n+p[k],0);
  return {lodFiles:rows.length,embedded:sum('bytes'),withExternalMaps:sum('bytes')-(rows.length-1)*imageBytes,
    geometry:sum('meshBytes')};
}
const result = {type:'Planning estimate only, no frustum or depth culling',imageBytes,stationsPerDirection:route.length,
  full:cost(points.flatMap(p=>p.lods)),walk:cost([...loaded]),summary,
  views:Object.fromEntries(Object.entries({C2:[-22.6,23.4],street:[151,-24],river:[-143,24],
    midpoint:[178,-24],palace:[481,67]}).map(([name,p])=>[name,consider(p,new Map())])),points};
await writeFile(evidence+'estimate.json',JSON.stringify(result,null,2)+'\n');
console.log(result.stationsPerDirection,result.full,result.walk);
console.table(Object.entries(summary).map(([metric,{p50,p95,max,peak}])=>({metric,p50,p95,max,x:peak.x,z:peak.z})));
