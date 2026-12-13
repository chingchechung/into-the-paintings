// Phase 12C.1 offline checks. Reopen the editable scenes with landmark_sources.py
// between the initial run and --evidence (see the placement contract).
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { join, resolve } from 'node:path';
import { Box3, Matrix4, REVISION, Texture, Vector3 } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { groundY } from '../../src/worlds/qingming-riverside/landscape-prototype.js';
import { riverReach } from '../../src/worlds/qingming-riverside/handscroll-layout.js';
import { profile, reaches, records, roads } from './modular-profile.mjs';
import { verifyQingmingAsset } from './verify-qingming-asset.mjs';

const [folder = '.review-output/phase-12c1/authoring',
  validator = '.review-output/phase-4-validator/package/index.js', mode] = process.argv.slice(2);
assert(!mode || mode === '--evidence');
assert.equal(REVISION, '187');
const khronos = createRequire(import.meta.url)(resolve(validator));
const first = join(folder, 'first');
const evidence = 'docs/evidence/phase-12c1/authoring';
const json = async file => JSON.parse(await readFile(file));
const save = (dir, name, data) => writeFile(join(dir, name), JSON.stringify(data, null, 2) + '\n');
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const inventory = await json('docs/asset-specifications/qingming-riverside/asset-inventory.json');
// Blender repacks the two roughness maps. Compare each stage against the
// corresponding known-good production asset at the same stage.
const songzhu = (await json('docs/evidence/phase-12b/production/validation.json'))
  .find(r=>r.source.variantId==='songzhu' && r.source.lod===0);
assert.equal(hash(await readFile('assets/worlds/qingming-riverside/landmarks/songzhu-lod0.glb')),songzhu.sha256);
assert.deepEqual(await json(join(folder, 'profile.json')), profile);
assert.equal(new Set(profile.map(p => p.id)).size, 10);
const epsilon = .00002;
const near = (a,b) => assert(Math.abs(a-b) < epsilon, `${a} differs from ${b}`);
const round = n => Math.round(n*1e6)/1e6;
const vec = v => v.toArray().map(round);
const landmarks = reaches.flatMap(r => r.landmarks);
const solids = reaches.flatMap(r => r.footprints);
const dock = landmarks.find(m => m.id === 'west-dock');
const component = 'screen-stile';

// Read the accepted procedural instances. The R3 shop envelope describes the
// main roof. The independent posted shade at 189 extends beyond that rectangle.
function inspectProxy(p) {
  const { group } = reaches.flatMap(r => r.cells).find(c => c.id === p.cell);
  group.updateMatrixWorld(true);
  const [x,y,z] = p.pivot;
  const dir = Math.sign(p.streetZ-z);
  near(Math.cos(p.yaw), dir);
  const record = records.find(r => r.proxyId === p.id);
  near(record.worldYawRadians, p.region === 'R3' ? p.yaw : p.proxyYaw);
  const boxes = [];
  group.traverse(mesh => {
    if (!mesh.isInstancedMesh) return;
    const shape = new Box3().setFromBufferAttribute(mesh.geometry.attributes.position);
    const matrix = new Matrix4();
    for (let i=0; i<mesh.count; i++) {
      mesh.getMatrixAt(i, matrix);
      const bounds = shape.clone().applyMatrix4(matrix.premultiply(mesh.matrixWorld));
      const center = bounds.getCenter(new Vector3());
      if (Math.abs(center.x-x) > epsilon) continue;
      const size = bounds.getSize(new Vector3());
      boxes.push({ size, center, front:(center.z-z)*dir, bottom:bounds.min.y-y });
    }
  });
  const roof = boxes.find(b => Math.abs(b.size.x-p.envelope[0])<epsilon);
  near(roof.size.z, p.envelope[2]);
  near(roof.front, 0);
  near(roof.bottom+roof.size.y, p.height);
  // Symmetric screens alone cannot decide the western front. The R3 step
  // resolves the street side independently of the inventory yaw.
  for (const sign of [-1,1])
    assert(boxes.some(b => Math.abs(b.front-sign*(p.depth/2+.02)) < epsilon));
  if (p.region === 'R3')
    assert(boxes.some(b => Math.abs(b.front-p.depth/2-.23) < epsilon && Math.abs(b.bottom)<epsilon));
  const shade = boxes.find(b => b.front>p.depth/2+.5 && b.bottom>2.1);
  assert.equal(Boolean(shade), p.awning === 'posted');
  return shade && { front:round(shade.front+shade.size.z/2), halfWidth:round(shade.size.x/2),
    bottom:round(shade.bottom) };
}

