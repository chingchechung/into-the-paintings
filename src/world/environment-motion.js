import { Float32BufferAttribute, InstancedBufferAttribute } from 'three';

const profiles = {
  grass: { root: .035, rise: .47, amplitude: .035, low: .52, reach: 38 },
  flowers: { root: .045, rise: .40, amplitude: .028, low: .55, reach: 38 },
  poppy: { root: .055, rise: .62, amplitude: .038, low: .55, reach: 38 },
  lavender: { root: .05, rise: .51, amplitude: .032, low: .52, reach: 38 },
  rosemary: { root: .06, rise: .34, amplitude: .027, low: .48, reach: 42 },
  wheat: { root: .06, rise: .68, amplitude: .045, low: .55, reach: 42 },
  olive: { root: .96, rise: 3.18, amplitude: .042, low: .75, reach: 64, foliageOnly: true },
  cypress: { root: .18, rise: .96, amplitude: .026, low: .75, reach: 58, foliageOnly: true },
  foreground: { root: 1.96, rise: 5.6, taper: 7.9, tip: 11.35, amplitude: .015, low: .78, reach: 46 },
  proxy: { root: 2, rise: 5.1, taper: 5.5, tip: 7.4, amplitude: .015, low: .78, reach: 46 },
};

// Shared coefficients for GLSL, TSL and the displacement audit.
export const wind = Object.freeze({
  phaseX: .83, phaseZ: .71, directionX: .86, directionZ: .49,
  rhythm: 1.07, gust: .67, gustPhase: .61, rhythmWeight: .43, gustWeight: .07, fadeStart: .52,
});

function smoothstep(start, end, value) {
  const amount = Math.min(1, Math.max(0, (value - start) / (end - start)));
  return amount * amount * (3 - 2 * amount);
}

export function windWeights(kind, y, isBark = false) {
  const profile = profiles[kind];
  if (!profile || (profile.foliageOnly && isBark)) return [0, 0, 0];
  const rising = smoothstep(profile.root, profile.rise, y);
  const taper = profile.tip === undefined ? 1 : 1 - smoothstep(profile.taper, profile.tip, y);
  const review = profile.amplitude * rising * taper;
  return [review, review * profile.low, profile.reach];
}

export function sampleWind(weights, originX, originZ, cameraX, cameraZ, seconds, quality = 'review') {
  const [review, low, reach] = weights;
  const amplitude = quality === 'low' ? low : review;
  const squaredDistance = (cameraX - originX) ** 2 + (cameraZ - originZ) ** 2;
  if (!amplitude || !seconds || squaredDistance >= reach ** 2) return [0, 0];
  const fade = 1 - smoothstep((wind.fadeStart * reach) ** 2, reach ** 2, squaredDistance);
  const phase = originX * wind.phaseX + originZ * wind.phaseZ;
  const secondary = phase * wind.gustPhase;
  const displacement = (wind.rhythmWeight * (Math.sin(phase + seconds * wind.rhythm) - Math.sin(phase))
    + wind.gustWeight * (Math.cos(secondary + seconds * wind.gust) - Math.cos(secondary))) * fade * amplitude;
  return [displacement * wind.directionX, displacement * wind.directionZ];
}

function addWeights(geometry, kind) {
  const positions = geometry.getAttribute('position');
  const colors = geometry.getAttribute('color');
  const weights = new Float32Array(positions.count * 3);
  for (let i = 0; i < positions.count; i += 1) {
    // The existing olive and cypress bark palette is warmer than every foliage tint.
    const isBark = profiles[kind]?.foliageOnly && colors.getX(i) > colors.getY(i);
    weights.set(windWeights(kind, positions.getY(i), isBark), i * 3);
  }
  geometry.setAttribute('environmentWind', new Float32BufferAttribute(weights, 3));
  return weights.byteLength;
}

