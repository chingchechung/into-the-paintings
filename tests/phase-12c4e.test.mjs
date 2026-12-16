import test from 'node:test';
import assert from 'node:assert/strict';
import {artworkX,locate} from '../src/worlds/qingming-riverside/handscroll-mapping.js';
import {overlap} from './footprint-overlap.mjs';
import {regionalTracks} from '../src/worlds/qingming-riverside/handscroll-layout.js';
import {createCityReach} from '../src/worlds/qingming-riverside/handscroll-city.js';
import {createCityScenes} from '../src/worlds/qingming-riverside/city-scenes.js';
import {createRiversideLandscape,groundY} from '../src/worlds/qingming-riverside/landscape-prototype.js';
import {createRiversideArchitecture} from '../src/worlds/qingming-riverside/architecture-prototype.js';
import {createRainbowBridge} from '../src/worlds/qingming-riverside/bridge-prototype.js';
import {createHandscrollWalkingSurface} from '../src/worlds/qingming-riverside/handscroll-layout.js';
import {createVillageLibrary} from '../src/worlds/qingming-riverside/village-craft.js';
import {cityViews} from './city-probes.mjs';
import {cavalryPeriod} from '../src/worlds/qingming-riverside/city-cavalry.js';
import {Matrix4,Scene,Raycaster,Vector3} from 'three';
const reach=createCityReach({groundY}),lib=createVillageLibrary();
const architecture=createRiversideArchitecture(),bridge=createRainbowBridge(architecture.createMarketStalls);
const scene=new Scene(),landscape=createRiversideLandscape(scene,{width:172});
const original=[...reach.footprints,...landscape.footprints,...architecture.footprints];
const first=reach.footprints.length;
const city=createCityScenes(reach,lib,232),added=reach.footprints.slice(first);
const surface=createHandscrollWalkingSurface({architecture,bridge,landscape,reaches:[reach]});

test('R3 IDs follow the 232 accepted regional actors, with two instanced files and no new material',()=>{
  const ids=new Set(),mats=new Set();
  for(const cell of reach.cells)cell.group.traverse(m=>{
    if(!m.name.startsWith('city-')||!m.parent?.name.startsWith('R3 · '))return;
    assert.equal(m.userData.bankSide,-1);
    mats.add(m.material);
    for(const p of m.userData.cityActors??[])ids.add(p.id);
    for(const {row} of m.userData.citySpans??[])ids.add(row.id);
    assert(m.geometry.attributes.position.array.every(Number.isFinite));
  });
  assert.equal(mats.size,2);
  assert.deepEqual([city.static,city.semi,city.dynamic],[140,0,6]);
  assert.deepEqual([city.instances,city.instancedMeshes],[150,13]);
  assert.equal(117+232+city.static+city.dynamic,495);
  assert.deepEqual([...ids].sort((a,b)=>a-b),Array.from({length:146},(_,i)=>232+i));
});

