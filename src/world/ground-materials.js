import {
  DataTexture, DoubleSide, MeshBasicMaterial, MeshLambertMaterial, NoColorSpace, RepeatWrapping,
  RGBAFormat, SRGBColorSpace, TextureLoader,
} from 'three';
import { coverBounds } from './ground-cover.js';

export const groundImages = Object.freeze({
  cover: { file: 'ground-cover.png', size: 512, space: SRGBColorSpace },
  detail: { file: 'surface-detail.png', size: 256, space: NoColorSpace, repeat: 2.2, fallback: [129, 82, 112, 255] },
  earth: { file: 'packed-earth.png', size: 256, space: SRGBColorSpace, repeat: 2.8, fallback: [109, 93, 82, 255] },
  paving: { file: 'limestone-paving.png', size: 256, space: SRGBColorSpace, repeat: 3.7, fallback: [116, 109, 101, 255] },
});

const groundFolder = new URL('../../assets/materials/ground/', import.meta.url);
const imageUrl = (definition) => new URL(definition.file, groundFolder);
const factoryNames = ['ground', 'road', 'ridge'];

function rgba8MipBytes(texture, size) {
  let width = texture.image?.width || size;
  let height = texture.image?.height || size;
  let texels = width * height;
  while (width > 1 || height > 1) {
    width = Math.max(1, Math.floor(width / 2));
    height = Math.max(1, Math.floor(height / 2));
    texels += width * height;
  }
  return 4 * texels;
}

const groundColor = /* glsl */`
  vec4 zone = texture2D(coverTexture, (groundLocation.xz - coverOrigin) / coverSize);
  vec3 grain = texture2D(detailTexture, groundLocation.xz / detailRepeat).rgb;
  float vegetation = clamp((zone.a - 0.5019608) * 2.007874, 0.0, 1.0);
  float nearWeight = 1.0 - smoothstep(22.0, 112.0, distance(cameraPosition, groundLocation));
  float gain = 0.87 + 0.31 * grain.r + 0.20 * vegetation * grain.g + 0.11 * grain.b;
  vec3 blades = vec3(0.067, 0.062, 0.019) * vegetation * nearWeight * max(0.0, grain.g - 0.39);
  vec3 groundSurface = zone.rgb * mix(1.0, gain, nearWeight) + blades;
`;

const roadColor = /* glsl */`
  vec3 earth = texture2D(earthTexture, groundLocation.xz / earthRepeat).rgb;
  vec3 paving = texture2D(pavingTexture, groundLocation.xz / pavingRepeat).rgb;
  float inVillage = 1.0 - smoothstep(-42.0, -19.0, groundLocation.z);
  float atOutskirts = 1.0 - smoothstep(-112.0, -97.0, groundLocation.z);
  float jointEdge = smoothstep(0.37, 1.04, depthInsideRoad);
  float pavingWeight = inVillage * (1.0 - 0.41 * atOutskirts) * (0.52 + 0.48 * jointEdge);
  float edge = 0.76 + 0.46 * grain.r - 0.20 * grain.b;
  float roadWeight = smoothstep(0.0, edge, depthInsideRoad);
  groundSurface = mix(groundSurface, mix(earth, paving, pavingWeight), roadWeight);
`;

const ridgeColor = /* glsl */`
  float rock = texture2D(detailTexture, vec2(groundLocation.x + groundLocation.z * 0.37, groundLocation.y * 1.3) / 22.0).b;
  float stratum = sin(groundLocation.y * 0.51 + 0.66 * sin(groundLocation.x * 0.022 + groundLocation.z * 0.013));
  diffuseColor.rgb *= 0.965 + 0.026 * stratum + 0.060 * rock;
`;

