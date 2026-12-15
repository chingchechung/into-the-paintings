// Produce a portable file:// review, without fetch, a dev server or a scene dependency.
import assert from 'node:assert/strict';
import {writeFile,readFile,stat} from 'node:fs/promises';
const root='docs/evidence/phase-12c3a/views/';
const load=async name=>{
  const records=JSON.parse(await readFile(root+name+'/index.json'));
  for(const shot of records)assert((await stat(root+name+'/'+shot.id+'.jpg')).size>8000);
  return records;
};
const shots=await load('after'),samples=await load('samples'),motion=await load('motion');
assert.deepEqual(shots,await load('before'));
assert.equal(shots.length,59);
for(const sample of samples)assert.deepEqual(sample,shots.find(s=>s.id===sample.id));
assert.equal(motion.length,28);
const data={shots,samples:samples.map(s=>s.id),motion};
await writeFile(root+'data.js','const gallery = '+JSON.stringify(data)+';\n');
