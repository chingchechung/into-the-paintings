// Compare an unarchived Windows static build against the last release
// verification inventory. Preserve its ZIP and all earlier evidence.
import assert from 'node:assert/strict';
import {join,relative,sep} from 'node:path';
import {createHash} from 'node:crypto';
import {readFile,readdir,writeFile,mkdir} from 'node:fs/promises';

const phase='docs/evidence/phase-12c2/';
const folder=phase+'fixed-lod-study/';
const root='.review-output/phase-12c2/fixed-lod-study/verification/static/';
const previous=JSON.parse(await readFile(phase+'refinement/verification/runtime-inventory.json'));
const hash=data=>createHash('sha256').update(data).digest('hex');
const allowed=['visual-prototype','modular-building-assets','modular-building-review']
  .map(name=>'src/worlds/qingming-riverside/'+name+'.js').sort();
const actual=(await readdir(root,{recursive:true,withFileTypes:true}))
  .filter(entry=>entry.isFile()).map(entry=>relative(root,join(entry.parentPath,entry.name)).split(sep).join('/')).sort();
assert.deepEqual(actual,previous.files.map(item=>item.path).sort());
const files=[],changed=[],lineEndings=[];
for (const {path,sha256} of previous.files){
  const bytes=await readFile(root+path), digest=hash(bytes);
  if(digest!==sha256){
    if(path.endsWith('.js') && hash(bytes.toString().replaceAll('\r\n','\n'))===sha256) lineEndings.push(path);
    else changed.push(path);
  }
  files.push({path,bytes:bytes.length,sha256:digest});
}
assert.deepEqual(changed.sort(),allowed);
assert.equal(actual.filter(p=>p.endsWith('.glb')).length,144);
assert.equal(actual.filter(p=>p.endsWith('.png')).length,25);
assert.deepEqual(actual.filter(p=>p.startsWith('assignments/')),['assignments/manifest.json']);
assert.deepEqual(JSON.parse(await readFile(root+'assignments/manifest.json')),{schemaVersion:1,units:[]});
const summary={baseline:previous.zipSha256,changed,lineEndings,files:files.length,bytes:files.reduce((n,f)=>n+f.bytes,0)};
await mkdir(folder,{recursive:true});
await writeFile(folder+'inventory.json',JSON.stringify({...summary,entries:files},null,2)+'\n');
console.log(summary);
