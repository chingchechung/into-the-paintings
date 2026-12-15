import test from 'node:test';
import assert from 'node:assert/strict';
import {Group,Scene,Vector3} from 'three';
import {PLAYER} from '../src/player-config.js';
import {createRiversideArchitecture} from '../src/worlds/qingming-riverside/architecture-prototype.js';
import {createRainbowBridge,deckHeight} from '../src/worlds/qingming-riverside/bridge-prototype.js';
import {createRiversideLandscape} from '../src/worlds/qingming-riverside/landscape-prototype.js';
import {createHandscrollWalkingSurface,routePoints} from '../src/worlds/qingming-riverside/handscroll-layout.js';
import {createRiverPrototype,prototypeBoatPoses} from '../src/worlds/qingming-riverside/river-prototype.js';
import {createMarketScene,marketSupport} from '../src/worlds/qingming-riverside/market-scene.js';
import {marketLayout} from '../src/worlds/qingming-riverside/market-layout.js';
import {createVillageLibrary} from '../src/worlds/qingming-riverside/village-craft.js';
import {marketViews} from './market-probes.mjs';

const architecture=createRiversideArchitecture(),bridge=createRainbowBridge(architecture.createMarketStalls);
const landscape=createRiversideLandscape(new Scene(),{width:172});
const obs=[...bridge.footprints,...architecture.footprints,...landscape.footprints];
function fixture(density){
  const river=createRiverPrototype(),cell={group:new Group()},library=createVillageLibrary();
  const market=createMarketScene({cell,library,boats:river.boats,architecture,bridge,firstId:96,density});
  const surface=createHandscrollWalkingSurface({architecture,bridge,landscape,reaches:[market]});
  return {market,river,cell,library,surface};
}

// Body-level SAT. Overhead cloth stays above walking clearance.
function overlap(a,b){
 const dx=a.x-b.x,dz=a.z-b.z;
 const axes=o=>[[Math.cos(o.yaw),-Math.sin(o.yaw)],[Math.sin(o.yaw),Math.cos(o.yaw)]];
 if(a.radius&&b.radius)return a.radius+b.radius>Math.hypot(dx,dz);
 if(b.radius)return overlap(b,a);
 if(a.radius)return Math.hypot(...axes(b).map(([x,z],i)=>Math.max(0,Math.abs(x*dx+z*dz)-(i?b.halfDepth:b.halfWidth))))<a.radius;
 const project=(o,x,z)=>axes(o).reduce((n,[c,s],i)=>n+(i?o.halfDepth:o.halfWidth)*Math.abs(x*c+z*s),0);
 return [...axes(a),...axes(b)].every(([x,z])=>Math.abs(dx*x+dz*z)<project(a,x,z)+project(b,x,z));
}
// Expand the four existing mover paths around the outside of the turns.
const lanes=[[-30.6,-5.6,18.8,1.68],[5.6,22.1,19.6,1.9],[-31,-5.6,-16.5,.72],[5.6,30,-16.9,.95]].map(([lo,hi,z,r])=>({id:'track',x:(lo+hi)/2,z,yaw:0,halfWidth:(hi-lo)/2+.33,halfDepth:r+.33}));
const vendors=[[-12,24.4],[7.5,25],[-6.4,27.3],[12.2,28.3],[25,24.4],[-9,-22.75],[8,-20.25],[-17,-18.2],[21,-18.8]].map(([x,z])=>({x,z,id:'vendor',radius:.31}));
const checks=[...obs.filter(o=>!o.id.startsWith('stall-canopy')),...lanes,...vendors,{x:0,z:0,yaw:0,halfWidth:1.8,halfDepth:21,id:'clear'},{x:0,z:-24,yaw:0,halfWidth:55,halfDepth:.68,id:'route'},{x:0,z:24,yaw:0,halfWidth:51,halfDepth:.68,id:'route'}];

test('the smaller trial holds the exact common poses, stock and colors',()=>{
  const a=marketLayout('A'),b=marketLayout('B');
  assert.deepEqual(a.items,b.items);
  assert(a.actors.length*1.8<b.actors.length);
  for(const row of a.actors)assert.deepEqual({...b.actors[row.serial],id:row.id},row);
  assert.equal(new Set(b.actors.map(row=>row.id)).size,b.actors.length);
  assert.equal(b.actors.filter(a=>a.kind==='semi').length,12);
  assert(b.actors.every(a=>a.id>=96));
});

test('the full market keeps separate fixed bodies, existing track margins and a 3.6 m aisle',()=>{
  const {market}=fixture('B');
  const f=market.footprints;
  assert.equal(market.state().counters,27);
  for(const [i,a] of f.entries()){
    for(const b of [...checks,...f.slice(0,i)])assert(!overlap(a,b),a.id+' / '+b.id);
  }
});

