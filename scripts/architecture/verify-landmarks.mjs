import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { join, resolve } from 'node:path';
import { DoubleSide, Raycaster, Texture, Vector3 } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { verifyQingmingAsset } from './verify-qingming-asset.mjs';
import { specs as samples } from './landmark-profile.mjs';
import { specs as variants } from './production-profile.mjs';
import { landmarks } from '../../src/worlds/qingming-riverside/landmark-registry.js';
import { cityGate, createCityReach } from '../../src/worlds/qingming-riverside/handscroll-city.js';
import { createEastReach } from '../../src/worlds/qingming-riverside/handscroll-east.js';
import { groundY } from '../../src/worlds/qingming-riverside/landscape-prototype.js';
import { timberHeight, flatBank } from '../../src/worlds/qingming-riverside/handscroll-layout.js';

const [folder, validator, mode] = process.argv.slice(2);
assert(!mode || mode === '--production');
const production = mode === '--production';
const specs = production ? variants : samples;
const khronos = createRequire(import.meta.url)(resolve(validator));
const baseline = JSON.parse(await readFile('docs/asset-specifications/qingming-riverside/asset-inventory.json'));
const footprints = [createCityReach({ groundY }), createEastReach({ groundY })].flatMap(r => r.footprints);
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const near = (v,expected,epsilon=.00002) => assert(Math.abs(v-expected)<epsilon, `${v} differs from ${expected}`);
const series = (a,b,n) => Array.from({length:n+1},(_,i) => a+(b-a)*i/n);

