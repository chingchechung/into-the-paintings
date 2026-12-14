import { buildings } from './modular-building-registry.js';

export function addBuildingReview(panel,manager,setPose) {
  function select(id,label,choices) {
    const menu = document.createElement('select');
    menu.id = 'qingming-building-'+id;
    menu.setAttribute('aria-label',label);
    menu.append(...choices.map(v=>new Option(v,v)));
    return menu;
  }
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
    lod.value = p.mode;
    strategy.value = s.strategy;
    const label = [p.status,p.proxyVisible?'proxy':'LOD'+p.activeLod,s.batches+' batches',
      s.instances+' instances',c.uniqueTextures+'/6 maps',c.keys.length+' keys',
      ((c.sourceBytes+c.mergedBytes+s.far.sourceBytes)/1048576).toFixed(1)+' MiB',s.rebuilds.lastMs.toFixed(2)+' ms'].join(' · ');
    if (info.textContent!==label) info.textContent = label;
  }
  target.onchange = refresh;
  lod.onchange = ()=>manager.setMode(target.value,lod.value);
  strategy.onchange = ()=>manager.setStrategy(strategy.value);
  panel.append(inspect,target,lod,strategy,info);
  return refresh;
}
