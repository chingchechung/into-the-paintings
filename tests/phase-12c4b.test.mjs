import test from 'node:test';
import assert from 'node:assert/strict';
import { createWestReach } from '../src/worlds/qingming-riverside/handscroll-west.js';
import { createHandscrollWalkingSurface, regionalTracks } from '../src/worlds/qingming-riverside/handscroll-layout.js';
import { locate } from '../src/worlds/qingming-riverside/handscroll-mapping.js';
import { groundY } from '../src/worlds/qingming-riverside/landscape-prototype.js';
import { ruralLayout } from '../src/worlds/qingming-riverside/rural-layout.js';
import { villageProps } from '../src/worlds/qingming-riverside/village-props.js';

const {actors,props}=ruralLayout();
const reach=createWestReach({groundY});
const empty={footprints:[],dockSupports:[]};
const createSurface=west=>createHandscrollWalkingSurface({
  bridge:empty,landscape:empty,architecture:empty,reaches:[west],
});

test('only R1 receives stationary people and every prop recipe is used',()=>{
  assert.equal(regionalTracks.reduce((n,t)=>n+t.count,40),117);
  assert.equal(actors.filter(a=>a.kind==='semi').length,17);
  assert.equal(actors.filter(a=>a.kind==='static').length,31);
  assert.deepEqual(new Set(props.map(p=>p.key)),new Set(Object.keys(villageProps)));
  const audience=actors.filter(a=>a.role==='audience');
  assert.equal(audience.length,26);
  assert.equal(audience.filter(a=>['sitter','bench'].includes(a.look)).length,8);
  assert.equal(actors.filter(a=>a.role==='stage').length,4);
  for(const {x,z,yaw} of audience){
    assert((41.1-z)*Math.cos(yaw)+(-168-x)*Math.sin(yaw)>0);
    assert(Math.abs(x+168)>=1.29);
  }
  for(const a of actors)for(const b of actors.slice(a.id+1)){
    assert(Math.hypot(a.x-b.x,a.z-b.z)>.88,a.id+' to '+b.id);
  }
  for(const {x,z} of [...actors,...props])assert.equal(locate(x,z).region,'R1');
  for(const c of reach.cells.slice(2))c.group.traverse(m=>assert(!m.userData.ruralActors));
});

test('every added solid is grounded, outside existing solids and blocks the player',()=>{
  const current=createSurface(reach);
  const control=createSurface({footprints:reach.footprints.filter(o=>!o.id.startsWith('r1-'))});
  for(const o of reach.footprints.filter(o=>o.id.startsWith('r1-'))){
    assert.equal(control.place(o.x,o.z),1.2,o.id);
    assert.equal(current.place(o.x,o.z),null,o.id);
  }
  for(const {x,z} of actors)assert.equal(current.place(x,z),null);
});

test('walk both loops, lane, teaching stop, aisle and yard across the original seams',()=>{
  const surface=createSurface(reach);
  for(const route of [
    [[-257,24],[-152,24]], [[-249,24],[-249,34],[-224,34],[-224,24]],
    [[-196,24],[-196,34],[-157,34],[-157,24]], [[-192,24],[-192,25.6]],
    [[-168,24],[-168,39.3]], [[-190.2,33.9],[-190.2,41.15]],
  ]){
    for(const path of [route,[...route].reverse()]){
      let [x,z]=path[0];
      assert.equal(surface.place(x,z),1.2);
      for(const [tx,tz] of path.slice(1)){
        [x,,z]=surface.move(x,z,tx-x,tz-z);
        assert(Math.hypot(tx-x,tz-z)<1e-6,JSON.stringify({x,z,tx,tz}));
        assert.equal(surface.state(x,z).lastRejection,null);
      }
    }
  }
});

test('static matrices never change, semi-static head turns are staggered and cell geometry stays resident',()=>{
  const r=createWestReach({groundY}), meshes=[];
  for(const c of r.cells)c.group.traverse(m=>{if(m.userData.ruralActors)meshes.push(m);});
  const {rural}=r;
  rural.update(6,-168);
  const before=meshes.map(m=>m.instanceMatrix.array.slice());
  const stats=rural.state();
  assert.equal(new Set(meshes.map(m=>m.material)).size,1);
  assert(meshes.some(m=>m.count>=4));
  let changed=0,unchanged=0;
  for(const m of meshes){
    assert(m.isInstancedMesh&&m.geometry.index.count>0);
    assert(m.geometry.attributes.position.array.every(Number.isFinite));
  }
  rural.update(6.04,-168);
  for(const [i,m] of meshes.entries()){
    if(!m.name.endsWith('-semi'))assert.deepEqual(m.instanceMatrix.array,before[i]);
    else for(let j=0;j<m.count;j++){
      const start=j*16;
      if(m.instanceMatrix.array.slice(start,start+16).some((u,k)=>u!==before[i][start+k]))changed++;
      else unchanged++;
    }
  }
  assert(changed>0&&unchanged>0);
  for(const x of [-249,-169,-160,-153]){
    rural.update(7,x);
    assert(meshes.every(m=>m.parent.visible));
  }
  rural.update(8,0);
  assert(meshes.every(m=>!m.parent.visible));
  rural.update(6,-168);
  assert.deepEqual(stats,rural.state());
  meshes.forEach((m,i)=>assert.deepEqual(m.instanceMatrix.array,before[i]));
  rural.dispose();
  assert(meshes.every(m=>!m.parent));
});
