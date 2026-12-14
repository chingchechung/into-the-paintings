// Exercise the production manager with all real geometry, including linked
// member streams. Only bitmap decoding and GPU upload are browser-only.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile,writeFile } from 'node:fs/promises';
import { Texture } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { reaches } from './ordinary-profile.mjs';
import { routePoints } from '../../src/worlds/qingming-riverside/handscroll-layout.js';
import { createHandscrollCells } from '../../src/worlds/qingming-riverside/handscroll-cells.js';
import { createBuildingAssets } from '../../src/worlds/qingming-riverside/modular-building-assets.js';
import { buildings,directory,maps } from '../../src/worlds/qingming-riverside/modular-building-registry.js';
import { examine,checkShape } from '../../src/worlds/qingming-riverside/modular-building-resources.js';

const hash = bytes=>createHash('sha256').update(bytes).digest('hex');
export async function simulate(policy) {
  const bitmap = new Map(), stock = new Set(), requests = new Set();
  for (const map of maps) {
    const bytes = await readFile(directory+map.file);
    assert.equal(hash(bytes),map.sha256);
    bitmap.set(map.file,new Texture());
  }
  let reference, maxStileDelta = 0;
  let refs = 0, exit, closed = false;
  const lifecycle = {onStop(fn) { exit = fn; }};
  const cells = createHandscrollCells(reaches.flatMap(r=>r.cells),[]);
  const proxies = [];
  cells.group.traverse(n=>{
    if (n.userData.owners) proxies.push({n,m:n.instanceMatrix.array.slice(),c:n.instanceColor.array.slice()});
  });
  const resources = ()=>({
    state:()=>({refs}), close() { closed = true; },
    async load(p,lod) {
      const f = p.files[lod];
      assert(!requests.has(f.file));
      requests.add(f.file);
      const b = await readFile(directory+f.file);
      assert.equal(hash(b),f.sha256);
      const bytes = b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength);
      const j = examine(bytes,p,lod);
      const loader = new GLTFLoader().register(()=>({name:'geometry-only',
        loadTexture:i=>Promise.resolve(bitmap.get(j.images[j.textures[i].source].uri))}));
      const {scene} = await loader.parseAsync(bytes,'');
      checkShape(scene,p);
      scene.traverse(n=>{
        if (!n.isMesh) return;
        const g = n.geometry;
        assert.deepEqual(Object.keys(g.attributes).sort(),['color','normal','position','tangent','uv']);
        if (n.userData.component==='screen-stile') {
          const sig = [g.index,...Object.values(g.attributes)].map(a=>hash(a.array)).join('/');
          stock.add(sig);
          reference ??= g;
          // Subtracting the Blender window origin causes sub-micron float32
          // differences in local position and planar UV. No other tolerance.
          for (const name of ['position','uv']) {
            const a = g.attributes[name].array, b = reference.attributes[name].array;
            assert.equal(a.length,b.length);
            for (let i=0;i<a.length;i++) maxStileDelta = Math.max(maxStileDelta,Math.abs(a[i]-b[i]));
          }
          for (const name of ['normal','color','tangent']) {
            assert.deepEqual(g.attributes[name].array,reference.attributes[name].array);
          }
          assert.deepEqual(g.index.array,reference.index.array);
        }
      });
      refs++;
      return {scene,bytes:b.byteLength,release(){refs--;}};
    }});
  const manager = createBuildingAssets({reaches,lifecycle,cells,resources,policy,initialPolicy:'auto'});
  function tick(x,z) {
    cells.update(x);
    manager.update({x,z});
    const s = manager.state();
    assert.deepEqual(s.errors,[]);
    assert(s.peak<=2);
    return s;
  }
  const total = Object.values;
  function check(s) {
    const hidden = new Set();
    const {reflectiveCells} = cells.state();
    for (const p of buildings) {
      const row = s.placements[p.id];
      assert.equal(row.activeLod,row.desiredLod);
      if (policy && row.mode==='auto' && cells.state().visibleCells.includes(p.cell)) {
        assert.notEqual(row.activeLod,null,p.id);
      }
      if (row.activeLod!==null) hidden.add(p.id);
      assert.equal(row.reflective,hidden.has(p.id)&&reflectiveCells.includes(p.cell));
      assert.equal(row.visibleModels+Number(row.proxyVisible),1);
    }
    for (const {n} of proxies) assert.equal(n.count,n.userData.owners.filter(id=>!hidden.has(id)).length);
    cells.group.traverse(n=>{
      if (n.userData.owner) assert.equal(n.visible,!hidden.has(n.userData.owner));
    });
  }
  const wait = async ()=>{
    for (let i=0;i<500;i++) {
      const s = tick(188,-24);
      if (!s.pending && !s.busy) { check(s); return s; }
      await new Promise(done=>setTimeout(done,1));
    }
    throw Error('Unsettled');
  };
  const forced = [];
  for (const level of ['lod2','lod1','lod0']) {
    for (const p of buildings) manager.setMode(p.id,level);
    const s = await wait();
    forced.push({level,triangles:s.triangles,instances:s.instances,batches:s.batches,source:s.cache.sourceBytes});
  }
  assert.equal(requests.size,102);
  assert.equal(refs,102);
  assert(stock.size && maxStileDelta<=5e-7);
  const summary = {};
  for (const strategy of ['individual','static','auto']) {
    manager.setStrategy(strategy);
    const {batches,triangles,instances} = await wait();
    summary[strategy] = {batches,triangles,instances};
  }
  assert(summary.auto.instances>0 && !summary.static.instances && !summary.individual.instances);
  assert.equal(new Set(total(summary).map(s=>s.triangles)).size,1);
  assert(summary.auto.batches<summary.individual.batches);
  for (const p of buildings) manager.setMode(p.id,'auto');
  const route = [];
  for (let i=1;i<routePoints.length;i++) {
    const [x,z] = routePoints[i-1], dx = routePoints[i][0]-x, dz = routePoints[i][1]-z;
    const count = Math.ceil(Math.hypot(dx,dz));
    for (let j=0;j<count;j++) route.push([x+j*dx/count,z+j*dz/count]);
  }
  route.push(routePoints.at(-1));
  const walk = [], keys = new Set();
  for (const [x,z] of [...route,...route.toReversed()]) {
    let state;
    for (let i=0;i<12;i++) {
      state = tick(x,z);
      if (!state.pending) break;
    }
    assert.equal(state.pending,0);
    check(state);
    const {placements,triangles,batches,instances,cache} = state;
    const levels = Object.entries(placements).filter(([,v])=>v.activeLod!==null);
    const active = levels.map(([id,v])=>id+'-lod'+v.activeLod);
    for (const name of active) keys.add(name);
    walk.push({x:+x.toFixed(2),z:+z.toFixed(2),active:active.length,triangles,batches,instances,
      mergedBytes:cache.mergedBytes,instanceBytes:cache.instanceBytes,recentBytes:cache.recentBytes,keys:active});
  }
  const peaks = {};
  for (const k of ['active','batches','triangles','instances','mergedBytes','instanceBytes','recentBytes']) {
    const ordered = walk.toSorted((a,b)=>a[k]-b[k]);
    peaks[k] = {p50:ordered[Math.floor(.5*ordered.length)][k],p95:ordered[Math.floor(.95*ordered.length)][k],max:ordered.at(-1)};
  }
  const {cache,callbacks,migrations,started} = manager.report();
  assert(callbacks.every(r=>r.count===1) && callbacks.length===migrations.length);
  assert.equal(started,102);
  exit();
  assert.equal(manager.state().far.sourceBytes,0);
  assert(closed && refs===0 && !manager.state().cache.geometries);
  for (const {n,m,c} of proxies) {
    assert.deepEqual(n.instanceMatrix.array,m);
    assert.deepEqual(n.instanceColor.array,c);
    assert.equal(n.count,n.userData.owners.length);
  }
  const {sourceBytes,stockBytes,geometries,materials} = cache;
  return {method:'Warm 102-LOD geometry cache, bidirectional <=1 m route samples, settled before each advance, no rendering',
    forced,summary,stileEncodings:stock.size,maxStileDelta,sourceBytes,stockBytes,geometries,materials,steps:walk.length,routeKeys:keys.size,peaks};
}
if (import.meta.main) {
  const report = await simulate();
  await writeFile('docs/evidence/phase-12c2/inventory/route.json',JSON.stringify(report,null,2)+'\n');
  console.log(report.forced,report.summary,report.sourceBytes,report.geometries,report.materials,report.routeKeys);
  for (const [k,{max}] of Object.entries(report.peaks)) console.log(k,max[k],max.x,max.z);
}