test('the two side paths, inner court, west gallery and public streets walk in both directions at both speeds',()=>{
  for(const [name,x,z] of cityViews)if(x>45)assert(surface.place(x,z),name);
  const paths=[
    [[51,-24],[281,-24]],[[142,-24],[142,-40],[231,-40],[231,-24]],
    [[231,-40],[243,-40],[243,-44]],
    [[67,-24],[67,-57],[70,-62],[70,-71],[70,-56],[61.6,-57.3]],
    [[231,-24],[231,-40],[233,-40],[233,-55],[244,-56],[244,-69],[237,-69]],
    [[233,-55],[231.9,-57],[231.9,-75]],
    [[244,-65],[245,-70],[252,-70.94],[254,-71]],
  ];
  for(const path of paths)for(const steps of [path,path.toReversed()])for(const speed of [3.8,5.7]){
    let [x,z]=steps[0];
    assert(surface.place(x,z));
    for(const [u,v] of steps.slice(1)){
      const n=Math.ceil(Math.hypot(u-x,v-z)/speed*60),dx=(u-x)/n,dz=(v-z)/n;
      for(let i=0;i<n;i++){
        const [a,y,b]=surface.move(x,z,dx,dz);
        assert(Math.hypot(a-x-dx,b-z-dz)<1e-6&&Math.abs(y-2.86)<1e-6,[x,z,u,v].join());
        x=a;z=b;
      }
    }
  }
  for(const [x,z] of [[237,-74],[233,-80],[70,-76],[60,-51.21],[110,-32],[231,-51.3],[245,-74]])
    assert.equal(surface.place(x,z),null,[x,z].join());
});
test('bodies, wagons and goods clear each other, original buildings and both traffic tracks',()=>{
  const tracks=regionalTracks.filter(t=>t.region==='R3').map(t=>({
    id:'moving',x:(t.max+t.min)/2,z:t.center,halfWidth:(t.max-t.min)/2+.33,halfDepth:t.radius+.33,yaw:0}));
  assert.equal(tracks.length,2);
  // Construction joints such as adjoining walls, stair nosings and rail posts
  // meet. Every placed person or object must clear those same structures.
  const joint=o=>/-(fence|wall|leaf|rim|column|door|rail|dais|screen|pavilion|hall|forehall|wing|steps|stair)$/.test(o.id);
  for(const [i,a] of added.entries())for(const b of [...original,...tracks,...added.slice(0,i)]){
    if(joint(a)&&joint(b)&&added.includes(b))continue;
    assert(!overlap(a,b),a.id+' '+a.x+' vs '+b.id+' '+b.x);
  }
});
test('the two R3 projection branches stay continuous at the old edge and inside the new bounds',()=>{
  for(const [lo,hi,first,last] of [[55,89,9,10],[229,258,12,14]]){
    for(let x=lo;x<=hi;x+=.5)for(let z=-79;z<=-51;z+=.5){
      const p=locate(x,z),mid=(p.left+p.right)/2;
      assert.equal(p.region,'R3');
      assert(mid>=artworkX(last,0)&&mid<=artworkX(first,1));
      for(const q of [locate(x+.1,z),locate(x,z+.1)])
        assert(Math.abs(p.left-q.left)<.002&&Math.abs(p.right-q.right)<.002);
    }
  }
});
test('the backdrop does not break through the parade floor',()=>{
  scene.add(landscape.group);
  scene.updateMatrixWorld();
  const hills=[];
  scene.traverse(m=>{if(m.geometry?.type==='IcosahedronGeometry'&&!m.isInstancedMesh)hills.push(m);});
  assert(hills.length>=5);
  for(let x=55;x<=89;x++)for(let z=-79;z<=-51;z++){
    const ray=new Raycaster(new Vector3(x,18,z),new Vector3(0,-1,0));
    for(const hit of ray.intersectObjects(hills))assert(hit.point.y<=1.2,[x,z].join());
  }
});
function meshes(name){
  return reach.cells.flatMap(c=>c.group.getObjectByName('R3 · '+name)?.children??[]);
}
const mounted=meshes('riders').filter(m=>m.isInstancedMesh);
const body=mounted.find(m=>m.name==='city-horse-body');
function instance(m,i){
  const pose=new Matrix4();
  m.getMatrixAt(i,pose);
  return pose;
}

