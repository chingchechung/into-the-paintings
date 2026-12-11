import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFile, readdir } from 'node:fs/promises';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const root = new URL('../', import.meta.url);
const directory = 'research-data/IGN/RGE_ALTI/';
const original = 'original-dem.bil';
const expectedHash = 'f328dd5657cd20fb4041887fcfc08c0bcc0e0afb35a547813a7c441077395be6';
const run = (executable, args) => execFileSync(executable, args, { cwd: fileURLToPath(root), encoding: 'utf8' });
const read = (path, encoding) => readFile(new URL(path, root), encoding);

test('the preserved IGN snapshot and its provenance match the recorded original', async () => {
  const raster = await read(directory + original);
  assert.equal(raster.length, 11_200_000);
  assert.equal(createHash('sha256').update(raster).digest('hex'), expectedHash);
  assert.equal((await read(directory + 'SHA256SUMS.txt', 'utf8')).trim(), `${expectedHash}  ${original}`);
  assert.match(await read(directory + 'SOURCE.md', 'utf8'), /Licence Ouverte 2\.0/);
  const metadata = JSON.parse(await read(directory + 'metadata.json', 'utf8'));
  const tracked = JSON.parse(await read('docs/evidence/phase-2/geography-samples.json', 'utf8'));
  assert.equal(metadata.bytes, raster.length);
  assert.equal(metadata.preserved_filename, original);
  for (const field of ['source_url', 'source_sha256', 'retrieved_at_utc', 'ign_catalogue_revision']) {
    assert.equal(metadata[field], tracked[field], field);
  }
  for (const field of ['crs', 'vertical_reference', 'bbox_wsen', 'columns', 'rows', 'spacing_m']) {
    assert.deepEqual(metadata.grid[field], tracked.grid[field], field);
  }
});

test('the geography generator verifies all tracked outputs from its default relative input', () => {
  const output = run(process.env.PAINTINGS_PYTHON || 'python', ['scripts/geography/derive_alpilles.py', '--check']);
  assert.match(output, /alpilles-profile\.js/);
  assert.match(output, /geography-samples\.json/);
  assert.match(run(process.execPath, ['scripts/geography/compare-ridges.mjs', '--check']), /ridge crown/);
});

test('Git ignores the complete local research-data directory', () => {
  const files = [original, 'SHA256SUMS.txt', 'SOURCE.md', 'metadata.json'].map((file) => directory + file);
  assert.deepEqual(run('git', ['check-ignore', '--', ...files]).trim().split(/\r?\n/), files);
  assert.equal(run('git', ['ls-files', '--', 'research-data/']).trim(), '');
});

test('the static build includes the derived profile and excludes raw research data', async () => {
  const output = process.env.PAINTINGS_BUILD_OUTPUT ?? 'dist';
  const paths = (await readdir(new URL(output.replace(/\/?$/, '/'), root), { recursive: true }))
    .map((path) => path.replaceAll('\\', '/'));
  assert(paths.includes('index.html'), 'Run npm run build before npm run test:geography');
  assert(paths.includes('src/world/alpilles-profile.js'));
  assert(!paths.some((path) => path.split('/').includes('research-data') || /\.bil$/i.test(path)));
});
