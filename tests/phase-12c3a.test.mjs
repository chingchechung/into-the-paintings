import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {remaining,core} from '../scripts/architecture/remaining-profile.mjs';
import {reaches} from '../scripts/architecture/ordinary-profile.mjs';
import {buildings,directory} from '../src/worlds/qingming-riverside/modular-building-registry.js';
import {structures,ordinaryBuildings,additions} from '../src/worlds/qingming-riverside/architecture-catalog.js';
import {proxyFilter} from '../src/worlds/qingming-riverside/modular-building-batches.js';
import {examine} from '../src/worlds/qingming-riverside/modular-building-resources.js';

const json=async file=>JSON.parse(await readFile('docs/evidence/'+file+'.json'));
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
test('the accepted 34 retain all alternatives, 21 additional ordinary exteriors and one specialist have just LOD0',async()=>{
  assert.deepEqual([buildings.length,ordinaryBuildings.length,structures.length],[34,55,56]);
  assert.equal(new Set(structures.map(p=>p.id)).size,56);
  assert(buildings.every(p=>p.files.length===3));
  assert.deepEqual(structures.filter(p=>!ordinaryBuildings.includes(p)).map(p=>p.id),['rural-theater']);
  const groups=['R2a','R2b','R3','R4','R1'];
  assert.deepEqual(groups.map(k=>additions.filter(p=>p.region===k).length),[1,11,5,4,1]);
  const originals=await json('phase-12c2/final/runtime-inventory');
  for(const row of originals.files.filter(r=>/\.(glb|png|bin)$/.test(r.path))){
    const source=row.path.replace('assets/materials/buildings/','blender/materials/architecture/');
    assert.equal(hash(await readFile(source)),row.sha256,row.path);
  }
  const sources=await json('phase-12c3a/sources');
  const {records}=await json('phase-12c3a/validation');
  for (const host of remaining){
    const p=additions.find(a=>a.id===host.id),r=records.find(a=>a.id===host.id);
    for(const key of ['cell','pivot','yaw','variantId','envelope','roles','policy'])assert.deepEqual(p[key],host[key]);
    assert.deepEqual(p.levels,[0]);
    assert.equal(p.files.length,1);
    const [file]=p.files;
    assert.equal(file.file,p.id+'-lod0.glb');
    const bytes=await readFile(directory+file.file);
    assert.equal(hash(bytes),file.sha256);
    examine(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),p,0);
    const source=sources.find(s=>s.editable.endsWith('/'+p.id+'-lod0.blend'));
    assert.equal(hash(await readFile(source.editable)),source.blendSha256);
    const c=r.clearance;
    assert(r.contacts && c.inset>=0 && c.street.low>=c.street.collider && c.river>0 &&
      c.stalls>0 && c.stallEaves>0 && c.track>0 && c.adjacent.m>0 && c.dockAndBoat>0);
  }
  assert(records.find(r=>r.id==='waterside-school-candidate').roof[3] <
    records.find(r=>r.id==='overbank-timber-house').roof[0]);
});

test('row and subtree masks retain unrelated instances and restore each failed owner separately',()=>{
  for(const {id,group} of [core,...reaches.flatMap(r=>r.cells)]){
    const specs=structures.filter(p=>p.cell===id);
    if(!specs.length)continue;
    const filter=proxyFilter(group,specs), singles=[],batches=[];
    group.traverse(m=>{
      if(m.userData.owner && specs.some(p=>p.id===m.userData.owner))singles.push(m);
      if(m.userData.owners)batches.push({m,count:m.count,original:m.instanceMatrix.array.slice()});
    });
    for(const failed of [null,...specs]){
      const active=new Set(specs.filter(p=>p!==failed).map(p=>p.id));
      filter.mask(active);
      for(const m of singles)assert.equal(m.visible,!active.has(m.userData.owner));
      for(const {m,count,original} of batches){
        let n=0;
        for(let i=0;i<count;i++)if(!active.has(m.userData.owners[i])){
          assert.deepEqual(m.instanceMatrix.array.subarray(n*16,n*16+16),original.subarray(i*16,i*16+16));
          n++;
        }
        assert.equal(m.count,n);
      }
    }
    filter.mask(new Set());
  }
});