test('two trios stay mounted through both bends and the lap seam, clearing spectators and walking lanes',()=>{
  const files=meshes('files').filter(m=>m.isInstancedMesh);
  assert.deepEqual(files.map(m=>m.count).sort((a,b)=>a-b),[11,31]);
  const versions=files.map(m=>m.instanceMatrix.version),stats=lib.stats();
  const riders=mounted.filter(m=>m.userData.cityActors);
  const fixed=added.filter(o=>o.id!=='city-riders-circuit'&&o.z< -50);
  assert.equal(added.filter(o=>o.id==='city-riders-circuit').length,1);
  assert.equal(added.filter(o=>o.id==='city-riders-horse').length,0);
  assert.equal(body.count,6);
  assert.equal(mounted.length,11);
  const start=body.instanceMatrix.array.slice(),hooves=mounted.find(m=>m.name==='city-horse-hoof');
  let previous,prints,planted=0,lifted=0;
  for(let n=0;n<=1200;n++){
    city.updateCavalry(n*cavalryPeriod/1200);
    const positions=[];
    for(let i=0;i<6;i++){
      const a=instance(body,i).elements;
      const p={x:a[12]+.16*a[8],z:a[14]+.16*a[10],yaw:Math.atan2(a[8],a[10]),halfWidth:.52,halfDepth:1.43};
      for(const b of [...fixed,...positions])assert(!overlap(p,b),[n,i,b.id].join());
      const span=Math.abs(a[8])*1.43+Math.abs(a[10])*.52;
      assert(p.x-span>75&&p.x+span<84.5);
      if(previous){
        const q=previous[i];
        assert(Math.hypot(p.x-q.x,p.z-q.z)<.027);
        assert(Math.cos(p.yaw-q.yaw)>.99995);
      }
      if(i>=3){
        assert(Math.abs(positions[i-3].x+p.x-160)<.00002);
        assert(Math.abs(positions[i-3].z+p.z+133)<.00002);
      }
      positions.push(p);
      assert.equal(surface.canStand(a[12],a[14],'drill-ground'),false);
    }
    assert(surface.canStand(70,-66.5,'drill-ground'));
    assert(surface.canStand(85,-66.5,'drill-ground'));
    previous=positions;
    const feet=[];
    for(let i=0;i<24;i++){
      const a=instance(hooves,i).elements;
      assert(a[13]>=1.20999&&a[13]<1.356);
      if(a[13]>1.31)lifted++;
      if(prints&&prints[i][13]<1.210001&&a[13]<1.210001){
        assert(Math.hypot(a[12]-prints[i][12],a[14]-prints[i][14])<.00002);
        planted++;
      }
      feet.push(a);
    }
    prints=feet;
    for(const m of riders)m.userData.cityActors.forEach(({id,kind},i)=>{
      const a=instance(body,id-288).elements,b=instance(m,i).elements;
      assert.equal(kind,'dynamic');
      const offset=.974+(m.name.includes('-head-')?1.03*.93:0);
      assert(Math.abs(a[13]+offset-b[13])<1e-5);
      assert(Math.hypot(a[12]-b[12],a[14]-b[14],a[8]*.93-b[8],a[10]*.93-b[10])<1e-5);
    });
    for(const m of mounted){
      if(!m.geometry.boundingSphere)m.geometry.computeBoundingSphere();
      assert(m.instanceMatrix.array.every(Number.isFinite));
      for(let i=0;i<m.count;i++){
        const bound=m.geometry.boundingSphere.clone().applyMatrix4(instance(m,i));
        assert(bound.center.distanceTo(m.boundingSphere.center)+bound.radius<=m.boundingSphere.radius,m.name);
      }
    }
  }
  assert(planted>15000&&lifted>3000);
  assert(start.every((v,i)=>Math.abs(v-body.instanceMatrix.array[i])<1e-5));
  assert.deepEqual(files.map(m=>m.instanceMatrix.version),versions);
  assert.deepEqual(lib.stats(),stats);
});

test('player clearance follows the mounts, holds the formation on approach and resumes without catch-up',()=>{
  city.updateCavalry(0);
  const player={x:77,z:-68.55};
  assert(surface.place(player.x,player.z));
  const first=body.instanceMatrix.version;
  for(let i=1;i<=90;i++)city.updateCavalry(i/30,player);
  assert(body.instanceMatrix.version>first&&body.instanceMatrix.version<first+90);
  const held=body.instanceMatrix.array.slice(),v=body.instanceMatrix.version;
  city.updateCavalry(3.03,player);
  assert.equal(body.instanceMatrix.version,v);
  assert(surface.place(player.x,player.z));
  city.updateCavalry(3.06,{x:70,z:-68});
  const current=body.instanceMatrix.array;
  const step=Math.hypot(held[12]-current[12],held[14]-current[14]);
  assert(step>.049&&step<.05);
  city.updateCavalry(3.06);
  assert.equal(body.instanceMatrix.version,v+1);
  city.updateCavalry(0);
});

test('shared library releases all new batches once',()=>{
  const disposed=new Set();
  for(const c of reach.cells)c.group.traverse(m=>{
    if(!m.parent?.name.startsWith('R3 · '))return;
    for(const r of [m.geometry,...m.isInstancedMesh?[m]:[]])
      r.addEventListener('dispose',()=>{assert(!disposed.has(r));disposed.add(r);});
  });
  lib.dispose();
  assert.equal(disposed.size,city.geometries+city.instancedMeshes);
  assert.equal(lib.stats().bytes,0);
});
