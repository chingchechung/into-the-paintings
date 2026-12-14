// Bake the approved LOD2 stream into a single low-cost, locally served
// silhouette library. Inputs are identified by the shipped registry.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile,writeFile,mkdir } from 'node:fs/promises';
import { Texture,Vector3,Color } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { buildings,directory } from '../../src/worlds/qingming-riverside/modular-building-registry.js';
import { examine,checkShape } from '../../src/worlds/qingming-riverside/modular-building-resources.js';

export const samples = ['stage-village-farmhouse','city-shop-153','city-shop-174','city-shop-189',
  'city-inn-proxy','city-residential-courtyard','city-domed-pavilion'];
export const folder = '.review-output/phase-12c2/refinement';
const evidence = 'docs/evidence/phase-12c2/refinement/';
const sha = b=>createHash('sha256').update(b).digest('hex');
const origin = 'src/worlds/qingming-riverside/';
const file = 'assets/worlds/qingming-riverside/building-far.bin';

// Blender emits individual hard-edged timber boxes as 24 vertices with
// triplicated corners. Reduce shallow facade relief to its double-sided outer
// face only when all eight corners and twelve triangles form an axis-aligned box.
function facade(g,role) {
  const skip = new Set();
  if (role!=='timber_frame') return skip;
  const pos = g.attributes.position, index = g.index.array;
  const groups = new Map();
  for (let i=0;i<index.length;i+=3) {
    const base = Math.floor(index[i]/24)*24;
    if (!groups.has(base)) groups.set(base,[]);
    groups.get(base).push(i);
  }
  for (const [base,tri] of groups) {
    if (tri.length!==12 || base+24>pos.count) continue;
    const ids = tri.flatMap(i=>[index[i],index[i+1],index[i+2]]);
    if (new Set(ids).size!==24 || Math.min(...ids)!==base || Math.max(...ids)!==base+23) continue;
    const axes = [0,1,2].map(k=>[...new Set(ids.map(i=>pos.getComponent(i,k)))].sort((a,b)=>a-b));
    if (axes.some(a=>a.length!==2)) continue;
    const corners = ids.map(i=>[pos.getX(i),pos.getY(i),pos.getZ(i)].join('/'));
    if (new Set(corners).size!==8) continue;
    const [w,h,d] = axes.map(([a,b])=>b-a);
    const [low,high] = axes[2];
    if (d>.19 || h<.25 || w<.055 || Math.abs(high+low)<1 || w>6) continue;
    const outside = high+low>0 ? high : low;
    const keep = tri.filter(i=>[0,1,2].every(j=>pos.getZ(index[i+j])===outside));
    if (keep.length===2) for (const i of tri) if (!keep.includes(i)) skip.add(i);
  }
  return skip;
}

export async function derive(p) {
  const f = p.files[2], bytes = await readFile(directory+f.file);
  assert.equal(sha(bytes),f.sha256);
  const raw = bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength);
  examine(raw,p,2);
  const loader = new GLTFLoader().register(()=>({name:'no-sampling',loadTexture:async()=>new Texture()}));
  const {scene} = await loader.parseAsync(raw,'');
  checkShape(scene,p);
  scene.updateMatrixWorld(true);
  const xyz = new Vector3(), normal = new Vector3(), color = new Color();
  const vertices = [], indices = [], roles = {};
  let original = 0;
  scene.traverse(n=>{
    if (!n.isMesh) return;
    const g = n.geometry, role = n.material.name;
    const skip = facade(g,role), remap = new Map();
    const {position,normal:ns,color:colors} = g.attributes;
    original += g.index.count/3;
    roles[role] = g.index.count/3-skip.size;
    for (let i=0;i<g.index.count;i++) {
      if (skip.has(i-i%3)) continue;
      const k = g.index.getX(i);
      if (!remap.has(k)) {
        xyz.fromBufferAttribute(position,k).applyMatrix4(n.matrixWorld);
        normal.fromBufferAttribute(ns,k).transformDirection(n.matrixWorld);
        color.fromBufferAttribute(colors,k).multiply(n.material.color).convertLinearToSRGB();
        const packed = Buffer.alloc(12);
        for (let j=0;j<3;j++) {
          packed.writeInt16LE(Math.round(3000*xyz.getComponent(j)),2*j);
          packed.writeInt8(Math.round(127*normal.getComponent(j)),6+j);
          packed.writeUInt8(Math.round(255*Math.min(1,color.toArray()[j])),9+j);
        }
        remap.set(k,vertices.length);
        vertices.push(packed);
      }
      indices.push(remap.get(k));
    }
  });
  const faces = Buffer.alloc(2*indices.length);
  indices.forEach((k,i)=>faces.writeUInt16LE(k,2*i));
  const data = Buffer.concat([...vertices,faces]);
  return {data,record:{id:p.id,source:f.sha256,vertices:vertices.length,indices:indices.length},
    evidence:{id:p.id,original,triangles:indices.length/3,roles,bytes:data.length,sha256:sha(data)}};
}
export async function pack(specs,target,stage) {
  const parts = [];
  for (const p of specs) parts.push(await derive(p));
  const data = Buffer.concat(parts.map(p=>p.data));
  let fnv = 2166136261;
  for (const byte of data) fnv = Math.imul(fnv^byte,16777619);
  const index = {file,bytes:data.length,sha256:sha(data),fnv:fnv>>>0,entries:parts.map(p=>p.record)};
  const prefix = target ? target+'/' : '';
  await mkdir(evidence,{recursive:true});
  await mkdir(prefix+origin,{recursive:true});
  await mkdir(prefix+directory+'..',{recursive:true});
  await writeFile(prefix+file,data);
  await writeFile(prefix+origin+'modular-building-far-index.js',
    '// Generated by scripts/architecture/ordinary-far.mjs\nexport const library = '+JSON.stringify(index,null,2)+';\n');
  await writeFile(evidence+stage+'-geometry.json',JSON.stringify({file,bytes:data.length,sha256:index.sha256,
    hosts:parts.map(p=>p.evidence)},null,2)+'\n');
  console.log(stage,specs.length,data.length,parts.reduce((s,p)=>s+p.evidence.triangles,0));
}

if (import.meta.main) {
  const stage = process.argv[2];
  assert(['prototype','production'].includes(stage));
  if (stage==='prototype') await pack(buildings.filter(p=>samples.includes(p.id)),folder+'/prototype',stage);
  else {
    const receipt = JSON.parse(await readFile(evidence+'representatives.json'));
    assert.deepEqual(receipt.hosts.map(p=>p.id),samples);
    assert(receipt.hosts.every(p=>p.far.error<p.proxy.error));
    await pack(buildings,'',stage);
  }
}
