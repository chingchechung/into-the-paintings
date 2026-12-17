import { buildings } from './modular-building-registry.js';
import { createResources } from './modular-building-resources.js';
import { assemble, createStock, detail, proxyFilter } from './modular-building-batches.js';

export const buildingPolicies = ['auto','lod0','lod1','lod2','lod3'];

const now = ()=>performance.now();
function record(log,event) {
  log.push(event);
  if (log.length>2048) log.splice(0,256);
}

export function createBuildingAssets({lifecycle,cells,reaches,resources=createResources,policy,initialPolicy,catalog=buildings}) {
  const controller = new AbortController(), {signal} = controller;
  const pool = resources(signal), stock = createStock(), cache = new Map(), zones = [];
  const loads = [], callbacks = [], migrations = [], errors = [];
  const rebuilds = {count:0,lastCallbackMs:0,lastMs:0,maxMs:0};
  let busy = 0, peak = 0, hits = 0, started = 0, strategy = 'auto', recent;
  // The accepted ordinary detail is independent of water and render quality.
  let selected = buildingPolicies.includes(initialPolicy) ? initialPolicy : 'lod0';
  let selectionPending = true, fixedComplete = false;
  let lastX, lastZ;
  let far, farError, farReadyMs, farBusy = false;
  function ensureFar() {
    if (!policy?.loadFar || farBusy || far || farError) return;
    farBusy = true;
    const start = now();
    policy.loadFar(signal).then(result=>{
      if (signal.aborted) result.dispose();
      else far = result;
    }).catch(error=>{
      if (!signal.aborted) farError = error.message;
    }).finally(()=>{
      farReadyMs = now()-start;
      farBusy = false;
    });
  }
  if (selected==='auto' || selected==='lod3') ensureFar();
  for (const id of new Set(catalog.map(p=>p.cell))) {
    const specs = catalog.filter(p=>p.cell===id);
    const {group} = reaches.flatMap(r=>r.cells).find(c=>c.id===id);
    zones.push({id,group,filter:proxyFilter(group,specs),built:null,queued:null,signature:'',
      entries:specs.map(spec=>({spec,group,range:policy?.bands(spec),mode:'auto',desired:null,active:null,next:null}))});
  }
  const entries = zones.flatMap(z=>z.entries);
  const key = (e,lod)=>e.spec.id+'-lod'+lod;
  async function request({e,lod,prefetch,since}) {
    const id = key(e,lod), start = now(), requestDistance = e.distance;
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
      record(loads,{id,at:now(),requestAt:start,requestDistance,readyDistance:e.distance,
        prefetch,queueMs:start-since,bytes:job.bytes,readyMs:now()-start,decodeMs:job.decodeMs,bakeMs:now()-bake});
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
    const next = reuse ? recent : assemble(active.map(e=>e.next.source),strategy,
      selected==='lod0' && strategy==='auto');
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

  // A fixed level owns all placements, including currently hidden cells.
  // The handscroll still controls visibility and reflection membership.
  function setPolicy(value) {
    if (!buildingPolicies.includes(value)) throw Error('Unknown building policy');
    // Restore the last distance sample for the engineering prefetch heuristic
    // when leaving the fixed path after a walk.
    if (fixedComplete) for (const e of entries) {
      const [x,,z] = e.spec.pivot;
      e.distance = Math.hypot(x-lastX,z-lastZ);
    }
    selected = value;
    fixedComplete = false;
    selectionPending = true;
    if (value==='auto' || value==='lod3') ensureFar();
    for (const e of entries) {
      e.mode = 'auto';
      e.desired = e.queued = null;
    }
  }

  function update(position,forward) {
    if (signal.aborted) return;
    lastX = position.x;
    lastZ = position.z;
    if (fixedComplete) return;
    selectionPending = false;
    const wanted = [];
    for (const e of entries) {
      const [x,,z] = e.spec.pivot;
      const dx = x-position.x, dz = z-position.z, previous = e.distance;
      const d = e.distance = Math.hypot(dx,dz);
      const mode = selected==='auto' ? e.mode : selected;
      // Resolve the request before queue, cache, hysteresis or batch selection.
      // A deliberate proxy inspection still works on a single-level host.
      const fixedSource = e.spec.levels?.length===1 && mode!=='proxy';
      const auto = !fixedSource && mode==='auto';
      const jump = Math.abs(previous-d)>12;
      let level = fixedSource ? 0 : auto ? detail(jump ? null : e.desired,d,e.range) : mode==='proxy' ? null : Number(mode.at(-1));
      const silhouette = far?.entries.get(e.spec.id);
      if (level===3 && !silhouette && !farBusy) level = null;
      if (auto && level===null && silhouette && e.group.visible) level = 3;
      const item = level===3 ? silhouette : level===null ? null : cache.get(key(e,level));
      e.waiting = level!==null && (!item || item.status==='loading');
      if (level!==e.desired && item?.status==='ready' && level!==3) hits++;
      e.desired = level;
      e.next = level===null || item?.status==='failed' ? null : item?.status==='ready' ? item : e.active;

      // Visible work takes precedence. A speculative completion enters
      // the finite source cache only, never the visible set by itself.
      let job = level!==null && level!==3 && !item ? level : null;
      const prefetch = job===null;
      if (prefetch && auto && policy?.anticipation && e.group.visible && item?.status!=='failed') {
        const facing = forward && d>0 ? (dx*forward.x+dz*forward.z)/d : 0;
        job = policy.anticipation(level,e.range,d,facing,!jump && previous-d>.001);
        if (job!==null && cache.has(key(e,job))) job = null;
      }
      if (job===null) e.queued = null;
      else {
        if (e.queued?.lod!==job) e.queued = {lod:job,since:now()};
        wanted.push({e,...e.queued,prefetch});
      }
    }
    if (wanted.length && busy<2) {
      wanted.sort((a,b)=>a.prefetch-b.prefetch || a.e.distance-b.e.distance);
      for (const e of wanted) {
        if (busy>=2) break;
        request(e);
      }
    }
    let first;
    for (const z of zones) {
      // Do not rebuild a fixed cell for each individual download. Keep the
      // old batch and its matching proxy mask until all outcomes are known.
      if ((selected!=='auto' && z.entries.some(e=>e.waiting)) ||
          (!z.built && !z.entries.some(e=>e.next))) {
        // A fast move can leave a newly queued cell before its first commit.
        z.queued = null;
        continue;
      }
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
    } else if (selected==='lod0' && !busy && !farBusy && !wanted.length &&
        entries.every(e=>e.active?.lod===0 && !e.waiting)) {
      // Cell visibility and reflection membership still update independently.
      // No distance, queue or signature can change until the next explicit selection.
      fixedComplete = true;
    }
  }

  // Diagnostic estimate for single placements inside a merged draw.
  // Frustum-test prepared world-space parts, without changing submission.
  function inView(frustum) {
    return entries.filter(e=>e.group.visible && e.active &&
      e.active.source.parts.some(p=>frustum.intersectsSphere(p.g.boundingSphere))).length;
  }

  function state() {
    const placements = {};
    let ordinaryReady = 0, singleReady = 0, theaterReady = false;
    let ready = 0, activeCount = 0, inCells = 0, cellBatches = 0;
    const fixed = selected!=='auto', target = fixed ? Number(selected.at(-1)) : null;
    let batches = 0, instances = 0, triangles = 0, mergedBytes = 0, sharedVertexBytes = 0, instanceBytes = 0, pending = Number(farBusy);
    for (const z of zones) {
      const b = z.built;
      if (b) {
        if (z.group.visible) cellBatches += b.batches;
        batches += b.batches;
        instances += b.instances;
        triangles += b.triangles;
        mergedBytes += b.mergedBytes;
        sharedVertexBytes += b.sharedVertexBytes;
        instanceBytes += b.instanceBytes;
      }
      if (z.queued!==null) pending++;
      for (const {spec,active,desired,mode} of z.entries) {
        const item = desired===3 ? far?.entries.get(spec.id) : desired!==null && cache.get(spec.id+'-lod'+desired);
        const status = desired===null ? 'proxy' : item?.status??'queued';
        if (status==='queued' || status==='loading' || (status==='ready' && item!==active)) pending++;
        if (active) {
          activeCount++;
          if (z.group.visible) inCells++;
        }
        const single = spec.levels?.length===1;
        if (fixed ? active?.lod===(single?0:target) : status==='proxy' || (status==='ready' && item===active)) {
          ready++;
          if (spec.type!=='stage') ordinaryReady++;
        }
        if (single && active?.lod===0) singleReady++;
        if (spec.type==='stage') theaterReady = active?.lod===0;
        placements[spec.id] = {mode,status,levels:spec.levels,activeLod:active?.lod??null,desiredLod:desired,
          proxyVisible:!active,visibleModels:active?1:0,reflective:!!active && b.group.children[0].layers.isEnabled(2)};
      }
    }
    const settled = !selectionPending && !pending && !busy && ready===entries.length;
    return {selected,ready,settled,singleReady,theaterReady,
      ordinaryReady,activeCount,inCells,cellBatches,strategy,placements,pending,busy,started,peak,hits,batches,instances,triangles,rebuilds:{...rebuilds},errors,
      far:{readyMs:farReadyMs,busy:farBusy,error:farError,hosts:far?.entries.size??0,sourceBytes:far?.sourceBytes??0},
      cache:{...stock.state(),...pool.state(),keys:[...cache.keys()],mergedBytes,sharedVertexBytes,instanceBytes,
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
    far?.dispose();
    far = null;
    stock.dispose();
    pool.close();
    for (const item of cache.values()) item.release?.();
    cache.clear();
  });
  return {update,state,inView,setPolicy,report:()=>({...state(),loads,callbacks,migrations}),
    setMode(id,mode) {
      if (selected!=='auto') throw Error('Individual detail requires the Automatic policy');
      const e = entries.find(row=>row.spec.id===id);
      if (!e || !['auto','proxy','lod0','lod1','lod2','lod3'].includes(mode)) throw Error('Unknown building or level');
      e.mode = mode;
    },
    setStrategy(value) {
      if (!['auto','individual','static'].includes(value)) throw Error('Unknown building strategy');
      strategy = value;
      fixedComplete = false;
    }};
}
