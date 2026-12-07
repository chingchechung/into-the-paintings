import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { detailedBuildingIds } from '../../src/architecture.js';
import { PLAYER } from '../../src/world/config.js';
import { buildingAnchors, buildingFoundation } from '../../src/world/village.js';
import { groundY } from '../../src/world/terrain.js';
import { measureClearance } from './building-clearance.mjs';
import { inspectGlb } from './inspect-glb.mjs';

const root = fileURLToPath(new URL('../../', import.meta.url));
const { values } = parseArgs({ options: {
  output: { type: 'string' },
  validator: { type: 'string' },
  'compare-root': { type: 'string' },
  'compare-new-root': { type: 'string' },
  'phase-4.1': { type: 'boolean' },
  smoke: { type: 'string' },
} });
assert(!(values['compare-root'] && values['compare-new-root']), 'Choose one regeneration root.');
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
  const accepted = JSON.parse(await readFile(resolve(root, 'docs/evidence/phase-4/model-metrics.json'), 'utf8'));
  const ids = values['phase-4.1'] ? accepted.map(({ id }) => id) : detailedBuildingIds;
  for (const id of ids) {
    const placement = buildingAnchors.find((anchor) => anchor.id === id);
    const foundation = buildingFoundation(placement, groundY);
    const plinth = foundation.top - foundation.bottom;
    const filename = `assets/models/${id}.glb`;
    const editableFile = `blender/source/${id}.blend`;
    const bytes = await readFile(resolve(root, filename));
    const editable = await readFile(resolve(root, editableFile));
    const walkingBandHeight = plinth + PLAYER.eyeHeight + PLAYER.radius;
    const metrics = inspectGlb(bytes, walkingBandHeight);
    const editableSha256 = createHash('sha256').update(editable).digest('hex');
    const previous = accepted.find((record) => record.id === id);
    if (previous) {
      assert.equal(metrics.sha256, previous.sha256, `${id}: accepted GLB`);
      assert.equal(metrics.geometrySha256, previous.geometrySha256, `${id}: accepted geometry`);
      assert.equal(editableSha256, previous.editableSha256, `${id}: accepted Blender source`);
    }
    const compareRoot = values['compare-root'] ?? (previous ? null : values['compare-new-root']);
    const regenerated = compareRoot ? inspectGlb(await readFile(resolve(compareRoot, filename)), walkingBandHeight) : null;
    if (regenerated) {
      assert.equal(regenerated.geometrySha256, metrics.geometrySha256, `${id}: repeated positions, normals, UVs, indices and transforms`);
      assert.equal(regenerated.sha256, metrics.sha256, `${id}: repeated GLB including material assignments and embedded maps`);
    }
    records.push({
      id, filename, editableFile, editableBytes: editable.length, editableSha256,
      ...metrics, placement: { ...placement, foundation },
      clearance: { walkingBandHeight, ...measureClearance(placement, foundation, metrics) },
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