function checkGeometry(id, scene) {
  scene.updateMatrixWorld(true);
  const meshes = [];
  scene.traverse(m => {
    if (!m.isMesh) return;
    m.material.side = DoubleSide;
    meshes.push(m);
  });
  const ray = new Raycaster();
  const up = (x,z) => hit([x,.001,z],[0,1,0])+.001;
  function hit(origin, dir, parts=meshes) {
    ray.set(new Vector3(...origin),new Vector3(...dir));
    const [result] = ray.intersectObjects(parts,false);
    assert(result, `${id} ray missed at ${origin} direction ${dir}`);
    return result.distance;
  }
  // Inspect the actual decoded vertex positions in the same frame as the inventory.
  function eachPoint(fn) {
    const p = new Vector3();
    for (const m of meshes) {
      const a = m.geometry.attributes.position;
      for (let i=0; i<a.count; i++) fn(p.fromBufferAttribute(a,i).applyMatrix4(m.matrixWorld),m.material.name);
    }
  }
  if (id==='timber') {
    const surfaces = meshes.filter(m=>['deck_planks','frame_timber'].includes(m.material.name));
    let maxDeviationM=0, deckRays=0, minRailX=Infinity;
    const lanes = production ? series(-4.5,4.5,36) : [-4.1,-3.9,-2,0,2,3.9,4.1];
    const stations = series(-21,21,840);
    if (production) {
      for (let i=1;i<126;i++) stations.push(-21+i/3-.004);
      for (const z of [-13,13]) stations.push(z-.001,z+.001);
    }
    for (const z of stations) for (const x of lanes) {
      const residual = 5-hit([x,5,z],[0,-1,0],surfaces)-(timberHeight(z)-flatBank);
      assert(residual>=(production ? -.00001 : -.01201) && residual<.00001, `Deck residual ${residual} at ${x}/${z}`);
      maxDeviationM = Math.max(maxDeviationM,Math.abs(residual));
      deckRays++;
    }
    eachPoint(({x},role)=>{ if (role==='rail_timber') minRailX=Math.min(minRailX,Math.abs(x)); });
    const rail = footprints.find(p=>p.id==='timber-side-railing' && p.x>320);
    near(minRailX,rail.x-rail.halfWidth-320);
    let minSoffitM=Infinity;
    const bayLanes = production ? lanes : [-4.45,-3,0,3,4.45];
    const bay = series(-7,7,production ? 140 : 28);
    for (const z of bay) for (const x of bayLanes) {
      const soffit=hit([x,-flatBank,z],[0,1,0]);
      near(soffit,3.64);
      minSoffitM=Math.min(minSoffitM,soffit);
    }
    const railLimits = [Infinity,Infinity];
    if (production) eachPoint(({x,z},role)=>{
      assert(Math.abs(x)<=4.50001 && Math.abs(z)<=21.00001);
      if (role !== 'rail_timber') return;
      const side = x>0 ? 1 : 0;
      railLimits[side]=Math.min(railLimits[side],Math.abs(x));
      assert(Math.abs(x)<=4.46501);
    });
    if (production) for (const v of railLimits) near(v,minRailX);
    // Conservative separation from the working dock and both moored hulls on X alone.
    const left = specs.timber[1][0]-4.5;
    const gaps = [302,287.2+7.5/2,295+5.4/2].map(x => left-x);
    assert(Math.min(...gaps)>13);
    return {deckRays,maxDeviationM,minRailX,minSoffitM,soffitRays:bayLanes.length*bay.length,
      ...(production ? {railLimits, dockAndVesselGapsM:gaps} : {})};
  }
  if (id==='gate') {
    const width=cityGate.openingWidth/2, half=cityGate.depth/2;
    const stations=series(0,Math.PI,20).map(t=>[-width*Math.cos(t),
      cityGate.springY-cityGate.floorY+Math.sin(t)*(cityGate.crownY-cityGate.springY)]);
    const leaves=footprints.filter(p=>p.id==='city-gate-open-leaf');
    assert.equal(leaves.length,2);
    let vaultRays=0, sideRays=0, maxVaultErrorM=0, narrowestM=Infinity;
    // Start just above the spring outside the two leaf strips to inspect the entire vault.
    for (const z of series(-half+.0001,half-.0001,production ? 120 : 32)) {
      for (let i=1;i<stations.length;i++) {
        const [a,h]=stations[i-1], [b,k]=stations[i];
        for (const t of [.01,.25,.5,.75,.99]) {
          const x=a+t*(b-a);
          const diff=Math.abs(2.80001+hit([x,2.80001,z],[0,1,0])-(h+t*(k-h)));
          assert(diff<.00003,`Arch ${x} ${z} error ${diff}`);
          maxVaultErrorM=Math.max(maxVaultErrorM,diff);
          vaultRays++;
        }
      }
      near(up(0,z),4.9);
      for (const y of production ? series(.01,2.79,40) : [.11,.54,1.1,1.66,2.33,2.76]) {
        let opening=0;
        for (const s of [-1,1]) {
          const distance=hit([0,y,z],[s,0,0]);
          const leaf=leaves.find(p=>Math.abs(p.x-cityGate.x-z)<p.halfWidth && (cityGate.z-p.z)*s>0);
          if (leaf) assert(distance>=2.60999 && distance<=2.80001);
          else near(distance,width);
          opening+=distance;
          sideRays++;
        }
        narrowestM=Math.min(narrowestM,opening);
      }
    }
    let studRays=0;
    if (production) for (let j=0;j<6;j++) for (const dz of [.35,.90,1.47,2.02]) for (const sign of [-1,1]) {
      near(hit([0,.32+j*.45,dz-half],[sign,0,0]),2.61);
      studRays++;
    }
    // Only door components can enter the spring-width opening. The other door
    // timber belongs to the balcony and lattice above the vault.
    const found = new Set();
    let closestStudX=Infinity;
    eachPoint(({x,y,z},role)=>{
      if (!['door_timber','timber_frame'].includes(role) || y>4.91) return;
      const leaf=leaves.find(p=>Math.abs(p.x-cityGate.x-z)<=p.halfWidth+.00001 &&
        Math.abs(p.z-cityGate.z+x)<=p.halfDepth+.00001 && y<=p.maxY-cityGate.floorY+.00001);
      assert(leaf,'A gate leaf escaped its collision volume');
      found.add(leaf.z);
      closestStudX=Math.min(closestStudX,Math.abs(x));
    });
    assert.equal(found.size,2);
    near(closestStudX,2.61);
    // The vault is linear between stations and constant over the tunnel depth.
    // On each triangle the minimum residual is at a vertex or an edge/station
    // intersection. Check them all, including trim between the sampled rays.
    let checkedEdges=0, minArchResidualM=Infinity;
    for (const mesh of meshes) {
      if (['door_timber','timber_frame'].includes(mesh.material.name)) continue;
      const {index,attributes}=mesh.geometry;
      const point=i=>new Vector3().fromBufferAttribute(attributes.position,index.getX(i)).applyMatrix4(mesh.matrixWorld);
      for (let j=0;j<index.count;j+=3) {
        const vertices=[point(j),point(j+1),point(j+2)];
        for (let edge=0;edge<3;edge++) {
          const a=vertices[edge], b=vertices[(edge+1)%3];
          const dx=b.x-a.x;
          for (let i=1;i<stations.length;i++) {
            const [x0,y0]=stations[i-1], [x1,y1]=stations[i];
            const lo=Math.max(x0,-width+.00001,Math.min(a.x,b.x));
            const hi=Math.min(x1,width-.00001,Math.max(a.x,b.x));
            if (lo>hi) continue;
            for (const x of [lo,hi]) {
              const y=dx===0?Math.min(a.y,b.y):a.y+(b.y-a.y)*(x-a.x)/dx;
              const residual=y-(y0+(y1-y0)*(x-x0)/(x1-x0));
              minArchResidualM=Math.min(minArchResidualM,residual);
              assert(residual>=-.00003,'Intrusion into the protected vault');
              checkedEdges++;
            }
          }
        }
      }
    }
    return {vaultRays,sideRays,studRays,maxVaultErrorM,narrowestSampleM:narrowestM,studGapM:2*closestStudX,
      checkedEdges,minArchResidualM,leaves:found.size,crownM:up(0,0),tunnelM:2*half};
  }
  if (id==='wall' || id==='north') {
    const [,pivot]=specs[id];
    const flank=footprints.find(p=>p.id==='city-wall' && (p.z>-24)===(id==='wall'));
    let min=Infinity,max=-Infinity;
    eachPoint(({x,z})=>{
      assert(Math.abs(x+pivot[0]-flank.x)<=flank.halfWidth+.00001 &&
        Math.abs(z+pivot[2]-flank.z)<=flank.halfDepth+.00001);
      min=Math.min(min,z+pivot[2]); max=Math.max(max,z+pivot[2]);
    });
    const joint=cityGate.z+(id==='north'?-1:1)*specs.gate[3][0]/2;
    near(min,id==='north'?-51:joint);
    near(max,id==='north'?joint:-13);
    return {retainedFlankM:[min,max],jointAtGateZ:joint};
  }
  if (id==='gateway') {
    const gap=hit([0,.05,0],[1,0,0])+hit([0,.05,0],[-1,0,0]);
    near(gap,5.26);
    near(up(0,0),4.44);
    const bases = footprints.filter(f=>['ceremonial-gate-column','ceremonial-gate-brace'].includes(f.id));
    assert.equal(bases.length,12);
    for (const base of bases) {
      const x=24-base.z,z=base.x-386;
      for (const s of [-1,1]) {
        near(hit([x,.05,z],[s,0,0]),base.halfDepth);
        near(hit([x,.05,z],[0,0,s]),base.halfWidth);
      }
    }
    return {clearWidthM:gap,clearHeightM:up(0,0),verifiedPlinths:bases.length};
  }
  if (['island','outlook'].includes(id)) {
    const [,pivot] = specs[id];
    const posts=footprints.filter(p=>p.id===id+'-pavilion-post');
    const roof=footprints.find(p=>p.id===id+'-pavilion-canopy');
    assert.equal(posts.length,4);
    const canopy=roof.minY-pivot[1];
    near(up(0,0),canopy);
    eachPoint(({x,y,z})=>{
      if (y<canopy-.00001) assert(posts.some(p=>Math.abs(x+pivot[0]-p.x)<=p.halfWidth+.00001 &&
        Math.abs(z+pivot[2]-p.z)<=p.halfDepth+.00001),'Member outside post footprint');
    });
    const clearXZ=posts.map(p=>{
      const x=p.x-pivot[0],z=p.z-pivot[2];
      const width=hit([0,.02,z],[Math.sign(x),0,0]);
      const depth=hit([x,.02,0],[0,0,Math.sign(z)]);
      near(width,Math.abs(x)-p.halfWidth);
      near(depth,Math.abs(z)-p.halfDepth);
      return [width*2,depth*2];
    });
    return {postCount:posts.length,clearXZ,canopyM:canopy};
  }
  const [asset,pivot]=specs[id];
  const ref={palace:'garden-palace-central',wing:'garden-palace-wing',south:'garden-palace-south-gate'};
  const body=footprints.find(p=>p.id===(ref[id]??asset));
  near(body.x,pivot[0]); near(body.z,pivot[2]);
  let lowVertices=0;
  eachPoint(({x,y,z})=>{
    if (y>2.1) return;
    assert(Math.abs(x)<=body.halfWidth+.00001 && Math.abs(z)<=body.halfDepth+.00001,'Low projection outside collider');
    lowVertices++;
  });
  assert(lowVertices>0);
  return {exteriorOnly:body.id,lowVertices,footprintM:[2*body.halfWidth,2*body.halfDepth]};
}

