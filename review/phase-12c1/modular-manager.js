import { Group } from 'three';
import { assemble, bytesOf, describe, detail, proxyFilter, releaseBatches } from './modular-batches.js';

export const strategies = ['proxy','individual','instanced','static'];
const roles = {
  'rural-houses':['lime_wall','roof_tile','stone_threshold','timber_frame'],
  'riverside-shop-modules':['awning','roof_tile','timber_frame','wall_infill'],
};

function check(scene, spec, lod) {
  const root = scene.children[0], meta = root?.userData;
  if (scene.children.length !== 1 || root.name !== spec.family || meta.variantId !== spec.id ||
      meta.assetId !== spec.family || meta.frontAxis !== '+Z' || meta.lod !== lod ||
      meta.worldYaw !== spec.yaw || !spec.pivot.every((v,i)=>v === meta.worldPivotMetres[i]))
    throw new Error('Sample identity mismatch');
  const expected = new Set(roles[spec.family]);
  scene.traverse(mesh=>{
    if (!mesh.isMesh) return;
    const role = mesh.material.name;
    if (mesh.userData.component === 'screen-stile' && role === 'timber_frame' && lod === 0) return;
    if (!expected.delete(role)) throw new Error('Unexpected role');
  });
  if (expected.size) throw new Error('Incomplete role set');
}

// Only compatible PBR materials may share one draw. Texture UUIDs here
// already include the landmark cache's byte and sampling compatibility check.
function materialKey(m) {
  return JSON.stringify([m.name,m.type,m.vertexColors,m.color,m.roughness,m.metalness,m.side,
    m.normalScale,m.map.uuid,m.roughnessMap.uuid,m.normalMap.uuid]);
}

