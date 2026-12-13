import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { setImmediate } from 'node:timers/promises';
import { BoxGeometry, Group, Mesh, MeshStandardMaterial, Texture, SRGBColorSpace } from 'three';
import { landmarks } from '../src/worlds/qingming-riverside/landmark-registry.js';
import { createLandmarkAssets, landmarkLod } from '../src/worlds/qingming-riverside/landmark-assets.js';
import { createLandmarkTextures } from '../src/worlds/qingming-riverside/landmark-textures.js';
import { createHandscrollCells } from '../src/worlds/qingming-riverside/handscroll-cells.js';
import { createCityReach } from '../src/worlds/qingming-riverside/handscroll-city.js';
import { createEastReach } from '../src/worlds/qingming-riverside/handscroll-east.js';
import { groundY } from '../src/worlds/qingming-riverside/landscape-prototype.js';
import { verifyQingmingAsset } from '../scripts/architecture/verify-qingming-asset.mjs';
import { splitGlb } from '../scripts/architecture/inspect-glb.mjs';

const inventory = JSON.parse(await readFile('docs/asset-specifications/qingming-riverside/asset-inventory.json'));
const digest = bytes => createHash('sha256').update(bytes).digest('hex');

test('eleven placements retain independent render ownership and 33 validated metric assets', async () => {
  const reaches = [createCityReach({groundY}),createEastReach({groundY})];
  const proxies = Object.assign({}, ...reaches.map(r=>r.proxies));
  const hashes = new Set(), unique = new Set();
  assert.equal(landmarks.length,11);
  assert.equal(new Set(Object.values(proxies)).size,11);
  for (const spec of landmarks) {
    const cell = reaches.flatMap(r=>r.cells).find(c=>c.id===spec.cell);
    assert.equal(proxies[spec.id].parent,cell.group);
    const family = inventory.assetClasses.find(a=>a.id===spec.assetId);
    const placement = family.production.placements.find(a=>a.id===spec.id);
    assert.deepEqual(placement.pivot,spec.pivot);
    assert.equal(placement.yaw,spec.yaw);
    let previous = Infinity;
    for (const [level,file] of spec.files.entries()) {
      const bytes = await readFile(file);
      const item = placement.levels[level];
      assert.equal(file,item.glb);
      assert.equal(digest(bytes),item.sha256);
      hashes.add(item.sha256);
      const {json} = splitGlb(bytes);
      const meta = json.nodes[json.scenes[json.scene].nodes[0]].extras;
      assert.equal(meta.variantId,spec.id);
      assert.equal(meta.lod,level);
      assert.deepEqual(meta.worldPivotMetres,spec.pivot);
      assert.equal(meta.worldYaw,spec.yaw);
      const qa = await verifyQingmingAsset(bytes,{assetId:spec.assetId,inventory});
      assert.deepEqual(qa.materials.toSorted(),spec.roles.toSorted());
      assert.equal(qa.meshCount, spec.roles.length);
      assert.equal(qa.triangles,item.triangles);
      assert(qa.triangles < previous && qa.triangles <= family.proposedTriangleBudget['lod'+level]);
      previous = qa.triangles;
      for (const img of qa.images) unique.add(img.sha256);
    }
  }
  assert.equal(hashes.size,33);
  assert.equal(unique.size,6);
});

test('both hysteresis bands retain the previous detail within the band', () => {
  for (const {bands} of landmarks) {
    const [a,b,c,d] = bands;
    assert(a<b && b<c && c<d);
    let previous = null;
    const sequence = [0,b,b+.1,d,d-.1,c,c-.1,a+.1,a].map(distance =>
      previous=landmarkLod(previous,distance,bands));
    assert.deepEqual(sequence,[0,0,1,2,2,2,1,1,0]);
  }
});

