// Make disposable variants of the same isolated build, never the accepted ZIP.
import {cp,readFile,writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';

const root = '.review-output/phase-12c2/refinement/';
for(const [label,outer] of Object.entries({prefetch:44,extended60:60,extended80:80,extended100:100,silhouette:44})){
  const dest = root+label;
  await cp(root+'trial',dest,{recursive:true});
  const file = dest+'/src/worlds/qingming-riverside/visual-prototype.js';
  const js = await readFile(file,'utf8');
  const mark = 'policy:{bands,anticipation,loadFar}';
  assert.equal(js.split(mark).length,2);
  await writeFile(file,js.replace(mark,'policy:{bands:()=>[18,34,'+outer+'],anticipation'+(label==='silhouette'?',loadFar':'')+'}'));
}