export function createManager({profile, reaches, cells, lifecycle, load, resources}) {
  const controller = new AbortController(), {signal} = controller;
  const { createLandmarkTextures, disposeModel, sceneResources } = resources;
  const textures = createLandmarkTextures(), materials = new Map(), geometry = new Set();
  const cache = new Map(), zones = [], migrations = [];
  let strategy = 'static', level = 'auto', busy = 0, peak = 0, stock, changed = true;
  for (const id of new Set(profile.map(s=>s.cell))) {
    const specs = profile.filter(s=>s.cell === id);
    const {group} = reaches.flatMap(r=>r.cells).find(c=>c.id === id);
    const filter = proxyFilter(group,specs);
    zones.push({id, group, filter, built:new Group(), signature:'',
      entries:specs.map(spec=>({spec, current:null, wanted:null, previous:null}))});
  }
  const entries = zones.flatMap(z=>z.entries);
  const key = (e,lod) => e.spec.id+'-lod'+lod;
  function adopt(scene) {
    scene.traverse(mesh=>{
      if (!mesh.isMesh) return;
      const k = materialKey(mesh.material);
      if (!materials.has(k)) materials.set(k,mesh.material);
      if (mesh.material !== materials.get(k)) {
        mesh.material.dispose();
        mesh.material = materials.get(k);
      }
      if (mesh.userData.component === 'screen-stile') {
        stock ??= mesh.geometry;
        if (stock !== mesh.geometry) {
          mesh.geometry.dispose();
          mesh.geometry = stock;
        }
      }
      geometry.add(mesh.geometry);
    });
  }
  async function request(e) {
    const lod = e.wanted, id = key(e,lod);
    const row = {id,status:'loading'}, start = performance.now();
    cache.set(id,row);
    peak = Math.max(peak,++busy);
    let result, release;
    try {
      result = await load(new URL('./samples/'+id+'.glb',import.meta.url), signal);
      signal.throwIfAborted();
      const {scene, encoded, decodeMs, bytes} = result;
      check(scene,e.spec,lod);
      const resources = sceneResources(scene);
      for (const m of resources.materials) materialKey(m);
      release = textures.acquire(resources.materials,encoded);
      adopt(scene);
      Object.assign(row,{scene,release,status:'ready',bytes,decodeMs,readyMs:performance.now()-start});
    } catch (error) {
      if (result) disposeModel(result.scene,release);
      row.status = 'fallback';
      row.error = error.message;
    } finally {
      busy--;
      changed = true;
    }
  }
  function rebuild(zone) {
    const active = zone.entries.filter(e=>e.current !== null);
    const signature = active.length ? [strategy,...active.map(e=>key(e,e.current))].join('/') : '';
    if (zone.signature === signature) return;
    const start = performance.now();
    const next = assemble(active.map(e=>({spec:e.spec, scene:cache.get(key(e,e.current)).scene})),strategy,stock);
    const ids = new Set(active.map(e=>e.spec.id));
    zone.detach?.();
    releaseBatches(zone.built);
    zone.filter.mask(ids);
    zone.built = next;
    zone.detach = ids.size ? cells.attach(zone.id,next) : undefined;
    zone.signature = signature;
    if (migrations.length === 256) migrations.shift();
    migrations.push({cell:zone.id, signature, ms:performance.now()-start});
  }
  function update(position) {
    if (signal.aborted) return;
    for (const zone of zones) for (const e of zone.entries) {
      const [x,,z] = e.spec.pivot;
      const d = Math.hypot(x-position.x,z-position.z);
      e.previous = detail(e.previous,d);
      const next = strategy === 'proxy' || !zone.group.visible || e.previous === null ? null :
        level === 'auto' ? e.previous : Number(level);
      if (e.wanted !== next) {
        changed = true;
        e.wanted = next;
      }
    }
    if (!changed) return;
    changed = false;
    for (const e of entries) {
      const row = cache.get(key(e,e.wanted));
      if (e.wanted === null || row?.status === 'fallback') e.current = null;
      else if (row?.status === 'ready') e.current = e.wanted;
      else if (!row && busy < 2) request(e);
    }
    for (const z of zones) rebuild(z);
  }
  function configure(mode, lod='auto') {
    if (!strategies.includes(mode) || !['auto','0','1','2'].includes(lod)) throw new Error('Unknown study mode');
    strategy = mode;
    level = lod;
    changed = true;
  }
  function state(inspect=false) {
    return {strategy,level,stopped:signal.aborted, busy,peak,
      pending:busy+entries.filter(e=>e.wanted !== null && !cache.has(key(e,e.wanted))).length,
      settled:!changed && !busy, textures:textures.state(), materials:materials.size, geometries:geometry.size,
      sourceBytes:[...geometry].reduce((n,g)=>n+bytesOf(g),0),
      loads:[...cache.values()].map(({scene,release,...stats})=>stats),
      cells:zones.map(z=>({id:z.id,visible:z.group.visible,...describe(z.built,inspect),
        placements:z.entries.map(e=>({id:e.spec.id,desired:e.wanted,lod:e.current,
          proxyRows:e.current === null ? z.filter.counts.get(e.spec.id) : 0}))})),
      migrations:migrations.slice()};
  }
  lifecycle.onStop(()=>{
    controller.abort();
    for (const zone of zones) {
      zone.detach?.();
      releaseBatches(zone.built);
      zone.built = new Group();
      zone.filter.mask(new Set());
      for (const e of zone.entries) e.current = e.wanted = null;
    }
    for (const g of geometry) g.dispose();
    for (const m of materials.values()) m.dispose();
    for (const record of cache.values()) record.release?.();
    cache.clear();
    materials.clear();
    geometry.clear();
    stock = null;
  });
  // A separate turntable is never submitted during world comparisons.
  function inspect(id) {
    const e = entries.find(e=>e.spec.id === id);
    if (e.current === null) return null;
    const {scene} = cache.get(key(e,e.current));
    return assemble([{spec:e.spec,scene}],strategy,stock);
  }
  return {state,configure,update,inspect};
}
