import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { BoxGeometry, Group, InstancedMesh, MeshBasicMaterial, Matrix4, Color, Texture } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { createHandscrollCells } from '../src/worlds/qingming-riverside/handscroll-cells.js';
import * as resources from '../src/worlds/qingming-riverside/landmark-textures.js';
import { profile, reaches } from '../scripts/architecture/modular-profile.mjs';
import { detail } from '../review/phase-12c1/modular-batches.js';
import { createManager } from '../review/phase-12c1/modular-manager.js';

const src = new URL('../review/phase-12c1/models/',import.meta.url);
test('stable metric configuration against live builders', async()=>{
  assert.deepEqual(profile, JSON.parse(await readFile('docs/evidence/phase-12c1/authoring/profile.json')));
  assert.equal(new Set(profile.map(r=>r.id)).size,10);
  assert.equal(new Set(profile.map(r=>r.seed)).size,10);
  for (const p of profile) {
    assert.equal(Math.sign(p.streetZ-p.pivot[2]), Math.cos(p.yaw));
    assert(reaches.some(r=>r.cells.some(c=>c.id === p.cell)));
  }
});

test('distance bands retain the previous detail on each seam',()=>{
  let level = null;
  const levels = [64,59,55,41,35,20,16,22,23,40,43,61,63].map(d=>level=detail(level,d));
  assert.deepEqual(levels,[null,null,2,2,1,1,0,0,1,1,2,2,null]);
});

// Use the real GLB transforms and vertex streams. Node has no ImageBitmap.
// Bind each texture to its actual encoded PNG, then test real decoding in Chromium.
async function load(url) {
  const data = await readFile(new URL(url.pathname.split('/').at(-1),src));
  const bytes = data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength);
  const encoded = new Map();
  const loader = new GLTFLoader().register(parser=>({
    name:'PNG-fixture', async loadTexture(i) {
      const def = parser.json.images[parser.json.textures[i].source];
      const t = new Texture({width:256,height:256});
      encoded.set(t,new Uint8Array(await parser.getDependency('bufferView',def.bufferView)));
      return t;
    },
  }));
  const {scene} = await loader.parseAsync(bytes,'');
  return {scene,encoded,bytes:bytes.byteLength};
}

function setup(request=load) {
  const zones = [...new Set(profile.map(p=>p.cell))].map(id=>{
    const items = profile.filter(p=>p.cell === id);
    const group = new Group(), mesh = new InstancedMesh(new BoxGeometry(),new MeshBasicMaterial(),items.length+1);
    mesh.userData.owners = [...items.map(i=>i.id),null];
    mesh.userData.owners.forEach((_,i)=>{
      mesh.setColorAt(i,new Color(.3,.4,.5));
      mesh.setMatrixAt(i,new Matrix4().makeTranslation(i,0,0));
    });
    group.add(mesh);
    return {id,group,mesh,centerX:items[0].pivot[0]};
  });
  const cells = createHandscrollCells(zones,[]);
  const lifecycle = {onStop(f){this.stop = f;}};
  const m = createManager({profile,reaches:[{cells:zones}],cells,lifecycle,load:request,resources});
  const update = (x,z=-24)=>{ cells.update(x); m.update({x,z}); };
  async function settle(x,z) {
    for (let i=0;i<300;i++) {
      update(x,z);
      if (m.state().settled) return m.state(true);
      await new Promise(resolve=>setTimeout(resolve,3));
    }
    assert.fail('Unsettled sample manager');
  }
  return {m,zones,update,settle,stop:lifecycle.stop};
}

test('cell ownership, actual stiles, compatible roles, matching A/B/C detail, cached return and release',async()=>{
  const {m,zones,settle,stop} = setup();
  const city = zones.find(z=>z.id==='city-market');
  const sample = async (method,lod)=>{
    m.configure(method,lod);
    const s = await settle(170);
    assert(s.loads.every(r=>r.status==='ready'),JSON.stringify(s.loads));
    return s.cells.find(c=>c.id===city.id);
  };
  const a = await sample('individual','0');
  assert.equal(a.batches,20);
  const b = await sample('instanced','0');
  assert.equal(b.materials,4);
  assert.equal(b.batches,5);
  assert(b.reflective && b.visible);
  assert.equal(city.mesh.count,1);
  assert.equal(city.mesh.instanceMatrix.getX(0),1);
  assert.equal(city.mesh.instanceMatrix.array[12],5);
  assert(new Set(b.members.map(i=>i.color.join(','))).size>1);
  for (const spec of profile.filter(p=>p.cell===city.id)) {
    const actual = b.members.filter(i=>i.id===spec.id);
    const {scene} = await load(new URL(spec.id+'-lod0.glb',src));
    const expected = [];
    scene.updateMatrixWorld();
    scene.traverse(n=>{
      if (n.userData.component==='screen-stile') expected.push(
        new Matrix4().makeRotationY(spec.yaw).setPosition(...spec.pivot).multiply(n.matrixWorld).toArray().map(Math.fround));
    });
    assert.deepEqual(actual.map(i=>i.matrix),expected);
    assert(expected.length>0);
    resources.disposeModel(scene);
  }
  const c = await sample('static','0');
  assert.equal(c.batches,4);
  assert.equal(a.triangles,b.triangles);
  assert.equal(b.triangles,c.triangles);
  assert.equal(m.state().geometries,21);
  assert.equal(m.state().materials,4);
  assert.equal(m.state().textures.uniqueTextures,6);
  assert.equal((await sample('instanced','1')).instances,0);
  const changes = m.state().migrations.length;
  await settle(172);
  assert.equal(m.state().migrations.length,changes);
  for (let i=0;i<4;i++) {
    const far = await settle(480);
    assert(far.cells.every(c=>!c.batches && !c.visible));
    assert.equal(city.mesh.count,6);
    assert.equal(city.mesh.instanceMatrix.array[12],0);
    assert.deepEqual((await sample('instanced','0')).members,b.members);
  }
  assert.equal(m.state().loads.length,10);
  assert.equal(m.state().peak,2);
  stop();
  assert.equal(city.mesh.count,6);
  assert.equal(m.state().textures.uniqueTextures,0);
  assert.equal(m.state().geometries,0);
  assert.equal(m.state().materials,0);
  assert.equal(city.group.children.length,1);
});

test('failure retains proxies, late decoded results are disposed exactly once after stop',async()=>{
  const bad = setup(async()=>{throw new Error('Synthetic missing model');});
  const failed = await bad.settle(170);
  assert(failed.loads.length && failed.loads.every(r=>r.status==='fallback'));
  assert(failed.cells.every(c=>c.placements.every(p=>p.proxyRows>0)));
  bad.stop();
  const model = await load(new URL('stage-village-farmhouse-lod0.glb',src));
  let resume, disposed=0;
  const deferred = new Promise(resolve=>{ resume = resolve; });
  for (const g of resources.sceneResources(model.scene).geometries) g.addEventListener('dispose',()=>disposed++);
  const late = setup(()=>deferred);
  late.update(-205,45);
  assert.equal(late.m.state().busy,1);
  late.stop();
  resume(model);
  await new Promise(resolve=>setImmediate(resolve));
  assert.equal(disposed,5);
  assert.equal(late.m.state().loads.length,0);
  assert.equal(late.m.state().busy,0);
});
