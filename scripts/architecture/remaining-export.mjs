import assert from 'node:assert/strict';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {identity,images,externalize} from './shared-map-export.mjs';
import {directory,maps,buildings} from '../../src/worlds/qingming-riverside/modular-building-registry.js';
import {remaining,samples} from './remaining-profile.mjs';

const [folder,mode,repeat='.review-output/phase-12c3a/repeat']=process.argv.slice(2);
assert(['samples','production'].includes(mode));
const full=mode==='production';
const selected=full?remaining:remaining.filter(p=>samples.includes(p.id));
const generated=[],report=[];
const archive='blender/worlds/qingming-riverside/remaining/';
if(full) await mkdir(archive,{recursive:true});
for(const p of selected){
  const {id,variantId,seed,cell,region,family,type,envelope,yaw,pivot,roles,policy,awning,sign}=p;
  const label=id+'-lod0', file=label+'.glb';
  assert(!buildings.some(s=>s.id===id));
  const read=async(base,ext)=>readFile(base+'/'+label+'/'+label+ext);
  const source=JSON.parse(await readFile(folder+'/'+label+'/authoring.json'));
  const embedded=await read(folder,'.glb'),blend=await read(folder,'.blend');
  assert.equal(identity(embedded).sha256,source.glbSha256);
  assert.equal(identity(blend).sha256,source.blendSha256);
  const data=externalize(embedded,p,0);
  if(full){
    assert.deepEqual(await read(repeat,'.glb'),embedded,id);
    await writeFile(archive+label+'.blend',blend);
    report.push({...source,editable:archive+label+'.blend'});
  }
  await writeFile(directory+file,data);
  const files=[{file,...identity(data)}];
  generated.push({id,variantId,seed,cell,region,family,type,envelope,yaw,pivot,roles,policy,awning,sign,levels:[0],files});
}
for(const m of maps){
  assert.deepEqual(images.get(m.file),await readFile(directory+m.file));
  assert.equal(identity(images.get(m.file)).sha256,m.sha256);
}
assert.equal(images.size,6);
assert.equal(generated.filter(p=>p.type==='stage').length,1);
const catalog="// Generated additions. The original registry and packed far index retain their identities.\n"+
  "import {buildings} from './modular-building-registry.js';\n"+
  "export const additions = [\n"+generated.map(p=>'  '+JSON.stringify(p)).join(',\n')+"\n];\n"+
  "export const ordinaryBuildings = [...buildings,...additions.filter(p=>p.type!=='stage')];\n"+
  "export const structures = [...buildings,...additions];\n";
await writeFile('src/worlds/qingming-riverside/architecture-catalog.js',catalog);
if(full)await writeFile('docs/evidence/phase-12c3a/sources.json',JSON.stringify(report,null,2)+'\n');
console.log(selected.length,'LOD0 assets',generated.reduce((s,p)=>s+p.files[0].bytes,0),'bytes');
