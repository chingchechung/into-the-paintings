import { additions } from '../src/worlds/qingming-riverside/architecture-catalog.js';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile,readdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { profile,kinds,reaches } from '../scripts/architecture/ordinary-profile.mjs';
import { simulate } from '../scripts/architecture/ordinary-simulation.mjs';
import { reconcile } from '../scripts/architecture/ordinary-inventory.mjs';
import { buildings,maps,directory } from '../src/worlds/qingming-riverside/modular-building-registry.js';
import { createBuildingAssets } from '../src/worlds/qingming-riverside/modular-building-assets.js';
import { detail } from '../src/worlds/qingming-riverside/modular-building-batches.js';
import { examine } from '../src/worlds/qingming-riverside/modular-building-resources.js';

const evidence = 'docs/evidence/phase-12c2/';
const json = async file=>JSON.parse(await readFile(file));
const inventory = await json('docs/asset-specifications/qingming-riverside/asset-inventory.json');
const {ordinaryProduction:contract} = inventory;
test('ordinary registry reconciles live pivots, variants, frontage, owners and exact material sets',async()=>{
  const coverage = await json(evidence+'inventory/coverage.json');
  assert.deepEqual(kinds.map(k=>profile.filter(p=>p.category===k).length),[5,9,16,2,2]);
  assert.deepEqual(contract,await reconcile(inventory));
  assert.equal(new Set(buildings.map(p=>p.variantId)).size,34);
  assert.equal(new Set(coverage.deferred.map(p=>p.id)).size,21);
  assert.equal(coverage.protected.length,12);
  assert.equal(coverage.compositionOnly.length,2);
  assert(coverage.deferred.every(p=>!buildings.some(r=>r.id===p.id)&&p.replacement==='retain'&&p.envelope[2]>1));
  assert.equal(coverage.authorized.length,buildings.length);
  for (const {files,...entry} of buildings) {
    const owner = coverage.authorized.find(p=>p.id===entry.id);
    const host = profile.find(p=>p.id===entry.id);
    for (const k of Object.keys(entry)) {
      assert.deepEqual(owner[k],entry[k]);
      assert.deepEqual(host[k],entry[k]);
    }
    assert.equal(Math.sign(host.streetZ-host.pivot[2]),Math.sign(Math.cos(host.yaw)));
    assert.equal(files.length,3);
    if (host.type==='S1' || host.type==='inn') assert.equal(entry.sign,entry.id+'-sign');
    assert.equal(host.posts.length,host.awning==='posted'?2:0);
  }
});

test('validated editable sources, production geometry, local dependencies and ZIP inventory agree',async()=>{
  const receipt = await json(evidence+'verification/runtime-inventory.json');
  const rows = await json(evidence+'validation/assets.json');
  const runtime = new Map(receipt.files.map(r=>[r.path,r.sha256]));
  const expected = [...maps,...buildings.flatMap(p=>p.files)];
  assert.equal(expected.length,108);
  assert.deepEqual((await readdir(directory)).sort(),[...expected,...additions.flatMap(p=>p.files)].map(f=>f.file).sort());
  for (const file of expected) assert.equal(runtime.get(directory+file.file),file.sha256);
  assert.deepEqual([...runtime.keys()].filter(k=>k.startsWith('assignments/')),['assignments/manifest.json']);
  assert.equal(runtime.size,262);
  assert.equal(rows.levels.length,102);
  for (const row of rows.levels) {
    const stem = row.id+'-lod'+row.lod;
    assert(row.triangles>0 && row.triangles<=row.budget && row.minimumArea>0 && row.contacts>0);
    const digest = createHash('sha256').update(await readFile(contract.editable+stem+'.blend')).digest('hex');
    assert.equal(digest,row.blendSha256);
    assert.equal(runtime.get(directory+stem+'.glb'),row.sha256);
  }
});

test('the local resource reader rejects ambiguous identity, roles, samplers and paths',async()=>{
  const p = buildings[0];
  const file = await readFile(directory+p.files[0].file);
  const bytes = file.buffer.slice(file.byteOffset,file.byteOffset+file.byteLength);
  const source = examine(bytes,p,0);
  assert.throws(()=>examine(bytes,p,1),/placement/);
  assert.throws(()=>examine(bytes,{...p,variantId:'other'},0),/placement/);
  assert.throws(()=>examine(bytes,{...p,roles:['unknown']},0),/role/);
  function malformed(fn) {
    const data = structuredClone(source);
    fn(data);
    const str = Buffer.from(JSON.stringify(data));
    const copy = Buffer.alloc(20+str.length);
    file.copy(copy,0,0,20);
    copy.writeUInt32LE(copy.length,8);
    copy.writeUInt32LE(str.length,12);
    str.copy(copy,20);
    return copy.buffer;
  }
  assert.throws(()=>examine(malformed(j=>{j.images[0].uri='../bad.png';}),p,0),/local resources/);
  assert.throws(()=>examine(malformed(j=>{j.samplers[0].wrapS=33071;}),p,0),/sampler/);
  assert.throws(()=>examine(malformed(j=>{j.materials[0].normalTexture.index=j.materials[0].pbrMetallicRoughness.baseColorTexture.index;}),p,0),/role/);
});

test('hysteresis retains a silhouette at the canonical distance from both directions',()=>{
  let level = null;
  assert.deepEqual([50.6,45,44,36,34,19,18,22,23,38,39,48,48.1,50.6].map(d=>level=detail(level,d)),
    [null,null,2,2,1,1,0,0,1,1,2,2,null,null]);
});

test('full cache, linked stiles, reflection layers, compacted proxy rows and route totals reproduce',async()=>{
  const actual = await simulate();
  assert.deepEqual(actual,await json(evidence+'inventory/route.json'));
  assert(actual.sourceBytes<20*1048576 && actual.peaks.mergedBytes.max.mergedBytes<4*1048576);
  assert.equal(actual.materials,6);
});

test('late completions after painting closure release their leases and never attach',async()=>{
  let stop, signal, released = 0, closed = false;
  const gate = Promise.withResolvers();
  const manager = createBuildingAssets({reaches,lifecycle:{onStop(cb){stop=cb;}},
    cells:{attach(){assert.fail('stale batch');}},
    resources:s=>{
      signal = s;
      return {state:()=>({}),close(){closed=true;},async load(){
        await gate.promise;
        return {release(){released++;}};
      }};
    }});
  manager.update({x:189,z:-24});
  assert.equal(manager.state().busy,2);
  stop();
  assert(signal.aborted && closed);
  gate.resolve();
  await new Promise(done=>setImmediate(done));
  manager.update({x:189,z:-24});
  const s = manager.state();
  assert.equal(s.busy+s.batches+s.cache.keys.length+s.rebuilds.count,0);
  assert.equal(released,2);
  assert.deepEqual(s.errors,[]);
});
