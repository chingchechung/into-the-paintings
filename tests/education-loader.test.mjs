import assert from 'node:assert/strict';
import test from 'node:test';
import { demoAssignments } from '../src/education/demo.js';
import { createAssignmentLoader } from '../src/education/loader.js';
import { createLearningSession } from '../src/education/session.js';

const directory = 'https://practice.invalid/course/Learning%20World/assignments';

function unit(unitId, key = 'four') {
  const { schemaVersion, questions } = structuredClone(demoAssignments[key]);
  return {
    schemaVersion, unitId, title: `Sample ${unitId} — 示範`,
    googleFormUrl: 'https://forms.gle/7zQKj6mW8x',
    questions: questions.map((question) => ({ ...question,
      questionVideoUrl: 'https://www.youtube.com/watch?v=wF0qK3gL8ZY',
      explanationVideoUrl: 'https://youtu.be/jN4vQ1bR2kE',
    })),
  };
}

function manifest(...units) {
  return { schemaVersion: 1, units: units.map(({ unitId, title }) => ({ unitId, title, file: `${unitId}.json` })) };
}

function response(data) {
  return Response.json(data);
}

function deferred() {
  let resolve;
  const promise = new Promise((done) => { resolve = done; });
  return { promise, resolve };
}

function mockLoader(routes) {
  const calls = [];
  const loader = createAssignmentLoader({ baseURL: directory, fetchImpl(url, options) {
    calls.push({ url: url.href, ...options });
    const file = url.pathname.split('/').at(-1);
    assert(Object.hasOwn(routes, file), `Unexpected request for ${file}`);
    return routes[file](options.signal);
  } });
  return { loader, calls };
}

test('empty manifest allows no guessed unit requests and resolves below a nested application path', async () => {
  const { loader, calls } = mockLoader({ 'manifest.json': () => response(manifest()) });
  await assert.rejects(loader.load('S01'), /published assignment/);
  assert.equal(calls.length, 0);
  assert.deepEqual(await loader.refresh(), { schemaVersion: 1, units: [] });
  await assert.rejects(loader.load('S01'), /published assignment/);
  assert.equal(calls.length, 1);
  assert.equal(calls[0].url, `${directory}/manifest.json`);
  assert.equal(calls[0].cache, 'no-store');
  assert.equal(calls[0].redirect, 'manual');
});

test('allowlisted fetches require normalized title and exact ID, without exposing allowlist mutations', async () => {
  const first = unit('S01');
  let nextBody = { ...first, title: `  ${first.title}  ` };
  const { loader, calls } = mockLoader({
    'manifest.json': () => response(manifest({ ...first, title: ` ${first.title}\t` })),
    'S01.json': () => response(nextBody),
  });
  await loader.refresh();
  assert.throws(() => { loader.manifest.units[0].file = '../elsewhere.json'; }, TypeError);
  await assert.rejects(loader.load('../S01.json'), /published assignment/);
  await assert.rejects(loader.load('S02'), /published assignment/);
  let commits = 0;
  const result = await loader.load('S01', () => { commits += 1; });
  assert.equal(result.title, first.title);
  assert.equal(commits, 1);
  assert.equal(calls[1].url, `${directory}/S01.json`);

  nextBody = { ...first, title: 'Mismatched synthetic title' };
  await assert.rejects(loader.load('S01', () => { commits += 1; }), /S01\.json.*different title/);
  nextBody = unit('S03');
  await assert.rejects(loader.load('S01', () => { commits += 1; }), /S01\.json/);
  assert.equal(commits, 1);
});

