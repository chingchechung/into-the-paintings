import { BufferGeometry, Float32BufferAttribute, Group, Mesh, MeshLambertMaterial, PerspectiveCamera, Scene } from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { createGpuTimer, percentile } from './src/measure.js';
import { openWebGL, qualityOptions } from './src/render-viewport.js';
import { createRiversideArchitecture } from './src/worlds/qingming-riverside/architecture-prototype.js';
import { bridgeDimensions, deckHeight } from './src/worlds/qingming-riverside/bridge-prototype.js';
import { createRiversideLandscape } from './src/worlds/qingming-riverside/landscape-prototype.js';
import { createRiverPrototype } from './src/worlds/qingming-riverside/river-prototype.js';

const byId = (id) => document.getElementById(id);
const canvas = byId('sample-canvas');
const families = {
  masonry: { styles: { m1: 'M1 · 細緻平整石砌', m2: 'M2 · 傳統肌理石砌' }, views: {
    overview: ['石拱正面', [-15.8, 6.6, 11.5], [0, 4.8, 0]],
    close: ['拱帶與砌縫', [-9.3, 5.6, 5.5], [-4.3, 5.31, -.1]],
    intrados: ['拱腹', [-2.9, 2.9, 4.5], [1.1, 4.85, -.5]],
  } },
  paving: { styles: { p1: 'P1 · 規整石板', p2: 'P2 · 多樣化石板' }, views: {
    overview: ['斜坡俯視', [-5.4, 9.2, 19.7], [0, 3.0, 14.8]],
    walking: ['步行高度', [.15, deckHeight(18.7) + 1.66, 18.7], [0, deckHeight(12.5), 12.5]],
  } },
  railing: { styles: { r1: 'R1 · 簡潔傳統木欄', r2: 'R2 · 細部傳統木欄' }, views: {
    overview: ['側面', [-9.8, 5.2, 14.5], [-4.22, 3.6, 13]],
    walking: ['步行高度', [-2.35, deckHeight(15.5) + 1.66, 15.5], [-4.22, 4.0, 11.4]],
    river: ['向河一側', [-7.9, 3.6, 9], [-4.22, 3.8, 13.2]],
    market: ['鄰近攤位', [-9.9, 6.3, 16.3], [-3.7, 3.9, 12.8]],
  } },
  approach: { styles: { approach: 'A1 · 近岸橋臺樣品' }, views: {
    overview: ['橋岸交接', [-10.2, 5.9, 25.2], [0, 1.0, 20.2]],
    close: ['側向石砌與木欄柱尾', [-7.25, 2.5, 24], [-3.85, 1.4, 19.8]],
    walking: ['由岸上橋', [0, 2.86, 23], [0, 1.6, 17.4]],
  } },
};
const { renderer, backend, context } = openWebGL(canvas);
renderer.info.autoReset = false;
const scene = new Scene();
const landscape = createRiversideLandscape(scene);
landscape.setStyle('l2');
for (const light of scene.children) if (light.isLight) light.layers.enable(2);
const river = createRiverPrototype();
river.setStyle('L2');
river.setMode('b');
river.update(6);
for (const boat of river.boats) boat.visible = false;
scene.add(river.group);
const camera = new PerspectiveCamera(45, 1, .08, 180);
const orbit = new OrbitControls(camera, canvas);
orbit.minDistance = .8;
orbit.maxDistance = 28;
const siteParts = new Group();
scene.add(siteParts);
const loader = new GLTFLoader();
const cached = new Map();
const scenery = new Map();
const stone = new MeshLambertMaterial({ color: 0xa29983 });
let family = 'masonry';
let selected = 'm1';
let view = 'overview';
let quality = 'review';
let active, props, loading, measurement;
let receipt;

