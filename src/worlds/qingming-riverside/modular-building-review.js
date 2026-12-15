import { Frustum, Matrix4 } from 'three';
import { structures as buildings, ordinaryBuildings, additions } from './architecture-catalog.js';
import { buildingPolicies } from './modular-building-assets.js';

const title = mode=>mode==='auto' ? 'Automatic' : 'Fixed '+mode.toUpperCase();
function status(s) {
  const mixed = s.selected!=='lod0'?' · '+s.singleReady+'/'+additions.length+' LOD0 only':'';
  const progress = s.ordinaryReady+'/'+ordinaryBuildings.length+' ordinary · theater '+(s.theaterReady?'ready':'pending')+mixed;
  if (s.settled) return title(s.selected)+' · '+progress+' · '+s.ready+'/'+buildings.length+(s.selected==='auto'?' settled':' ready');
  const jobs = s.busy+Number(s.far.busy);
  const phase = jobs ? jobs+' loading' : failures(s).length ? 'check errors' : 'assembling';
  return title(s.selected)+' · '+progress+' · '+phase;
}

function failures(s) {
  return [...(s.far.error?[s.far.error]:[]),...s.errors.map(e=>e.id+' '+e.error)];
}

export function addBuildingReview(panel,manager,setPose) {
  function select(id,label,choices) {
    const menu = document.createElement('select');
    menu.id = 'qingming-building-'+id;
    menu.setAttribute('aria-label',label);
    menu.append(...choices.map(v=>new Option(v,v)));
    return menu;
  }
  const policy = select('policy','Building LOD Policy',buildingPolicies);
  for (const option of policy.options) option.textContent = title(option.value);
  const heading = document.createElement('label');
  heading.htmlFor = policy.id;
  heading.textContent = 'Building LOD Policy';
  const progress = document.createElement('output');
  progress.id = 'qingming-building-progress';
  progress.style.overflowWrap = 'anywhere';
  const error = document.createElement('div');
  error.id = 'qingming-building-errors';
  error.style.cssText = 'overflow-wrap:anywhere;color:#ffd2b4';
  panel.querySelector('legend').after(heading,policy,progress,error);
  const target = select('id','Building',buildings.map(p=>p.id));
  const lod = select('lod','Building detail',['auto','proxy','lod0','lod1','lod2','lod3']);
  const strategy = select('strategy','Building strategy',['auto','individual','static']);
  const inspect = document.createElement('button'), info = document.createElement('output');
  info.style.gridColumn = '1 / -1';
  inspect.textContent = 'Inspect building';
  inspect.onclick = ()=>{
    const {pivot:[x,y,z],yaw,envelope:[w,h,d]} = buildings.find(p=>p.id===target.value);
    const r = Math.max(w*.79,h*1.1)+d*.5;
    setPose({position:[x+r*Math.sin(yaw),y+h*.65,z+r*Math.cos(yaw)],yaw,pitch:-Math.atan2(h*.2,r)},false);
  };
  function refresh() {
    const s = manager.state(), p = s.placements[target.value], c = s.cache;
    policy.value = s.selected;
    const summary = status(s), issues = failures(s);
    if (progress.textContent!==summary) progress.textContent = summary;
    const warning = issues.length ? issues.length+' resource error(s) · '+issues[0] : '';
    if (error.textContent!==warning) {
      error.textContent = warning;
      error.title = issues.join('\n');
    }
    error.hidden = !issues.length;
    lod.disabled = s.selected!=='auto';
    lod.title = lod.disabled ? 'Choose Automatic to override one building' : 'Individual building detail';
    lod.value = lod.disabled ? s.selected : p.mode;
    strategy.value = s.strategy;
    const label = [p.levels?'LOD0 only':'LOD0–3',p.status,p.proxyVisible?'proxy':'LOD'+p.activeLod,s.batches+' batches',
      s.instances+' instances',c.uniqueTextures+'/6 maps',c.keys.length+' keys',
      ((c.sourceBytes+c.mergedBytes+s.far.sourceBytes)/1048576).toFixed(1)+' MiB',s.rebuilds.lastMs.toFixed(2)+' ms'].join(' · ');
    if (info.textContent!==label) info.textContent = label;
  }
  policy.onchange = ()=>{ manager.setPolicy(policy.value); refresh(); };
  target.onchange = refresh;
  lod.onchange = ()=>manager.setMode(target.value,lod.value);
  strategy.onchange = ()=>manager.setStrategy(strategy.value);
  panel.append(inspect,target,lod,strategy,info);
  refresh();
  const frustum = new Frustum(), matrix = new Matrix4();
  function diagnostics(camera) {
    const s = manager.state(), c = s.cache;
    frustum.setFromProjectionMatrix(matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
    return [status(s)+' · '+(s.busy+Number(s.far.busy))+' jobs · '+failures(s).length+' errors',
      s.activeCount+' active · '+s.inCells+' in cells · '+manager.inView(frustum)+' in frustum',
      s.batches+' batches · '+s.cellBatches+' in cells · '+c.uniqueTextures+' shared maps',
      (c.sourceBytes+s.far.sourceBytes).toLocaleString()+' source B · '+c.mergedBytes.toLocaleString()+' merged B'];
  }
  return {refresh,diagnostics};
}
