import test from 'node:test';
import assert from 'node:assert/strict';
import { createWestReach } from '../src/worlds/qingming-riverside/handscroll-west.js';
import { createCityReach } from '../src/worlds/qingming-riverside/handscroll-city.js';
import { createEastReach } from '../src/worlds/qingming-riverside/handscroll-east.js';
import { createCityScenes } from '../src/worlds/qingming-riverside/city-scenes.js';
import { createWaterfront } from '../src/worlds/qingming-riverside/waterfront-scene.js';
import { createHandscrollWalkingSurface } from '../src/worlds/qingming-riverside/handscroll-layout.js';
import { groundY } from '../src/worlds/qingming-riverside/landscape-prototype.js';
import { createHandscrollTerrain } from '../src/worlds/qingming-riverside/handscroll-terrain.js';
import { Color } from 'three';

const west=createWestReach({groundY}),city=createCityReach({groundY}),east=createEastReach({groundY});
createCityScenes(city,west.library,232);
createWaterfront(east,west.library,378);
const reaches=[west,city,east],empty={footprints:[],dockSupports:[]};
const surface=createHandscrollWalkingSurface({architecture:empty,landscape:empty,bridge:empty,reaches});

test('the two five-metre shoulders meet the next road at its exact width, height and tint',()=>{
  const terrain=createHandscrollTerrain();
  const strips=terrain.cells.flatMap(c=>c.group.children).filter(m=>
    m.isMesh&&m.material.vertexColors&&m.geometry.attributes.position.count===6);
  assert.equal(strips.length,2);
  assert.equal(strips[0].material,strips[1].material);
  for(const [mesh,edge,x,z,width,outer,inner] of [
    [strips[0],4,-152,24,5,0xbcaa7c,0xab9268],
    [strips[1],0,272,-24,5.4,0xbeb092,0xbfac88],
  ]){
    const {position:p,color,normal}=mesh.geometry.attributes;
    for(let i=0;i<6;i++){
      assert.equal(normal.getY(i),1);
      assert.ok(Math.abs(p.getY(i)-1.225)<1e-6);
      const atJoin=i===edge||i===edge+1;
      assert.equal(new Color().fromBufferAttribute(color,i).getHex(),atJoin?outer:inner);
      if(atJoin){
        assert.equal(p.getX(i),x);
        assert.ok(Math.abs(p.getZ(i)-z-(i%2?1:-1)*width/2)<1e-5);
      }
    }
    assert.equal(Math.abs(p.getX(2)-x),5);
  }
});

// Accepted vertex counts in the PR #26 batches. The new decoration precedes
// the original vertices and has no support or obstacle of its own.
test('all three verge additions fit the existing batches and stay off the road and solids',()=>{
  const {batches,geometries,instances}=west.library.stats();
  assert.deepEqual([batches,geometries,instances],[268,171,450]);
  for(const [name,accepted,left,right,axis,clearance,height] of [
    ['verge-0',10525,-243,-227,24,4,.31],
    ['equipment-stores',3507,-153,-142,24,3.4,.75],
    ['city-east',1602,266,273,-24,3.5,.71],
  ]){
    const group=reaches.flatMap(r=>r.cells).map(c=>c.group.getObjectByName(name)).filter(Boolean);
    assert.equal(group.length,1,name);
    const p=group[0].geometry.attributes.position;
    assert.ok(p.count>accepted,name);
    for(let i=0;i<p.count-accepted;i++){
      const x=p.getX(i),z=p.getZ(i),h=p.getY(i)-1.2;
      assert.ok(x>left&&x<right&&Math.abs(z-axis)>clearance,name);
      assert.ok(h>=-.3&&h<=height,name);
      assert.equal(surface.place(x,z),1.2,name);
    }
  }
});

test('walk through each edited stretch in both directions at centre and at both sides',()=>{
  for(const [a,b,axis] of [[-248,-227,24],[-155,-141,24],[264,275,-24]]){
    for(const z of [axis-1.5,axis,axis+1.5]){
      for(const [from,to] of [[a,b],[b,a]]){
        assert.equal(surface.place(from,z),1.2);
        const [x,y,endZ]=surface.move(from,z,to-from,0);
        assert.ok(Math.hypot(x-to,endZ-z,y-2.86)<1e-6);
        assert.equal(surface.state(x,endZ).lastRejection,null);
      }
    }
  }
});
