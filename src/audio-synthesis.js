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

export function synthesizeAmbience() {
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
