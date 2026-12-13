import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { join, resolve } from 'node:path';
import { DoubleSide, Raycaster, Texture, Vector3 } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { verifyQingmingAsset } from './verify-qingming-asset.mjs';
import { specs } from './landmark-profile.mjs';
import { cityGate, createCityReach } from '../../src/worlds/qingming-riverside/handscroll-city.js';
import { createEastReach } from '../../src/worlds/qingming-riverside/handscroll-east.js';
import { groundY } from '../../src/worlds/qingming-riverside/landscape-prototype.js';
import { timberHeight, flatBank } from '../../src/worlds/qingming-riverside/handscroll-layout.js';

const [folder, validator] = process.argv.slice(2);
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
    for (const z of series(-21,21,840)) for (const x of [-4.1,-3.9,-2,0,2,3.9,4.1]) {
      const residual = 5-hit([x,5,z],[0,-1,0],surfaces)-(timberHeight(z)-flatBank);
      assert(residual>=-.01201 && residual<.00001, `Deck residual ${residual} at ${x}/${z}`);
      maxDeviationM = Math.max(maxDeviationM,Math.abs(residual));
      deckRays++;
    }
    eachPoint(({x},role)=>{ if (role==='rail_timber') minRailX=Math.min(minRailX,Math.abs(x)); });
    const rail = footprints.find(p=>p.id==='timber-side-railing' && p.x>320);
    near(minRailX,rail.x-rail.halfWidth-320);
    let minSoffitM=Infinity;
    for (const z of series(-7,7,28)) for (const x of [-4.45,-3,0,3,4.45]) {
      const soffit=hit([x,-flatBank,z],[0,1,0]);
      near(soffit,3.64);
      minSoffitM=Math.min(minSoffitM,soffit);
    }
    return {deckRays,maxDeviationM,minRailX,minSoffitM,soffitRays:145};
  }
  if (id==='gate') {
    const width=cityGate.openingWidth/2, half=cityGate.depth/2;
    const stations=series(0,Math.PI,20).map(t=>[-width*Math.cos(t),
      cityGate.springY-cityGate.floorY+Math.sin(t)*(cityGate.crownY-cityGate.springY)]);
    const leaves=footprints.filter(p=>p.id==='city-gate-open-leaf');
    assert.equal(leaves.length,2);
    let vaultRays=0, sideRays=0, maxVaultErrorM=0, narrowestM=Infinity;
    // Start just above the spring outside the two leaf strips to inspect the entire vault.
    for (const z of series(-half+.0001,half-.0001,32)) {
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
      for (const y of [.11,.54,1.1,1.66,2.33,2.76]) {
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
    return {vaultRays,sideRays,maxVaultErrorM,narrowestSampleM:narrowestM,studGapM:2*closestStudX,
      checkedEdges,minArchResidualM,leaves:found.size,crownM:up(0,0),tunnelM:2*half};
  }
  if (id==='wall') {
    const [,pivot]=specs.wall;
    const flank=footprints.find(p=>p.id==='city-wall' && p.z>-24);
    eachPoint(({x,z})=>assert(Math.abs(x+pivot[0]-flank.x)<=flank.halfWidth+.00001 &&
      Math.abs(z+pivot[2]-flank.z)<=flank.halfDepth+.00001));
    return {retainedFlankM:[-16.75,-13],jointAtGateZ:-16.75};
  }
  if (id==='gateway') {
    const gap=hit([0,.05,0],[1,0,0])+hit([0,.05,0],[-1,0,0]);
    near(gap,5.26);
    near(up(0,0),4.44);
    return {clearWidthM:gap,clearHeightM:up(0,0)};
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
  const body=footprints.find(p=>p.id===(id==='palace'?'garden-palace-central':asset));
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
  const source=JSON.parse(await readFile(join(folder,id,'authoring.json')));
  const bytes=await readFile(join(folder,source.glb));
  assert.equal(hash(bytes),source.glbSha256);
  assert.equal(hash(await readFile(join(folder,source.editable))),source.blendSha256);
  for (const [map,digest] of Object.entries(source.maps)) assert.equal(hash(await readFile(join(folder,id,'textures',map))),digest);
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
  assert.equal(root.sampleId,id);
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
  console.log(id,report.triangles,report.bytes,report.sizeM,geometry,issues.numErrors,issues.numWarnings);
  assert(!issues.numErrors && !issues.numWarnings,JSON.stringify(issues.messages.slice(0,3)));
  const decoded=report.images.reduce((s,i)=>s+4*i.width*i.height,0);
  receipts.push({source,...report,roles,geometry,decodedRGBA8Bytes:decoded,mipEstimateBytes:Math.ceil(decoded*4/3),
    sampleLimits:checks,budget:spec.proposedTriangleBudget,instances:spec.expectedInitialInstanceCount,
    khronos:{version:result.validatorVersion,...issues}});
}
await writeFile(join(folder,'validation.json'),JSON.stringify(receipts,null,2)+'\n');
