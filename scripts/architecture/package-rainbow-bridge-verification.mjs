import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdir, realpath } from 'node:fs/promises';
import { dirname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildSite } from '../build.mjs';

const root = fileURLToPath(new URL('../../', import.meta.url));
assert(process.argv[2], 'Supply a fresh isolated verification directory.');
const phase = resolve(root, '.review-output', 'phase-12a');
const output = resolve(process.argv[2]);
assert(output.startsWith(phase + sep), 'Use an ignored Phase 12A verification path.');
assert.equal(await realpath(dirname(output)), dirname(output), 'Use a regular isolated parent directory.');
await mkdir(output);
const stage = join(output, 'static');
const files = await buildSite(stage);
const result = spawnSync(process.env.PYTHON_EXECUTABLE || 'python', [
  '-B', join(root, 'scripts', 'package_zip.py'), stage, output, 'into-the-paintings-phase-12a2-verification-web.zip',
], { input: JSON.stringify(files), encoding: 'utf8' });
if (result.error) throw result.error;
if (result.status !== 0) throw new Error(result.stderr);
console.log(result.stdout.trim());
