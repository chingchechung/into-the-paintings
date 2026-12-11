import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { lstat, mkdir, mkdtemp, readFile, realpath, rename, rm } from 'node:fs/promises';
import { dirname, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildSite } from './build.mjs';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const output = resolve(root, '.review-output/phase-10-package');
const zipName = 'into-the-paintings-phase-10-verification-web.zip';

await mkdir(output, { recursive: true });
if (!(await lstat(output)).isDirectory() || relative(output, await realpath(output))) {
  throw new Error('The verification artifact directory must be a regular project directory.');
}

const work = await mkdtemp(resolve(output, '.candidate-build-'));
try {
  const web = resolve(work, 'web');
  const inventory = await buildSite(web);
  const python = process.env.PAINTINGS_PYTHON || (process.platform === 'win32' ? 'python' : 'python3');
  const report = JSON.parse(execFileSync(python, [
    '-B', resolve(root, 'scripts/package_zip.py'), web, work, zipName,
  ], { input: JSON.stringify(inventory), encoding: 'utf8' }));
  // Publish the checksum last so a partially copied set cannot appear verified.
  for (const name of [zipName, 'runtime-inventory.json', 'SHA256SUMS.txt']) {
    await rename(resolve(work, name), resolve(output, name));
  }
  const bytes = await readFile(resolve(output, zipName));
  if (bytes.length !== report.zipBytes || createHash('sha256').update(bytes).digest('hex') !== report.zipSha256) {
    throw new Error('Final candidate ZIP failed checksum verification.');
  }
  const checksum = await readFile(resolve(output, 'SHA256SUMS.txt'), 'utf8');
  if (checksum !== `${report.zipSha256}  ${zipName}\n`) {
    throw new Error('Final candidate checksum file does not match the ZIP.');
  }
  console.log('.review-output/phase-10-package/' + zipName + ' · ' + report.zipBytes + ' bytes');
  console.log(`SHA-256 ${report.zipSha256}`);
  console.log(`${report.files} runtime files · ${report.runtimeBytes} bytes uncompressed`);
} finally {
  const resolvedWork = await realpath(work);
  if (relative(work, resolvedWork) || relative(output, dirname(resolvedWork))) {
    throw new Error('Release staging path changed during packaging.');
  }
  await rm(resolvedWork, { recursive: true, force: true });
}
