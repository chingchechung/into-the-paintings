import { MathUtils } from 'three';
import { audioSampleRate, synthesizeEnvironmentAudio } from './audio-synthesis.js';
import { sampleGroundCover } from './world/ground-cover.js';
import { roadGap } from './world/landscape-layout.js';

export const defaultVolume = .55;
const stepInterval = 1.55;
const maxActiveSteps = 2;
const ambienceGain = .38;
const stepGain = .44;

export function classifyFootstep(x, z) {
  const depth = -roadGap(x, z);
  if (depth >= .37) {
    const village = 1 - MathUtils.smoothstep(z, -42, -19);
    const outskirts = 1 - MathUtils.smoothstep(z, -112, -97);
    const stone = village * (1 - .41 * outskirts) * (.52 + .48 * MathUtils.smoothstep(depth, .37, 1.04));
    return stone >= .56 ? 'stone' : 'gravel';
  }
  const { vegetation } = sampleGroundCover(x, z);
  return vegetation >= .34 ? 'grass' : 'gravel';
}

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
  const footsteps = context.createGain();
  footsteps.gain.value = stepGain;
  footsteps.connect(master);
  return { context, master, ambience, footsteps };
}

function makeBuffer(context, samples) {
  const buffer = context.createBuffer(1, samples.length, audioSampleRate);
  buffer.getChannelData(0).set(samples);
  return buffer;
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
  let buffers;
  let generatedPCMBytes = 0;
  let startupMs = null;
  let footsteps = 0;
  let lastSurface = null;
  let remaining = stepInterval / 2;
  const activeSteps = new Set();

  const isPlaying = () => status === 'playing' && graph?.context.state === 'running';

  function changeGain(target, immediately = false) {
    if (!graph) return;
    const { context, master: { gain } } = graph;
    gain.cancelScheduledValues(context.currentTime);
    if (immediately) gain.setValueAtTime(target, context.currentTime);
    else gain.setTargetAtTime(target, context.currentTime, .025);
  }

  function resetWalking() {
    remaining = stepInterval / 2;
    for (const source of activeSteps) {
      source.disconnect();
      source.stop();
    }
    activeSteps.clear();
  }

  function markUnavailable() {
    enabled = false;
    status = 'unavailable';
    revision += 1;
    changeGain(0, true);
    resetWalking();
    if (graph) void graph.context.close().catch(() => {});
    graph = undefined;
    ambience = undefined;
    buffers = undefined;
    generatedPCMBytes = 0;
    startupMs = null;
  }

  function startAmbience() {
    const { context } = graph;
    const tracks = synthesizeEnvironmentAudio();
    buffers = Object.fromEntries(Object.entries(tracks.footsteps).map(([surface, variants]) => [surface,
      variants.map((samples) => makeBuffer(context, samples))]));
    ambience = context.createBufferSource();
    ambience.buffer = makeBuffer(context, tracks.ambience);
    ambience.loop = true;
    ambience.connect(graph.ambience);
    ambience.start();
    generatedPCMBytes = tracks.ambience.byteLength + Object.values(tracks.footsteps).flat()
      .reduce((size, samples) => size + samples.byteLength, 0);
  }

  async function syncPlayback() {
    const request = ++revision;
    if (!enabled || !visible || suspended) {
      if (status !== 'unavailable') status = enabled ? 'paused' : 'off';
      resetWalking();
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

  function update(distance, x, z) {
    if (!isPlaying() || !Number.isFinite(distance) || distance <= 0) return;
    remaining -= distance;
    if (remaining > 0) return;
    remaining = stepInterval + remaining % stepInterval;
    if (activeSteps.size >= maxActiveSteps) return;
    const surface = classifyFootstep(x, z);

    try {
      const source = graph.context.createBufferSource();
      const variants = buffers[surface];
      source.buffer = variants[footsteps % variants.length];
      source.connect(graph.footsteps);
      source.onended = () => {
        activeSteps.delete(source);
        source.disconnect();
      };
      source.start();
      activeSteps.add(source);
      footsteps += 1;
      lastSurface = surface;
    } catch {
      markUnavailable();
    }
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
    resetWalking,
    update,
    state: () => ({
      enabled, volume, visible, suspended, playing: isPlaying(),
      status: status === 'playing' && !isPlaying() ? 'paused' : status,
      footsteps, lastSurface, ambienceSources: ambience ? 1 : 0, activeSteps: activeSteps.size,
      audioAssetBytes: 0, generatedPCMBytes, startupMs,
    }),
  };
}
