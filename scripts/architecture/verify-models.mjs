import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { buildingAnchors, buildingFoundation } from '../../src/world/village.js';
import { groundY } from '../../src/world/terrain.js';
import { inspectGlb } from './inspect-glb.mjs';

const root = fileURLToPath(new URL('../../', import.meta.url));
const { values } = parseArgs({ options: {
  output: { type: 'string' },
  validator: { type: 'string' },
  'compare-root': { type: 'string' },
  smoke: { type: 'string' },
} });
const require = createRequire(import.meta.url);
const validator = values.validator ? require(resolve(values.validator)) : null;
const records = [];

async function validate(bytes, filename) {
  if (!validator) return null;
  const result = await validator.validateBytes(new Uint8Array(bytes), { uri: filename, maxIssues: 100 });
  const { validatorVersion, issues: { numErrors, numWarnings, numInfos, numHints, messages } } = result;
  assert.equal(numErrors, 0, JSON.stringify(messages, null, 2));
  return { version: validatorVersion, numErrors, numWarnings, numInfos, numHints, messages };
}

if (values.smoke) {
  const bytes = await readFile(resolve(values.smoke));
  records.push({ id: 'metric-smoke', ...inspectGlb(bytes), validator: await validate(bytes, 'metric-smoke.glb') });
} else {
  for (const id of ['church', 'west-branch-house']) {
    const placement = buildingAnchors.find((anchor) => anchor.id === id);
    const foundation = buildingFoundation(placement, groundY);
    const plinth = foundation.top - foundation.bottom;
    const filename = `assets/models/${id}.glb`;
    const editableFile = `blender/source/${id}.blend`;
    const bytes = await readFile(resolve(root, filename));
    const editable = await readFile(resolve(root, editableFile));
    const metrics = inspectGlb(bytes, plinth + 2.02);
    const regenerated = values['compare-root']
      ? inspectGlb(await readFile(resolve(values['compare-root'], filename)), plinth + 2.02)
      : null;
    if (regenerated) assert.equal(regenerated.geometrySha256, metrics.geometrySha256, `${id}: repeated positions, normals, UVs, indices and transforms`);
    records.push({
      id, filename, editableFile, editableBytes: editable.length,
      editableSha256: createHash('sha256').update(editable).digest('hex'),
      ...metrics, placement: { ...placement, foundation },
      regenerated: regenerated ? { sha256: regenerated.sha256, geometrySha256: regenerated.geometrySha256 } : null,
      validator: await validate(bytes, `${id}.glb`),
    });
  }
}

if (values.output) {
  const output = resolve(values.output);
  await mkdir(dirname(output), { recursive: true });
  await writeFile(output, `${JSON.stringify(records, null, 2)}\n`);
}
for (const record of records) {
  console.log(`${record.id}: ${record.bytes} bytes, ${record.triangles} triangles, ${record.bounds.size.map((value) => value.toFixed(3)).join(' × ')} m; validator ${record.validator ? `${record.validator.numErrors} errors, ${record.validator.numWarnings} warnings` : 'not requested'}`);
}
