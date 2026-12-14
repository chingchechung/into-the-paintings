// Phase 12C.2. Keep the embedded authoring files and local-map deliverables
// on separate validation paths so the landmark loader stays embedded-only.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { join, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { Box3, Matrix4, Raycaster, REVISION, Texture, Triangle, Vector3 } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { groundY } from '../../src/worlds/qingming-riverside/landscape-prototype.js';
import { riverReach } from '../../src/worlds/qingming-riverside/handscroll-layout.js';
import { profile, reaches, records, kinds, roads } from './ordinary-profile.mjs';
import { splitGlb } from './inspect-glb.mjs';
import { verifyQingmingAsset } from './verify-qingming-asset.mjs';

const {values} = parseArgs({options:{
  refinement:{type:'boolean'}, receipts:{type:'boolean'}, embedded:{type:'boolean'}, only:{type:'string'},
  folder:{type:'string',default:'.review-output/phase-12c2/authoring'},
  validator:{type:'string',default:'.review-output/phase-4-validator/package/index.js'},
}});
const folder=values.folder, first=join(folder,'first');
const production='assets/worlds/qingming-riverside/ordinary';
const evidence='docs/evidence/phase-12c2/'+(values.refinement?'refinement/':'')+'validation';
const json=async path=>JSON.parse(await readFile(path,'utf8'));
const save=(dir,file,obj)=>writeFile(join(dir,file),JSON.stringify(obj,null,2)+'\n');
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
assert.equal(REVISION,'187');
assert.deepEqual(await json(join(folder,'profile.json')),profile);
assert.deepEqual(kinds.map(k=>profile.filter(p=>p.category===k).length),[5,9,16,2,2]);
const selected=p=>!values.only || values.only.split(',').some(k=>k===p.id || k===p.type);
if (values.only) assert(values.embedded && !values.receipts && profile.some(selected));

// This stage only makes the input ledger for landmark_sources.py. The editable
// scene root carries its original placement ID before local resource packing.
const entries=[];
for (const p of profile) for (const lod of [0,1,2]) {
  if (!selected(p)) continue;
  const label=p.id+'-lod'+lod;
  const source=await json(join(first,label,'authoring.json'));
  assert.equal(source.variantId,p.id);
  assert.equal(source.assetId,p.family);
  assert.equal(source.lod,lod);
  assert.equal(source.glb,label+'/'+label+'.glb');
  assert.equal(source.editable,label+'/'+label+'.blend');
  assert.equal(hash(await readFile(join(first,source.glb))),source.glbSha256);
  const blend=await readFile(join(first,source.editable));
  assert.equal(hash(blend),source.blendSha256);
  assert.equal(blend.length,source.blendBytes);
  entries.push({p,lod,label,source});
}
if (values.receipts) {
  await save(first,'validation.json',entries.map(({source})=>({source})));
  console.log('Verified authoring hashes and prepared',entries.length,'source receipts');
  process.exit(0);
}

const validator=createRequire(import.meta.url)(resolve(values.validator));
const specs=(await json('docs/asset-specifications/qingming-riverside/asset-inventory.json')).assetClasses;
const approved=await json('docs/evidence/phase-12c1/authoring/validation.json');
const coverage=await json('docs/evidence/phase-12c2/inventory/coverage.json');
const cells=reaches.flatMap(r=>r.cells);
const landmarks=reaches.flatMap(r=>r.landmarks);
const footprints=reaches.flatMap(r=>r.footprints);
const epsilon=.00003; // World coordinates on both banks include float32 translations.
const near=(a,b)=>assert(Math.abs(a-b)<epsilon,`${a} differs from ${b}`);
const round=x=>Math.round(x*1e6)/1e6;
const vec=v=>v.toArray().map(round);
const pose=p=>new Matrix4().makeRotationY(p.yaw).setPosition(...p.pivot);
const bounds=b=>[vec(b.min),vec(b.max)];
const center=b=>b.getCenter(new Vector3());
const size=b=>b.getSize(new Vector3());

