import assert from 'node:assert/strict';
import { createHandscrollCells } from '../src/worlds/qingming-riverside/handscroll-cells.js';
import test from 'node:test';
import { structures } from '../src/worlds/qingming-riverside/architecture-catalog.js';
import { createHandscrollWalkingSurface, regionalTracks } from '../src/worlds/qingming-riverside/handscroll-layout.js';
import { artworkX, locate } from '../src/worlds/qingming-riverside/handscroll-mapping.js';
import { deckY, riverCraft, riversideLayout } from '../src/worlds/qingming-riverside/riverside-layout.js';
import { prototypeBoatClearance } from '../src/worlds/qingming-riverside/river-prototype.js';
import {createWestReach} from '../src/worlds/qingming-riverside/handscroll-west.js';
import {groundY} from '../src/worlds/qingming-riverside/landscape-prototype.js';
// Oriented rectangle SAT and circle distances test the actual authored
// bodies. Player-radius padding may intentionally overlap around a group.
const reach=createWestReach({groundY});
const obs=reach.footprints.filter(o=>o.x>=-152&&o.x< -52);
function overlap(a,b){
 const dx=a.x-b.x,dz=a.z-b.z;
 const axes=o=>[[Math.cos(o.yaw),-Math.sin(o.yaw)],[Math.sin(o.yaw),Math.cos(o.yaw)]];
 if(a.radius&&b.radius)return a.radius+b.radius>Math.hypot(dx,dz);
 if(b.radius)return overlap(b,a);
 if(a.radius)return Math.hypot(...axes(b).map(([x,z],i)=>Math.max(0,Math.abs(x*dx+z*dz)-(i?b.halfDepth:b.halfWidth))))<a.radius;
 const project=(o,x,z)=>axes(o).reduce((n,[c,s],i)=>n+(i?o.halfDepth:o.halfWidth)*Math.abs(x*c+z*s),0);
 return [...axes(a),...axes(b)].every(([x,z])=>Math.abs(dx*x+dz*z)<project(a,x,z)+project(b,x,z));
}

const blank={footprints:[],dockSupports:[]};
const surface=createHandscrollWalkingSurface({bridge:blank,landscape:blank,architecture:blank,reaches:[reach]});
const {actors,items}=riversideLayout(48);

test('the approved moving roster, R1, all R2a buildings and both banks remain accounted for',()=>{
  assert.equal(regionalTracks.reduce((n,t)=>n+t.count,40),117);
  assert.equal(regionalTracks.find(t=>t.region==='R2a').count,16);
  const original=reach.rural.state();
  assert.deepEqual([original.semi,original.static],[17,31]);
  assert.deepEqual([reach.riverside.state().semi,reach.riverside.state().static],[10,38]);
  assert.equal(new Set(actors.map(a=>a.id)).size,48);
  const approved=structures.filter(b=>b.region==='R2a');
  assert.equal(approved.length,8);
  for(const b of approved){
    assert.deepEqual(reach.landmarks.find(m=>m.id===b.id).position,b.pivot);
  }
  for(const {x,z} of [...actors,...items])assert.equal(locate(x,z).region,'R2a');
  for(const [tile,x,z] of [[5,-113,10.5],[6,-86.4,31],[7,-72.5,24]]){
    const q=locate(x,z),center=(q.left+q.right)/2;
    assert(center>=artworkX(tile,0)&&center<=artworkX(tile,1));
  }
});

test('riverbank solids avoid each other, the retained houses, quay blocks and moving track',()=>{
  const additions=obs.filter(o=>o.id.startsWith('bank-'));
  assert(additions.length>50);
  for(const a of additions){
    assert.equal(surface.place(a.x,a.z),null,a.id);
    for(const b of obs)if(a!==b)assert(!overlap(a,b),a.id+' / '+b.id);
    // A conservative strip includes both rounded ends of the track.
    assert(!overlap(a,{x:-115,z:18.6,halfWidth:22.34,halfDepth:1.23,yaw:0}),a.id);
    assert(!overlap(a,{x:-102,z:24,halfWidth:50,halfDepth:2.5,yaw:0}),a.id);
  }
});

