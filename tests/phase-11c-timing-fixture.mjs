import assert from 'node:assert/strict';
import { percentile } from '../src/measure.js';
import { PLAYER } from '../src/player-config.js';
import { qualityOptions } from '../src/render-viewport.js';

// Model the accepted inline deadline rule with synthetic browser timestamps.
function replay(callbacks, interval) {
  let nextLowFrame = null;
  let previous = null;
  const submitted = [];
  const movementMs = [];
  let skips = 0;
  for (const timestamp of callbacks) {
    if (interval) {
      nextLowFrame ??= timestamp;
      if (timestamp + 1 < nextLowFrame) {
        skips += 1;
        continue;
      }
      nextLowFrame = Math.max(nextLowFrame + interval, timestamp);
    }
    if (previous !== null) {
      const elapsed = timestamp - previous;
      submitted.push(elapsed);
      movementMs.push(Math.min(PLAYER.maxDelta * 1000, elapsed));
    }
    previous = timestamp;
  }
  return {
    submissions: callbacks.length - skips, skips,
    p50Ms: percentile(submitted, .5), p95Ms: percentile(submitted, .95), p99Ms: percentile(submitted, .99),
    maxMs: Math.max(...submitted), over50ms: submitted.filter((interval) => interval > 50).length,
    movementMs: movementMs.reduce((sum, ms) => sum + ms, 0),
  };
}

const timeSeries = (periods, frames) => {
  let timestamp = 0;
  return [timestamp, ...Array.from({ length: frames }, (_, index) => (timestamp += periods[index % periods.length]))];
};
const cases = [
  ['60hz', [1000 / 60]], ['32hz', [31.25]], ['30hz', [1000 / 30]], ['alternating', [15.8, 46.7]],
  ['long-gap', [...Array.from({ length: 79 }, () => 31.25), 437]],
];
const reports = cases.map(([id, periods]) => {
  const callbacks = timeSeries(periods, 240);
  return { id, periods, callbacks: callbacks.length, durationMs: callbacks.at(-1),
    review: replay(callbacks, qualityOptions.review.interval), low: replay(callbacks, qualityOptions.low.interval) };
});
const [sixty, thirtyTwo, thirty, alternating, gap] = reports;
assert.equal(sixty.low.skips, 120);
assert.equal(sixty.low.over50ms, 0);
assert.ok(thirtyTwo.low.skips > 0 && thirtyTwo.low.p95Ms === 62.5);
assert.equal(thirty.low.skips, 0);
assert.equal(thirty.low.over50ms, 0);
assert.ok(alternating.low.over50ms > 0);
assert.ok(gap.low.maxMs >= 437 && gap.low.movementMs < gap.durationMs);
for (const report of reports) assert.equal(report.review.skips, 0);
console.log(JSON.stringify({ policy: 'Phase 11B and Phase 11C accepted cap', reports }, null, 2));