// Establish the frame from live, tagged procedural meshes, including the
// independent street canopy. The register dimensions describe the main roof.
function original(p) {
  const toLocal=pose(p).invert(), boxes=[];
  for (const {id,group} of cells) {
    group.updateMatrixWorld(true);
    group.traverse(m=>{
      function add(matrix) {
        assert.equal(id,p.cell);
        boxes.push(new Box3().setFromBufferAttribute(m.geometry.attributes.position)
          .applyMatrix4(matrix.premultiply(toLocal)));
      }
      if (m.userData.owner===p.id) add(m.matrixWorld.clone());
      m.userData.owners?.forEach((owner,i)=>{
        if (owner!==p.id) return;
        const matrix=new Matrix4();
        m.getMatrixAt(i,matrix);
        add(matrix.premultiply(m.matrixWorld));
      });
    });
  }
  const record=coverage.authorized.find(r=>r.id===p.id);
  assert.equal(boxes.length,record.proxyRows+record.separate.length);
  assert.equal(record.cell,p.cell);
  assert.deepEqual(record.pivot,p.pivot);
  assert.equal(record.variantId,p.variantId);
  near(record.yaw,p.yaw);
  const [x,,z]=p.pivot;
  const special=['court','dome'].includes(p.type);
  const [w,h,d]=p.envelope;
  if (!special) {
    const roof=boxes.find(b=>Math.abs(size(b).x-w)<epsilon);
    near(roof.max.y,h);
    near(size(roof).z,d);
    near(center(roof).z,0);
    for (const sign of [-1,1])
      assert(boxes.some(b=>Math.abs(center(b).z-sign*(p.depth/2+.02))<epsilon));
    if (p.region==='R3')
      assert(boxes.some(b=>Math.abs(center(b).z-p.depth/2-.23)<epsilon && Math.abs(b.min.y)<epsilon));
  }
  // Three far-bank houses have no adjacent road. They look toward the quay.
  const front=p.roads.length?p.streetZ:Math.sign(z)*riverReach.halfWidth;
  assert(Math.cos(p.yaw)*(front-z)>0);
  near(Math.sin(p.yaw-p.proxyYaw),0);
  if (p.roads.length) {
    const faceX=x+Math.tan(p.yaw)*(front-z);
    assert(p.roads.some(id=>{
      const path=roads.find(r=>r.id===id).points;
      return path.slice(1).some(([b,d],i)=>{
        const [a,c]=path[i];
        return c===front && d===front && (faceX-a)*(faceX-b)<=epsilon;
      });
    }),p.id+' does not face its road');
  }
  const shade=p.posts.length && boxes.find(b=>Math.abs(center(b).z-p.depth/2-.62)<epsilon);
  if (p.posts.length) {
    near(shade.max.z,record.canopyReach);
    near(shade.min.y,2.26);
    for (const s of p.posts) {
      const local=new Vector3(s.x,s.minY,s.z).applyMatrix4(toLocal);
      const column=boxes.find(b=>center(b).distanceTo(local.clone().setY((s.maxY-s.minY)/2))<epsilon);
      near(size(column).x,2*s.radius);
      near(size(column).z,2*s.radius);
      near(size(column).y,s.maxY-s.minY);
    }
  }
  const envelope=new Box3(new Vector3(-w/2,0,-d/2),new Vector3(w/2,h,d/2));
  if (shade) envelope.union(shade);
  return {front,shade,envelope:envelope.applyMatrix4(pose(p))};
}

