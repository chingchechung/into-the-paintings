import {
  Color, MeshStandardMaterial, NoColorSpace, RepeatWrapping, SRGBColorSpace, TextureLoader,
} from 'three';

export const buildingCatalogUrl = new URL('../../assets/materials/buildings/catalog.json', import.meta.url);

// These scalar colours keep every surface usable before the catalogue or a map arrives.
const fallbackColors = {
  limestone: 0x90857c,
  plaster: 0xa08f80,
  plaster_ochre: 0xba9c6f,
  plaster_weathered: 0xa69582,
  roof_tile: 0x7e4c3b,
  timber: 0x584034,
  shutter: 0x566b65,
  shutter_blue: 0x4d6479,
  shutter_oxblood: 0x72453c,
  shutter_charcoal: 0x41403a,
  stone_trim: 0x9e978b,
  dark: 0x2a2c34,
  glass: 0x3e4659,
  glow: 0xd19258,
};

export const buildingMaterialIds = Object.freeze(Object.keys(fallbackColors));

function createFallback(id) {
  return new MeshStandardMaterial({
    name: `Village · ${id}`,
    color: fallbackColors[id],
    roughness: id === 'glass' ? .31 : id === 'glow' ? .38 : .86,
    emissive: id === 'glow' ? 0xf8a65d : 0,
    emissiveIntensity: id === 'glow' ? .78 : 0,
  });
}

function applyMetricUvs(material, repeatMetres) {
  material.onBeforeCompile = (shader) => {
    shader.uniforms.buildingRepeatMetres = { value: repeatMetres };
    shader.vertexShader = shader.vertexShader
      .replace('#include <uv_pars_vertex>', `#include <uv_pars_vertex>
        attribute vec3 buildingU;
        attribute vec3 buildingV;
        attribute vec3 buildingSize;
        uniform float buildingRepeatMetres;`)
      .replace('#include <uv_vertex>', `#include <uv_vertex>
        vec2 repeats = vec2(length(buildingU * buildingSize), length(buildingV * buildingSize)) / buildingRepeatMetres;
        #ifdef USE_MAP
          vMapUv *= repeats;
        #endif
        #ifdef USE_NORMALMAP
          vNormalMapUv *= repeats;
        #endif`);
  };
  material.customProgramCacheKey = () => 'village-metric-uv';
}

async function nodeMaterialFactory() {
  const [{ MeshStandardNodeMaterial }, { attribute, context, vec2, varying }] = await Promise.all([
    import('three/webgpu'), import('three/tsl'),
  ]);
  const size = attribute('buildingSize', 'vec3');
  const metres = vec2(attribute('buildingU', 'vec3').mul(size).length(), attribute('buildingV', 'vec3').mul(size).length());
  return (surface, repeatMetres) => {
    const material = new MeshStandardNodeMaterial();
    material.setValues(surface);
    const uv = varying(attribute('buildingUv', 'vec2').mul(metres.div(repeatMetres)));
    // Cover both built-in texture reads and the derivative tangent frame.
    material.contextNode = context({ getAttribute: (name) => name === 'uv' ? uv : null });
    return material;
  };
}

async function fetchCatalog(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const catalog = await response.json();
  if (catalog.schemaVersion !== 1 || !catalog.materials) throw new Error('Unsupported material catalogue.');
  return catalog.materials;
}

export function createBuildingMaterials(houses, {
  readCatalog = fetchCatalog,
  loadTexture = (url) => new TextureLoader().loadAsync(url.href),
} = {}) {
  const roles = new Map();
  const textures = new Map();
  const issues = [];
  let status = 'fallback';
  let elapsedMs = null;
  let loading;

  function bind(role, mesh) {
    if (!roles.has(role)) roles.set(role, { material: createFallback(role), batches: [] });
    const entry = roles.get(role);
    entry.batches.push(mesh);
    mesh.material = entry.material;
  }

  function textureFor(map) {
    if (!map) return null;
    const key = `${map.colorSpace}:${map.sha256}`;
    if (!textures.has(key)) {
      const entry = { map, loaded: false };
      entry.promise = Promise.resolve().then(async () => {
        try {
          const texture = await loadTexture(new URL(map.file, buildingCatalogUrl));
          texture.colorSpace = map.colorSpace === 'sRGB' ? SRGBColorSpace : NoColorSpace;
          texture.wrapS = RepeatWrapping;
          texture.wrapT = RepeatWrapping;
          texture.anisotropy = 4;
          texture.needsUpdate = true;
          entry.loaded = true;
          return texture;
        } catch {
          issues.push(map.file);
          return null;
        }
      });
      textures.set(key, entry);
    }
    return textures.get(key).promise;
  }

  function load({ useTSL = false } = {}) {
    if (loading) return loading;
    status = 'loading';
    const started = performance.now();
    loading = (async () => {
      try {
        const [catalog, makeNodeMaterial] = await Promise.all([
          readCatalog(buildingCatalogUrl), useTSL ? nodeMaterialFactory() : null,
        ]);
        await Promise.all([...roles].map(async ([id, entry]) => {
          const definition = catalog[id];
          if (!definition) {
            issues.push(id);
            return;
          }
          const [map, normalMap] = await Promise.all([textureFor(definition.maps.albedo), textureFor(definition.maps.normal)]);
          const { material } = entry;
          const color = new Color();
          if (map || !definition.maps.albedo) color.fromArray(definition.baseColorFactorLinear);
          else color.setRGB(...definition.sourceSrgb8.map((component) => component / 255), SRGBColorSpace);
          const surface = {
            name: definition.name,
            color, map, normalMap,
            roughness: definition.roughnessFactor,
            metalness: definition.metallicFactor,
            emissive: new Color().fromArray(definition.emissiveFactorLinear),
            emissiveIntensity: definition.emissiveStrength,
          };
          const scale = definition.normalScale;
          if (makeNodeMaterial && (map || normalMap)) {
            entry.material = makeNodeMaterial(surface, definition.repeatMetres);
            entry.batches.forEach((batch) => { batch.material = entry.material; });
            material.dispose();
          } else {
            material.setValues(surface);
            if (map || normalMap) applyMetricUvs(material, definition.repeatMetres);
          }
          entry.material.normalScale.set(scale, scale);
          entry.material.needsUpdate = true;
        }));
      } catch {
        issues.push('catalog.json');
      }
      status = issues.length ? 'degraded' : 'ready';
      elapsedMs = performance.now() - started;
    })();
    return loading;
  }

  return { bind, load, state: () => {
    const decoded = [...textures.values()].filter(({ loaded }) => loaded);
    return {
      status, elapsedMs,
      houses: houses.length,
      texturedHouses: houses.filter(({ wall, roof }) => roles.get(wall)?.material.map && roles.get(roof)?.material.map).length,
      materialCount: roles.size,
      roles: [...roles.keys()],
      batches: [...roles.values()].reduce((total, { batches }) => total + batches.length, 0),
      uniqueTextures: decoded.length,
      textureBodyBytes: decoded.reduce((total, { map }) => total + map.bytes, 0),
      estimatedTextureBytes: decoded.reduce((total, { map }) => total + map.estimatedRgba8MipBytes, 0),
      missingTextures: [...issues].sort(),
    };
  } };
}
