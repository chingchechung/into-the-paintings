import assert from 'node:assert/strict';
import { readFile,writeFile } from 'node:fs/promises';
import { buildings,maps,directory } from '../../src/worlds/qingming-riverside/modular-building-registry.js';

const spec = 'docs/asset-specifications/qingming-riverside/asset-inventory.json';
const receipt = 'docs/evidence/phase-12c2/validation/assets.json';
export const mapping = {
  H1:{lime_wall:'lime_wall',timber_frame:'timber_frame',roof_tile:'roof_tile',stone_threshold:'stone_threshold'},
  S1:{timber_frame:'timber_frame',wall_infill:'wall_infill',roof_tile:'roof_tile',awning:'awning'},
  commercial:{rendered_wall:'wall_infill',timber_frame:'timber_frame',tile_roof:'roof_tile',cloth_awning:'awning',painted_sign:'timber_frame'},
  inn:{plaster_wall:'wall_infill',timber_gallery:'timber_frame',roof_tile:'roof_tile',stone_sill:'stone_threshold',awning:'awning'},
  court:{court_wall:'lime_wall',weathered_plaster:'lime_wall',roof_tile:'roof_tile',courtyard_paving:'stone_threshold',gate:'timber_frame'},
  dome:{weathered_plaster:'lime_wall',roof_tile:'roof_tile',round_window_trim:'stone_threshold',framing:'timber_frame'},
};

export async function reconcile(inventory) {
  const {levels,errors,warnings} = JSON.parse(await readFile(receipt));
  assert(!errors && !warnings && levels.length===102);
  const hosts = buildings.map(p=>{
    const c = inventory.assetClasses.find(a=>a.currentWorldPlacement.some(r=>r.proxyId===p.id));
    const roles = c.id==='commercial-buildings'?'commercial':p.type;
    assert.deepEqual([...new Set(Object.values(mapping[roles]))].sort(),p.roles.toSorted());
    const models = p.files.map(({file,sha256},lod)=>{
      const result = levels.find(r=>r.id===p.id&&r.lod===lod);
      assert.equal(sha256,result.sha256);
      return {file,sha256,triangles:result.triangles,blendSha256:result.blendSha256};
    });
    return {id:p.id,category:c.id,cell:p.cell,variant:p.variantId,pivot:p.pivot,yaw:p.yaw,
      family:p.family,roles,sign:p.sign,policy:p.policy,models};
  });
  return {gate:'12C.2',validation:'geometry and dependencies passed',instructor:'pending',
    contract:'Overrides the Phase 11C proposed file templates for the listed hosts only. Replace .glb with .blend for editable sources.',
    generator:'blender/worlds/qingming-riverside/scripts/ordinary_buildings.py',
    editable:'blender/worlds/qingming-riverside/ordinary/',directory,receipt,mapping,maps,hosts};
}
if (import.meta.main) {
  const inventory = JSON.parse(await readFile(spec));
  inventory.ordinaryProduction = await reconcile(inventory);
  await writeFile(spec,JSON.stringify(inventory,null,2)+'\n');
}