// Conservative plan distances. All adjacent segments are axis-aligned.
// Keep each clipped polygon separate, particularly across the court gateway.
function rect(x,z,w,d,yaw=0) {
  const c=Math.abs(Math.cos(yaw)), s=Math.abs(Math.sin(yaw));
  const a=w*c+d*s,b=w*s+d*c;
  return new Box3(new Vector3(x-a,0,z-b),new Vector3(x+a,0,z+b));
}
const body=s=>rect(s.x,s.z,s.radius??s.halfWidth,s.radius??s.halfDepth,s.yaw);
const gap=(a,b)=>Math.hypot(...['x','z'].map(k=>Math.max(0,b.min[k]-a.max[k],a.min[k]-b.max[k])));
function landmark({id,position:[x,,z],size,yaw}) {
  // Gate reach records supply world-axis dimensions. The boat's local +Z
  // bow also differs from its +X procedural axis. Keep each local size and
  // its corresponding heading together, including the fixed quarter-turn.
  const record=records.find(r=>r.proxyId===id);
  const [w,,d]=record?.localDimensionsM??size;
  const angle=record?.worldYawRadians??yaw;
  return rect(x,z,w/2,d/2,Math.abs(angle-Math.PI/2)<epsilon?Math.PI/2:angle);
}
const originals=new Map(profile.map(p=>[p.id,original(p)]));
const docks=landmarks.filter(r=>['west-dock','working-waterfront-dock'].includes(r.id));
assert.equal(docks.length,2);
function clearance(p,proxy,full,low) {
  const owned=[...p.solids,...p.posts];
  const others=landmarks.filter(r=>r.id!==p.id).map(r=>({id:r.id,box:originals.get(r.id)?.envelope??landmark(r)}));
  for (const item of coverage.deferred)
    others.push({id:item.id,box:landmark({position:item.pivot,size:item.envelope,yaw:item.yaw})});
  for (const s of footprints) if (!owned.includes(s)) others.push({id:s.id,box:body(s)});
  const [nearest]=others.map(({id,box})=>({id,m:round(gap(full,box))})).sort((a,b)=>a.m-b.m);
  assert(nearest.m>0,'Overlaps '+nearest.id);
  const dock=Math.min(...docks.map(d=>gap(full,landmark(d))));
  const river=b=>Math.max(b.min.z,-b.max.z)-riverReach.halfWidth;
  const lowRiver=Math.min(...low.map(river));
  assert(dock>0 && lowRiver>0 && river(full)>=river(proxy.envelope)-epsilon);
  const adjacent=p.roads.map(id=>{
    const {width,points}=roads.find(r=>r.id===id);
    const segments=points.slice(1).map(([b,d],i)=>{
      const [a,c]=points[i];
      assert(a===b || c===d);
      return rect((a+b)/2,(c+d)/2,Math.abs(b-a)/2,Math.abs(d-c)/2);
    });
    const distance=box=>Math.min(...segments.map(s=>gap(box,s)));
    const existing=Math.min(...owned.map(s=>distance(body(s))));
    const clear=Math.min(...low.map(distance));
    assert(clear>=existing-epsilon && clear>0,`Narrower ${id}: ${clear} vs ${existing}`);
    assert(distance(full)>=distance(proxy.envelope)-epsilon);
    return {id,center:round(clear),low:round(clear-width/2),solid:round(existing-width/2),
      full:round(distance(full)-width/2),proxy:round(distance(proxy.envelope)-width/2)};
  });
  return {nearest,dock:round(dock),riverLow:round(lowRiver),riverFull:round(river(full)),
    riverProxy:round(river(proxy.envelope)),adjacent};
}

function contains(s,v) {
  const x=v.x-s.x,z=v.z-s.z;
  if (s.radius) return Math.hypot(x,z)<=s.radius+epsilon;
  const a=Math.cos(s.yaw),b=Math.sin(s.yaw);
  return Math.abs(x*a-z*b)<=s.halfWidth+epsilon && Math.abs(z*a+x*b)<=s.halfDepth+epsilon;
}
function clip(vertices,limit) {
  const result=[];
  for (let i=0;i<3;i++) {
    const a=vertices[i],b=vertices[(i+1)%3];
    if (a.y<=limit) result.push(a);
    if ((a.y<=limit)!==(b.y<=limit)) result.push(a.clone().lerp(b,(limit-a.y)/(b.y-a.y)));
  }
  return result;
}

