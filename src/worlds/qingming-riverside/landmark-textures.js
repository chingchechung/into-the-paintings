// Embedded PNGs are compared byte-for-byte, even on HTTP without Web Crypto.
// Keep the small compressed image itself, never a subarray retaining an entire GLB.
function sameBytes(a,b) {
  for (let i=0; i<a.length; i++) if (a[i] !== b[i]) return false;
  return true;
}

function sampling(t) {
  if (t.matrixAutoUpdate) t.updateMatrix();
  return JSON.stringify([t.colorSpace, t.mapping, t.channel, t.wrapS, t.wrapT,
    t.magFilter, t.minFilter, t.anisotropy, t.generateMipmaps, t.flipY,
    t.premultiplyAlpha, t.unpackAlignment, t.type, t.format, t.internalFormat,
    t.matrixAutoUpdate, ...t.matrix.elements]);
}

export function sceneResources(scene) {
  const geometries = new Set(), materials = new Set(), textures = new Set();
  scene.traverse(part => {
    if (!part.isMesh) return;
    geometries.add(part.geometry);
    for (const material of [part.material].flat()) {
      materials.add(material);
      for (const t of Object.values(material)) if (t?.isTexture) textures.add(t);
    }
  });
  return { geometries, materials, textures };
}

function disposeTextures(textures, retainedImages = new Set()) {
  const images = new Set();
  for (const t of textures) {
    images.add(t.image);
    t.dispose();
  }
  for (const image of images) if (!retainedImages.has(image)) image?.close?.();
}

export function disposeModel(scene, release) {
  const { geometries, materials, textures } = sceneResources(scene);
  for (const g of geometries) g.dispose();
  for (const m of materials) m.dispose();
  if (release) release();
  else disposeTextures(textures);
}

export function createLandmarkTextures() {
  const entries = new Set();
  let duplicates = 0;
  function acquire(materials, encoded) {
    // Validate every binding before changing any material or adding references.
    const bindings = [];
    for (const material of materials) {
      for (const [slot, texture] of Object.entries(material)) {
        if (!texture?.isTexture) continue;
        const bytes = encoded.get(texture);
        if (!bytes?.length) throw new Error('Missing embedded texture identity');
        bindings.push({material, slot, texture, bytes, properties: sampling(texture)});
      }
    }
    const owned = new Set(), redundant = new Set(), resolved = new Map();
    for (const { material, slot, texture, bytes, properties } of bindings) {
      let shared = resolved.get(texture);
      if (!shared) for (const entry of entries) {
        if (entry.texture === texture || (entry.properties === properties && entry.bytes.length === bytes.length
            && sameBytes(entry.bytes, bytes))) {
          shared = entry;
          break;
        }
      }
      if (!shared) {
        shared = { texture, properties, bytes: Uint8Array.from(bytes), refs: 0 };
        entries.add(shared);
      }
      if (shared.texture !== texture) {
        material[slot] = shared.texture;
        redundant.add(texture);
      }
      resolved.set(texture, shared);
      owned.add(shared);
    }
    for (const entry of owned) entry.refs++;
    duplicates += redundant.size;
    const retained = () => new Set([...entries].map(e => e.texture.image));
    disposeTextures(redundant, retained());
    return () => {
      const expired = [];
      for (const e of owned) if (--e.refs === 0) {
        entries.delete(e);
        expired.push(e.texture);
      }
      owned.clear();
      disposeTextures(expired, retained());
    };
  }
  function state() {
    const images = new Set([...entries].map(e => e.texture.image));
    const mipBytes = [...entries].reduce((sum, {texture: {image, generateMipmaps}}) =>
      sum + image.width * image.height * 4 * (generateMipmaps ? 4/3 : 1), 0);
    return { uniqueTextures: entries.size, uniqueImages: images.size, duplicates,
      mipBytes: Math.ceil(mipBytes), refs: [...entries].map(e => e.refs) };
  }
  return { acquire, state };
}