const receipts=[];
for (const [id,[assetId,pivot,yaw,size]] of Object.entries(specs)) {
  for (const level of production ? [0,1,2] : [0]) {
    const label = production ? id+'-lod'+level : id;
    const source=JSON.parse(await readFile(join(folder,label,'authoring.json')));
    const bytes=await readFile(join(folder,source.glb));
    assert.equal(hash(bytes),source.glbSha256);
    assert.equal(hash(await readFile(join(folder,source.editable))),source.blendSha256);
    for (const [map,digest] of Object.entries(source.maps)) assert.equal(hash(await readFile(join(folder,label,'textures',map))),digest);
    const spec=structuredClone(baseline.assetClasses.find(a=>a.id===assetId));
    const checks=spec.machineClearanceChecks;
    checks.maxLocalSizeM=size;
    const protect=(label,min,max)=>(checks.protectedBoxesM??=[]).push({label,min,max});
    if (id==='gateway') protect('entire central passage',[-2.63,0,-2],[2.63,4.44,2]);
    if (id==='timber') protect('unoccupied centre of river',[-4.5,-1.6,-7],[4.5,2.44,7]);
    if (id==='gate') protect('full spring including door studs',[-2.61,0,-3.6],[2.61,2.8,3.6]);
    if (id==='island'||id==='outlook') {
      const [a,b,h]=id==='island'?[2.178,1.684,2.855]:[3.894,2.868,3.655];
      protect('approach',[-a,0,-6],[a,h,6]);
      protect('side passage',[-7,0,-b],[7,h,b]);
    }
    const report=await verifyQingmingAsset(bytes,{assetId,inventory:{assetClasses:[spec]},boundsToleranceM:.002});
    assert.equal(report.meshCount,spec.requiredMaterialSlots.length);
    const loader=new GLTFLoader();
    loader.register(()=>({name:'OfflineSampleMaps',loadTexture:()=>Promise.resolve(new Texture())}));
    const {scene,parser}=await loader.parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),'');
    const root=scene.children[0].userData;
    if (production) {
      assert.equal(root.variantId,id);
      assert.equal(root.lod,level);
      assert.equal(source.variantId,id);
      assert.equal(source.lod,level);
      const def = landmarks.find(e=>e.id===id);
      assert.deepEqual(report.materials.toSorted(),def.roles.toSorted());
      assert(report.triangles <= spec.proposedTriangleBudget['lod'+level]);
      assert.equal(hash(await readFile(def.files[level])),report.sha256);
      assert.equal(hash(await readFile('blender/worlds/qingming-riverside/landmarks/'+label+'.blend')),source.blendSha256);
      if (id==='gate') for (const sign of [-1,1]) near(report.boundsM[sign<0?'min':'max'][0],sign*7.25);
    } else assert.equal(root.sampleId,id);
    root.worldPivotMetres.forEach((n,i)=>near(n,pivot[i]));
    near(root.worldYaw,yaw);
    const roles=parser.json.materials.map(m=>{
      const p=m.pbrMetallicRoughness;
      assert.equal(p.metallicFactor,0);
      const images=[p.baseColorTexture,m.normalTexture,p.metallicRoughnessTexture].map(t=>parser.json.textures[t.index].source);
      return {role:m.name,images,normalScale:m.normalTexture.scale};
    });
    const geometry=checkGeometry(id,scene);
    const result=await khronos.validateBytes(new Uint8Array(bytes),{uri:id+'.glb'});
    const issues=result.issues;
    console.log(label,report.triangles,report.bytes,issues.numErrors,issues.numWarnings);
    assert(!issues.numErrors && !issues.numWarnings,JSON.stringify(issues.messages.slice(0,3)));
    const decoded=report.images.reduce((s,i)=>s+4*i.width*i.height,0);
    receipts.push({source,...report,roles,geometry,decodedRGBA8Bytes:decoded,mipEstimateBytes:Math.ceil(decoded*4/3),
      ...(production ? {limits:checks} : {sampleLimits:checks}),budget:spec.proposedTriangleBudget,instances:spec.expectedInitialInstanceCount,
      khronos:{version:result.validatorVersion,...issues}});
  }
}
await writeFile(join(folder,'validation.json'),JSON.stringify(receipts,null,2)+'\n');