function inspectScene(scene,p,proxy,expected) {
  scene.updateMatrixWorld(true);
  const matrix=pose(p), full=new Box3(), local=new Box3(), low=[];
  const [w,h,d]=p.envelope;
  const court=p.type==='court', floor=p.pivot[1];
  const limit=floor+2.1;
  const owned=[...p.solids,...p.posts];
  const occupied=owned.map(()=>new Box3());
  const posts=owned.filter(s=>s.radius).map(s=>({s,rims:[new Set(),new Set()]}));
  const frontage=new Box3(),cap=new Box3();
  const lights=[[-3.06,4.292,.353],[3.06,4.292,.353],[-1.45,4.70,.57],[0,4.70,.619],[1.45,4.70,.57]]
    .map(([x,y,r])=>({x,y,r,angles:new Set()}));
  const doors=[];
  const gate=new Box3(new Vector3(243-2.21+epsilon,floor+.028+epsilon,-44.5),
    new Vector3(243+2.21-epsilon,floor+2.30-epsilon,-42));
  const triangle=new Triangle();
  const roles=new Set();
  let roof=Infinity,awning=Infinity,contacts=0,vertices=0,triangles=0,paving=0,stiles=0;
  let minimumArea=Infinity,signCorners=0;
  scene.traverse(mesh=>{
    if (!mesh.isMesh) return;
    const {index,attributes:a}=mesh.geometry;
    const role=mesh.material.name;
    roles.add(role);
    if (role==='timber_frame') doors.push(mesh);
    if (mesh.userData.component==='screen-stile') stiles++;
    assert(index && !(index.count%3) && a.position.itemSize===3 && a.normal.itemSize===3 && a.uv.itemSize===2);
    for (const attr of Object.values(a)) {
      assert.equal(attr.count,a.position.count);
      assert((attr.isInterleavedBufferAttribute?attr.data:attr).array.every(Number.isFinite));
    }
    const points=[],vector=new Vector3();
    for (let i=0;i<a.position.count;i++) {
      near(vector.fromBufferAttribute(a.normal,i).length(),1);
      const v=new Vector3().fromBufferAttribute(a.position,i).applyMatrix4(mesh.matrixWorld);
      local.expandByPoint(v);
      assert(Math.abs(v.x)<=w/2+epsilon && v.y>=-epsilon && v.y<=h+epsilon && v.z>=-d/2-epsilon,
        'Body envelope exceeded at '+vec(v));
      const shade=proxy.shade;
      if (v.z>d/2+epsilon) {
        assert(shade && v.z<=shade.max.z+epsilon && Math.abs(v.x)<=shade.max.x+epsilon &&
          ['awning','timber_frame'].includes(role),'Unregistered canopy at '+vec(v));
        if (v.y>2.1) assert(v.y>=shade.min.y-epsilon);
      }
      if (role==='roof_tile') roof=Math.min(roof,v.y);
      if (role==='awning') awning=Math.min(awning,v.y);
      if (role==='timber_frame' && p.sign && Math.abs(v.z-p.depth/2-.0805)<epsilon &&
          Math.abs(Math.abs(v.y-(p.type==='inn'?2.39:2.33))-(p.type==='inn'?.135:.085))<epsilon) {
        signCorners++;
        frontage.expandByPoint(v);
      }
      if (p.type==='H1' && role==='stone_threshold' && v.z>p.depth/2+.10) frontage.expandByPoint(v);
      if (p.type==='dome') {
        if (role==='roof_tile' && v.y>=h-1.45-epsilon) cap.expandByPoint(v);
        if (role==='stone_threshold' && v.z>2.55) for (const {x,y,r,angles} of lights)
          if (Math.abs(Math.hypot(v.x-x,v.y-y)-r)<epsilon)
            angles.add(round(Math.atan2(v.y-y,v.x-x)));
      }
      v.applyMatrix4(matrix);
      if (role==='timber_frame') for (const {s,rims} of posts) {
        if (Math.abs(Math.hypot(v.x-s.x,v.z-s.z)-s.radius)>epsilon) continue;
        for (const [side,y] of [s.minY,s.maxY].entries()) if (Math.abs(v.y-y)<epsilon)
          rims[side].add(round(Math.atan2(v.z-s.z,v.x-s.x)));
      }
      if (Math.abs(v.y-floor)<epsilon) {
        near(v.y,groundY(v.x,v.z));
        contacts++;
      }
      points.push(v);
      full.expandByPoint(v);
      vertices++;
    }
    for (let i=0;i<index.count;i+=3) {
      const corners=[points[index.getX(i)],points[index.getX(i+1)],points[index.getX(i+2)]];
      assert(corners.every(Boolean),'Index outside position array');
      triangle.set(...corners);
      const area=triangle.getArea();
      assert(Number.isFinite(area) && area>0,'Degenerate world triangle');
      minimumArea=Math.min(minimumArea,area);
      triangles++;
      if (court) {
        assert(!gate.intersectsTriangle(triangle),'Blocked existing court approach at '+corners.map(vec));
        if (corners.every(v=>v.y<=floor+.028+epsilon && Math.abs(Math.abs(v.x-243)-6.5)<epsilon &&
          Math.abs(Math.abs(v.z+46)-3.4)<epsilon) && role==='stone_threshold') {
          paving++;
          continue;
        }
      }
      const clipped=clip(corners,limit);
      if (!clipped.length) continue;
      const j=owned.findIndex(s=>clipped.every(v=>contains(s,v)));
      assert(j!==-1,`Low ${role} triangle escaped body or posts at ${clipped.map(vec)}`);
      const box=new Box3().setFromPoints(clipped);
      occupied[j].union(box);
      low.push(box);
    }
  });
  assert.deepEqual([...roles].sort(),p.roles.toSorted());
  assert(contacts>0 && low.length>0 && (!court || paving===12));
  near(full.min.y,floor);
  near(full.max.y,floor+p.height);
  near(center(local).x,0);
  assert.equal(triangles,expected);
  assert(roof>2.1 || court);
  if (p.sign) assert(signCorners>=4 && awning>=2.308-epsilon && Number.isFinite(awning));
  if (p.type==='dome') {
    assert(lights.every(r=>r.angles.size>=12),'Missing round window');
    assert(size(cap).x>=5.4-epsilon && size(cap).z>=4.68-epsilon);
    near(size(cap).y,1.45);
  }
  for (const {rims} of posts) assert(rims.every(r=>r.size>=8),'Missing post rim');
  // Test the two leaves from the visible street side. The court entrance
  // stays clear, so the first timber hit must be on the rear hall itself.
  if (!court && p.type!=='dome') assert(!frontage.isEmpty());
  const doorX=center(frontage).x;
  const face=court?-.652:p.type==='dome'?2.681:p.depth/2-(p.type==='inn'?.105:p.type==='H1'?.099:.10);
  for (const side of [-1,1]) {
    const ray=new Raycaster(new Vector3(doorX+side*.26,1.13,d),new Vector3(0,0,-1));
    const [hit]=ray.intersectObjects(doors,false);
    assert(hit && hit.point.z>=face && hit.point.z<=face+.082+epsilon,'Missing closed door leaf');
  }
  for (const [i,s] of owned.entries()) {
    if (court && s.radius) continue; // The courtyard posts overlap the end wall solids.
    assert(!occupied[i].isEmpty(),s.id+' has no corresponding low geometry');
    if (!s.radius) continue;
    near(center(occupied[i]).x,s.x);
    near(center(occupied[i]).z,s.z);
    near(size(occupied[i]).x,2*s.radius);
    near(size(occupied[i]).z,2*s.radius);
    near(occupied[i].min.y,s.minY);
    near(occupied[i].max.y,limit);
  }
  return {triangles,vertices,stiles,contacts,lowTriangles:low.length,minimumArea:+minimumArea.toPrecision(6),
    roof:round(roof),doorX:round(doorX),...(p.sign?{awning:round(awning),sign:p.sign}:{}),
    ...(court?{paving,gateClear:[4.42,2.3]}:{}),...(p.type==='dome'?{cap:bounds(cap),roundLights:lights.length}:{}),
    ...(proxy.shade?{posts:p.posts.length,shadeReach:round(local.max.z),proxyReach:round(proxy.shade.max.z)}:{}),
    world:bounds(full),...clearance(p,proxy,full,low)};
}

