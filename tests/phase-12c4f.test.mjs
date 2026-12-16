import test from 'node:test';
import assert from 'node:assert/strict';
import {createWaterfront} from '../src/worlds/qingming-riverside/waterfront-scene.js';
import {createEastReach} from '../src/worlds/qingming-riverside/handscroll-east.js';
import {groundY} from '../src/worlds/qingming-riverside/landscape-prototype.js';
import {regionalTracks,createHandscrollWalkingSurface,timberHeight,questionSites} from '../src/worlds/qingming-riverside/handscroll-layout.js';
import {createVillageLibrary} from '../src/worlds/qingming-riverside/village-craft.js';
import {locate} from '../src/worlds/qingming-riverside/handscroll-mapping.js';
import {waterfrontViews} from './waterfront-probes.mjs';
import {overlap} from './footprint-overlap.mjs';

const east=createEastReach({groundY}),lib=createVillageLibrary(),base=east.footprints.slice();
const scene=createWaterfront(east,lib,378),added=east.footprints.slice(base.length);
const empty={footprints:[]};
const surface=createHandscrollWalkingSurface({architecture:empty,landscape:empty,bridge:empty,reaches:[east]});
const meshes=east.cells[0].group.children.filter(c=>c.name.startsWith('R4 · ')).flatMap(c=>c.children);

test('R4 fits between the two seams, clearing existing solids, traffic and the 4.4 m main route',()=>{
  const fixed=regionalTracks.filter(t=>t.region==='R4').map(t=>({id:'traffic',x:(t.max+t.min)/2,z:t.center,
    halfWidth:(t.max-t.min)/2+.33,halfDepth:t.radius+.33,yaw:0}));
  assert.equal(fixed.length,2);
  for(const [x,z,w,d] of [[296,-24,48,4.4],[320,0,4.4,48],[343.5,24,47,4.4]])
    fixed.push({id:'road',x,z,halfWidth:w/2,halfDepth:d/2,yaw:0});
  for(const [i,a] of added.entries()){
    assert(a.x>272&&a.x<367);
    for(const b of [...base,...fixed,...added.slice(0,i)])
      assert(!overlap(a,b),[a.id,a.x,a.z,b.id,b.x,b.z].join());
  }
});

test('bridge width, Q04, low crossing, dock and shoreline are walkable in both directions and both paces',()=>{
  for(const [n,x,z] of waterfrontViews.slice(1))assert(surface.place(x,z),n);
  const [,x4,z4,id4]=questionSites[3];
  assert.equal(surface.place(x4,z4,id4),1.2);
  for(const [x,z] of [[302.6,-35],[308,-35],[332,15],[351,15],[327.4,12.9],[335,-12],[346,30],[357.9,12],[300,9.4]])
    assert.equal(surface.place(x,z),null,[x,z].join());
  const paths=[
    [[270,-24],[320,-24],[320,24],[369,24]],[[330,24],[330,25]],
    [[300,24],[300,10.7]],[[303,-24],[303,-29.42]],[[313,-24],[313,-14]],
    [[326.28,24],[326.28,13.62]],[[352.83,24],[352.83,19.52]],
    [[359.68,24],[359.68,19.14],[361.87,16.51],[361.87,13.65]],
    ...[318.2,321.8].map(x=>[[x,-23],[x,23]]),
  ];
  for(const path of paths)for(const route of [path,path.toReversed()])for(const speed of [3.8,5.7]){
    let [x,z]=route[0];
    assert(surface.place(x,z));
    for(const [u,v] of route.slice(1)){
      const n=Math.ceil(30*Math.hypot(u-x,v-z)/speed),dx=(u-x)/n,dz=(v-z)/n;
      for(let i=0;i<n;i++){
        const [a,y,b]=surface.move(x,z,dx,dz);
        assert(Math.hypot(a-x-dx,b-z-dz)<1e-6,[x,z,u,v].join());
        const expected=(Math.abs(a-320)<4.5?timberHeight(b):1.2)+1.66;
        assert(Math.abs(y-expected)<1e-6);
        x=a;z=b;
      }
    }
  }
});

test('the wide frame remains continuous across the city and garden seams, both approaches and the dock',()=>{
  for(let x=270;x<=369;x+=.25)for(let z=-39;z<=39;z+=.5){
    const a=locate(x,z);
    if(x>272&&x<367)assert.equal(a.region,'R4');
    for(const b of [locate(x+.1,z),locate(x,z+.1)])
      assert(Math.max(Math.abs(a.left-b.left),Math.abs(a.right-b.right))<.002);
  }
});

test('unique R4 IDs follow the accepted 495 people and only selected heads tick',()=>{
  const people=new Map(),materials=new Set();
  for(const mesh of meshes){
    materials.add(mesh.material);
    assert(mesh.geometry.attributes.position.array.every(Number.isFinite));
    for(const {row} of mesh.userData.waterfrontSpans??[])people.set(row.id,row);
  }
  assert.equal(materials.size,2);
  assert.equal(people.size,scene.state.static+scene.state.semi);
  assert.deepEqual([...people.keys()].sort((a,b)=>a-b),Array.from({length:114},(_,i)=>378+i));
  assert.equal([...people.values()].filter(p=>p.kind==='semi').length,6);
  assert.equal(scene.state.sectors.deck.people,18);
  const stats=lib.stats(),moving=meshes.filter(m=>m.isInstancedMesh);
  const versions=()=>moving.map(m=>m.instanceMatrix.version);
  const start=versions();
  scene.update(0);scene.update(1);
  const end=versions();
  moving.forEach((m,i)=>assert.equal(end[i]>start[i],m.name.endsWith('-semi')));
  scene.update(1);
  east.cells[0].group.visible=false;
  scene.update(2);
  assert.deepEqual(versions(),end);
  assert.deepEqual(lib.stats(),stats);
});

test('all waterfront instances, geometries and the shared materials are released once',()=>{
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
