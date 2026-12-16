import test from 'node:test';
import assert from 'node:assert/strict';
import {createGarden} from '../src/worlds/qingming-riverside/garden-scene.js';
import {deerPosition,browsers,herd} from '../src/worlds/qingming-riverside/garden-deer.js';
import {createEastReach} from '../src/worlds/qingming-riverside/handscroll-east.js';
import {groundY} from '../src/worlds/qingming-riverside/landscape-prototype.js';
import {regionalTracks,createHandscrollWalkingSurface,damHeight,courtHeight,terraceHeight,questionSites} from '../src/worlds/qingming-riverside/handscroll-layout.js';
import {createVillageLibrary} from '../src/worlds/qingming-riverside/village-craft.js';
import {locate} from '../src/worlds/qingming-riverside/handscroll-mapping.js';
import {gardenViews,gardenPaths} from './garden-probes.mjs';
import {overlap} from './footprint-overlap.mjs';

const east=createEastReach({groundY}),lib=createVillageLibrary(),base=east.footprints.slice();
const scene=createGarden(east,lib,492),added=east.footprints.slice(base.length);
const empty={footprints:[]};
const surface=createHandscrollWalkingSurface({architecture:empty,landscape:empty,bridge:empty,reaches:[east]});
const meshes=east.cells.flatMap(c=>c.group.children.filter(g=>g.name.startsWith('R5 · ')).flatMap(g=>g.children));

test('R5 structures and seated groups clear existing solids, traffic and the full 4.2 m route',()=>{
  const fixed=regionalTracks.filter(t=>t.region==='R5').map(t=>({id:'traffic',x:(t.max+t.min)/2,z:t.center,
    halfWidth:(t.max-t.min)/2+.33,halfDepth:t.radius+.33,yaw:0}));
  assert.equal(fixed.length,1);
  fixed.push({id:'road',x:427,z:24,halfWidth:60,halfDepth:2.1,yaw:0});
  for(const [i,a] of added.entries()){
    assert(a.x>367);
    for(const b of [...base.filter(b=>b.minY<3),...fixed,...added.slice(0,i)])
      assert(!overlap(a,b),[a.id,a.x,a.z,b.id,b.x,b.z].join());
  }
});

test('walk the two new branches, galleries, east bank, island, promenade and Q05 both ways at both speeds',()=>{
  for(const [name,x,z] of gardenViews.slice(3))assert(surface.place(x,z),name);
  const [,qx,qz,id]=questionSites[4];
  assert.equal(surface.place(qx,qz,id),terraceHeight(qx));
  assert.deepEqual([surface.supports.length,surface.transitions.length],[40,46]); // no city docks in fixture
  for(const [x,z] of [[385,51],[404,78],[415,47],[424,49],[445,61],[450,106],[427,96],[455,97],[471,81]])
    assert.equal(surface.place(x,z),null,[x,z].join());
  for(const path of Object.values(gardenPaths))for(const route of [path,path.toReversed()])for(const speed of [3.8,5.7]){
    let [x,z]=route[0];
    assert(surface.place(x,z));
    for(const [u,v] of route.slice(1)){
      const n=Math.ceil(30*Math.hypot(u-x,v-z)/speed),dx=(u-x)/n,dz=(v-z)/n;
      for(let i=0;i<n;i++){
        const [a,y,b]=surface.move(x,z,dx,dz);
        assert(Math.hypot(a-x-dx,b-z-dz)<1e-6,[x,z,u,v].join());
        const expected=b>=70?courtHeight(a,b):b>46.99&&b<51&&a>=405&&a<=423?damHeight(a):b<31?terraceHeight(a):1.2;
        assert(Math.abs(y-expected-1.66)<1e-6,[a,b,y,expected].join());
        x=a;z=b;
      }
    }
  }
});

test('the locator stays inside the scroll across both seams and the upper court',()=>{
  for(let x=367.5;x<=487;x+=.5)for(let z=24;z<=105;z+=.5){
    const a=locate(x,z);
    assert.equal(a.region,'R5');
    assert(a.left>=-1e-9&&a.right<=1+1e-9&&a.right>a.left);
    for(const b of [locate(x+.1,z),locate(x,z+.1)])
      assert(Math.max(Math.abs(a.left-b.left),Math.abs(a.right-b.right))<.002);
  }
});