async function prepared({p,lod,label,source}) {
  const data=await readFile(join(first,source.glb));
  const proxy=originals.get(p.id);
  const spec=structuredClone(specs.find(s=>s.id===p.family));
  const host=specs.find(s=>s.id===p.category);
  const key='lod'+lod;
  const budget=Math.min(spec.proposedTriangleBudget[key],host.proposedTriangleBudget[key]);
  const max=[...p.envelope];
  if (proxy.shade) max[2]=max[2]/2+proxy.shade.max.z;
  spec.machineClearanceChecks.maxLocalSizeM=max;
  spec.requiredMaterialSlots=p.roles;
  const result=await verifyQingmingAsset(data,{assetId:p.family,inventory:{assetClasses:[spec]},boundsToleranceM:epsilon});
  assert(result.triangles<=budget,`${result.triangles} triangles exceed ${budget}`);
  assert.deepEqual(result.materials.toSorted(),p.roles.toSorted());
  assert.deepEqual(source.maps,approved.sourceMaps);
  assert.deepEqual(result.images.toSorted((a,b)=>a.name.localeCompare(b.name)),approved.maps);
  assert.deepEqual(source.worldPivotM,p.pivot);
  near(source.yawRadians,p.yaw);
  const {scene}=await decode(data);
  const geometry=inspectScene(scene,p,proxy,result.triangles);
  return {result,geometry,budget,data,proxy};
}