// Conservative horizontal separation. A yawed obstacle uses its enclosing AABB.
function horizontal(x,z,w,d,yaw=0) {
  const u=Math.abs(Math.cos(yaw)), v=Math.abs(Math.sin(yaw));
  const a=w*u+d*v, b=w*v+d*u;
  return new Box3(new Vector3(x-a,0,z-b), new Vector3(x+a,0,z+b));
}
const landmarkBox = ({position:[x,,z],size:[w,,d],yaw}) => horizontal(x,z,w/2,d/2,yaw);
const solidBox = p => horizontal(p.x,p.z,p.radius??p.halfWidth,p.radius??p.halfDepth,p.yaw);
const gap = (a,b) => Math.hypot(...['x','z'].map(k => Math.max(0,b.min[k]-a.max[k],a.min[k]-b.max[k])));
function separation(p, bounds, low, shade) {
  const proxy=landmarkBox(landmarks.find(r=>r.id===p.id));
  if (shade) {
    const [x,y,z]=p.pivot;
    proxy.expandByPoint(new Vector3(x,y,z+Math.cos(p.yaw)*shade.front));
  }
  const others = landmarks.filter(r => r.id !== p.id)
    .map(r => ({id:r.id, box:landmarkBox(r)}));
  // Side-street houses without landmark records still have body solids.
  for (const f of solids) {
    if (f===p.solid || p.posts.includes(f)) continue;
    others.push({id:`${f.id}@${f.x},${f.z}`,box:solidBox(f)});
  }
  const [nearest] = others.map(({id,box}) => ({id,gapM:round(gap(bounds,box))}))
    .sort((a,b)=>a.gapM-b.gapM);
  assert(nearest.gapM>0, `Neighbor overlap with ${nearest.id}`);
  const riverGap = box => Math.max(box.min.z,-box.max.z)-riverReach.halfWidth;
  assert(riverGap(low)>0);
  assert(riverGap(bounds)>=riverGap(proxy)-epsilon);
  const dockGapM=round(gap(bounds,landmarkBox(dock)));
  assert(dockGapM>0);
  const [x,,z]=p.pivot;
  let facesStreet=false;
  const routes = p.roads.map(id => {
    const {width,points} = roads.find(r => r.id===id);
    const lines=points.slice(1).map(([b,d],i)=>{
      const [a,c]=points[i];
      assert(a===b || c===d, 'Add segment distance for a non-orthogonal route');
      if (c===d && d===p.streetZ && (x-a)*(x-b)<=0 && Math.cos(p.yaw)*(c-z)>0) facesStreet=true;
      return horizontal((a+b)/2,(c+d)/2,Math.abs(b-a)/2,Math.abs(d-c)/2);
    });
    const distance = box => Math.min(...lines.map(line => gap(box,line)));
    const existing = Math.min(...[p.solid,...p.posts].map(s=>distance(solidBox(s))));
    const center = distance(low);
    assert(center>=existing-epsilon && center>0);
    assert(distance(bounds)>=distance(proxy)-epsilon);
    return {id, lowCenterM:round(center), lowEdgeM:round(center-width/2),
      existingSolidEdgeM:round(existing-width/2), fullEdgeM:round(distance(bounds)-width/2),
      proxyFullEdgeM:round(distance(proxy)-width/2)};
  });
  assert(facesStreet);
  return {nearest, routes, dockGapM, riverLowGapM:round(riverGap(low)),
    riverFullGapM:round(riverGap(bounds)), riverProxyGapM:round(riverGap(proxy))};
}

