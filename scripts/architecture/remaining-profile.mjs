// Reconcile actual tagged rows and named storefront subtrees before authoring.
import assert from 'node:assert/strict';
import { readFile,writeFile,mkdir } from 'node:fs/promises';
import { Box3,Matrix4 } from 'three';
import { reaches,profile as accepted,roles } from './ordinary-profile.mjs';
import { createRiversideArchitecture } from '../../src/worlds/qingming-riverside/architecture-prototype.js';
import { createHandscrollTerrain } from '../../src/worlds/qingming-riverside/handscroll-terrain.js';
import { regionalTracks } from '../../src/worlds/qingming-riverside/handscroll-layout.js';
const shops=createRiversideArchitecture();
const terrain=createHandscrollTerrain();
export const core=terrain.cells.find(c=>c.id==='land-4');
assert.equal(core.centerX,0);
for(const s of shops.shopsBySite)core.group.add(s.proxy);
const cells=[...reaches.flatMap(r=>r.cells),core];
export const dockSupports=shops.dockSupports;
export const solids=[...reaches.flatMap(r=>r.footprints),...shops.footprints];
// Inspect the same track and vendor definitions used in the application.
const actorSource=await readFile('src/worlds/qingming-riverside/population-prototype.js','utf8');
const tracks=JSON.parse(JSON.stringify(regionalTracks));
const literal=name=>actorSource.split('const '+name+' = [')[1].split('];')[0];
for (const [,min,max,center,radius] of literal('tracks').matchAll(/min: ([-.\d]+), max: ([-.\d]+), center: ([-.\d]+), radius: ([-.\d]+)/g))
  tracks.push({min:+min,max:+max,center:+center,radius:+radius});
const vendors=[...literal('defaultVendorSites').matchAll(/\[([-.\d]+), ([-.\d]+)\]/g)].map(([,x,z])=>[+x,+z]);
assert.equal(vendors.length,9);
const round=x=>Math.round(x*1e5)/1e5;
function components(id) {
  const matches=[];
  for (const cell of cells) {
    const rows=[],meshes=[],box=new Box3();
    cell.group.updateMatrixWorld(true);
    cell.group.traverse(m=>{
      if(m.userData.owner===id){
        m.traverse(g=>{if(g.isMesh){meshes.push([g.name,g.geometry.attributes.position.count/3]);box.expandByObject(g);}});
      }
      if(!m.userData.owners)return;
      m.geometry.computeBoundingBox();
      m.userData.owners.forEach((owner,i)=>{
        if (owner!==id)return;
        const a=new Matrix4();
        m.getMatrixAt(i,a);
        box.union(m.geometry.boundingBox.clone().applyMatrix4(a));
        rows.push([m.geometry.type,i,...[a.elements[12],a.elements[13],a.elements[14],a.elements[0],a.elements[5],a.elements[10]].map(round)]);
      });
    });
    if(rows.length+meshes.length)matches.push({cell:cell.id,rows,meshes,proxyBounds:[...box.min.toArray(),...box.max.toArray()].map(round)});
  }
  assert.equal(matches.length,1,id);
  return matches[0];
}
function host(id,region,solid,width,depth,height,type,variant,bays,streetZ,options={}){
  const x=solid.x, y=solid.minY, z=options.z??solid.z;
  const yaw=z>streetZ?Math.PI:0;
  const owned=components(id);
  const theater=type==='stage', market=region==='R2b';
  const envelope=options.envelope??[width+1,height,depth+1.14].map(round);
  const seed=[...id].reduce((h,ch)=>(Math.imul(h,31)+ch.charCodeAt(0))>>>0,17);
  const sign=type==='S1'?id+'-sign':null;
  const awning=type==='S1'?(options.awning??(seed%3?'bare':'short')):null;
  const family=theater?'rural-theaters':type==='H1'?'rural-houses':'riverside-shop-modules';
  const [left,,back,right,,front]=owned.proxyBounds;
  assert(Math.abs((left+right)/2-x)<.2 && Math.abs((front+back)/2-z)<.45,id);
  if(market)assert(Math.abs(solid.z-z-.2*Math.cos(yaw))<1e-6);
  const axisGap=Math.abs(streetZ-solid.z)-solid.halfDepth;
  const neighbors=solids.filter(s=>s!==solid && Math.abs(s.x-x)<width/2+6 && Math.abs(s.z-z)<depth/2+9)
    .map(p=>[p.id,p.x,p.z]);
  const trackBounds=tracks.filter(t=>t.min<x+width/2+10 && t.max>x-width/2-10)
    .map(t=>[t.min,t.max,t.center-t.radius,t.center+t.radius]);
  const actors=vendors.filter(([u,v])=>Math.hypot(x-u,z-v)<16);
  return {id,region,...owned,pivot:[x,y,z],width,depth,height,envelope,yaw,solid,streetZ,axisGap:round(axisGap),
    facade:yaw?'-Z':'+Z',opening:market?'closed entry and screens':theater?'open raised apron, solid stage':'solid exterior',
    neighbors,trackBounds,actors,reference:({R1:'04',R2a:'04–07',R2b:'08–09',R3:'12–14',R4:'15–16'})[region],
    confidence:theater?'stage visible, joinery interpreted':'group evidence, individual use uncertain',
    type,variant,bays,seed,sign,awning,family,roles:theater?roles.H1:roles[type],
    policy:theater?'individual':'static',variantId:[type,variant,bays,width,depth,height,seed].join('-')};
}
const locate=(id,predicate=()=>true)=>{
  const matches=solids.filter(s=>s.id===id && predicate(s));
  assert.equal(matches.length,1,id);
  return matches[0];
};
function regular(id,region,solid,pad,variant,bays,street,type='H1'){
  const width=round(solid.halfWidth*2-pad),depth=round(solid.halfDepth*2-pad);
  const height=round((solid.maxY-solid.minY)*1.19+1);
  const p=host(id,region,solid,width,depth,height,type,variant,bays,street);
  assert(p.rows.some(([,i,x,y,z,w,h,d])=>Math.abs(w-width)<.001 && Math.abs(d-depth)<.001 && Math.abs(y-solid.minY-h/2)<.001));
  return p;
}