async function decode(data) {
  const loader=new GLTFLoader();
  // Only image decode is delegated. Independently verify all PNG bytes,
  // sampler declarations and material roles before using the production scene.
  loader.register(()=>({name:'OfflineMaps',loadTexture:()=>Promise.resolve(new Texture())}));
  return loader.parseAsync(data.buffer.slice(data.byteOffset,data.byteOffset+data.length),'');
}

async function verifyAll(fn) {
  const failures=[],out=[];
  for (const entry of entries) {
    try {out.push(await fn(entry));}
    catch (error) { failures.push({label:entry.label,error:error.stack}); }
  }
  if (failures.length) {
    const file='failures-'+Date.now()+'.json';
    await save(first,file,failures);
    throw Error(`${failures.length} failures in ${file}, first ${failures[0].label}: ${failures[0].error}`);
  }
  return out;
}
if (values.embedded) {
  const checks=await verifyAll(prepared);
  console.log('Embedded world geometry and maps verified for',checks.length,'levels');
  process.exit(0);
}

// Production meshes retain embedded geometry, with six allowlisted local
// PNGs. Never use arbitrary paths from a model as file or network requests.
const {buildings,maps,directory}=await import('../../src/worlds/qingming-riverside/modular-building-registry.js');
const {examine,checkShape}=await import('../../src/worlds/qingming-riverside/modular-building-resources.js');
assert.equal(directory,production+'/');
assert.deepEqual(buildings.map(b=>b.id),profile.map(p=>p.id));
const sources=await json(join(first,'source-check.json'));
assert.equal(sources.length,entries.length);
assert.deepEqual(sources,await json('docs/evidence/phase-12c2/authoring/source-check.json'));
const textures=new Map();
function fingerprint(file,data) {
  let value=2166136261;
  for (const b of data) value=Math.imul(value^b,16777619);
  return {file,bytes:data.length,sha256:hash(data),fnv:value>>>0};
}
for (const image of approved.maps) {
  const name=image.name+'.png';
  const data=await readFile(join(production,name));
  assert.equal(hash(data),image.sha256);
  assert.equal(data.length,image.bytes);
  textures.set(name,data);
}
assert.deepEqual(maps,[...textures].map(([name,data])=>fingerprint(name,data)));
const allowed=[...textures.keys(),...entries.map(r=>r.label+'.glb')];
assert.deepEqual((await readdir(production)).sort(),allowed.sort());

