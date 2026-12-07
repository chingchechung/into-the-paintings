import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { test } from 'node:test';
import { audioSampleRate, synthesizeAmbience } from '../src/audio-synthesis.js';
import { createEnvironmentAudio, defaultVolume } from '../src/environment-audio.js';

function testContext() {
  const buffers = [], sources = [], gains = [];
  return {
    state: 'suspended', currentTime: 0, destination: {}, buffers, sources, gains,
    async resume() { this.state = 'running'; },
    async suspend() { this.state = 'suspended'; },
    async close() { this.state = 'closed'; },
    createGain() {
      const gain = {
        value: 1, cancelScheduledValues() {},
        setValueAtTime(target) { this.value = target; },
        setTargetAtTime(target) { this.value = target; },
      };
      gains.push(gain);
      return { gain, connect() {} };
    },
    createBuffer(channels, length, sampleRate) {
      assert.equal(channels, 1);
      assert.equal(sampleRate, audioSampleRate);
      const samples = new Float32Array(length);
      const buffer = { getChannelData: () => samples };
      buffers.push(buffer);
      return buffer;
    },
    createBufferSource() {
      const source = { connect() {}, starts: 0, start() { this.starts += 1; } };
      sources.push(source);
      return source;
    },
  };
}

test('the single deterministic ambience loop matches the accepted PCM samples', () => {
  const samples = synthesizeAmbience();
  assert.deepEqual(samples, synthesizeAmbience());
  assert.equal(audioSampleRate, 24000);
  assert.equal(samples.length / audioSampleRate, 16);
  assert.equal(samples.byteLength, 1536000);
  assert(Math.abs(samples.at(-1) - samples[0]) < .03);
  const bytes = new Uint8Array(samples.buffer, samples.byteOffset, samples.byteLength);
  assert.equal(createHash('sha256').update(bytes).digest('hex'),
    '66c7e2a9272a4e97f51d56c56e2182c173b87990bb9a3476d2fa130892a090d8');
});

test('explicit opt-in allocates only one ambience buffer and source with the accepted gains', async () => {
  const context = testContext();
  let created = 0;
  const audio = createEnvironmentAudio({ createContext: () => { created += 1; return context; } });
  assert.equal(audio.state().volume, .55);
  audio.setVolume(.4);
  await audio.setVisible(false);
  await audio.setVisible(true);
  assert.equal(audio.state().status, 'off');
  assert.equal(created, 0);
  assert.equal(audio.state().generatedPCMBytes, 0);
  assert(await audio.setEnabled(true));
  assert.equal(created, 1);
  assert.deepEqual(context.gains.map(({ value }) => value), [.4, .38]);
  assert.equal(audio.state().generatedPCMBytes, 1536000);
  assert.equal(audio.state().audioAssetBytes, 0);
  assert.equal(audio.state().ambienceSources, 1);
  assert.equal(context.buffers.length, 1);
  assert.equal(context.sources.length, 1);
  assert.equal(context.sources[0].buffer, context.buffers[0]);
  assert.equal(context.sources[0].loop, true);
  audio.setVolume(4);
  assert.equal(audio.state().volume, 1);
  assert.equal(context.gains[0].value, 1);
});

test('visibility, external suspension and repeated toggles pause and reuse the same loop', async () => {
  const context = testContext();
  const audio = createEnvironmentAudio({ createContext: () => context });
  await audio.setEnabled(true);
  await audio.setVisible(false);
  assert.equal(audio.state().status, 'paused');
  assert.equal(context.state, 'suspended');
  assert.equal(context.gains[0].value, 0);
  await audio.setSuspended(true);
  await audio.setVisible(true);
  assert.equal(audio.state().playing, false, 'visibility restore respects external suspension');
  await audio.setSuspended(false);
  assert.equal(audio.state().playing, true);
  for (let repeat = 0; repeat < 3; repeat += 1) {
    await audio.setEnabled(false);
    assert.equal(audio.state().status, 'off');
    assert.equal(context.state, 'suspended');
    await audio.setEnabled(true);
    assert.equal(audio.state().playing, true);
    assert.equal(context.gains[0].value, defaultVolume);
  }
  await audio.setEnabled(false);
  await audio.setSuspended(true);
  await audio.setSuspended(false);
  assert.equal(audio.state().status, 'off');
  assert.equal(context.buffers.length, 1);
  assert.equal(context.sources.length, 1);
  assert.equal(context.sources[0].starts, 1);
});

test('failed or stale audio permission requests stay silent and allow retry', async () => {
  const unavailable = createEnvironmentAudio({ createContext: () => { throw new Error('Unavailable audio'); } });
  assert.equal(await unavailable.setEnabled(true), false);
  assert.equal(unavailable.state().status, 'unavailable');
  assert.equal(unavailable.state().generatedPCMBytes, 0);
  assert.equal(unavailable.state().ambienceSources, 0);

  const context = testContext();
  const normalResume = context.resume;
  let resume;
  context.resume = () => new Promise((resolve) => { resume = resolve; });
  const audio = createEnvironmentAudio({ createContext: () => context });
  const pending = audio.setEnabled(true);
  assert.equal(audio.state().status, 'starting');
  await audio.setEnabled(false);
  resume();
  assert.equal(await pending, false);
  assert.equal(audio.state().status, 'off');
  assert.equal(context.sources.length, 0);
  assert.equal(context.buffers.length, 0);

  context.resume = async () => { throw new Error('Gesture rejected'); };
  assert.equal(await audio.setEnabled(true), false);
  assert.equal(audio.state().status, 'unavailable');
  context.resume = normalResume;
  assert(await audio.setEnabled(true));
  assert.equal(audio.state().ambienceSources, 1);
});
