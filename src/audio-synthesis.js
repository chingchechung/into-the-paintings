export const audioSampleRate = 24000;
const TAU = 2 * Math.PI;
const ambienceSeconds = 16;
const crossfadeSeconds = .6;

function randomSequence(seed) {
  return () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

function smoothing(frequency) {
  return 1 - Math.exp(-TAU * frequency / audioSampleRate);
}

function synthesizeAmbience() {
  const frameCount = ambienceSeconds * audioSampleRate;
  const overlap = crossfadeSeconds * audioSampleRate;
  const scene = new Float32Array(frameCount + overlap);
  const random = randomSequence(18890655);
  const bassSmoothing = smoothing(105);
  const airSmoothing = smoothing(680);
  const brushSmoothing = smoothing(2600);
  let bass = 0;
  let air = 0;
  let brush = 0;
  for (let index = 0; index < scene.length; index += 1) {
    const seconds = index / audioSampleRate;
    const noise = 2 * random() - 1;
    bass += bassSmoothing * (noise - bass);
    air += airSmoothing * (noise - air);
    brush += brushSmoothing * (noise - brush);
    const wind = .65 + .20 * Math.sin(1.13 * seconds + 2.1) + .15 * Math.sin(.59 * seconds);
    const rustle = .062 * Math.exp(-((seconds - 3.62) ** 2) / .43)
      + .057 * Math.exp(-((seconds - 11.85) ** 2) / .71);
    scene[index] = wind * (.40 * bass + .14 * (air - bass)) + rustle * (brush - air);
  }

  // Scattered low-level calls have short rising and falling pulses, with gaps between groups.
  for (const seconds of [1.34, 3.08, 4.83, 5.18, 7.86, 8.63, 10.7, 12.29, 14.21, 15.1]) {
    const base = 2750 + random() * 1150;
    const pulseCount = 2 + Math.floor(random() * 3);
    const distanceGain = .016 + random() * .025;
    for (let pulse = 0; pulse < pulseCount; pulse += 1) {
      const offset = Math.round(audioSampleRate * (seconds + pulse * .067));
      const length = Math.round(audioSampleRate * (.047 + .008 * random()));
      for (let index = 0; index < length; index += 1) {
        const progress = index / length;
        const phase = TAU * (base + 160 * progress) * index / audioSampleRate;
        scene[offset + index] += Math.sin(Math.PI * progress) ** 2 * distanceGain
          * (.88 * Math.sin(phase) + .12 * Math.sin(1.52 * phase));
      }
    }
  }

  // The first interval blends in from the continuous tail after the nominal loop point.
  for (let index = 0; index < overlap; index += 1) {
    const blend = .5 - .5 * Math.cos(Math.PI * index / overlap);
    scene[index] = scene[frameCount + index] * (1 - blend) + scene[index] * blend;
  }
  return scene.slice(0, frameCount);
}

const surfaceSounds = {
  grass: { duration: .253, bass: .14, brush: .56, low: 220, high: 2700, decay: .114 },
  gravel: { duration: .277, bass: .25, brush: .79, low: 265, high: 4580, decay: .078 },
  stone: { duration: .230, bass: .42, brush: .50, low: 385, high: 3630, decay: .044 },
};

function contactEnvelope(seconds, attack, decay) {
  return (1 - Math.exp(-seconds / attack)) * Math.exp(-seconds / decay);
}

function synthesizeStep(surface, seed) {
  const { duration, bass: weight, brush, low, high, decay } = surfaceSounds[surface];
  const random = randomSequence(seed);
  const samples = new Float32Array(Math.round(audioSampleRate * duration));
  const lowSmoothing = smoothing(low);
  const highSmoothing = smoothing(high);
  const lowerNote = 66 + (random() - .5) * 16;
  const harderNote = 430 + random() * 92;
  const gravelBits = Array.from({ length: surface === 'gravel' ? 8 : 0 }, (_, index) => .014 + index * .015 + random() * .012);
  let floor = 0;
  let contact = 0;
  for (let index = 0; index < samples.length; index += 1) {
    const seconds = index / audioSampleRate;
    const noise = random() * 2 - 1;
    floor += lowSmoothing * (noise - floor);
    contact += highSmoothing * (noise - contact);
    const heel = contactEnvelope(seconds, .003, decay);
    const roll = contactEnvelope(Math.max(0, seconds - .055), .009, decay * .63);
    const lowImpact = weight * (floor + .35 * Math.sin(TAU * lowerNote * seconds)) * heel;
    const shoe = brush * (contact - floor) * (.63 * heel + .38 * roll);
    let texture = 0;
    for (const start of gravelBits) {
      const time = seconds - start;
      if (time > 0 && time < .021) texture += .21 * (contact - floor) * contactEnvelope(time, .001, .005);
    }
    if (surface === 'stone') {
      texture = .13 * Math.sin(TAU * harderNote * seconds) * contactEnvelope(seconds, .002, .022);
    }
    const tail = Math.min(1, (samples.length - 1 - index) / (audioSampleRate * .027));
    samples[index] = (lowImpact + shoe + texture) * tail;
  }
  return samples;
}

export function synthesizeEnvironmentAudio() {
  const ambience = synthesizeAmbience();
  const footsteps = Object.fromEntries(Object.keys(surfaceSounds).map((surface, index) => [surface,
    Array.from({ length: 3 }, (_, variant) => synthesizeStep(surface, 18890656 + index * 719 + variant * 113))]));
  return { ambience, footsteps };
}