// The packer moves offsets when dropping images. Compare actual linked
// accessor contents and declarations, independent of the new view indices.
function meshDigest({json:j,binary}) {
  const digest=createHash('sha256');
  for (const {bufferView,...accessor} of j.accessors) {
    const {byteOffset=0,...v}=j.bufferViews[bufferView];
    assert(!accessor.sparse && v.buffer===0 && byteOffset+v.byteLength<=binary.length);
    digest.update(JSON.stringify([accessor,v]));
    digest.update(binary.subarray(byteOffset,byteOffset+v.byteLength));
  }
  return digest.digest('hex');
}
function dependencies(embedded,packed,p,lod) {
  const a=embedded.json, b=packed.json;
  assert.equal(b.buffers.length,1);
  assert(!b.buffers[0].uri && b.buffers[0].byteLength===packed.binary.length && !b.extensionsRequired?.length);
  assert.equal(b.bufferViews.length,a.bufferViews.length-textures.size);
  const digest=meshDigest(packed);
  assert.equal(digest,meshDigest(embedded));
  for (const key of ['meshes','scenes','scene','materials','samplers','textures','extensionsUsed'])
    assert.deepEqual(b[key],a[key]);
  const expectedNodes=structuredClone(a.nodes);
  const root=expectedNodes[a.scenes[a.scene].nodes[0]].extras;
  assert.equal(root.frontAxis,'+Z');
  assert.equal(root.assetId,p.family);
  assert.equal(root.variantId,p.id);
  assert.equal(root.lod,lod);
  assert.equal(root.worldPivotMetres.length,3);
  root.worldPivotMetres.forEach((n,i)=>near(n,p.pivot[i]));
  near(root.worldYaw,p.yaw);
  root.placementId=p.id;
  root.variantId=p.variantId;
  if (p.sign) root.signId=p.sign;
  assert.deepEqual(b.nodes,expectedNodes);
  const images=a.images.map(({name,mimeType,bufferView})=>{
    const uri=name+'.png';
    const {byteOffset=0,byteLength}=a.bufferViews[bufferView];
    assert(textures.has(uri) && textures.get(uri).equals(embedded.binary.subarray(byteOffset,byteOffset+byteLength)));
    return {name,mimeType,uri};
  });
  assert.deepEqual(b.images,images);
  for (const material of b.materials) {
    const base=material.pbrMetallicRoughness;
    const timber=material.name==='timber_frame';
    const prefix=timber?'grain-':'mineral-';
    assert.equal(base.metallicFactor,0);
    near(material.normalTexture.scale,timber?.27:.32);
    const slots=[base.baseColorTexture,material.normalTexture,base.metallicRoughnessTexture];
    for (const [i,slot] of slots.entries()) {
      const t=b.textures[slot.index], s=b.samplers[t.sampler];
      assert.equal(slot.texCoord??0,0);
      assert.equal(s.magFilter,9729);
      assert.equal(s.minFilter,9987);
      assert.equal(s.wrapS??10497,10497);
      assert.equal(s.wrapT??10497,10497);
      assert.equal(images[t.source].name,prefix+['albedo','normal','roughness'][i]);
    }
  }
  return digest;
}
function allocations(scene) {
  const buffers=new Set();
  scene.traverse(m=>{
    if (!m.isMesh) return;
    for (const a of [m.geometry.index,...Object.values(m.geometry.attributes)])
      buffers.add((a.isInterleavedBufferAttribute?a.data:a).array.buffer);
  });
  return [...buffers].reduce((sum,b)=>sum+b.byteLength,0);
}