test('failed replacements preserve the completed attempt and provide actionable fetch errors', async () => {
  const first = unit('S01');
  const second = unit('S02', 'five');
  let payload = () => new Response(null, { status: 404 });
  const { loader } = mockLoader({
    'manifest.json': () => response(manifest(first, second)),
    'S01.json': () => response(first),
    'S02.json': () => payload(),
  });
  const session = createLearningSession();
  await loader.refresh();
  await loader.load('S01', session.activate);
  for (const question of first.questions) {
    assert(session.open(question.id));
    assert.equal(session.submit(question.correctOption), 'correct');
  }
  const complete = session.snapshot();
  assert(complete.formEligible);
  const cases = [
    [payload, /S02\.json.*HTTP 404/],
    [() => new Response('{ incomplete'), /S02\.json.*not readable JSON/],
    [() => new Response(null, { status: 302 }), /S02\.json.*redirected/],
    [() => ({ type: 'opaqueredirect', ok: false, status: 0 }), /S02\.json.*redirected/],
    [() => { throw new TypeError('offline'); }, /Could not fetch S02\.json/],
    [() => response({ ...second, extra: 1 }), /S02\.json/],
  ];
  for (const [fetchVariant, message] of cases) {
    payload = fetchVariant;
    await assert.rejects(loader.load('S02', session.activate), message);
    assert.deepEqual(session.snapshot(), complete);
  }
  payload = () => response(second);
  const readOnly = await loader.load('S02');
  assert.equal(readOnly.unitId, 'S02');
  assert.deepEqual(session.snapshot(), complete, 'Reading a valid unit need not activate it');
  await loader.load('S02', session.activate);
  const replaced = session.snapshot();
  assert.equal(replaced.assignment.unitId, 'S02');
  assert.equal(replaced.activeIds.at(-1), 'Q05');
  assert.equal(replaced.passedCount, 0);
  assert.equal(replaced.formEligible, false);
  assert.equal(replaced.questionId, null);
});

test('refresh failure revokes the allowlist and never replaces the active attempt', async () => {
  const first = unit('S01');
  let published = manifest(first);
  const { loader, calls } = mockLoader({
    'manifest.json': () => response(published),
    'S01.json': () => response(first),
  });
  const session = createLearningSession();
  await loader.refresh();
  await loader.load('S01', session.activate);
  assert(session.open('Q01'));
  assert.equal(session.submit('B'), 'correct');
  const active = session.snapshot();

  published = { schemaVersion: 1, units: [{ unitId: 'S01', title: first.title, file: '../S01.json' }] };
  await assert.rejects(loader.refresh(), /manifest\.json/);
  assert.equal(loader.manifest, null);
  const requests = calls.length;
  await assert.rejects(loader.load('S01', session.activate), /published assignment/);
  assert.equal(calls.length, requests);
  assert.deepEqual(session.snapshot(), active);
  published = manifest();
  assert.deepEqual(await loader.refresh(), manifest());
  assert.deepEqual(session.snapshot(), active);
});

test('a newer request supersedes an older response even when transport ignores abort', async () => {
  const first = unit('S01');
  const second = unit('S02', 'five');
  const late = deferred();
  let readObsoleteBody = false;
  const { loader, calls } = mockLoader({
    'manifest.json': () => response(manifest(first, second)),
    'S01.json': () => late.promise,
    'S02.json': () => response(second),
  });
  const activated = [];
  const track = (assignment) => activated.push(assignment.unitId);
  await loader.refresh();
  const stale = loader.load('S01', track);
  assert.equal((await loader.load('S02', track)).unitId, 'S02');
  assert.equal(calls[1].signal.aborted, true);
  late.resolve({ ok: true, status: 200, json() { readObsoleteBody = true; return first; } });
  assert.equal(await stale, null);
  assert.equal(readObsoleteBody, false);
  assert.deepEqual(activated, ['S02']);
});

test('cancel cancels body-stage work, including validation and activation', async () => {
  const first = unit('S01');
  const body = deferred();
  const decoding = deferred();
  const { loader, calls } = mockLoader({
    'manifest.json': () => response(manifest(first)),
    'S01.json': () => ({ ok: true, status: 200, json() { decoding.resolve(); return body.promise; } }),
  });
  await loader.refresh();
  const cancelled = loader.load('S01', () => assert.fail('Cancelled unit activated'));
  await decoding.promise;
  loader.cancel();
  body.resolve({ unrelated: 'Invalid stale body should not produce a validation error' });
  assert.equal(await cancelled, null);
  assert(calls[1].signal.aborted);
  assert.deepEqual(loader.manifest, manifest(first));
});

test('a stale manifest response cannot replace a later successful refresh', async () => {
  const first = unit('S01');
  const second = unit('S02');
  const late = deferred();
  let calls = 0;
  const { loader } = mockLoader({
    'manifest.json': () => ++calls === 1 ? late.promise : response(manifest(second)),
  });
  const stale = loader.refresh();
  assert.deepEqual(await loader.refresh(), manifest(second));
  late.resolve(response(manifest(first)));
  assert.equal(await stale, null);
  assert.deepEqual(loader.manifest, manifest(second));
});
