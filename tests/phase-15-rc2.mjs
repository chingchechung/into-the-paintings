import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { verifySite } from './phase-15-site.mjs';

const pins = await readFile(new URL('../docs/evidence/phase-15/pr28-sha256.txt', import.meta.url), 'utf8');
const rows = pins.trimEnd().split(/\r?\n/);
assert.equal(rows.length, 321);
const hashes = new Map(rows.map(line => [line.slice(66), line.slice(0,64)]));
const delta = await readFile(new URL('../docs/evidence/phase-15/rc2-changes-sha256.txt', import.meta.url), 'utf8');
const changes = delta.trimEnd().split(/\r?\n/);
assert.deepEqual(changes.map(line => line.slice(66)), [
  'src/main.js',
  'src/painting-registry.js',
  'src/worlds/qingming-riverside/ground-motif.js',
  'src/worlds/qingming-riverside/landscape-prototype.js',
  'src/worlds/qingming-riverside/visual-prototype.js',
]);
for (const line of changes) {
  const path = line.slice(66);
  assert.notEqual(hashes.get(path), line.slice(0,64));
  hashes.set(path, line.slice(0,64));
}
assert.equal(hashes.size, 322);
const expected = [...hashes.keys()].sort().map(path => hashes.get(path) + '  ' + path);
// The release must pass the identical RC2 pins, marker checks and HTTP workflows.
const release = process.argv[2] === '--release';
const site = release ? process.argv[3] : '.review-output/phase-15/rc2/static';
await verifySite(release ? 'release' : 'rc2',
  '4a3c387dbc8cc31846a88cc7ffbfa37efcbbea6f1299cd8b4149a55d1bddf70b', expected, site);
const root = fileURLToPath(new URL('../', import.meta.url));
execFileSync(process.execPath, ['--test', 'tests/phase-15-rc2.test.mjs'], {
  stdio: 'inherit', cwd: root, env: { ...process.env, RC2_SITE: site },
});