export const remaining=[
  regular('far-bank-long-house','R2a',locate('far-bank-long-house'),.25,'outbuilding',5,0),
  ...shops.shopsBySite.map(({owner,x,z,w,d,front,rural,upper})=>{
    const solid=locate('shop-wall',s=>s.x===x);
    const h=upper?7.58:rural?3.72:4.55;
    return host(owner,'R2b',solid,w,d,h,'S1',upper?'gallery':rural?'narrow':'wide',upper||w>=9.65?5:3,-front*20,
      {z,awning:rural?'bare':'short',envelope:[w+1.02,h,d+(upper?2.2:1.13)].map(round)});
  }),
  ...[151,166,181,207,222].map((x,i)=>regular('side-shop-'+x,'R3',
    locate('city-shop',s=>s.x===x && s.z===-46),.25,['narrow','wide','workshop','wide','narrow'][i],i%2?4:3,-40,'S1')),
  ...['waterside-school-candidate','bank-bathhouse-candidate','waterfront-yard','overbank-timber-house']
    .map((id,i)=>regular(id,'R4',locate(id),.36,['compact','compact','outbuilding','workshop'][i],
      [5,3,4,4][i],locate(id).z>0?24:-24,i===3?'S1':'H1')),
  host('rural-theater','R1',locate('rural-stage-deck'),13,7.8,6.08,'stage','open-pavilion',3,34,{envelope:[13.91,6.08,8.63]})
];
export const samples=['far-bank-long-house','rainbow-near-west-17','rainbow-far-east-10','side-shop-166','waterside-school-candidate','rural-theater'];
assert.equal(new Set([...accepted,...remaining].map(s=>s.id)).size,56);
assert(samples.every(id=>remaining.some(s=>s.id===id)));
if(import.meta.main){
  const path='docs/evidence/phase-12c3a';
  await mkdir(path,{recursive:true});
  await writeFile(path+'/ownership.json',JSON.stringify({ordinary:remaining.slice(0,-1),theater:remaining.at(-1),
    backdrop:[[16,1.2,-54],[28,1.2,-57]],samples},null,2)+'\n');
  for(const group of ['samples','all']){
    const selected=group==='samples'?remaining.filter(p=>samples.includes(p.id)):remaining;
    await writeFile('.review-output/phase-12c3a/'+group+'.json',JSON.stringify(selected,null,2));
  }
  console.log(remaining.map(p=>[p.id,p.cell,p.width,p.depth,p.height,p.rows.length,p.meshes.length]));
}