async function productionLevel(entry) {
  const {source,p,lod,label}=entry;
  const {result,geometry,budget,data,proxy}=await prepared(entry);
  assert(data.equals(await readFile(join(folder,'repeat',source.glb))));
  const check=sources.find(s=>s.sample===p.id && s.lod===lod);
  assert(check.metric && check.identityRoot && check.packedImages===6);
  assert.equal(check.editableObjects,Object.values(source.components).reduce((a,b)=>a+b,0));
  assert.equal(check.repeatedGlbSha256,source.glbSha256);
  const blend=await readFile('blender/worlds/qingming-riverside/ordinary/'+label+'.blend');
  assert.equal(hash(blend),source.blendSha256);
  const {files,...placement}=buildings.find(r=>r.id===p.id);
  for (const key of ['id','variantId','cell','region','family','type','envelope','yaw','pivot','roles','policy','awning','sign'])
    assert.deepEqual(placement[key],p[key]);
  assert.equal(files.length,3);
  const file=label+'.glb';
  const bytes=await readFile(join(production,file));
  assert.deepEqual(files[lod],fingerprint(file,bytes));
  examine(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),placement,lod);
  const digest=dependencies(splitGlb(data),splitGlb(bytes),p,lod);
  const requested=new Set();
  const {issues}=await validator.validateBytes(bytes,{uri:file,writeTimestamp:false,
    externalResourceFunction:async uri=>{
      assert(textures.has(uri),'Unregistered image '+uri);
      requested.add(uri);
      return textures.get(uri);
    }});
  assert.deepEqual(requested,new Set(textures.keys()));
  assert(!issues.truncated && !issues.numErrors && !issues.numWarnings && !issues.numHints &&
    issues.numInfos===6 && issues.messages.every(m=>m.code==='URI_GLB'),JSON.stringify(issues.messages));
  const {scene}=await decode(bytes);
  checkShape(scene,placement);
  const [root]=scene.children;
  assert.equal(scene.children.length,1);
  assert(root.matrix.equals(new Matrix4()));
  assert.equal(root.userData.variantId,p.variantId);
  assert.equal(root.userData.placementId,p.id);
  // Re-run clipping and clearance from the deliverable itself, including
  // mesh-local transforms of all shared screen members.
  const decoded=inspectScene(scene,p,proxy,result.triangles);
  assert.deepEqual(decoded,geometry);
  return {id:p.id,lod,budget,bytes:bytes.length,sha256:files[lod].sha256,meshSha256:digest,
    sourceBytes:allocations(scene),meshes:result.meshCount,embeddedBytes:data.length,
    embeddedSha256:source.glbSha256,blendBytes:blend.length,blendSha256:source.blendSha256,
    objects:check.editableObjects,uriInfos:issues.numInfos,...decoded};
}

const levels=await verifyAll(productionLevel);
for (const p of profile) {
  const trio=levels.filter(r=>r.id===p.id);
  assert.equal(trio.length,3);
  assert(trio[0].triangles>trio[1].triangles && trio[1].triangles>trio[2].triangles);
  for (const r of trio) {
    for (const side of [0,1]) near(r.world[side][1],trio[0].world[side][1]);
    if (p.posts.length) {
      near(r.awning,trio[0].awning);
      near(r.shadeReach,trio[0].shadeReach);
    }
  }
}
const totals={};
for (const key of ['bytes','embeddedBytes','blendBytes','triangles','vertices','sourceBytes','contacts',
  'lowTriangles','objects','stiles','meshes','uriInfos']) totals[key]=levels.reduce((s,r)=>s+r[key],0);
totals.imageBytes=maps.reduce((s,m)=>s+m.bytes,0);
const report={three:REVISION,blender:entries[0].source.blender,khronos:validator.version(),errors:0,warnings:0,
  placements:profile.length,files:levels.length,maps,totals,levels};
await mkdir(evidence,{recursive:true});
await save(evidence,'assets.json',report);
console.log('Verified',levels.length,'production GLBs',totals);
