import assert from 'node:assert/strict';
import test from 'node:test';
import { createDocumentLifecycle } from '../src/document-lifecycle.js';
import { paintingUrl, resolvePainting } from '../src/painting-registry.js';

test('painting selection permits exactly one allowlisted value', () => {
  const cases = [
    ['', 'starry-night'],
    ['painting=starry-night', 'starry-night'],
    ['painting=qingming-riverside', 'qingming-riverside'],
    ['painting=&review=1', 'starry-night'],
    ['painting=unknown', 'starry-night'],
    ['painting=__proto__', 'starry-night'],
    ['painting=qingming-riverside&painting=qingming-riverside', 'starry-night'],
    ['painting=qingming-riverside&painting=starry-night', 'starry-night'],
    ['painting=..%2Fqingming-riverside', 'starry-night'],
    ['painting=%E0%A4%A', 'starry-night'],
    ['painting=%00qingming-riverside', 'starry-night'],
  ];
  for (const [query, expected] of cases) assert.equal(resolvePainting(new URLSearchParams(query)).id, expected, query);
});

test('switch URLs preserve the deployment path and discard the previous query and fragment', () => {
  for (const path of ['/index.html', '/course/into-the-paintings/', '/course/into-the-paintings/index.html']) {
    const current = new URL(path + '?review=1&backend=webgpu&view=church#sample', 'https://example.edu');
    assert.equal(paintingUrl(current, 'qingming-riverside').href,
      'https://example.edu' + path + '?painting=qingming-riverside');
    assert.equal(paintingUrl(current, 'starry-night').href, 'https://example.edu' + path + '?painting=starry-night');
    assert.equal(current.hash, '#sample');
  }
  assert.throws(() => paintingUrl('https://example.edu/', '../../'), RangeError);
});

test('history restore makes a departed document inactive and requests exactly one reload', () => {
  const window = new EventTarget();
  let reloads = 0;
  window.location = { reload: () => { reloads += 1; } };
  const stage = { inert: false, hidden: false };
  const lifecycle = createDocumentLifecycle(window, stage);
  const history = (name, persisted) => window.dispatchEvent(Object.assign(new Event(name), { persisted }));
  let stops = 0;
  lifecycle.onStop(() => { stops += 1; });
  history('pageshow', false);
  window.dispatchEvent(new Event('blur'));
  window.dispatchEvent(new Event('visibilitychange'));
  assert.equal(lifecycle.active, true);
  history('pagehide', true);
  assert.equal(lifecycle.active, false);
  assert.deepEqual(stage, { inert: true, hidden: true });
  assert.equal(stops, 1);
  history('pageshow', true);
  history('pageshow', true);
  history('pagehide', false);
  assert.equal(reloads, 1);
  assert.equal(stops, 1);
  lifecycle.onStop(() => { stops += 1; });
  assert.equal(stops, 2, 'Work registered after a pending mount is stopped immediately');
});
