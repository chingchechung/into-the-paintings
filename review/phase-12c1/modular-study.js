import { Color, CylinderGeometry, Mesh, MeshStandardMaterial, Scene } from 'three';
import * as resources from './landmark-textures.js';
import { fetchModel } from './landmark-assets.js';
import { createManager } from './modular-manager.js';
import { releaseBatches } from './modular-batches.js';
import { profile } from './modular-profile.js';

const choices = [
  ['C2','C2　虹橋原畫視角'], ['river','R2a　河岸聚落'], ['street','R3　城內商街'],
  ...profile.map((s,i)=>[s.id, ['H1　農舍','H1　田間附屋','S1　碼頭大店','S1　河岸作坊','H1　小宅',
    'S1　窄店 153','S1　寬店 155','S1　寬店 174','S1　窄店 182','S1　棚架店 189'][i]]),
];
const river = {
  overview:[[-148,18,7],[-120,3,28]], walk:[[-143,2.86,24],[-111,3,25]],
  reverse:[[-106,2.86,24],[-136,3,25]], side:[[-121,2.86,24],[-121,3.5,33]],
  close:[[-126,2.86,21],[-128,3,17]], water:[[-116,3,-14],[-126,1,24]],
};
const street = {
  overview:[[141,17,-16],[174,2,-24]], walk:[[151,2.86,-24],[180,3,-24]],
  reverse:[[196,2.86,-24],[161,3,-24]], side:[[142,2.86,-24],[143,2.7,-40]],
  close:[[185,2.86,-24],[189,3,-18]], water:[[178,4,12],[177,2,-18]],
};

function aim(position,target) {
  const [x,y,z] = target.map((v,i)=>v-position[i]);
  return {position,yaw:Math.atan2(-x,-z),pitch:Math.atan2(y,Math.hypot(x,z))};
}

function panel(stage) {
  const ui = document.createElement('details');
  ui.id = 'building-study';
  ui.dataset.interface = '';
  ui.open = true;
  ui.lang = 'zh-Hant';
  ui.innerHTML = `<style>
    #building-study{position:absolute;left:1.25rem;top:max(6rem,15%);width:244px;z-index:1;
      background:#faf6eaf5;color:#213d39;box-shadow:0 6px 24px #23373430;border:1px solid #fff9;
      border-radius:5px;font:14px/1.5 system-ui;max-height:65%;overflow:auto}
    #building-study summary{padding:12px 15px;cursor:pointer;letter-spacing:.09em;
      background:#174441;color:#fffcf0;border:0;border-radius:0;font-weight:650}
    #building-study small{float:right;font:12px/1.8 monospace;letter-spacing:0;color:#edd49b}
    #building-study label{display:grid;grid-template-columns:45px 1fr;align-items:center;
      margin:10px 13px;font-size:13px;font-weight:600}
    #building-study select{width:100%;background:white;color:#203e3a;border:1px solid #cecabb;
      border-radius:3px;font:14px system-ui;padding:5px 3px;min-width:0}
    #building-study output,#building-study p{display:block;margin:10px 13px;font:13px/1.65 system-ui}
    #building-study p{color:#873f28;border-top:1px solid #d5d2c2;padding-top:8px}
    #building-study output{font-variant-numeric:tabular-nums}
  </style><summary>清院本 ・ 街屋研究 <small>12C.1</small></summary>`;
  function add(id,name,options) {
    const label = document.createElement('label'), field = document.createElement('select');
    field.id = 'study-'+id;
    field.append(...options.map(([value,text])=>new Option(text,value)));
    label.append(name,field);
    ui.append(label);
    return field;
  }
  const subject = add('subject','位置',choices);
  const view = add('view','視角',[['overview','全景'],['walk','步行高度 →'],['reverse','步行高度 ←'],
    ['close','細節'],['side','側面 / 巷道'],['water','屋頂 / 水面'],['orbit','單棟旋轉台']]);
  const strategy = add('strategy','繪製',[['proxy','原有代理模型'],['individual','A　單棟 GLB'],['instanced','B　窗格實例化'],['static','C　分區合批']]);
  const lod = add('lod','細節',[['auto','自動'],...['0','1','2'].map(n=>[n,'LOD '+n])]);
  const quality = add('quality','水面',[['review','Review · Water B'],['low','Low · Water A']]);
  const hint = document.createElement('p'), meter = document.createElement('output');
  ui.append(hint,meter);
  stage.append(ui);
  return {ui,subject,view,strategy,lod,quality,hint,meter};
}

