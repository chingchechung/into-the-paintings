import { MathUtils } from 'three';
import { audioSampleRate, synthesizeAmbience } from './audio-synthesis.js';

export const defaultVolume = .55;
const ambienceGain = .38;

function createBrowserContext() {
  return new globalThis.AudioContext();
}

function createSoundGraph(context) {
  const master = context.createGain();
  master.gain.value = 0;
  master.connect(context.destination);
  const ambience = context.createGain();
  ambience.gain.value = ambienceGain;
  ambience.connect(master);
  return { context, master, ambience };
}

export function createEnvironmentAudio({ createContext = createBrowserContext } = {}) {
  let volume = defaultVolume;
  let enabled = false;
  let visible = true;
  let suspended = false;
  let status = 'off';
  let revision = 0;
  let graph;
  let ambience;
  let generatedPCMBytes = 0;
  let startupMs = null;

  const isPlaying = () => status === 'playing' && graph?.context.state === 'running';

  function changeGain(target, immediately = false) {
    if (!graph) return;
    const { context, master: { gain } } = graph;
    gain.cancelScheduledValues(context.currentTime);
    if (immediately) gain.setValueAtTime(target, context.currentTime);
    else gain.setTargetAtTime(target, context.currentTime, .025);
  }

  function markUnavailable() {
    enabled = false;
    status = 'unavailable';
    revision += 1;
    changeGain(0, true);
    if (graph) void graph.context.close().catch(() => {});
    graph = undefined;
    ambience = undefined;
    generatedPCMBytes = 0;
    startupMs = null;
  }

  function startAmbience() {
    const { context } = graph;
    const samples = synthesizeAmbience();
    const buffer = context.createBuffer(1, samples.length, audioSampleRate);
    buffer.getChannelData(0).set(samples);
    ambience = context.createBufferSource();
    ambience.buffer = buffer;
    ambience.loop = true;
    ambience.connect(graph.ambience);
    ambience.start();
    generatedPCMBytes = samples.byteLength;
  }

  async function syncPlayback() {
    const request = ++revision;
    if (!enabled || !visible || suspended) {
      if (status !== 'unavailable') status = enabled ? 'paused' : 'off';
      changeGain(0, true);
      if (graph) {
        try {
          await graph.context.suspend();
        } catch {
          if (request === revision) markUnavailable();
        }
      }
      return enabled;
    }

    status = 'starting';
    const started = performance.now();
    try {
      if (!graph) {
        const context = createContext();
        try {
          graph = createSoundGraph(context);
        } catch (error) {
          void context.close().catch(() => {});
          throw error;
        }
      }
      // Keep resume in the event handler's synchronous path when opting in.
      await graph.context.resume();
      if (request !== revision) return enabled;
      if (graph.context.state !== 'running') throw new Error('Audio context did not start.');
      if (!ambience) {
        startAmbience();
        startupMs = performance.now() - started;
      }
      status = 'playing';
      changeGain(volume);
    } catch {
      if (request === revision) markUnavailable();
    }
    return enabled;
  }

  return {
    setEnabled(value) {
      enabled = Boolean(value);
      if (!enabled && status === 'unavailable') status = 'off';
      return syncPlayback();
    },
    setVolume(value) {
      if (!Number.isFinite(value)) return;
      volume = MathUtils.clamp(value, 0, 1);
      if (isPlaying()) changeGain(volume);
    },
    setVisible(value) {
      if (visible === value) return Promise.resolve(enabled);
      visible = value;
      return syncPlayback();
    },
    setSuspended(value) {
      if (suspended === value) return Promise.resolve(enabled);
      suspended = value;
      return syncPlayback();
    },
    state: () => ({
      enabled, volume, visible, suspended, playing: isPlaying(),
      status: status === 'playing' && !isPlaying() ? 'paused' : status,
      ambienceSources: ambience ? 1 : 0,
      audioAssetBytes: 0, generatedPCMBytes, startupMs,
    }),
  };
}
