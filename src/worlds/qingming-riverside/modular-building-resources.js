import { Box3, Texture, RepeatWrapping, SRGBColorSpace } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { maps, directory } from './modular-building-registry.js';

const root = new URL('../../../'+directory,import.meta.url);
const requireMatch = (test,label)=>{ if (!test) throw new Error('Ordinary asset mismatch: '+label); };

export async function read(entry,signal,base=root) {
  const response = await fetch(new URL(entry.file,base),{signal,redirect:'error'});
  if (!response.ok) throw new Error(entry.file+' HTTP '+response.status);
  const bytes = await response.arrayBuffer();
  signal.throwIfAborted();
  requireMatch(bytes.byteLength===entry.bytes,entry.file);
  if (globalThis.crypto?.subtle) {
    const hash = await crypto.subtle.digest('SHA-256',bytes);
    requireMatch([...new Uint8Array(hash)].map(n=>n.toString(16).padStart(2,'0')).join('')===entry.sha256,entry.file);
  } else {
    // Non-secure local HTTP lacks SubtleCrypto. Detect damaged files there too.
    let h = 2166136261;
    for (const b of new Uint8Array(bytes)) h = Math.imul(h^b,16777619);
    requireMatch((h>>>0)===entry.fnv,entry.file);
  }
  signal.throwIfAborted();
  return bytes;
}

export function examine(bytes,p,lod) {
  const view = new DataView(bytes);
  requireMatch(view.getUint32(0,true)===0x46546c67 && view.getUint32(8,true)===bytes.byteLength,'header');
  const j = JSON.parse(new TextDecoder().decode(new Uint8Array(bytes,20,view.getUint32(12,true))));
  requireMatch(j.buffers.length===1 && j.buffers[0].uri===undefined && !j.extensionsUsed?.length &&
    j.images.length===6 && new Set(j.images.map(im=>im.uri)).size===6 && j.images.every(im=>
      im.mimeType==='image/png' && im.bufferView===undefined && maps.some(m=>m.file===im.uri)), 'local resources');
  requireMatch(j.textures.every(t=>{
    const s = j.samplers[t.sampler];
    return j.images[t.source] && s.magFilter===9729 && s.minFilter===9987 &&
      (s.wrapS??10497)===10497 && (s.wrapT??10497)===10497;
  }),'sampler');
  const slots = new Set(p.roles);
  for (const m of j.materials) {
    const kind = m.name==='timber_frame' ? 'grain-' : 'mineral-';
    const pb = m.pbrMetallicRoughness;
    const bindings = [pb.baseColorTexture,m.normalTexture,pb.metallicRoughnessTexture];
    requireMatch(slots.delete(m.name) && bindings.every((binding,i)=>
      j.images[j.textures[binding.index].source].uri===kind+['albedo','normal','roughness'][i]+'.png'),'role');
  }
  const meta = j.nodes[j.scenes[j.scene].nodes[0]].extras;
  requireMatch(!slots.size && meta.assetId===p.family && meta.placementId===p.id && meta.variantId===p.variantId &&
    meta.lod===lod && meta.frontAxis==='+Z' && meta.worldYaw===p.yaw && (meta.signId??null)===p.sign &&
    p.pivot.every((v,i)=>meta.worldPivotMetres[i]===v),'placement');
  return j;
}

export function checkShape(scene,p) {
  const [node] = scene.children;
  requireMatch(scene.children.length===1 && node.name===p.family && node.position.lengthSq()<1e-12 &&
    node.quaternion.angleTo(scene.quaternion)<1e-6 && node.scale.toArray().every(s=>Math.abs(s-1)<1e-6),'root');
  const box = new Box3().setFromObject(scene);
  const [w,h,d] = p.envelope;
  requireMatch(Math.abs(box.min.y)<.01 && box.max.y<=h+.003 && box.max.y>=h*.8 &&
    box.min.x>=-w/2-.003 && box.max.x<=w/2+.003 && box.max.x-box.min.x>w*.65 &&
    box.min.z>=-d/2-.003 && box.max.z<=d/2+(p.awning==='posted'?.69:0)+.003 &&
    box.max.z-box.min.z>d*.60,'bounds');
  const roles = new Set(p.roles);
  scene.traverse(n=>{
    if (!n.isMesh) return;
    const {geometry:g,material:m} = n;
    requireMatch(g.index && g.attributes.position && g.attributes.normal && g.attributes.color && g.attributes.uv &&
      (n.userData.component==='screen-stile' ? m.name==='timber_frame' : roles.delete(m.name)), 'mesh');
  });
  requireMatch(!roles.size,'role coverage');
}

// One pool per painting. Each successfully parsed LOD holds one lease.
// The cache releases all leases after the last visible batch has detached.
export function createResources(signal) {
  const textures = new Map();
  let started, error, refs = 0, closed = false, mapMs = 0;
  async function openMaps() {
    const start = performance.now();
    const results = await Promise.allSettled(maps.map(async entry=>{
      const bytes = await read(entry,signal);
      const bitmap = await createImageBitmap(new Blob([bytes],{type:'image/png'}),{colorSpaceConversion:'none'});
      if (signal.aborted || closed || bitmap.width!==256 || bitmap.height!==256) {
        bitmap.close();
        throw new Error('Unavailable 256 px image');
      }
      const t = new Texture(bitmap);
      t.name = entry.file;
      t.flipY = false;
      t.wrapS = t.wrapT = RepeatWrapping;
      if (entry.file.endsWith('-albedo.png')) t.colorSpace = SRGBColorSpace;
      t.needsUpdate = true;
      textures.set(entry.file,t);
    }));
    mapMs = performance.now()-start;
    const bad = results.find(r=>r.status==='rejected');
    if (bad) {
      error = bad.reason.message;
      releaseMaps();
      throw bad.reason;
    }
  }
  function releaseMaps() {
    for (const t of textures.values()) {
      t.dispose();
      t.image.close();
    }
    textures.clear();
  }
  async function load(p,lod) {
    const at = performance.now();
    const bytes = await read(p.files[lod],signal);
    const j = examine(bytes,p,lod);
    started ??= openMaps();
    await started;
    signal.throwIfAborted();
    const loader = new GLTFLoader().register(()=>({
      name:'OrdinaryLocalMaps',
      loadTexture:i=>Promise.resolve(textures.get(j.images[j.textures[i].source].uri)),
    }));
    const decode = performance.now();
    const {scene} = await loader.parseAsync(bytes,'');
    try {
      signal.throwIfAborted();
      checkShape(scene,p);
    } catch (err) {
      scene.traverse(n=>{ if (n.isMesh) { n.geometry.dispose(); n.material.dispose(); } });
      throw err;
    }
    refs++;
    let live = true;
    return {scene,decodeMs:performance.now()-decode,readyMs:performance.now()-at,bytes:bytes.byteLength,
      release() {
        if (live) refs--;
        live = false;
        if (closed && !refs) releaseMaps();
      }};
  }
  return {load,close() { closed = true; if (!refs) releaseMaps(); },
    state:()=>({uniqueImages:textures.size,uniqueTextures:textures.size,refs,mapMs,
      mipBytes:Math.ceil(textures.size*256*256*4*4/3),mapError:error??null})};
}
