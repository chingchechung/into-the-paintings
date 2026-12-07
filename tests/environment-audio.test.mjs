import assert from 'node:assert/strict';
import { test } from 'node:test';
import { audioSampleRate, synthesizeEnvironmentAudio } from '../src/audio-synthesis.js';
import { classifyFootstep, createEnvironmentAudio, defaultVolume } from '../src/environment-audio.js';
import { PLAYER } from '../src/world/config.js';
import { createWalkingSurface } from '../src/world/walking.js';

function testContext() {
  const sources = [];
  const gains = [];
  return {
    state: 'suspended', currentTime: 0, destination: {}, sources, gains,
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
      const track = new Float32Array(length);
      assert.equal(channels, 1);
      assert.equal(sampleRate, audioSampleRate);
      return { getChannelData: () => track };
    },
    createBufferSource() {
      const source = {
        connect() {}, disconnect() {}, start() { this.started = true; },
        stop() { this.stopped = true; this.onended?.(); },
      };
      sources.push(source);
      return source;
    },
  };
}

test('the night loop and nine original footsteps repeat at fixed seeds and have a quiet ending', () => {
  const tracks = synthesizeEnvironmentAudio();
  assert.deepEqual(tracks, synthesizeEnvironmentAudio());
  assert.equal(tracks.ambience.length / audioSampleRate, 16);
  assert(Math.abs(tracks.ambience.at(-1) - tracks.ambience[0]) < .03);
  const clips = Object.values(tracks.footsteps).flat();
  assert.equal(clips.length, 9);
  for (const clip of clips) {
    assert.equal(Math.abs(clip[0]), 0);
    assert.equal(Math.abs(clip.at(-1)), 0);
    assert(clip.some((sample) => Math.abs(sample) > .1));
    assert(clip.every((sample) => Math.abs(sample) <= .45));
  }
  assert.notDeepEqual(tracks.footsteps.grass[0], tracks.footsteps.grass[1]);
  assert.notDeepEqual(tracks.footsteps.grass[0], tracks.footsteps.stone[0]);
});

test('accepted route and cover data distinguish gravel, grass and village stone', () => {
  assert.equal(classifyFootstep(0, 82), 'gravel');
  assert.equal(classifyFootstep(0, -18), 'gravel');
  assert.equal(classifyFootstep(5, 66), 'gravel');
  assert.equal(classifyFootstep(6, 66), 'grass');
  assert.equal(classifyFootstep(0, -49), 'stone');
  assert.equal(classifyFootstep(-22, -82), 'stone');
  assert.equal(classifyFootstep(-26, 68), 'gravel');
});

test('the audio graph is opt-in, has one ambience loop, and suspends quietly', async () => {
  const context = testContext();
  let created = 0;
  const audio = createEnvironmentAudio({ createContext: () => { created += 1; return context; } });
  audio.setVolume(.4);
  await audio.setVisible(false);
  await audio.setVisible(true);
  assert.equal(audio.state().volume, .4);
  assert.equal(audio.state().status, 'off');
  assert.equal(created, 0);
  assert.equal(audio.state().generatedPCMBytes, 0);
  assert(await audio.setEnabled(true));
  assert.equal(created, 1);
  assert.equal(context.gains[0].value, .4);
  assert.equal(audio.state().generatedPCMBytes, 1754880);
  assert.equal(audio.state().audioAssetBytes, 0);
  assert.equal(audio.state().ambienceSources, 1);
  assert.equal(context.sources.filter(({ loop }) => loop).length, 1);

  audio.update(.4, 0, 82);
  audio.update(.4, 0, 82);
  assert.equal(audio.state().footsteps, 1);
  await audio.setVisible(false);
  assert.equal(audio.state().status, 'paused');
  assert.equal(context.state, 'suspended');
  assert.equal(context.gains[0].value, 0);
  assert.equal(audio.state().activeSteps, 0);
  audio.update(2, 0, -49);
  assert.equal(audio.state().footsteps, 1);
  await audio.setVisible(true);
  await audio.setSuspended(true);
  assert.equal(audio.state().status, 'paused');
  await audio.setSuspended(false);
  audio.setVolume(4);
  assert.equal(audio.state().volume, 1);
  assert.equal(context.gains[0].value, 1);

  await audio.setEnabled(false);
  assert.equal(audio.state().status, 'off');
  assert.equal(context.state, 'suspended');
  await audio.setEnabled(true);
  audio.resetWalking();
  assert.equal(context.sources.filter(({ loop }) => loop).length, 1);
  assert.equal(audio.state().status, 'playing');
  assert.equal(created, 1);
});

test('stride counts follow accepted collision displacement, cap simultaneous steps and reset on return', async () => {
  const context = testContext();
  const audio = createEnvironmentAudio({ createContext: () => context });
  await audio.setEnabled(true);
  const surface = createWalkingSurface(() => 0, { minX: -20, maxX: 20, minZ: 78, maxZ: 94 }, [
    { x: 0, z: 86, yaw: 0, halfWidth: 2, halfDepth: .8 },
  ]);
  let pose = [0, PLAYER.eyeHeight, 82];
  function move(dz) {
    const previous = pose;
    pose = surface.move(pose[0], pose[2], 0, dz);
    audio.update(Math.hypot(pose[0] - previous[0], pose[2] - previous[2]), pose[0], pose[2]);
  }
  for (let index = 0; index < 13; index += 1) move(.27);
  assert.equal(audio.state().footsteps, 2);
  assert.equal(audio.state().activeSteps, 2);
  const stopped = pose[2];
  for (let index = 0; index < 50; index += 1) move(.27);
  assert.equal(pose[2], stopped);
  assert.equal(audio.state().footsteps, 2);

  for (let index = 0; index < 18; index += 1) move(-.27);
  assert.equal(audio.state().activeSteps, 2);
  assert.equal(audio.state().footsteps, 2);
  audio.resetWalking();
  assert.equal(audio.state().activeSteps, 0);
  for (let index = 0; index < 7; index += 1) move(.1);
  assert.equal(audio.state().footsteps, 2);
  move(.1);
  assert.equal(audio.state().footsteps, 3);
  assert.equal(audio.state().lastSurface, 'gravel');
});

test('failed or stale audio permission requests leave the world silent and allow retry', async () => {
  const unavailable = createEnvironmentAudio({ createContext: () => { throw new Error('Unavailable audio'); } });
  assert.equal(unavailable.state().volume, defaultVolume);
  assert.equal(await unavailable.setEnabled(true), false);
  assert.equal(unavailable.state().status, 'unavailable');
  unavailable.update(2, 0, -49);
  assert.equal(unavailable.state().footsteps, 0);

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

  context.resume = async () => { throw new Error('Gesture rejected'); };
  assert.equal(await audio.setEnabled(true), false);
  assert.equal(audio.state().status, 'unavailable');
  context.resume = normalResume;
  assert(await audio.setEnabled(true));
  assert.equal(audio.state().ambienceSources, 1);
});