test('main road, both sides of road, full landing center and R1 teaching approach stay grounded',()=>{
  for(const [a,b] of [
    [[-164,24],[-47,24]], [[-150,22.04],[-53,22.04]], [[-150,25.96],[-53,25.96]],
    [[-113,24],[-113,8.4]], [[-113.55,24],[-113.55,8.4]], [[-112.45,24],[-112.45,8.4]],
    [[-192,24],[-192,25.6]],
  ]){
    for(const [[x,z],[tx,tz]] of [[a,b],[b,a]]){
      assert.equal(surface.place(x,z),1.2);
      const [u,y,v]=surface.move(x,z,tx-x,tz-z);
      assert(Math.hypot(tx-u,tz-v)<1e-6,JSON.stringify({x,z,u,v}));
      assert.equal(y,2.86);
      assert.equal(surface.state(u,v).lastRejection,null);
    }
  }
  surface.place(-113,10);
  const [,,edge]=surface.move(-113,10,0,-5);
  assert(edge>=8.32&&edge<8.43);
  for(const b of riverCraft)assert.equal(surface.place(b.x,b.z),null);
});

test('stationary hulls and raft clear the entire swept cargo turn and the walkable bank',()=>{
  const sweep=prototypeBoatClearance().turnOuterX;
  for(const {x,z,length,width} of riverCraft){
    assert(x+length/2< -sweep);
    assert(Math.abs(z)+width/2<13);
  }
  assert(-102.53+6.08< -sweep&&9.34+2.31<13);
  for(const a of actors.filter(a=>a.y===deckY)){
    assert(riverCraft.some(b=>Math.abs(b.x-a.x)<.462*b.length&&Math.abs(b.z-a.z)<.47*b.width));
  }
});

test('R2a shares the original vertex material, static matrices, geometry cache and teardown',()=>{
  const r=createWestReach({groundY}),meshes=[],r1=[];
  for(const c of r.cells)c.group.traverse(m=>{
    if(m.userData.riverActors)meshes.push(m);
    if(m.userData.ruralActors)r1.push(m);
  });
  assert.equal(new Set([...r1,...meshes].map(m=>m.material)).size,1);
  assert(meshes.some(m=>r1.some(n=>m.geometry===n.geometry)));
  const m0=meshes.filter(m=>!m.name.endsWith('-semi'));
  const snapshots=m0.map(m=>m.instanceMatrix.array.slice());
  const identities=meshes.flatMap(m=>m.userData.riverActors.map(a=>a.id));
  assert.equal(new Set(identities).size,48);
  for(const time of [0,.2,1.4,8.9,52])r.riverside.update(time);
  m0.forEach((m,i)=>assert.deepEqual(m.instanceMatrix.array,snapshots[i]));
  for(const m of meshes){
    assert(m.boundingSphere.radius<22);
    assert(m.geometry.attributes.position.array.every(Number.isFinite));
  }
  const geo=meshes.find(m=>r1.some(n=>m.geometry===n.geometry)).geometry;
  let released=0;
  geo.addEventListener('dispose',()=>released++);
  r.rural.dispose();
  assert.equal(released,1);
  assert([...r1,...meshes].every(m=>m.parent===null));
});

test('only inland R2a groups skip same-bank reflections, with deck and distance transitions',()=>{
  const r=createWestReach({groundY});
  const cells=createHandscrollCells(r.cells,[]);
  const inland=[],decks=[];
  cells.group.traverse(m=>{
    if(m.userData.bankSide)inland.push(m);
    if(m.name.startsWith('mooring-'))decks.push(m);
  });
  assert.equal(decks.length,4);
  for(const side of [1,-1,0,1]){
    cells.update(-113,side*24);
    assert(inland.some(m=>m.userData.bankSide===1));
    assert(inland.some(m=>m.userData.bankSide===-1));
    for(const m of inland){
      assert.equal(m.layers.isEnabled(2),m.userData.bankSide!==side);
      assert(m.layers.isEnabled(0));
    }
    assert(decks.every(m=>m.layers.isEnabled(2)));
  }
  cells.update(430,24);
  assert([...inland,...decks].every(m=>!m.layers.isEnabled(2)));
  r.rural.dispose();
});