export function createStudy({scene,stage,canvas,camera,params,lifecycle,cells,reaches,restore}) {
  const listeners = new AbortController();
  const {signal} = listeners;
  const manager = createManager({profile,reaches,cells,lifecycle,resources,load:fetchModel});
  const {ui,subject,view,strategy,lod,quality,hint,meter} = panel(stage);
  const qualityField = document.getElementById('quality');
  const studio = new Scene();
  studio.background = new Color(0xd4dedb);
  for (const light of scene.children.filter(o=>o.isLight)) studio.add(light.clone());
  const base = new Mesh(new CylinderGeometry(1,1,.15,96),new MeshStandardMaterial({color:0xccc3ac}));
  studio.add(base);
  let spec, orbit, distance, azimuth, elevation, drag, sample, stamp, last = -Infinity;
  function clearStudio() {
    if (sample) { studio.remove(sample); releaseBatches(sample); }
    sample = stamp = null;
  }
  function rotate() {
    const [x,y,z] = spec.pivot;
    const target = [x,y+spec.height*.43,z], radius = distance*Math.cos(elevation);
    window.__skyReview.setPose(aim([x+radius*Math.sin(azimuth),target[1]+distance*Math.sin(elevation),
      z+radius*Math.cos(azimuth)],target));
  }
  function show() {
    clearStudio();
    const api = window.__skyReview;
    spec = profile.find(s=>s.id === subject.value);
    view.querySelector('[value=orbit]').disabled = !spec || strategy.value === 'proxy';
    if (view.value === 'orbit' && (!spec || strategy.value === 'proxy')) view.value = 'overview';
    orbit = view.value === 'orbit';
    view.disabled = subject.value === 'C2';
    restore();
    hint.textContent = orbit ? '單棟檢視　拖曳旋轉，滾輪縮放。' : '實景　拖曳轉向，點畫面後 WASD 步行。';
    if (view.disabled) return;
    if (spec) {
      const [x,y,z] = spec.pivot;
      distance = Math.max(spec.depth,spec.width,spec.height)*1.38;
      azimuth = spec.yaw+.38;
      elevation = .23;
      base.position.set(x,y-.075,z);
      base.scale.x = base.scale.z = Math.hypot(spec.width,spec.depth)*.67;
      if (orbit) return rotate();
      const front = Math.cos(spec.yaw);
      const target = [x,y+spec.height*.45,z];
      const d = Math.min(distance,Math.abs(spec.streetZ-z)+1.5);
      if (view.value === 'close') {
        target[2] += front*spec.depth/2;
        target[1] = y+1.72;
        api.setPose(aim([x+1,2.86,target[2]+front*3.5],target));
      } else if (view.value === 'water') api.setPose(aim([x-distance*.4,y+spec.height+5,z+front*distance*.5],target));
      else if (view.value === 'side') api.setPose(aim([x+spec.width*.78,y+3.5,z+front*d*.8],target));
      else if (view.value === 'overview') api.setPose(aim([x-d*.32,y+spec.height*.79,z+front*d],target));
      else api.setPose(aim([x+(view.value === 'reverse' ? 3 : -3),2.86,spec.streetZ],target));
    } else {
      const [position,target] = (subject.value === 'river' ? river : street)[view.value];
      const ground = ['walk','reverse','side'].includes(view.value);
      (ground ? api.setGroundedPose : api.setPose)(aim(position,target));
    }
  }
  function configure() {
    manager.configure(strategy.value,lod.value);
    if (orbit && strategy.value === 'proxy') show();
    view.querySelector('[value=orbit]').disabled = !spec || strategy.value === 'proxy';
  }
  function start() {
    window.addEventListener('keydown',event=>{
      if (orbit && ['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowLeft','ArrowDown','ArrowRight'].includes(event.code)
          && [canvas,document.body].includes(event.target)) {
        event.preventDefault();
        event.stopImmediatePropagation();
      }
    },{capture:true,signal});
    window.__modular = {state:manager.state};
    const requested = params.get('modular');
    subject.value = choices.some(([id])=>id === requested) ? requested : 'C2';
    strategy.value = 'static';
    quality.value = qualityField.value;
    view.value = profile.some(p=>p.id === subject.value) ? 'orbit' : subject.value === 'C2' ? 'overview' : 'walk';
    subject.onchange = ()=>{
      view.value = profile.some(p=>p.id === subject.value) ? 'overview' : 'walk';
      show();
    };
    view.onchange = show;
    lod.onchange = strategy.onchange = configure;
    quality.onchange = ()=>{
      qualityField.value = quality.value;
      qualityField.dispatchEvent(new Event('change'));
    };
    document.getElementById('restore').addEventListener('click',()=>{
      subject.value = 'C2'; view.value = 'overview'; show();
    },{signal});
    configure();
    show();
  }
  canvas.addEventListener('pointerdown',e=>{
    if (!orbit || e.button !== 0) return;
    e.stopImmediatePropagation();
    canvas.setPointerCapture(e.pointerId);
    drag = [e.clientX,e.clientY];
  },{capture:true,signal});
  canvas.addEventListener('pointermove',e=>{
    if (!orbit || !drag) return;
    azimuth -= (e.clientX-drag[0])*.009;
    elevation = Math.min(1.5,Math.max(-.06,elevation+(e.clientY-drag[1])*.006));
    drag = [e.clientX,e.clientY];
    rotate();
  },{signal});
  canvas.addEventListener('lostpointercapture',()=>{ drag = null; },{signal});
  canvas.addEventListener('wheel',e=>{
    if (!orbit) return;
    e.preventDefault();
    distance = Math.max(3,Math.min(32,distance*Math.exp(e.deltaY*.001)));
    rotate();
  },{passive:false,signal});
  function update() {
    manager.update(camera.position);
    if (!orbit && ui.classList.contains('concealed')) return;
    const now = performance.now();
    if (now-last < 250 && !orbit) return;
    const s = manager.state();
    const lodNow = spec && s.cells.flatMap(c=>c.placements).find(p=>p.id === spec.id).lod;
    const id = [s.strategy,lodNow].join('/');
    if (orbit && id !== stamp) {
      clearStudio();
      sample = manager.inspect(spec.id);
      if (sample) studio.add(sample);
      stamp = id;
    }
    if (now-last < 250) return;
    last = now;
    quality.value = qualityField.value;
    const world = window.__skyReview.state();
    const sum = key=>s.cells.reduce((n,c)=>n+c[key],0);
    const failed = s.loads.filter(l=>l.status === 'fallback').length;
    meter.textContent = (failed ? failed+' 載入失敗，保留代理模型' : s.pending ? '載入中 '+s.pending :
      orbit ? '單棟 LOD '+lodNow : '街屋 '+sum('batches')+' 批 · '+sum('instances')+' 實例')+
      ' ／ 前幀 '+world.drawCalls+' draws · '+world.triangles.toLocaleString()+' △';
  }
  lifecycle.onStop(()=>{ listeners.abort(); clearStudio(); base.material.dispose(); base.geometry.dispose(); ui.remove(); delete window.__modular; });
  return {start,update,turntable:()=>orbit && sample ? studio : null};
}