function glslWind(material, clock, lowQuality) {
  const animated = material.clone();
  animated.customProgramCacheKey = () => 'environment-wind-v1';
  animated.onBeforeCompile = (shader) => {
    shader.uniforms.environmentTime = clock;
    shader.uniforms.environmentLow = lowQuality;
    shader.vertexShader = `attribute vec3 environmentWind;\n      uniform float environmentTime, environmentLow;\n${shader.vertexShader}`;
    shader.vertexShader = shader.vertexShader.replace('#include <begin_vertex>', /* glsl */ `
      #include <begin_vertex>
      float windAmplitude = mix(environmentWind.x, environmentWind.y, environmentLow);
      if (environmentTime != 0.0 && windAmplitude > 0.0) {
        vec3 windAnchor = modelMatrix[3].xyz;
        #ifdef USE_INSTANCING
          windAnchor = (modelMatrix * instanceMatrix[3]).xyz;
        #endif
        vec2 windGap = cameraPosition.xz - windAnchor.xz;
        float windDistance2 = dot(windGap, windGap);
        float windReach2 = environmentWind.z * environmentWind.z;
        if (windDistance2 < windReach2) {
          float windFade = 1.0 - smoothstep(${wind.fadeStart ** 2} * windReach2, windReach2, windDistance2);
          float windPhase = dot(windAnchor.xz, vec2(${wind.phaseX}, ${wind.phaseZ}));
          float windSecondary = windPhase * ${wind.gustPhase};
          float windWave = ${wind.rhythmWeight} * (sin(windPhase + environmentTime * ${wind.rhythm}) - sin(windPhase))
                         + ${wind.gustWeight} * (cos(windSecondary + environmentTime * ${wind.gust}) - cos(windSecondary));
          vec2 windOffset = windWave * windFade * windAmplitude * vec2(${wind.directionX}, ${wind.directionZ});
          #ifdef USE_INSTANCING
            // Local branches are instanced with Y rotations and nonuniform positive scales.
            vec2 windAxisX = instanceMatrix[0].xz;
            vec2 windAxisZ = instanceMatrix[2].xz;
            windOffset = vec2(dot(windOffset, windAxisX) / dot(windAxisX, windAxisX),
                              dot(windOffset, windAxisZ) / dot(windAxisZ, windAxisZ));
          #endif
          transformed.xz += windOffset;
        }
      }
    `);
  };
  return animated;
}

export async function createEnvironmentMotion({ useTSL = false, playing = true } = {}) {
  const nodeWind = useTSL ? (await import('./environment-motion-nodes.js')).createNodeWind() : null;
  const clock = nodeWind?.clock ?? { value: 0 };
  const lowQuality = nodeWind?.lowQuality ?? { value: 0 };
  const materials = new WeakMap();
  const geometries = new WeakSet();
  let attributeBytes = 0;
  let animatedBatches = 0;
  let animatedMaterials = 0;

  function attach(mesh, kind) {
    const { geometry, material } = mesh;
    if (!geometries.has(geometry)) {
      attributeBytes += addWeights(geometry, kind);
      geometries.add(geometry);
    }
    if (!materials.has(material)) {
      const animated = nodeWind ? nodeWind.material(material) : glslWind(material, clock, lowQuality);
      materials.set(material, animated);
      animatedMaterials += 1;
    }
    mesh.material = materials.get(material);
    if (profiles[kind]) animatedBatches += 1;
    const padding = profiles[kind]?.amplitude ?? 0;
    if (nodeWind && mesh.isInstancedMesh) {
      const origins = new Float32Array(mesh.count * 2);
      const matrices = mesh.instanceMatrix.array;
      for (let index = 0; index < mesh.count; index += 1) {
        origins[index * 2] = matrices[index * 16 + 12];
        origins[index * 2 + 1] = matrices[index * 16 + 14];
      }
      // TSL binds only two extra coordinates instead of reading another matrix.
      mesh.windOrigin = new InstancedBufferAttribute(origins, 2);
      attributeBytes += origins.byteLength;
    }
    // Bounds are static at runtime and include the worst possible horizontal sway.
    if (mesh.isInstancedMesh && padding) {
      mesh.boundingSphere.radius += padding;
    } else if (padding) {
      geometry.computeBoundingSphere();
      geometry.boundingSphere.radius += padding;
    }
  }

  return {
    attach,
    get time() { return clock.value; },
    setPlaying(value) { playing = Boolean(value); },
    setTime(value) {
      if (!Number.isFinite(value) || value < 0) return;
      clock.value = value;
      playing = false;
    },
    advance(elapsed, quality) {
      if (playing && elapsed > 0 && Number.isFinite(elapsed)) clock.value += elapsed;
      lowQuality.value = Number(quality === 'low');
    },
    state: () => ({ time: clock.value, playing, animatedBatches, animatedMaterials, attributeBytes }),
  };
}