function strip(min, max, from, to, material, height) {
  const vertices = [];
  const indices = [];
  const sections = Math.ceil((to - from) * 2);
  for (let i = 0; i <= sections; i += 1) {
    const z = from + (to - from) * i / sections;
    vertices.push(min, height(z), z, max, height(z), z);
    if (i) {
      const a = 2 * (i - 1);
      indices.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(vertices, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  const mesh = new Mesh(geometry, material);
  mesh.layers.enable(2);
  return mesh;
}

function stage(id) {
  if (scenery.has(id)) return scenery.get(id);
  const group = new Group();
  if (id === 'paving') {
    group.add(strip(-4.3, -1.8, 11, 19, stone, deckHeight), strip(1.8, 4.3, 11, 19, stone, deckHeight));
  } else if (id === 'railing') {
    group.add(strip(-4.3, 4.3, 9.8, 16.25, stone, deckHeight));
    const architecture = createRiversideArchitecture();
    architecture.setStyle('L2');
    const market = architecture.createMarketStalls([{ x: -2.87, y: deckHeight(13), z: 13, yaw: 0, variant: 0 }], deckHeight);
    market.group.name = 'Existing market stall reference';
    group.add(market.group);
  } else if (id === 'approach') {
    const bank = new MeshLambertMaterial({ color: 0xaaa27d });
    group.add(strip(-13, 13, 23, 32, bank, () => 1.2), strip(-13, -4.3, 21, 23, bank, () => 1.2),
      strip(4.3, 13, 21, 23, bank, () => 1.2));
  }
  scenery.set(id, group);
  return group;
}

function chooseView(id) {
  const [, eye, gaze] = families[family].views[id];
  view = id;
  byId('view').value = id;
  camera.position.set(...eye);
  orbit.target.set(...gaze);
  orbit.update();
  const market = props?.getObjectByName('Existing market stall reference');
  if (market) market.visible = id === 'market' || id === 'walking';
}

function requestAsset(id) {
  if (!cached.has(id)) {
    const started = performance.now();
    const uri = new URL(`./samples/rainbow-bridge-${id}.glb`, import.meta.url).href;
    cached.set(id, loader.loadAsync(uri).then(({ scene: object }) => {
      object.position.y = bridgeDimensions.landingHeight;
      let imageMaps = 0;
      object.traverse((assembly) => {
        if (!assembly.isMesh) return;
        assembly.layers.enable(2);
        for (const key of ['map', 'normalMap', 'roughnessMap']) {
          if (assembly.material[key]?.image?.width) imageMaps += 1;
        }
      });
      return { object, imageMaps, loadMs: performance.now() - started };
    }));
  }
  return cached.get(id);
}

async function chooseSample(id) {
  const token = Symbol();
  loading = token;
  byId('sample-status').textContent = '讀取模型與貼圖…';
  byId('preview').dataset.sample = 'loading';
  try {
    const { object, imageMaps, loadMs } = await requestAsset(id);
    if (loading !== token) return;
    if (active) siteParts.remove(active);
    active = object;
    selected = id;
    siteParts.add(active);
    receipt = { imageMaps, loadMs };
    byId('sample-name').textContent = families[family].styles[id];
    byId('sample-status').textContent = 'L2 自然日光 · 環境時間 6 秒';
    byId('preview').dataset.sample = id;
    for (const button of byId('variants').querySelectorAll('button')) {
      button.setAttribute('aria-pressed', String(button.dataset.sample === id));
    }
  } catch (error) {
    if (loading !== token) return;
    byId('sample-status').textContent = '無法載入樣品。請檢查本機比較網站的 GLB 檔案。';
    byId('preview').dataset.sample = 'unavailable';
    console.error(error);
  }
}

function chooseFamily(name) {
  family = name;
  if (props) siteParts.remove(props);
  props = stage(family);
  siteParts.add(props);
  const { views, styles } = families[family];
  byId('view').replaceChildren(...Object.entries(views).map(([id, [label]]) => new Option(label, id)));
  const variants = byId('variants');
  variants.replaceChildren(variants.firstElementChild);
  for (const [id, label] of Object.entries(styles)) {
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.sample = id;
    button.setAttribute('aria-pressed', 'false');
    button.textContent = label;
    button.addEventListener('click', () => void chooseSample(id));
    variants.append(button);
  }
  chooseView('overview');
  const fromUrl = new URLSearchParams(location.search).get('sample');
  void chooseSample(Object.hasOwn(styles, fromUrl) ? fromUrl : Object.keys(styles)[0]);
}

function resize() {
  const { clientWidth: width, clientHeight: height } = canvas;
  renderer.setPixelRatio(Math.min(1, devicePixelRatio) * qualityOptions[quality].scale);
  renderer.setSize(width, height, false);
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
}

function debugState() {
  return { family, sample: selected, view, quality, backend, lens: camera.fov,
    position: camera.position.toArray(), target: orbit.target.toArray(),
    buffer: [canvas.width, canvas.height], ...receipt,
    frame: { draws: renderer.info.render.calls, triangles: renderer.info.render.triangles,
      geometries: renderer.info.memory.geometries, textures: renderer.info.memory.textures },
    river: river.state(), contextLost: context.isContextLost() };
}

function render(now) {
  requestAnimationFrame(render);
  renderer.info.reset();
  measurement?.gpu?.begin();
  const started = performance.now();
  river.renderReflection({ renderer, scene, camera, quality });
  const reflected = renderer.info.render.calls;
  renderer.render(scene, camera);
  const elapsed = performance.now() - started;
  measurement?.gpu?.end();
  if (!measurement) return;
  const probe = measurement;
  probe.start ??= now;
  if (probe.previous !== undefined) probe.intervals.push(now - probe.previous);
  probe.previous = now;
  probe.submissions.push(elapsed);
  probe.reflected.push(reflected);
  if (now - probe.start < probe.duration) return;
  probe.resolve({ ...debugState(), durationMs: now - probe.start, callbackSamples: probe.intervals.length,
    callbackP50Ms: percentile(probe.intervals, .5), callbackP95Ms: percentile(probe.intervals, .95),
    submitP50Ms: percentile(probe.submissions, .5), reflectedDrawsP50: percentile(probe.reflected, .5),
    ...probe.gpu?.finalize({ tails: true }) });
  measurement = undefined;
}

byId('family').addEventListener('change', ({ target }) => chooseFamily(target.value));
byId('view').addEventListener('change', ({ target }) => chooseView(target.value));
byId('quality').addEventListener('change', ({ target }) => { quality = target.value; resize(); });
const initial = new URLSearchParams(location.search).get('sample');
const initialFamily = Object.keys(families).find((id) => Object.hasOwn(families[id].styles, initial)) ?? family;
byId('family').value = initialFamily;
chooseFamily(initialFamily);
new ResizeObserver(resize).observe(canvas);
requestAnimationFrame(render);
window.__bridgeSampleReview = { state: debugState, measure(duration) {
  if (measurement) throw new Error('A sample timing is already running.');
  return new Promise((resolve) => {
    measurement = { duration, gpu: createGpuTimer(context), intervals: [], submissions: [], reflected: [], resolve };
  });
} };