function glslSurfaces(textures) {
  const { minX, minZ, width, depth } = coverBounds;
  const commonUniforms = {
    coverOrigin: { value: [minX, minZ] }, coverSize: { value: [width, depth] },
    coverTexture: { value: textures.cover }, detailTexture: { value: textures.detail }, earthTexture: { value: textures.earth },
    pavingTexture: { value: textures.paving }, detailRepeat: { value: groundImages.detail.repeat },
    earthRepeat: { value: groundImages.earth.repeat }, pavingRepeat: { value: groundImages.paving.repeat },
  };
  return Object.fromEntries(factoryNames.map((kind) => {
    const ridge = kind === 'ridge';
    const road = kind === 'road';
    const material = ridge ? new MeshBasicMaterial({ vertexColors: true, fog: false, side: DoubleSide }) : new MeshLambertMaterial();
    material.name = `Ground materials · ${kind}`;
    material.customProgramCacheKey = () => `phase-5.4-${kind}`;
    material.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, commonUniforms);
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', `#include <common>
          varying vec3 groundLocation;
          ${road ? 'attribute float groundEdge; varying float depthInsideRoad;' : ''}`)
        .replace('#include <begin_vertex>', `#include <begin_vertex>
          groundLocation = position;
          ${road ? 'depthInsideRoad = groundEdge;' : ''}`);
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', `#include <common>
          varying vec3 groundLocation;
          uniform sampler2D coverTexture, detailTexture, earthTexture, pavingTexture;
          uniform vec2 coverOrigin, coverSize;
          uniform float detailRepeat, earthRepeat, pavingRepeat;
          ${road ? 'varying float depthInsideRoad;' : ''}`)
        .replace('#include <color_fragment>', `#include <color_fragment>
          ${ridge ? ridgeColor : `${groundColor}${road ? roadColor : ''}diffuseColor.rgb = groundSurface;`}`);
    };
    return [kind, material];
  }));
}

function setTextureOptions(texture, definition) {
  texture.name = `Ground · ${definition.file}`;
  texture.colorSpace = definition.space;
  if (definition.repeat) texture.wrapS = texture.wrapT = RepeatWrapping;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}

export function createGroundMaterials({ terrain, roads, ridges }, {
  loadTexture = (url) => new TextureLoader().loadAsync(url.href),
} = {}) {
  let promise;
  const report = { status: 'fallback', elapsedMs: null, uniqueTextures: 0, textureBodyBytes: 0, estimatedTextureBytes: 0, missingTextures: [] };

  function load({ useTSL = false } = {}) {
    if (promise) return promise;
    report.status = 'loading';
    const started = performance.now();
    const textures = {};
    promise = (async () => {
      const attempts = await Promise.all(Object.entries(groundImages).map(async ([id, definition]) => {
        let texture;
        try {
          texture = await loadTexture(imageUrl(definition));
        } catch {
          report.missingTextures.push(definition.file);
        }
        if (texture) textures[id] = setTextureOptions(texture, definition);
        return { id, definition, loaded: Boolean(texture) };
      }));
      if (!textures.cover) return;
      for (const { id, definition, loaded } of attempts) {
        if (loaded) continue;
        const texture = new DataTexture(new Uint8Array(definition.fallback), 1, 1, RGBAFormat);
        textures[id] = setTextureOptions(texture, definition);
      }

      const materials = useTSL
        ? (await import('./ground-material-nodes.js')).nodeSurfaces(textures, coverBounds, groundImages)
        : glslSurfaces(textures);
      const original = new Set([terrain.material, roads.material, ...ridges.map(({ material }) => material)]);
      // Paint only, with the same mesh instances, terrain query, and road clip.
      terrain.material = materials.ground;
      roads.material = materials.road;
      materials.ridge.color.copy(ridges[0].material.color);
      for (const ridge of ridges) ridge.material = materials.ridge;
      for (const material of original) {
        material.map?.dispose();
        material.dispose();
      }
      const loaded = attempts.filter((entry) => entry.loaded);
      report.uniqueTextures = loaded.length;
      report.estimatedTextureBytes = loaded.reduce((sum, { id, definition }) => sum + rgba8MipBytes(textures[id], definition.size), 0)
        + 4 * (attempts.length - loaded.length);
      report.textureBodyBytes = loaded.reduce((sum, { definition }) => {
        const resource = performance.getEntriesByName(imageUrl(definition).href).at(-1);
        return sum + (resource?.encodedBodySize ?? 0);
      }, 0);
    })().catch((error) => {
      report.reason = error.message;
    }).finally(() => {
      if (!report.uniqueTextures) for (const texture of Object.values(textures)) texture.dispose();
      report.status = report.reason || report.missingTextures.length ? 'degraded' : 'ready';
      report.missingTextures.sort();
      report.elapsedMs = performance.now() - started;
    });
    return promise;
  }

  return { load, state: () => ({ ...report, missingTextures: [...report.missingTextures] }) };
}
