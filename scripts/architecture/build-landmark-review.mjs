// Split only the generated review copy, before the spatial cell traversal caches its meshes.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { copyFile, cp, mkdir, readFile, realpath, writeFile } from 'node:fs/promises';
import { dirname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { specs } from './landmark-profile.mjs';

const root=fileURLToPath(new URL('../../',import.meta.url));
const phase=join(root,'.review-output','phase-12b');
const [ordinary,samples,output]=process.argv.slice(2).map(p=>resolve(p));
assert([ordinary,samples,output].every(p=>p.startsWith(phase+sep)) && dirname(output)===phase);
for (const path of [phase,ordinary,samples]) assert.equal(await realpath(path),path);
assert.deepEqual(JSON.parse(await readFile(join(ordinary,'assignments/manifest.json'))),{schemaVersion:1,units:[]});
const records=JSON.parse(await readFile(join(samples,'validation.json')));
assert.deepEqual(records.map(r=>r.source.sampleId),Object.keys(specs));
await mkdir(output);
await cp(ordinary,output,{recursive:true,force:false});
await mkdir(join(output,'samples'));
const inventory={};
for (const {source,sha256,bytes,triangles,meshCount,khronos} of records) {
  const id=source.sampleId;
  const data=await readFile(join(samples,id,id+'.glb'));
  assert.equal(createHash('sha256').update(data).digest('hex'),sha256);
  assert.equal(khronos.numErrors+khronos.numWarnings,0);
  await writeFile(join(output,'samples',id+'.glb'),data);
  inventory[id]={spec:specs[id],bytes,triangles,meshCount};
}
await writeFile(join(output,'landmark-data.js'),'export default '+JSON.stringify(inventory)+';\n');
for (const file of ['gallery.js','gallery.css','views.js']) {
  await copyFile(join(root,'review','phase-12b',file),join(output,file));
}
const entry=join(output,'index.html');
const html=await readFile(entry,'utf8');
await writeFile(entry,html.replace('</head>',`<link rel="stylesheet" href="./gallery.css">
  <script>
    const query = new URLSearchParams(location.search);
    for (const [key,value] of Object.entries({painting:'qingming-riverside',review:'1','environment-motion':'off'}))
      query.set(key,value);
    history.replaceState(null,'','?'+query);
  </script></head>`));

async function adapt(file,imports,edits) {
  const path=join(output,'src/worlds/qingming-riverside',file+'.js');
  let code=(await readFile(path,'utf8')).replaceAll('\r\n','\n');
  for (const [before,after] of edits) {
    assert.equal(code.split(before).length,2,'Expected one reviewed insertion point for '+before);
    code=code.replace(before,after);
  }
  await writeFile(path,`import { ${imports} } from '../../../gallery.js';\n`+code);
}
await adapt('handscroll-city','proxy, keep',[
  ['extra.push(addGate(batch, footprints));',"keep('gate', addGate(proxy.gate, footprints));"],
]);
await adapt('handscroll-east','proxy, keep',[
  ['reach.add(...createTimberBridge(footprints));',"keep('timber', ...createTimberBridge(footprints));"],
  ['batch.building(x, y, z, w, h, d,',"(id === 'songzhu-hall-candidate' ? proxy.songzhu : batch).building(x, y, z, w, h, d,"],
  ['const gateBraces = ceremonialGateway(threshold, footprints, landmark);',
    "keep('gateway', ceremonialGateway(proxy.gateway, footprints, landmark));"],
  ['entrance.add(lowArch, gateBraces);','entrance.add(lowArch);'],
  ['pavilion(batch, footprints, center,','pavilion(proxy.island, footprints, center,'],
  ['pavilion(batch, footprints, 480,','pavilion(proxy.outlook, footprints, 480,'],
  ['const y = 1.2;\n    batch.box(x, y + .38',`const y = 1.2;
    const body = id === 'garden-palace-central' ? proxy.palace : batch;
    body.box(x, y + .38`],
  ['batch.box(x, y + .60, z, w + .86','body.box(x, y + .60, z, w + .86'],
  ['batch.building(x, y + .76','body.building(x, y + .76'],
  ['batch.roof(x, y + h + 1.17','body.roof(x, y + h + 1.17'],
]);
await adapt('visual-prototype','attach, install, resetCounters',[
  ['const terrain = createHandscrollTerrain();','attach(reaches);\n  const terrain = createHandscrollTerrain();'],
  ['renderer.info.reset();','resetCounters();\n    renderer.info.reset();'],
  ['restore();\n  sizeFrame();','restore();\n  sizeFrame();\n  install({ scene, camera, canvas, stage });'],
]);
console.log('Isolated landmark gallery ready at',output);
