// Quantify the deliverable, including transformed stock and the portion of
// every triangle below a 2.10 m head plane. No scene/collider edits here.
import assert from 'node:assert/strict';
import {readFile,writeFile} from 'node:fs/promises';
import {createRequire} from 'node:module';
import {resolve} from 'node:path';
import {Box3,Matrix4,Vector3,Texture,REVISION} from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {additions} from '../../src/worlds/qingming-riverside/architecture-catalog.js';
import {directory,maps} from '../../src/worlds/qingming-riverside/modular-building-registry.js';
import {examine,checkShape} from '../../src/worlds/qingming-riverside/modular-building-resources.js';
import {groundY} from '../../src/worlds/qingming-riverside/landscape-prototype.js';
import {riverReach} from '../../src/worlds/qingming-riverside/handscroll-layout.js';
import {remaining,solids,dockSupports} from './remaining-profile.mjs';
import {reaches,roads} from './ordinary-profile.mjs';
import {identity} from './shared-map-export.mjs';

const validator=createRequire(import.meta.url)(resolve('.review-output/phase-4-validator/package/index.js'));
const loader=new GLTFLoader().register(()=>({name:'localSlots',loadTexture:async()=>new Texture()}));
const round=v=>Math.round(v*1e5)/1e5;
const bounds=b=>[...b.min.toArray(),...b.max.toArray()].map(round);
const rect=(x,z,w=0,d=0,yaw=0)=>{
  const c=Math.abs(Math.cos(yaw)),s=Math.abs(Math.sin(yaw)),a=w*c+d*s,b=w*s+d*c;
  return new Box3(new Vector3(x-a,0,z-b),new Vector3(x+a,0,z+b));
};
const body=s=>rect(s.x,s.z,s.radius??s.halfWidth,s.radius??s.halfDepth,s.yaw);
const gap=(a,b)=>Math.hypot(...['x','z'].map(k=>Math.max(0,b.min[k]-a.max[k],a.min[k]-b.max[k])));
const nearest=(a,boxes)=>round(Math.min(...boxes.map(b=>gap(a,b))));
const docks=dockSupports.map(d=>rect((d.minX+d.maxX)/2,(d.minZ+d.maxZ)/2,(d.maxX-d.minX)/2,(d.maxZ-d.minZ)/2));
for(const l of reaches.flatMap(r=>r.landmarks))if(/dock|boat/.test(l.id))
  docks.push(rect(l.position[0],l.position[2],l.size[0]/2,l.size[2]/2,l.yaw));
const records=[];
for (const spec of additions) {
  const {id,pivot,yaw,files:[file]}=spec;
  const p=remaining.find(r=>r.id===id);
  assert.deepEqual(p.pivot,pivot);
  assert.equal(p.yaw,yaw);
  const data=await readFile(directory+file.file);
  assert.deepEqual(identity(data).sha256,file.sha256);
  const bytes=data.buffer.slice(data.byteOffset,data.byteOffset+data.length);
  const doc=examine(bytes,spec,0);
  const {issues}=await validator.validateBytes(data,{uri:file.file,writeTimestamp:false,externalResourceFunction:async uri=>{
    assert(maps.some(f=>f.file===uri));
    return readFile(directory+uri);
  }});
  assert(!issues.truncated && !issues.numErrors && !issues.numWarnings && !issues.numHints &&
    issues.numInfos===6 && issues.messages.every(m=>m.code==='URI_GLB'),JSON.stringify(issues.messages));
  const {scene}=await loader.parseAsync(bytes,'');
  checkShape(scene,spec);
  const basis=new Matrix4().makeRotationY(yaw).setPosition(...pivot);
  const full=new Box3(),low=new Box3(),roof=new Box3(),shade=new Box3(),infill=new Box3();
  const floor=pivot[1], limit=floor+2.1;
  let triangles=0,stiles=0,contacts=0;
  scene.updateMatrixWorld(true);
  scene.traverse(n=>{
    if(!n.isMesh)return;
    const transform=basis.clone().multiply(n.matrixWorld),g=n.geometry;
    const role=n.material.name;
    if(n.userData.component==='screen-stile')stiles++;
    const verts=Array.from({length:g.attributes.position.count},(_,i)=>{
      const v=new Vector3().fromBufferAttribute(g.attributes.position,i).applyMatrix4(transform);
      full.expandByPoint(v);
      if(role==='roof_tile')roof.expandByPoint(v);
      if(role==='awning')shade.expandByPoint(v);
      if(role==='lime_wall'||role==='wall_infill')infill.expandByPoint(v);
      if(v.y-floor<1e-4){
        contacts++;
        assert(Math.abs(v.y-groundY(v.x,v.z))<1e-4,id+' ground');
      }
      return v;
    });
    const indices=g.index.array;
    for(let i=0;i<indices.length;i+=3){
      triangles++;
      for(let j=0;j<3;j++){
        const a=verts[indices[i+j]],b=verts[indices[i+(j+1)%3]];
        if(a.y<=limit)low.expandByPoint(a);
        if((a.y<=limit)!==(b.y<=limit))low.expandByPoint(a.clone().lerp(b,(limit-a.y)/(b.y-a.y)));
      }
    }
  });
  const s=body(p.solid);
  const inset=round(Math.min(...['x','z'].flatMap(k=>[low.min[k]-s.min[k],s.max[k]-low.max[k]])));
  assert(contacts && inset>=0 && (shade.isEmpty()||shade.min.y>limit),id+' low '+inset);
  const streets=roads.map(({id,points,width})=>{
    const spans=points.slice(1).map(([x,z],i)=>{
      const [u,v]=points[i];
      return rect((u+x)/2,(v+z)/2,Math.abs(u-x)/2,Math.abs(v-z)/2);
    });
    return {id,low:round(nearest(low,spans)-width/2),collider:round(nearest(s,spans)-width/2)};
  }).sort((a,b)=>a.low-b.low);
  assert(streets.every(e=>e.low>=e.collider-1e-4));
  const other=solids.filter(o=>o!==p.solid).map(o=>({id:o.id,m:round(gap(low,body(o)))})).sort((a,b)=>a.m-b.m);
  const stalls=solids.filter(o=>o.id.startsWith('stall')).map(body);
  const paths=p.trackBounds.map(([x,u,z,v])=>rect((x+u)/2,(z+v)/2,(u-x)/2,(v-z)/2));
  const river=round(Math.max(low.min.z,-low.max.z)-riverReach.halfWidth);
  const clearance={inset,river,dockAndBoat:nearest(full,docks),street:streets[0],adjacent:other[0],
    stalls:nearest(low,stalls),stallEaves:nearest(full,stalls),track:nearest(low,paths),vendor:nearest(low,p.actors.map(([x,z])=>rect(x,z)))};
  console.log(id,triangles,inset,clearance.street.low,other[0].id,other[0].m,clearance.track,clearance.stalls,clearance.dockAndBoat);
  records.push({id,triangles,materials:doc.materials.length,stiles,contacts,world:bounds(full),low:bounds(low),
    roof:bounds(roof),infill:bounds(infill),shadeMin:shade.isEmpty()?null:round(shade.min.y-floor),clearance});
}
assert.equal(records.length,22);
const report={three:REVISION,validator:validator.version(),errors:0,warnings:0,uriInfo:132,
  triangles:records.reduce((n,r)=>n+r.triangles,0),records};
await writeFile('docs/evidence/phase-12c3a/validation.json',JSON.stringify(report,null,2)+'\n');
console.log(report.triangles,'additional triangles');
