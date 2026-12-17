import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { lstat, mkdir, mkdtemp, readFile, realpath, rename, rm, writeFile } from 'node:fs/promises';
import { dirname, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { buildSite } from './build.mjs';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const { values } = parseArgs({ options: { repeat: { type: 'boolean' } } });
const python = process.env.PAINTINGS_PYTHON || (process.platform === 'win32' ? 'python' : 'python3');
const zipName = 'into-the-paintings-v1.1.0-rc1-web.zip';
const control = 'f2df10f0fc472885f76b64e28a3afac8caa5052fb0887bb3ec44ccc8abc38211';
const digest = data => createHash('sha256').update(data).digest('hex');
const expected = new Map((await readFile(resolve(root, 'docs/evidence/phase-15/pr28-sha256.txt'), 'utf8'))
  .trimEnd().split(/\r?\n/).map(line => [line.slice(66), line.slice(0, 64)]));
assert.equal(expected.size, 321);

async function ensureParent(parent, name) {
  const dir = resolve(parent, name);
  await mkdir(dir).catch(error => { if (error.code !== 'EEXIST') throw error; });
  if (!(await lstat(dir)).isDirectory() || relative(dir, await realpath(dir))) {
    throw new Error('Expected a regular packaging parent directory.');
  }
  return dir;
}

// Git checkouts differ in line endings. Only accept a conversion that exactly
// reproduces the corresponding PR #28 digest. Never normalize the checkout.
async function checkFiles(site, files, allowEol = false) {
  assert.deepEqual(files, [...expected.keys()]);
  let restored = 0;
  for (const name of files) {
    const path = resolve(site, name);
    const bytes = await readFile(path);
    if (digest(bytes) === expected.get(name)) continue;
    if (allowEol && /\.(js|css|html|svg|json|txt)$/.test(name)) {
      const lf = bytes.toString('utf8').replaceAll('\r\n', '\n');
      const match = [lf, lf.replaceAll('\n', '\r\n')].find(value => digest(value) === expected.get(name));
      if (match !== undefined) {
        await writeFile(path, match);
        restored++;
        continue;
      }
    }
    throw new Error('Runtime differs from the frozen PR #28 file ' + name);
  }
  return restored;
}

async function packageOnce(dir) {
  const web = resolve(dir, 'web');
  const files = await buildSite(web);
  const restored = await checkFiles(web, files, true);
  const report = JSON.parse(execFileSync(python, [
    '-B', resolve(root, 'scripts/package_zip.py'), web, dir, zipName,
  ], { input: JSON.stringify(files), encoding: 'utf8' }));
  assert.equal(report.zipSha256, control, 'ZIP differs from PR #28. Check Python/zlib versions and build inputs.');
  assert.equal(report.zipBytes, 20184799);
  assert.equal(report.runtimeBytes, 65001169);
  assert.equal(report.files, expected.size);
  console.log(`Clean build verified · ${restored} line endings restored · ${report.files} files`);
}

const parent = await ensureParent(await ensureParent(root, '.review-output'), 'phase-15');
// Reserve a fresh directory atomically. An occupied rc1 always fails closed.
const output = values.repeat ? await mkdtemp(resolve(parent, 'repeat-')) : resolve(parent, 'rc1');
if (!values.repeat) await mkdir(output);
const work = await mkdtemp(resolve(output, '.candidate-build-'));
try {
  const second = await mkdtemp(resolve(work, 'second-'));
  await packageOnce(work);
  await packageOnce(second);
  const artifacts = [zipName, 'runtime-inventory.json', 'SHA256SUMS.txt'];
  for (const file of artifacts) {
    assert((await readFile(resolve(work, file))).equals(await readFile(resolve(second, file))), file);
  }
  assert.equal(await readFile(resolve(work, artifacts[2]), 'utf8'), `${control}  ${zipName}\n`);
  assert.equal(digest(await readFile(resolve(work, zipName))), control);
  const site = resolve(output, 'static');
  await mkdir(site);
  execFileSync(python, ['-B', '-m', 'zipfile', '-e', resolve(work, zipName), site]);
  await checkFiles(site, [...expected.keys()]);
  for (const file of artifacts) await rename(resolve(work, file), resolve(output, file));
  console.log(relative(root, resolve(output, zipName)));
  console.log(`Two identical archives · 20184799 bytes · SHA-256 ${control}`);
} finally {
  const resolvedWork = await realpath(work);
  if (relative(work, resolvedWork) || relative(output, dirname(resolvedWork))) {
    throw new Error('Release staging path changed during packaging.');
  }
  await rm(resolvedWork, { recursive: true, force: true });
}
