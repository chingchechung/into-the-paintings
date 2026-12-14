import assert from 'node:assert/strict';
import {test} from 'node:test';
import {createHash} from 'node:crypto';
import {readFile,writeFile} from 'node:fs/promises';
import {Triangle,Vector3} from 'three';
import {createBuildingAssets} from '../src/worlds/qingming-riverside/modular-building-assets.js';
import {createHandscrollCells} from '../src/worlds/qingming-riverside/handscroll-cells.js';
import {reaches} from '../scripts/architecture/ordinary-profile.mjs';
import {derive} from '../scripts/architecture/ordinary-far.mjs';
import {simulate} from '../scripts/architecture/ordinary-simulation.mjs';
import {buildings} from '../src/worlds/qingming-riverside/modular-building-registry.js';
import {bands,anticipation} from '../src/worlds/qingming-riverside/modular-building-policy.js';
import {library} from '../src/worlds/qingming-riverside/modular-building-far-index.js';
import {decodeFar} from '../src/worlds/qingming-riverside/modular-building-far.js';
import {bytesOf,detail} from '../src/worlds/qingming-riverside/modular-building-batches.js';

const dir = 'docs/evidence/phase-12c2/';
const raw = await readFile(library.file);
const bytes = raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength);
test('All far meshes reproduce from the accepted LOD2, share one material and match placement bounds',async()=>{
  const {levels} = JSON.parse(await readFile(dir+'validation/assets.json'));
  assert.equal(raw.length,library.bytes);
  assert.equal(createHash('sha256').update(raw).digest('hex'),library.sha256);
  assert.throws(()=>decodeFar(bytes.slice(0,-1)));
  const decoded = decodeFar(bytes);
  const material = new Set(), normal = new Vector3(), t = new Triangle();
  assert.equal(decoded.entries.size,34);
  let offset = 0, size = 0, triangles = 0, deviation = 0;
  for (const [i,p] of buildings.entries()) {
    const {record,data} = await derive(p);
    assert.deepEqual(record,library.entries[i]);
    assert(data.equals(raw.subarray(offset,offset+data.length)),p.id);
    offset += data.length;
    const {source} = decoded.entries.get(p.id);
    assert.equal(source.spec,p);
    const [part] = source.parts, {g} = part;
    assert.equal(source.parts.length,1);
    assert(!part.material.transparent && part.material.depthWrite && part.material.depthTest);
    assert(!part.material.map && part.material.vertexColors);
    material.add(part.material);
    size += bytesOf(g);
    const {position,normal:n} = g.attributes;
    const indices = g.index.array;
    assert.equal(new Set(indices).size,position.count);
    for(let j=0;j<position.count;j++) assert(Math.abs(normal.fromBufferAttribute(n,j).length()-1)<.02,p.id);
    for(let j=0;j<indices.length;j+=3){
      t.setFromAttributeAndIndices(position,indices[j],indices[j+1],indices[j+2]);
      assert(t.getArea()>0,p.id);
      triangles++;
    }
    g.computeBoundingBox();
    const box = [...g.boundingBox.min.toArray(),...g.boundingBox.max.toArray()];
    const expected = levels.find(r=>r.id===p.id && r.lod===2).world.flat();
    const error = Math.max(...box.map((v,k)=>Math.abs(v-expected[k])));
    assert(error<.00035,p.id+' '+error);
    deviation = Math.max(deviation,error);
  }
  assert.equal(offset,raw.length);
  assert.equal(material.size,1);
  assert.equal(decoded.sourceBytes,size);
  console.log({triangles,size,deviation});
  decoded.dispose();
  assert.equal(decoded.entries.size,0);
});

test('Size-dependent hysteresis and directional prefetch are bounded and independent',()=>{
  const values = new Set();
  for (const p of buildings) {
    const range = bands(p);
    values.add(range[2]);
    for (const [i,d] of range.entries()) {
      assert(d>=[18,34,46][i] && d<=[22,40,56][i]);
      assert.equal(detail(i+1,d+.1,range),i===2?null:i+1);
      assert.equal(detail(i+1,d,range),i);
      assert.equal(detail(i,d+4,range),i);
      assert.equal(detail(i,d+4.01,range),i===2?null:i+1);
      assert.equal(anticipation(i+1,range,d+5,.8,false),i);
      assert.equal(anticipation(i+1,range,d+5,-1,true),i===2?2:null);
      assert.equal(anticipation(i+1,range,d+5,-1,false),null);
      assert.equal(anticipation(i+1,range,d+10,1,true),null);
    }
  }
  assert(values.size>1);
});

test('Leaving a cell before its first queued commit clears pending work',async()=>{
  const cells = createHandscrollCells(reaches.flatMap(r=>r.cells),[]);
  let close;
  const manager = createBuildingAssets({cells,reaches,initialPolicy:'auto',lifecycle:{onStop(fn){close=fn;}},
    policy:{bands,loadFar:async()=>decodeFar(bytes)}});
  try {
    await new Promise(done=>setImmediate(done));
    cells.update(-22.6);
    manager.update({x:-22.6,z:23.4});
    assert(manager.state().pending>0 && manager.state().rebuilds.count===1);
    cells.update(-1000);
    manager.update({x:-1000,z:23.4});
    assert.equal(manager.state().pending,0);
    assert.equal(manager.state().batches,0);
  } finally { close(); }
});

test('Bidirectional full route keeps every relevant host represented in both passes and releases resources',async()=>{
  const report = await simulate({bands,anticipation,loadFar:async()=>decodeFar(bytes)});
  assert.equal(report.steps,1686);
  const far = decodeFar(bytes);
  report.farBytes = far.sourceBytes;
  far.dispose();
  if (process.env.PAINTINGS_LOD_REPORT==='1')
    await writeFile(dir+'refinement/route.json',JSON.stringify(report,null,2)+'\n');
  console.log(report.steps,report.sourceBytes,report.farBytes,
    Object.entries(report.peaks).map(([k,v])=>[k,v.max[k]]));
});