test('articulated deer stay inside the fence, separated from the herd and stop before looping',()=>{
  assert.deepEqual(scene.state.animals,{fixed:7,graze:2,walk:1,birds:6});
  let prev=deerPosition(0,{});
  for(let i=1;i<=2400;i++){
    const p=deerPosition(i/60,{});
    assert(Math.hypot(prev.x-p.x,prev.z-p.z)<.016);
    assert(p.x<393.5&&p.x>376.5&&p.z>42.5&&p.z<59.5);
    for(const [x,z] of [...herd,...browsers])assert(Math.hypot(p.x-x,p.z-z)>2.4);
    if(i>2040)assert(Math.hypot(p.x-prev.x,p.z-prev.z)<1e-6);
    prev=p;
  }
});

test('the walking deer keeps feet planted, joints attached and all parts inside its culling volume',()=>{
  const part=name=>meshes.find(m=>m.name==='r5-deer-'+name);
  const thigh=part('thigh'),leg=part('leg'),hoof=part('hoof'),body=part('body');
  const xyz=(mesh,i,localY=0)=>{
    const a=mesh.instanceMatrix.array,start=16*i;
    return [0,1,2].map(k=>a[start+12+k]+localY*a[start+4+k]);
  };
  const distance=(a,b)=>Math.hypot(...a.map((n,i)=>n-b[i]));
  const last=Array.from({length:4},(_,i)=>xyz(hoof,i+8));
  const lifted=[0,0,0,0],planted=[0,0,0,0];
  for(let i=0;i<=1200;i++){
    scene.update(i/30);
    const p=deerPosition(i/30,{});
    assert(distance(xyz(body,2),[p.x,1.2,p.z])<.015);
    for(let j=0;j<4;j++){
      const k=j+8,foot=xyz(hoof,k);
      assert(distance(xyz(thigh,k,-1),xyz(leg,k))<.0001);
      assert(distance(xyz(leg,k,-1),[foot[0],foot[1]+.077,foot[2]])<.0001);
      assert(foot[1]>=1.19999&&foot[1]<1.31);
      assert(distance(last[j],foot)<.19);
      if(foot[1]>1.28)lifted[j]++;
      if(i>180&&i<810&&distance(last[j],foot)<.0001)planted[j]++;
      last[j]=foot;
    }
    for(const mesh of [thigh,leg,hoof,body,part('neck')]){
      const {center,radius}=mesh.boundingSphere;
      for(let j=0;j<mesh.count;j++)
        assert(distance(xyz(mesh,j),center.toArray())+1.3<radius);
    }
  }
  for(let i=0;i<4;i++)assert(lifted[i]>0&&planted[i]>260);
});

test('unique IDs follow the accepted 609 people and only selected heads and deer tick',()=>{
  const ids=new Set(),materials=new Set();
  for(const mesh of meshes){
    materials.add(mesh.material);
    assert(mesh.geometry.attributes.position.array.every(Number.isFinite));
    for(const {row} of mesh.userData.gardenSpans??[])ids.add(row.id);
  }
  assert.equal(materials.size,2);
  assert.deepEqual([...ids].sort((a,b)=>a-b),Array.from({length:91},(_,i)=>492+i));
  assert.deepEqual([scene.state.static,scene.state.semi],[84,7]);
  const stats=lib.stats(),moving=meshes.filter(m=>m.isInstancedMesh);
  const versions=()=>moving.map(m=>m.instanceMatrix.version);
  const start=versions();
  scene.update(0);scene.update(9);
  const end=versions();
  moving.forEach((m,i)=>{
    assert(m.instanceMatrix.array.every(Number.isFinite));
    assert.equal(end[i]>start[i],m.name.endsWith('-semi')||m.name.startsWith('r5-deer-'));
  });
  scene.update(9);
  for(const cell of east.cells)cell.group.visible=false;
  scene.update(12);
  assert.deepEqual(versions(),end);
  assert.deepEqual(lib.stats(),stats);
});

test('all garden instances, geometries and shared materials are released once',()=>{
  const resources=new Set(),disposed=new Set();
  for(const m of meshes){
    resources.add(m.material);resources.add(m.geometry);
    if(m.isInstancedMesh)resources.add(m);
  }
  for(const r of resources)r.addEventListener('dispose',()=>{assert(!disposed.has(r));disposed.add(r);});
  lib.dispose();
  assert.equal(disposed.size,resources.size);
  assert.equal(lib.stats().bytes,0);
});
