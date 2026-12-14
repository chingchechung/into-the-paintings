import assert from 'node:assert/strict';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { Matrix4 } from 'three';
import { reaches, records, profile, kinds } from './ordinary-profile.mjs';
import { landmarks } from '../../src/worlds/qingming-riverside/landmark-registry.js';
import { createRiversideArchitecture } from '../../src/worlds/qingming-riverside/architecture-prototype.js';

const ownership = new Map();
for (const {id:cell,group} of reaches.flatMap(r=>r.cells)) group.traverse(mesh=>{
  function record(id,matrix) {
    if (!id) return;
    if (!ownership.has(id)) ownership.set(id,{cell,rows:[],separate:[]});
    const entry = ownership.get(id);
    assert.equal(cell,entry.cell);
    if (matrix) entry.rows.push(matrix.elements.slice());
    else entry.separate.push(mesh.name);
  }
  mesh.userData.owners?.forEach((id,i)=>{
    const matrix = new Matrix4();
    mesh.getMatrixAt(i,matrix);
    record(id,matrix);
  });
  record(mesh.userData.owner);
});
const authorized = profile.map(p=>{
  const {cell,rows,separate} = ownership.get(p.id);
  assert.equal(cell,p.cell);
  assert(rows.length>=7);
  const oldSign = p.region==='R3' && p.category!==kinds[4] && rows.length-(p.posts.length ? 3 : 0)===19;
  return {...p,classification:'registered',replacement:'production with retained proxy',proxyRows:rows.length,
    separate,originalSign:oldSign,proxyAttachmentOwner:p.id,
    canopyReach:p.posts.length ? p.depth/2+1.255 : null};
});
const deferred = [];
const round = v=>Math.round(v*10000)/10000;
for (const [id,{cell,rows}] of ownership) {
  if (authorized.some(p=>p.id===id) || id==='songzhu-hall-candidate') continue;
  // createParts groups boxes and roofs by geometry, so insertion
  // order across primitives is not the order of the building() calls.
  const body = rows[1];
  const roof = rows.find(r=>Math.abs(r[0]-body[0]-1)<.0001 && Math.abs(r[10]-body[10]-1.14)<.0001);
  assert(roof,id);
  const x = round(body[12]), z = round(body[14]);
  const colliders = reaches.flatMap(r=>r.footprints).filter(p=>p.x===x && p.z===z);
  assert(colliders.length);
  const region = x<0 ? 'R2a' : x<272 ? 'R3' : 'R4';
  deferred.push({id,region,cell,pivot:[x,1.2,z],yaw:0,colliders,
    dimensions:[body[0],body[5],body[10]].map(round),envelope:[roof[0],body[5]+roof[5],roof[10]].map(round),
    proxyRows:rows.length,sign:null,awning:null,proposal:id.startsWith('side-shop')?'S1 side frontage':'assess H1/S1 or specialist'});
}
// The bridge market predates the western/city/eastern builders. Its shop
// solids have a 200 mm frontage shift relative to the original pivots.
const text = await readFile('src/worlds/qingming-riverside/architecture-prototype.js','utf8');
const core = createRiversideArchitecture();
const labels = text.slice(text.indexOf('const nearShops'),text.indexOf('const nearStalls')).split('\n').filter(line=>line.includes('{'));
core.footprints.filter(p=>p.id==='shop-wall').forEach((p,i)=>{
  const x=p.x, front=Math.sign(-p.z), z=round(p.z-front*.2), w=round(p.halfWidth*2-.38), d=round(p.halfDepth*2-.64);
  const upper=labels[i].includes('upper'), rural=labels[i].includes('rural');
  assert(labels[i].includes('['+x+', '+z+', '));
  const height = upper ? 5.15 : rural ? 2.35 : 2.75;
  deferred.push({id:'market-shop-'+x+'-'+z,region:'R2b',cell:'Rainbow Bridge core',pivot:[x,1.2,z],yaw:front<0?Math.PI:0,
    dimensions:[w,height,d],envelope:[round(w+1.02),round(height+.29+(upper?1.84:rural?.78:1.21)),round(d+1.13)],
    colliders:[p],awning:upper?'upper gallery':null,sign:null,proposal:'preserve bridge-market facade until composition review'});
});
assert.equal(deferred.length,21);
const others = records.filter(r=>!kinds.includes(r.category));
const directory = 'docs/evidence/phase-12c2/inventory';
await mkdir(directory,{recursive:true});
const report = {authorized,deferred:deferred.map(s=>({...s,classification:'unregistered',replacement:'retain',variant:null,
    family:s.region==='R2b'?'bridge-market':s.region==='R3'?'side-shop':'auxiliary',proxyAttachmentOwner:s.id})),
  protected:['rainbow-bridge',...landmarks.map(r=>r.id)],
  compositionOnly:[{x:16,z:-54,w:8.2,h:4.1,d:5.8,yaw:-.09},{x:28,z:-57,w:7.1,h:3.6,d:5.4,yaw:.17}],
  laterStructures:reaches.flatMap(r=>r.landmarks).filter(r=>r.id==='rural-theater'),
  phase12c3:others.filter(s=>/small-|quays|boats|stalls|props/.test(s.category)),
  phase13:['orchard and crop rows','tree and shrub proxies','hillside cover','ambient figures']};
await writeFile(directory+'/coverage.json',JSON.stringify(report,null,2)+'\n');
console.log(authorized.length,deferred.length,report.protected.length,report.phase12c3.length,report.laterStructures.length);