function texture() {
  return new Texture({width:256,height:256,closed:0,close(){this.closed++;}});
}
test('only identical PNGs with compatible transforms and samplers share a texture', () => {
  const cache = createLandmarkTextures();
  const borrow = (byte=1,modify=()=>{}) => {
    const t = texture();
    modify(t);
    const material = new MeshStandardMaterial({map:t});
    const release = cache.acquire([material],new Map([[t,new Uint8Array([byte])]]));
    return {t, material, release};
  };
  const first=borrow(), second=borrow();
  assert.notEqual(first.material,second.material);
  assert.equal(first.t,second.material.map);
  assert.equal(second.t.image.closed,1);
  assert.deepEqual(cache.state().refs,[2]);
  for (const other of [borrow(2),borrow(1,t=>t.colorSpace=SRGBColorSpace),borrow(1,t=>t.offset.x=.25),
    borrow(1,t=>t.anisotropy=8),borrow(1,t=>t.wrapT=1000),borrow(1,t=>t.minFilter=1003)]) {
    assert.notEqual(other.material.map,first.t);
    other.release();
    assert.equal(other.t.image.closed,1);
  }
  first.release();
  assert.equal(first.t.image.closed,0);
  second.release();
  assert.equal(first.t.image.closed,1);
  assert.equal(cache.state().uniqueTextures,0);
});

const city = landmarks.filter(s=>s.cell==='city-gate-approach');
function fixture() {
  const reach = createCityReach({groundY});
  const cells = createHandscrollCells(reach.cells,[]);
  const requests = [];
  let stop;
  const manager = createLandmarkAssets({cells,proxies:reach.proxies,specs:city,
    lifecycle:{onStop(callback){stop=callback;}},
    load(url,signal){return new Promise((resolve,reject)=>requests.push({url,signal,resolve,reject}));}});
  function at(x) {
    cells.update(x);
    manager.update({x,z:-24});
  }
  return {manager,stop,at,requests,proxies:reach.proxies};
}
function mock(request) {
  const [id,n] = request.url.pathname.split('/').at(-1).split('-lod');
  const {assetId,roles,size,pivot,yaw} = city.find(s=>s.id===id);
  const scene = new Group(), root = new Group(), t=texture();
  root.name=assetId;
  root.userData={assetId,variantId:id,worldPivotMetres:pivot,frontAxis:'+Z',worldYaw:yaw,lod:Number(n[0])};
  scene.add(root);
  for (const name of roles) {
    const part = new Mesh(new BoxGeometry(...size),new MeshStandardMaterial({name,map:t,normalMap:t,roughnessMap:t}));
    part.position.y=size[1]/2;
    root.add(part);
  }
  return {scene,root,t,encoded:new Map([[t,new Uint8Array([5])]])};
}

test('two jobs at once, per-placement failure, reflection registration and cached return', async () => {
  const {at,requests,manager,stop,proxies} = fixture();
  at(111);
  assert.equal(requests.length,2);
  const gate = mock(requests[0]);
  requests[0].resolve(gate);
  requests[1].reject(new Error('Missing wall'));
  await setImmediate();
  assert.equal(requests.length,3);
  requests[2].resolve(mock(requests[2]));
  await setImmediate();
  const current = manager.state();
  assert.equal(current.pending,0);
  assert.equal(current.placements.gate.activeLod,0);
  assert.equal(current.placements.wall.status,'fallback');
  assert.equal(current.placements.north.activeLod,0);
  assert.equal(proxies.gate.visible,false);
  assert(gate.root.children[0].layers.isEnabled(2));
  assert.deepEqual(gate.scene.position.toArray(),[111,1.2,-24]);
  assert.equal(gate.scene.rotation.y,Math.PI/2);
  at(-200);
  assert(!gate.root.children[0].layers.isEnabled(2));
  at(111);
  manager.setMode('all','proxy');
  assert(proxies.gate.visible && !gate.scene.visible);
  manager.setMode('all','auto');
  assert(!proxies.gate.visible && gate.scene.visible);
  assert.equal(requests.length,3);
  stop();
  assert.equal(manager.state().cache.uniqueTextures,0);
  assert.equal(gate.scene.parent,null);
  assert.equal(gate.t.image.closed,1);
});

test('late decode cannot attach on a stopped painting and unresolved jobs are cancelled', async () => {
  const {at,requests,manager,stop} = fixture();
  at(111);
  stop();
  for (const r of requests) assert(r.signal.aborted);
  const late = mock(requests[0]);
  requests[0].resolve(late);
  requests[1].reject(new Error('Aborted'));
  await setImmediate();
  at(111);
  assert.equal(requests.length,2);
  assert.equal(late.t.image.closed,1);
  assert.equal(late.scene.parent,null);
  assert.equal(manager.state().pending,0);
  assert.equal(manager.state().placements.gate.status,'disposed');
});