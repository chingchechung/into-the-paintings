import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {reaches} from '../scripts/architecture/ordinary-profile.mjs';
import {library} from '../src/worlds/qingming-riverside/modular-building-far-index.js';
import {decodeFar} from '../src/worlds/qingming-riverside/modular-building-far.js';
import {buildings} from '../src/worlds/qingming-riverside/modular-building-registry.js';
import {createBuildingAssets} from '../src/worlds/qingming-riverside/modular-building-assets.js';
import {createHandscrollCells} from '../src/worlds/qingming-riverside/handscroll-cells.js';

const raw=await readFile(library.file);
const buffer=raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength);
const next=()=>new Promise(done=>setImmediate(done));
const cellCount=new Set(buildings.map(b=>b.cell)).size;
function setup(initialPolicy) {
  const cells=createHandscrollCells(reaches.flatMap(r=>r.cells),[]);
  const requests=[], deferred=Promise.withResolvers();
  let close,farCount=0;
  const manager=createBuildingAssets({cells,reaches,initialPolicy,
    lifecycle:{onStop(fn){ close=fn; }},
    resources:signal=>({state:()=>({}),close(){},async load(p,level){
      requests.push({id:p.id,level,signal});
      await deferred.promise;
      throw Error('test delayed unavailable resource');
    }}),
    policy:{bands:()=>[18,34,44],loadFar:async()=>{farCount++;return decodeFar(buffer);}},
  });
  function tick(x=-22.6){
    cells.update(x);
    manager.update({x,z:23.4});
    return manager.state();
  }
  return {manager,requests,close,tick,release:deferred.resolve,farCount:()=>farCount};
}

test('A missing or invalid comparison defaults to LOD0 without starting the far library',()=>{
  for (const mode of [undefined,null,'invalid']) {
    const {tick,requests,close,farCount}=setup(mode);
    try {
      const state=tick();
      assert.equal(state.selected,'lod0');
      assert.equal(farCount(),0);
      assert.deepEqual(requests.map(r=>r.level),[0,0]);
      const hosts=Object.values(state.placements);
      assert.equal(hosts.length,34);
      assert(hosts.every(p=>p.desiredLod===0 && p.proxyVisible));
      assert(!state.settled);
    } finally { close(); }
  }
});

test('One fixed silhouette assembly per occupied cell survives culling and the round trip',async()=>{
  const {manager,close,tick,farCount}=setup('lod3');
  try{
    await next();
    for(let i=0;i<cellCount;i++){
      const b=tick();
      assert.equal(b.rebuilds.count,i+1);
      assert.equal(b.settled,i===cellCount-1);
    }
    const visible=new Set();
    for (const x of [-257,-130,-20,96,164,279,433,487,-22.6]) {
      const b=tick(x);
      assert.equal(b.activeCount,34);
      assert.equal(b.triangles,9270);
      assert.equal(b.rebuilds.count,cellCount);
      visible.add(b.inCells);
      assert(Object.values(b.placements).every(p=>p.activeLod===3 && !p.proxyVisible));
    }
    assert(visible.size>2);
    assert.throws(()=>manager.setMode(buildings[0].id,'lod0'));
    assert.throws(()=>manager.setPolicy('lod4'));
    manager.setPolicy('auto');
    for(let i=0;i<=cellCount;i++) tick();
    assert.equal(farCount(),1);
    assert(manager.state().activeCount<34);
    assert(manager.state().settled);
  } finally { close(); }
  assert.equal(manager.state().far.sourceBytes,0);
});

test('A rapid policy change cannot commit an obsolete pending level',async()=>{
  const {manager,requests,close,tick,release,farCount}=setup('lod0');
  try{
    tick();tick();
    assert.equal(farCount(),0);
    assert.deepEqual(requests.map(j=>j.level),[0,0]);
    assert(!manager.state().settled);
    manager.setPolicy('lod3');
    await next();
    for(let i=0;i<=cellCount;i++) tick();
    assert.equal(manager.state().ready,34);
    assert(!manager.state().settled); // Old requests must drain first.
    release();
    await next();
    const b=tick();
    assert(b.settled && b.peak===2 && b.busy===0);
    assert.equal(b.rebuilds.count,cellCount);
    assert(Object.values(b.placements).every(p=>p.activeLod===3));
  } finally {close();release();}
  assert(requests.every(r=>r.signal.aborted));
});