for(const density of ['A','B'])test(density+' retains the walking lanes, both dock axes, Q01 and grounded cameras',()=>{
  const {surface}=fixture(density);
  const road=routePoints.filter(([x])=>x>=-86&&x<=93);
  road.push([102,-24]); // start the return beyond the X 93–99 seam
  for(const path of [road, ...[-1.42,0,1.42].map(x=>[[x,24],[x,-24]]),
    [[17.4,15.6],[17.4,9.74]],[[-18.9,-14.3],[-18.9,-9.74]],[[-21.15,18.5],[-19.4,18.5]]]){
    for(const steps of [path,[...path].reverse()]){
      let [x,z]=steps[0];
      assert.notEqual(surface.place(x,z),null);
      for(const [u,v] of steps.slice(1)){
        const [a,,b]=surface.move(x,z,u-x,v-z);
        assert(Math.hypot(a-u,b-v)<1e-5,JSON.stringify([a,b,u,v]));
        x=u;z=v;
      }
    }
  }
  // Preserve the original diagonal and a short key-down stagger on each quay.
  for(const side of [-1,1])for(const delay of [0,2,6,10]){
    let x=8.8*side,z=-15*side;
    assert(surface.place(x,z));
    for(let i=0;i<32;i++){
      [x,,z]=surface.move(x,z,i>=delay?.075*side:0,.075*side);
      if(surface.state(x,z).lastRejection)break;
    }
    assert.equal(surface.state(x,z).lastRejection,'edge-clearance');
    assert(Math.abs(z+side*(13+PLAYER.radius))<.15);
  }
  for(const [name,x,z] of marketViews)if(x!==undefined)assert.notEqual(surface.place(x,z),null,name);
  for(const [x,z] of [[-22.6,23.4],[-3.75,.55],[3.75,1.9]])assert.notEqual(surface.place(x,z),null);
});

test('the 3D feet follow the deck profile and every bridge pose clears the aisle and counters',()=>{
  const {cell}=fixture('B');
  const {actors}=marketLayout('B');
  const ids=new Set();
  cell.group.traverse(mesh=>{
    const points=mesh.geometry?.attributes.position;
    for(const {first,end,row} of mesh.userData.marketSpans??[]){
      if(row.role!=='bridge')continue;
      const a=actors[row.id-96];
      for(let i=first;i<end;i++){
        const x=points.getX(i),z=points.getZ(i),height=points.getY(i)-deckHeight(z);
        assert(Math.abs(x)>=1.8&&Math.abs(x)<4.14,a.look);
        assert(height>=-.001,a.look+' under deck');
        if(height<.005)ids.add(row.id);
        if(height>.8675&&height<.9725)for(const o of bridge.footprints){
          if(o.id==='counter-top')assert(Math.abs(x-o.x)>=o.halfWidth||Math.abs(z-o.z)>=o.halfDepth,a.look);
        }
      }
    }
  });
  assert.equal(ids.size,actors.filter(a=>a.zone==='bridge').length);
});

test('both craft carry fitted market meshes through two turns inside their existing envelopes',()=>{
  const {river}=fixture('B');
  for(const [index,boat] of river.boats.entries()){
    const cargo=!index,zone=cargo?'cargo':'skiff',height=marketSupport(zone);
    const crew=boat.getObjectByName('market-people-'+zone);
    const goods=boat.getObjectByName('market-goods-'+zone);
    assert(crew&&goods);
    for(const mesh of [crew,goods]){
      const p=mesh.geometry.attributes.position;
      assert(mesh.layers.isEnabled(2));
      for(let i=0;i<p.count;i++){
        assert(Math.abs(p.getX(i))<(cargo?7.48:3.55));
        assert(Math.abs(p.getZ(i))<(cargo?2.61:1.58));
        assert(p.getY(i)<(cargo?3.03:2.23));
        if(mesh===crew)assert(p.getY(i)>height(p.getX(i))-.001);
      }
    }
    for(const t of [0,81,87,169,221,229,292]){
      river.update(t);
      const pose=prototypeBoatPoses(t)[index];
      assert(Math.hypot(boat.position.x-pose.x,boat.position.z-pose.z)<1e-5);
      for(const mesh of [crew,goods]){
        const v=new Vector3(.32,.55,.12);
        assert(boat.worldToLocal(mesh.localToWorld(v.clone())).distanceTo(v)<1e-6);
      }
    }
  }
});

test('local market batches remain stable during head updates and share teardown',()=>{
  const {library,market,cell,river}=fixture('B');
  const meshes=[],samples=[];
  for(const root of [cell.group,...river.boats])root.traverse(m=>{
    if(!m.parent?.name.startsWith('R2b · '))return;
    meshes.push(m);
    const shape=m.isInstancedMesh?m:m.geometry;
    shape.computeBoundingSphere();
    assert(shape.boundingSphere.radius<16,m.name);
    if(m.isInstancedMesh)samples.push([m,m.instanceMatrix.array.slice()]);
  });
  assert.equal(meshes.length,market.state().batches);
  assert.equal(new Set(meshes.map(m=>m.material)).size,2);
  for(const t of [1,2,8,9.3])market.update(t);
  assert(samples.length&&samples.every(([m,old])=>m.instanceMatrix.array.some((x,i)=>x!==old[i])));
  library.dispose();
  assert(meshes.every(m=>!m.parent));
});
