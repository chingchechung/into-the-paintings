import { Group, Vector3, Spherical } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { createProxyBatch } from './src/worlds/qingming-riverside/greybox-parts.js';
import data from './landmark-data.js';
import { studies } from './views.js';

const ids = Object.keys(data);
const models = {};
const old = {};
const timings = {};
const counts = {};
export const proxy = {};
export function keep(id,...objects) { old[id].add(...objects); }
export function resetCounters() {
  for (const id of ids) counts[id] = {mainDraws:0,mainTriangles:0,reflectionDraws:0,reflectionTriangles:0};
}

// Review-only page. Sequential loads give a separate local fetch + decode clock per study.
resetCounters();
for (const id of ids) {
  const { spec:[asset,pivot,yaw], meshCount } = data[id];
  proxy[id] = createProxyBatch();
  old[id] = new Group();
  const start = performance.now();
  const { scene } = await new GLTFLoader().loadAsync(new URL('samples/'+id+'.glb', import.meta.url).href);
  const elapsed = performance.now()-start;
  const root = scene.children[0];
  if (root.userData.assetId!==asset || root.userData.sampleId!==id) throw new Error(id+' identity mismatch');
  let decoded = 0;
  scene.traverse(m=>{
    if (!m.isMesh) return;
    for (const map of [m.material.map,m.material.normalMap,m.material.roughnessMap]) {
      if (map?.image?.width!==256 || map.image.height!==256) throw new Error(id+' image decode failed');
    }
    decoded++;
    m.onBeforeRender = renderer => {
      const pass = renderer.getRenderTarget() ? 'reflection' : 'main';
      counts[id][pass+'Draws']++;
      counts[id][pass+'Triangles']+=m.geometry.index.count/3;
    };
  });
  if (decoded!==meshCount) throw new Error(id+' batch mismatch');
  scene.position.fromArray(pivot);
  scene.rotation.y=yaw;
  models[id]=scene;
  timings[id]={loadMs:elapsed,decoded};
}

const north = createProxyBatch();
north.box(111,5,-41.125,7.2,7.6,19.75,0x998e78);
for (let j=0;j<9;j++) for (const x of [107.7,114.3]) north.box(x,9.11,-50+2.21*j,.56,.62,1.28,0xb5ab99);
const longFlank = north.finish('Retained long flank massing');

export function attach(reaches) {
  const cells = Object.fromEntries(reaches.flatMap(r=>r.cells.map(c=>[c.id,c.group])));
  for (const id of ids) {
    const cell = ({timber:'working-waterfront',songzhu:'working-waterfront',gate:'city-gate-approach',
      wall:'city-gate-approach',gateway:'jinming-entrance'})[id] ?? 'jinming-gardens';
    keep(id,proxy[id].finish(id+' greybox'));
    cells[cell].add(models[id],old[id]);
  }
  cells['city-gate-approach'].add(longFlank);
}

export function install({scene,camera,canvas,stage}) {
  const api=window.__skyReview;
  api.setCapture(true);
  api.setTime(6);
  document.title='清明上河圖 · 地標樣本審查';
  document.documentElement.lang='zh-Hant';
  const panel=document.createElement('section');
  panel.id='gallery';
  panel.innerHTML=`
    <header><div><b>走進名畫</b>　清明上河圖 <small>12B.1　地標樣本</small></div>
      <div class="options"><label>地標<select id="landmark"></select></label>
      <label>視點<select id="angle"></select></label>
      <label>比較<select id="variant"><option value="sample">場景樣本</option>
      <option value="proxy">原灰盒</option><option value="solo">單件檢視</option></select></label>
      <label>畫質<select id="preset"><option value="review">Review</option><option value="low">Low</option></select></label>
      <button id="reframe">重設視角</button></div></header>
    <footer><span id="caption"></span><span>拖曳環視　滾輪縮放　H 隱藏面板</span></footer>`;
  stage.append(panel);
  const get = id=>document.getElementById(id);
  const item=get('landmark'), view=get('angle'), variant=get('variant'), quality=get('preset');
  for (const [id,[label]] of Object.entries(studies)) item.add(new Option(label,id));
  const target = new Vector3(), orbit = new Spherical();
  let pointer;
  scene.children.filter(c=>c.isLight).forEach(c=>c.layers.enable(3));
  function updateMode() {
    const id=item.value;
    const solo=variant.value==='solo';
    const samples=variant.value!=='proxy';
    camera.layers.set(solo?3:0);
    for (const key of ids) {
      models[key].visible=samples;
      models[key].traverse(m=>m.layers[solo && key===id?'enable':'disable'](3));
      old[key].visible=!samples;
    }
    longFlank.visible=samples;
    get('caption').textContent=studies[id][1]+(data[id] && samples?
      '　·　'+data[id].triangles.toLocaleString('en-US')+' △　'+data[id].meshCount+' 材質':'');
  }
  function orient() {
    const pos=new Vector3().setFromSpherical(orbit).add(target);
    const [x,y,z]=target.clone().sub(pos).toArray();
    api.setPose({position:pos.toArray(),yaw:Math.atan2(-x,-z),pitch:Math.atan2(y,Math.hypot(x,z))});
  }
  function reset() {
    const [,eye,look]=studies[item.value][2][view.value];
    if (look) target.fromArray(look);
    else {
      api.setPrototype({camera:'c2-refined',fov:50});
      target.copy(camera.position).addScaledVector(camera.getWorldDirection(new Vector3()),32.5);
    }
    orbit.setFromVector3(new Vector3().fromArray(eye).sub(target));
    orient();
  }
  function choose() {
    view.replaceChildren();
    for (const [key,[label]] of Object.entries(studies[item.value][2])) view.add(new Option(label,key));
    variant.disabled=item.value==='reference';
    if (variant.disabled) variant.value='sample';
    updateMode();
    reset();
  }
  item.onchange=choose;
  view.onchange=reset;
  variant.onchange=updateMode;
  quality.onchange=()=>{
    get('quality').value=quality.value;
    get('quality').dispatchEvent(new Event('change'));
  };
  get('reframe').onclick=reset;
  // Intercept only gallery input. No competing navigation drag or walking simulation.
  canvas.addEventListener('pointerdown',e=>{
    e.stopImmediatePropagation();
    canvas.setPointerCapture(e.pointerId);
    pointer=[e.clientX,e.clientY];
  },true);
  canvas.addEventListener('pointermove',e=>{
    if (!pointer || !e.buttons) return;
    e.stopImmediatePropagation();
    orbit.theta-=(e.clientX-pointer[0])*.005;
    orbit.phi=Math.min(3.06,Math.max(.08,orbit.phi-(e.clientY-pointer[1])*.005));
    pointer=[e.clientX,e.clientY];
    orient();
  },true);
  canvas.addEventListener('lostpointercapture',()=>{pointer=null;});
  canvas.addEventListener('wheel',e=>{
    e.preventDefault();
    orbit.radius=Math.min(80,Math.max(.65,orbit.radius*Math.exp(.001*e.deltaY)));
    orient();
  },{passive:false});
  window.addEventListener('keydown',e=>{
    if (e.code==='KeyH' && !e.repeat) panel.hidden=!panel.hidden;
    if (/^Key[WASDVX]$/.test(e.code) || (e.target===canvas && e.code.startsWith('Arrow'))) e.stopImmediatePropagation();
  },true);
  choose();
  window.landmarkReview={studies,timings,counts};
}
