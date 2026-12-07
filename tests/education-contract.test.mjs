import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtemp, readFile, rmdir, unlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';
import { acceptsAnswer, ContractError, validateManifest, validateUnit } from '../src/education/contract.js';
import { contractCases, formCases, sampleUnit, videoCases, videoUrl } from './education-contract-cases.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const python = (args, options = {}) => {
  const result = spawnSync(process.env.PHASE6_PYTHON ?? 'python', ['-B', ...args], { cwd: root, encoding: 'utf8', ...options });
  if (result.error) throw result.error;
  return result;
};

test('v1/v2 units retain four/five ordered questions and preserve accepted-label order on a normalized copy', () => {
  for (const version of [1, 2]) for (const count of [4, 5]) {
    const original = sampleUnit(version, count);
    const unique = JSON.stringify(original);
    const unit = validateUnit(original, 'S01');
    assert.equal(unit.schemaVersion, version);
    assert.equal(unit.title, '合成測試 🧪');
    assert.deepEqual(unit.questions.map(({ id }) => id), ['Q01', 'Q02', 'Q03', 'Q04', 'Q05'].slice(0, count));
    assert.equal(unit.questions[0].questionVideoUrl, videoUrl);
    assert.equal(unit.questions[0].prompt, 'synthetic\n 文本');
    assert.equal(unit.questions[0].explanationText, '');
    assert.deepEqual(unit.questions[0].options, ['first', '第二', 'third', 'fourth'].slice(0, version === 1 ? 4 : 3));
    if (version === 2) {
      assert.deepEqual(unit.questions[0].correctOptions, ['C', 'A']);
      assert.notEqual(unit.questions[0].correctOptions, original.questions[0].correctOptions);
      assert.equal(unit.questions[1].options.length, 4);
    } else assert.equal(unit.questions[0].correctOption, 'B');
    assert.equal(JSON.stringify(original), unique);
  }
  const requiredOnly = sampleUnit();
  delete requiredOnly.questions[0].title;
  delete requiredOnly.questions[0].prompt;
  delete requiredOnly.questions[0].explanationText;
  assert.deepEqual(Object.keys(validateUnit(requiredOnly).questions[0]), ['id', 'questionVideoUrl', 'explanationVideoUrl', 'options', 'correctOption']);
});

test('single answers accept either teacher-accepted label and exclude combined labels or malformed choices', () => {
  const first = validateUnit(sampleUnit()).questions[0];
  const second = validateUnit(sampleUnit(2)).questions[0];
  assert(acceptsAnswer(first, 'B'));
  assert(!acceptsAnswer(first, 'A'));
  assert(acceptsAnswer(second, 'A'));
  assert(acceptsAnswer(second, 'C'));
  for (const label of ['B', 'D', 'a', ' A ', 'AC', ['A'], ['A', 'C'], null]) assert(!acceptsAnswer(second, label));
  assert(!acceptsAnswer({ ...second, correctOption: 'C' }, 'C'));
  assert(!acceptsAnswer({ ...second, correctOptions: ['C', 'D'] }, 'C'));
  assert(!acceptsAnswer({ ...second, correctOptions: ['C', 'C'] }, 'C'));
});

test('strict public URL behavior distinguishes supported forms, placeholders, and lookalike destinations', () => {
  for (const [valid, url] of videoCases) {
    const raw = sampleUnit(2);
    raw.questions[0].questionVideoUrl = url;
    if (valid) assert.equal(validateUnit(raw).questions[0].questionVideoUrl, url.trim());
    else assert.throws(() => validateUnit(raw), { name: 'ContractError', path: 'questions[0].questionVideoUrl' });
  }
  for (const [valid, url] of formCases) {
    const raw = { ...sampleUnit(), googleFormUrl: url };
    if (valid) assert.equal(validateUnit(raw).googleFormUrl, url);
    else assert.throws(() => validateUnit(raw), { name: 'ContractError', path: 'googleFormUrl' });
  }
});

