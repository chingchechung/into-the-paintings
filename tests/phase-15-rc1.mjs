import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { verifySite } from './phase-15-site.mjs';

const pins = await readFile(new URL('../docs/evidence/phase-15/pr28-sha256.txt', import.meta.url), 'utf8');
const rows = pins.trimEnd().split(/\r?\n/);
assert.equal(rows.length, 321);
await verifySite('rc1', 'f2df10f0fc472885f76b64e28a3afac8caa5052fb0887bb3ec44ccc8abc38211', rows);
