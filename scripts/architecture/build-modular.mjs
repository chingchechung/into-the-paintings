// Create the engineering site only. Refuse to silently apply stale instrumentation.
import assert from 'node:assert/strict';
import { cp, mkdir, readFile, writeFile, copyFile } from 'node:fs/promises';
import { resolve, join } from 'node:path';
import { profile } from './modular-profile.mjs';

const root = resolve('.review-output/phase-12c1');
const out = join(root,'gallery');
const world = join(out,'src/worlds/qingming-riverside');
const models = join(world,'samples');
const input = resolve('review/phase-12c1');
await cp(join(root,'verification/static'),out,{recursive:true});
await mkdir(models,{recursive:true});
for (const {id} of profile) for (const lod of [0,1,2]) {
  const name = id+'-lod'+lod+'.glb';
  await copyFile(join(input,'models',name),join(models,name));
}
for (const name of ['modular-batches.js','modular-manager.js','modular-study.js'])
  await copyFile(join(input,name),join(world,name));
await writeFile(join(world,'modular-profile.js'),'export const profile = '+JSON.stringify(profile)+';\n');

async function patch(name, changes) {
  const path = join(world,name+'.js');
  let s = (await readFile(path,'utf8')).replaceAll('\r\n','\n');
  for (const [match,replacement] of changes) {
    assert.equal(s.split(match).length,2,name+' / '+match);
    s = s.replace(match,replacement);
  }
  await writeFile(path,s);
}
await patch('greybox-parts',[
  ['const entries = new Map();','let owner = null;\n  const entries = new Map();'],
  ['tint, yaw]);','tint, yaw, owner]);'],
  ['group.add(batch);','batch.userData.owners = rows.map(row=>row[8]);\n      group.add(batch);'],
  ['return { box,','return { tag(id) { owner = id; }, box,'],
]);
await patch('handscroll-west',[
  ['batch.building(x, ground, z, width, height, depth, options);','batch.tag(id); $& batch.tag(null);'],
]);
await patch('handscroll-city',[
  ['const front = z < -24 ? 1 : -1;', "batch.tag('city-shop-'+x); $&"],
  ['\n}\n\nfunction buildSideStreet','\n  batch.tag(null);$&'],
]);
await patch('landmark-assets',[['async function fetchModel','export async function fetchModel']]);
await patch('visual-prototype',[
  ['export function mountWorld', "import { createStudy } from './modular-study.js';\n$&"],
  ['let refreshLandmarks,',"const study = review && params.has('modular') ? createStudy({scene,stage,canvas,camera,params,lifecycle,cells,reaches,restore}) : null;\n  $&"],
  ['models.update(camera.position);','$&\n    study?.update();'],
  ['renderer.render(scene, camera);','renderer.render(study?.turntable() ?? scene, camera);'],
  ['  restore();\n  sizeFrame();','  restore();\n  sizeFrame();\n  study?.start();'],
]);
console.log('Built experimental site',out);