function assembled(scene,p,shade,lod) {
  scene.updateMatrixWorld(true);
  const world=new Matrix4().makeRotationY(p.yaw).setPosition(...p.pivot);
  const bounds=new Box3(), low=new Box3(), posts=p.posts.map(()=>new Box3());
  const heights={roof_tile:Infinity};
  if (p.awning) heights.awning=Infinity;
  let contacts=0, clippedTriangles=0, screen=null, stiles=0, vertices=0, threshold=false;
  const inBody = v => Math.abs(v.x-p.solid.x)<=p.solid.halfWidth+epsilon &&
    Math.abs(v.z-p.solid.z)<=p.solid.halfDepth+epsilon;
  const limit=p.pivot[1]+2.1;
  scene.traverse(mesh => {
    if (!mesh.isMesh) return;
    const {index,attributes:a}=mesh.geometry;
    const role=mesh.material.name;
    assert(index && a.uv.itemSize===2 && a.normal.itemSize===3);
    for (const attr of Object.values(a)) assert((attr.isInterleavedBufferAttribute?attr.data:attr).array.every(Number.isFinite));
    if (mesh.userData.component===component) {
      screen ??= mesh.geometry;
      assert.equal(mesh.geometry,screen);
      assert.equal(role,'timber_frame');
      assert.equal(index.count/3,12);
      near(mesh.scale.x,1);
      near(mesh.scale.z,1);
      assert(mesh.scale.y>0);
      stiles++;
    }
    const points=[];
    for (let i=0;i<a.position.count;i++) {
      near(new Vector3().fromBufferAttribute(a.normal,i).length(),1);
      const v=new Vector3().fromBufferAttribute(a.position,i).applyMatrix4(mesh.matrixWorld);
      const [w,h,d]=p.envelope;
      assert(Math.abs(v.x)<=w/2+epsilon && v.y>=-epsilon && v.y<=h+epsilon && v.z>=-d/2-epsilon);
      if (v.z>d/2+epsilon) {
        assert(shade && v.z<=shade.front+epsilon && Math.abs(v.x)<=shade.halfWidth+epsilon &&
          ['awning','timber_frame'].includes(role), 'Outside body and accepted shade');
        if (v.y>2.1) assert(v.y>=shade.bottom-epsilon);
      }
      if (role in heights) heights[role]=Math.min(heights[role],v.y);
      if (role===(p.awning?'wall_infill':'stone_threshold') && v.y<.25 && v.z>p.depth/2+.10) threshold=true;
      v.applyMatrix4(world);
      if (Math.abs(v.y-p.pivot[1])<epsilon) {
        near(v.y,groundY(v.x,v.z));
        contacts++;
      }
      points.push(v);
      bounds.expandByPoint(v);
      vertices++;
    }
    // Clip crossing edges exactly at head height. Requiring a single convex
    // solid per clipped triangle also catches spans between two valid supports.
    for (let i=0;i<index.count;i+=3) {
      const polygon=[];
      for (let j=0;j<3;j++) {
        const a=points[index.getX(i+j)], b=points[index.getX(i+(j+1)%3)];
        if (a.y<=limit) polygon.push(a);
        if ((a.y<=limit)!==(b.y<=limit)) polygon.push(a.clone().lerp(b,(limit-a.y)/(b.y-a.y)));
      }
      if (!polygon.length) continue;
      clippedTriangles++;
      for (const v of polygon) low.expandByPoint(v);
      if (polygon.every(inBody)) continue;
      const post=p.posts.findIndex(s => polygon.every(v=>Math.hypot(v.x-s.x,v.z-s.z)<=s.radius+epsilon));
      assert(post>=0 && role==='timber_frame','Low triangle outside body or post solid');
      for (const v of polygon) posts[post].expandByPoint(v);
    }
  });
  assert.equal(stiles,lod===0?4*(p.bays-1):0);
  assert(contacts && threshold && clippedTriangles);
  near(bounds.min.y,p.pivot[1]);
  near(bounds.max.y,p.pivot[1]+p.height);
  for (const [role,min] of Object.entries(heights)) {
    assert(Number.isFinite(min) && min>2.1);
    heights[role]=round(min);
  }
  posts.forEach((box,i)=>{
    const s=p.posts[i], center=box.getCenter(new Vector3()), size=box.getSize(new Vector3());
    near(center.x,s.x); near(center.z,s.z); near(box.min.y,s.minY); near(box.max.y,limit);
    near(size.x,s.radius*2); near(size.z,s.radius*2);
  });
  return {vertices, stiles, contacts, clippedTriangles, posts:posts.length, minimumHeightM:heights,
    worldBoundsM:[vec(bounds.min),vec(bounds.max)], ...separation(p,bounds,low,shade)};
}