test('manifest supports zero to twelve exact independent entries and cannot name paths outside the allowlist', () => {
  assert.deepEqual(validateManifest({ schemaVersion: 1, units: [] }), { schemaVersion: 1, units: [] });
  const units = Array.from({ length: 12 }, (_, index) => {
    const unitId = `S${String(index + 1).padStart(2, '0')}`;
    return { unitId, title: `　Synthetic ${index}　`, file: `${unitId}.json` };
  }).reverse();
  const data = { schemaVersion: 1, units };
  assert.deepEqual(validateManifest(data).units.map(({ unitId }) => unitId), units.map(({ unitId }) => unitId));
  assert.equal(validateManifest(data).units[0].title, 'Synthetic 11');
  assert.throws(() => validateManifest({ ...data, units: [...units, units[0]] }), ContractError);
  assert.throws(() => validateManifest({ ...data, units: [units[0], units[0]] }), ContractError);
  for (const file of ['file:///S12.json', '../S12.json', 'S12.json?v=1', 's12.json', 'S12.json\n']) {
    assert.throws(() => validateManifest({ ...data, units: [{ ...units[0], file }] }), ContractError);
  }
});

test(`browser and independent Python validators agree on ${contractCases.length} synthetic cases and their normalized values`, () => {
  const driver = `
import json, sys
from tools.validate_assignments import ContractError, validate_manifest, validate_unit
results = []
for name, kind, raw, *args in json.load(sys.stdin.buffer):
    try:
        result = validate_manifest(raw) if kind == 'manifest' else validate_unit(raw, *args)
        results.append([name, True, result])
    except ContractError:
        results.append([name, False, None])
print(json.dumps(results))
`;
  const command = python(['-c', driver], { input: JSON.stringify(contractCases) });
  assert.equal(command.status, 0, command.stderr);
  const browser = contractCases.map(([name, type, raw, expected]) => {
    try {
      return [name, true, type === 'unit' ? validateUnit(raw, expected) : validateManifest(raw)];
    } catch (error) {
      assert(error instanceof ContractError);
      return [name, false, null];
    }
  });
  const offline = JSON.parse(command.stdout);
  for (const [index, [name]] of browser.entries()) assert.deepEqual(browser[index], offline[index], name);
  assert(browser.some(([, valid]) => valid) && browser.some(([, valid]) => !valid));
});

test('the offline CLI checks only explicitly allowlisted sibling files and reports missing, malformed and mismatched exports', async (t) => {
  const folder = await mkdtemp(join(tmpdir(), 'paintings-契約-'));
  const manifest = join(folder, 'manifest.json');
  const unit = join(folder, 'S01.json');
  const unlisted = join(folder, 'S02.json');
  t.after(async () => {
    await Promise.all([manifest, unit, unlisted].map(async (path) => {
      try { await unlink(path); } catch (error) { if (error.code !== 'ENOENT') throw error; }
    }));
    await rmdir(folder);
  });
  const content = JSON.stringify({ schemaVersion: 1, units: [{ unitId: 'S01', title: '　合成測試 🧪　', file: 'S01.json' }] });
  const cli = (...paths) => python(['tools/validate_assignments.py', ...paths]);
  await Promise.all([writeFile(manifest, content), writeFile(unit, JSON.stringify(sampleUnit(2))), writeFile(unlisted, '{unlisted')]);
  assert.equal(cli(manifest, unit).status, 0);
  assert.equal(await readFile(manifest, 'utf8'), content);
  await writeFile(unit, JSON.stringify({ ...sampleUnit(2), title: 'Unmatched' }));
  assert.match(cli(manifest).stderr, /title/i);
  await writeFile(unit, '{malformed');
  assert.match(cli(manifest).stderr, /UTF-8 JSON/);
  await unlink(unit);
  assert.match(cli(manifest).stderr, /regular local JSON file/);
  assert.equal(cli(manifest).status, 1);
});
