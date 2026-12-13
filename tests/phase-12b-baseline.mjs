// Compare the extracted control and candidate using each site's own construction code.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile, readdir, writeFile } from 'node:fs/promises';
import { join, relative } from 'node:path';
import { pathToFileURL } from 'node:url';
import { landmarks } from '../src/worlds/qingming-riverside/landmark-registry.js';

const [control, candidate, receipt] = process.argv.slice(2);
assert(control && candidate && receipt);
const dir='src/worlds/qingming-riverside/';
const hashes = {
  'rainbow-bridge.glb':'05b64a1aab367c56c544075d9bdfc86de3893e279aeab5a92725795c6413ce9e',
  'rainbow-bridge-lod1.glb':'a916ae704e77423d131694d6ff78910c26c5aee2faf2b34c68782bf1f9e5c9ed',
  'rainbow-bridge-lod2.glb':'4864818b382dc28eedab34db973a4a84f824beeb287cc8268670575b9b1cdb67',
};
const sha=b=>createHash('sha256').update(b).digest('hex');
async function files(folder) {
  const entries=await readdir(folder,{recursive:true,withFileTypes:true});
  return entries.filter(f=>f.isFile()).map(f=>relative(folder,join(f.parentPath,f.name)).replaceAll('\\','/')).sort();
}
async function geometry(root) {
  const module=name=>import(pathToFileURL(join(root,dir,name+'.js')));
  const {groundY}=await module('landscape-prototype');
  const city=await module('handscroll-city');
  const east=await module('handscroll-east');
  const {primaryRoads,questionSites,handscrollLimits,timberBridge,regions}=await module('handscroll-layout');
  const reaches=[city.createCityReach({groundY}),east.createEastReach({groundY})];
  const structures=reaches.map(({cells,footprints,landmarks,roads})=>({
    cells:cells.map(({id,centerX,halfSpan})=>({id,centerX,halfSpan})),footprints,landmarks,roads,
  }));
  return JSON.stringify({primaryRoads,questionSites,handscrollLimits,timberBridge,regions,structures,
    gate:city.cityGate,crossing:city.cityCrossing},(_,v)=>typeof v==='function'?v.toString().replaceAll('\r\n','\n'):v);
}
const before=await files(control), after=await files(candidate);
assert.equal(before.length,113);
const expected=before.concat(landmarks.flatMap(l=>l.files),['registry','assets','textures'].map(k=>dir+'landmark-'+k+'.js'));
assert.deepEqual(after,expected.sort());
const changed=[];
for(const name of before) {
  if(!(await readFile(join(control,name))).equals(await readFile(join(candidate,name)))) changed.push(name);
}
assert.deepEqual(changed,['handscroll-cells','handscroll-city','handscroll-east','visual-prototype'].map(k=>dir+k+'.js'));
for(const [file,digest] of Object.entries(hashes)) {
  const name='assets/worlds/qingming-riverside/hero-assets/'+file;
  for(const root of ['.',control,candidate]) assert.equal(sha(await readFile(join(root,name))),digest);
}
const manifest=JSON.parse(await readFile(join(candidate,'assignments/manifest.json')));
assert.deepEqual(manifest,{schemaVersion:1,units:[]});
assert.deepEqual(after.filter(path=>path.startsWith('assignments/')),['assignments/manifest.json']);
const reference=await geometry(control);
assert.deepEqual(JSON.parse(await geometry(candidate)),JSON.parse(reference));
const counts=JSON.parse(reference).structures.map(r=>({footprints:r.footprints.length,roads:r.roads.length,cells:r.cells.length}));
const result={before:before.length,after:after.length,changed,identical:before.length-changed.length,manifest,
  hashes,matchingSpatialDataSha256:sha(reference),counts};
await writeFile(receipt,JSON.stringify(result,null,2)+'\n');
console.log(result);