const rows=[];
let maps;
async function check(p,lod) {
  const label=p.id+'-lod'+lod, source=await json(join(first,label,'authoring.json'));
  const bytes=await readFile(join(first,source.glb));
  assert.equal(source.glb,label+'/'+label+'.glb');
  assert.equal(source.editable,label+'/'+label+'.blend');
  assert.equal(hash(bytes),source.glbSha256);
  assert.equal(hash(await readFile('review/phase-12c1/models/'+label+'.glb')),source.glbSha256);
  assert(bytes.equals(await readFile(join(folder,'repeat',source.glb))), 'Independent GLB bytes differ');
  assert.equal(hash(await readFile(join(first,source.editable))),source.blendSha256);
  if (mode==='--evidence') {
    const editable=await readFile('blender/worlds/qingming-riverside/modular-samples/'+label+'.blend');
    assert.equal(hash(editable),source.blendSha256);
    assert.equal(editable.length,source.blendBytes);
  }
  for (const [name,digest] of Object.entries(source.maps))
    assert.equal(hash(await readFile(join(first,label,'textures',name))),digest);
  const shade=inspectProxy(p);
  const getSpec=id=>inventory.assetClasses.find(s=>s.id===id);
  const family=structuredClone(getSpec(p.family)), host=getSpec(p.category);
  const key='lod'+lod;
  const ceiling=Math.min(family.proposedTriangleBudget[key],host.proposedTriangleBudget[key]);
  family.proposedTextureBudget.maxEdgePx=Math.min(family.proposedTextureBudget.maxEdgePx,host.proposedTextureBudget.maxEdgePx);
  const limits=[...p.envelope];
  if (shade) limits[2]=limits[2]/2+shade.front;
  family.machineClearanceChecks.maxLocalSizeM=limits;
  const report=await verifyQingmingAsset(bytes,{assetId:p.family,inventory:{assetClasses:[family]},boundsToleranceM:epsilon});
  assert(report.triangles<=ceiling);
  assert.deepEqual(report.materials.toSorted(),family.requiredMaterialSlots.toSorted());
  assert.equal(report.images.length,6);
  assert.deepEqual(source.maps,songzhu.source.maps);
  const images=report.images.toSorted((a,b)=>a.name.localeCompare(b.name));
  maps ??= songzhu.images.toSorted((a,b)=>a.name.localeCompare(b.name));
  assert.deepEqual(images,maps);
  const loader=new GLTFLoader();
  loader.register(()=>({name:'OfflineMaterialLinks',loadTexture:()=>Promise.resolve(new Texture())}));
  const {scene,parser}=await loader.parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),'');
  const root=scene.children[0].userData;
  for (const entry of [root,source]) {
    assert.equal(entry.assetId,p.family);
    assert.equal(entry.variantId,p.id);
    assert.equal(entry.lod,lod);
  }
  root.worldPivotMetres.forEach((n,i)=>near(n,p.pivot[i]));
  near(root.worldYaw,p.yaw);
  assert.deepEqual(source.worldPivotM,p.pivot);
  near(source.yawRadians,p.yaw);
  for (const m of parser.json.materials) {
    const mat=m.pbrMetallicRoughness;
    assert.equal(mat.metallicFactor,0);
    const kind=m.name==='timber_frame'?'grain':'mineral';
    const images=[mat.baseColorTexture,m.normalTexture,mat.metallicRoughnessTexture]
      .map(t=>report.images[parser.json.textures[t.index].source].name);
    assert.deepEqual(images,['albedo','normal','roughness'].map(s=>kind+'-'+s));
  }
  const geometry=assembled(scene,p,shade,lod);
  // The initial receipts counted batches after link_parts extracted stiles.
  // Normalize those only, preserving the raw authoring files and batch counts.
  if (source.componentMetadata===undefined) {
    source.joinedComponents={...source.components};
    source.components.timber_frame+=geometry.stiles;
  } else assert.equal(source.componentMetadata,'editable-before-link');
  const {issues,validatorVersion}=await khronos.validateBytes(bytes,{uri:label+'.glb'});
  const {numErrors,numWarnings,numInfos,numHints}=issues;
  assert(!numErrors && !numWarnings,JSON.stringify(issues.messages.slice(0,3)));
  const validation={source,...report,ceiling,shade,geometry,
    khronos:{validatorVersion,numErrors,numWarnings,numInfos,numHints}};
  rows.push(validation);
  console.log(label, report.triangles, report.bytes, numErrors, numWarnings);
}

const failures=[];
for (const p of profile) for (const lod of [0,1,2]) {
  try { await check(p,lod); }
  catch (e) { failures.push({id:p.id,lod,error:e.stack}); }
}
if (failures.length) {
  await save(first,'failures-'+Date.now()+'.json',failures);
  throw Error(`${failures.length} validation failures, first ${failures[0].id}: ${failures[0].error}`);
}
await save(first,'validation.json',rows);
if (mode==='--evidence') {
  const sources=await json(join(first,'source-check.json'));
  assert.equal(sources.length,rows.length);
  const assets=rows.map(({source,bytes,triangles,meshCount,textureCount,ceiling,geometry,shade,khronos},i)=>{
    const opened=sources[i];
    assert.equal(opened.sample,source.variantId);
    assert.equal(opened.lod,source.lod);
    assert(opened.identityRoot && opened.metric && opened.packedImages===maps.length);
    assert.equal(opened.repeatedGlbSha256,source.glbSha256);
    assert.equal(opened.editableObjects,Object.values(source.components).reduce((a,b)=>a+b,0));
    return {id:source.variantId,lod:source.lod,glb:source.glb,bytes,glbSha256:source.glbSha256,editable:source.editable,
      blendBytes:source.blendBytes,blendSha256:source.blendSha256,triangles,ceiling,meshCount,
      components:source.components,textureCount,shade,...geometry,khronos};
  });
  await mkdir(evidence,{recursive:true});
  await save(evidence,'profile.json',profile);
  await save(evidence,'validation.json',{three:REVISION,blender:rows[0].source.blender,
    sourceMaps:rows[0].source.maps,maps,assets});
  await save(evidence,'source-check.json',sources);
}
