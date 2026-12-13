import { buildings } from './modular-building-registry.js';
import { createResources } from './modular-building-resources.js';
import { assemble, createStock, detail, proxyFilter } from './modular-building-batches.js';

const now = ()=>performance.now();
function record(log,event) {
  log.push(event);
  if (log.length>2048) log.splice(0,256);
}

export function createBuildingAssets({lifecycle,cells,reaches,resources=createResources}) {
  const controller = new AbortController(), {signal} = controller;
  const pool = resources(signal), stock = createStock(), cache = new Map(), zones = [];
  const loads = [], callbacks = [], migrations = [], errors = [];
  const rebuilds = {count:0,lastCallbackMs:0,lastMs:0,maxMs:0};
  let busy = 0, peak = 0, hits = 0, started = 0, strategy = 'auto', recent;
  for (const id of new Set(buildings.map(p=>p.cell))) {
    const specs = buildings.filter(p=>p.cell===id);
    const {group} = reaches.flatMap(r=>r.cells).find(c=>c.id===id);
    zones.push({id,filter:proxyFilter(group,specs),built:null,queued:null,signature:'',
      entries:specs.map(spec=>({spec,mode:'auto',desired:null,active:null,next:null}))});
  }
  const entries = zones.flatMap(z=>z.entries);
  const key = (e,lod)=>e.spec.id+'-lod'+lod;
  async function request(e) {
    const lod = e.desired, id = key(e,lod), start = now();
    const item = {id,lod,status:'loading'};
    cache.set(id,item);
    started++;
    peak = Math.max(peak,++busy);
    let job;
    try {
      job = await pool.load(e.spec,lod);
      if (signal.aborted) return;
      const bake = now();
      item.source = stock.prepare(job.scene,e.spec);
      item.status = 'ready';
      item.release = job.release;
      record(loads,{id,at:now(),bytes:job.bytes,readyMs:now()-start,decodeMs:job.decodeMs,bakeMs:now()-bake});
    } catch (err) {
      item.status = 'failed';
      if (!signal.aborted) errors.push({id,error:err.message});
    } finally {
      if (item.status!=='ready') job?.release();
      busy--;
    }
  }

  // One changed cell per update. Keep one recently detached cell (<=1.5
  // MiB) for immediate threshold reversals. Its source leases stay pinned.
  function commit(zone) {
    const start = now(), {signature,queued,id,entries:rows} = zone;
    const active = rows.filter(e=>e.next);
    const reuse = recent?.signature===signature;
    const next = reuse ? recent : assemble(active.map(e=>e.next.source),strategy);
    if (reuse) recent = null;
    next.signature = signature;
    const before = zone.built;
    before?.detach();
    zone.filter.mask(new Set(active.map(e=>e.spec.id)));
    next.detach = cells.attach(id,next.group);
    zone.built = next;
    for (const e of rows) e.active = e.next;
    if (before) {
      if (before.batches && before.mergedBytes+before.instanceBytes<=1.5*1024*1024) {
        recent?.dispose();
        recent = before;
      } else before.dispose();
    }
    zone.queued = null;
    const ms = now()-start;
    record(migrations,{at:start,cell:id,ms,queueMs:start-queued,signature,reuse});
    rebuilds.count++;
    rebuilds.lastMs = ms;
    rebuilds.maxMs = Math.max(ms,rebuilds.maxMs);
  }

  function update(position) {
    if (signal.aborted) return;
    const wanted = [];
    for (const e of entries) {
      const [x,,z] = e.spec.pivot;
      e.distance = Math.hypot(position.x-x,position.z-z);
      const level = e.mode==='auto' ? detail(e.desired,e.distance) : e.mode==='proxy' ? null : Number(e.mode.at(-1));
      const item = level===null ? null : cache.get(key(e,level));
      if (level!==e.desired && item?.status==='ready') hits++;
      e.desired = level;
      if (level!==null && !item) wanted.push(e);
      e.next = level===null || item?.status==='failed' ? null : item?.status==='ready' ? item : e.active;
    }
    if (wanted.length && busy<2) {
      wanted.sort((a,b)=>a.distance-b.distance);
      for (const e of wanted) {
        if (busy>=2) break;
        request(e);
      }
    }
    let first;
    for (const z of zones) {
      if (!z.built && !z.entries.some(e=>e.next)) continue;
      z.signature = z.id+'/'+strategy+'/'+z.entries.map(e=>e.next?.id??'-').join(',');
      if (z.signature===z.built?.signature) z.queued = null;
      else {
        z.queued ??= now();
        if (!first || z.queued<first.queued) first = z;
      }
    }
    if (first) {
      const at = now();
      commit(first);
      rebuilds.lastCallbackMs = now()-at;
      record(callbacks,{at,ms:rebuilds.lastCallbackMs,count:1});
    }
  }

  function state() {
    const placements = {};
    let batches = 0, instances = 0, triangles = 0, mergedBytes = 0, instanceBytes = 0, pending = 0;
    for (const z of zones) {
      const b = z.built;
      if (b) {
        batches += b.batches;
        instances += b.instances;
        triangles += b.triangles;
        mergedBytes += b.mergedBytes;
        instanceBytes += b.instanceBytes;
      }
      if (z.queued!==null) pending++;
      for (const {spec,active,desired,mode} of z.entries) {
        const item = desired!==null && cache.get(spec.id+'-lod'+desired);
        const status = desired===null ? 'proxy' : item?.status??'queued';
        if (status==='queued' || status==='loading' || (status==='ready' && item!==active)) pending++;
        placements[spec.id] = {mode,status,activeLod:active?.lod??null,desiredLod:desired,
          proxyVisible:!active,visibleModels:active?1:0,reflective:!!active && b.group.children[0].layers.isEnabled(2)};
      }
    }
    return {strategy,placements,pending,busy,started,peak,hits,batches,instances,triangles,rebuilds:{...rebuilds},errors,
      cache:{...stock.state(),...pool.state(),keys:[...cache.keys()],mergedBytes,instanceBytes,
        recentBytes:recent ? recent.mergedBytes+recent.instanceBytes : 0}};
  }
  lifecycle.onStop(()=>{
    controller.abort();
    for (const z of zones) {
      z.built?.detach();
      z.built?.dispose();
      z.filter.mask(new Set());
      z.built = z.queued = null;
      for (const e of z.entries) e.active = e.next = e.desired = null;
    }
    recent?.dispose();
    recent = null;
    stock.dispose();
    pool.close();
    for (const item of cache.values()) item.release?.();
    cache.clear();
  });
  return {update,state,report:()=>({...state(),loads,callbacks,migrations}),
    setMode(id,mode) {
      const e = entries.find(row=>row.spec.id===id);
      if (!e || !['auto','proxy','lod0','lod1','lod2'].includes(mode)) throw Error('Unknown building or level');
      e.mode = mode;
    },
    setStrategy(value) {
      if (!['auto','individual','static'].includes(value)) throw Error('Unknown building strategy');
      strategy = value;
    }};
}
