import {
  Box3, Color, DirectionalLight, Group, HemisphereLight, Mesh, MeshBasicMaterial, PerspectiveCamera,
  PlaneGeometry, PointLight, Scene, Vector3, WebGLRenderer,
} from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { loadForegroundTree } from './world/foreground-tree.js';
import { addNightLights } from './world/lighting.js';
import { createLanternModel } from './world/lanterns.js';
import { createPlantLibrary } from './world/plant-geometry.js';

const names = {
  'foreground-cypress': 'Foreground cypress', cypress: 'General cypress', olive: 'Olive tree', grass: 'Grass tuft',
  poppy: 'Field poppies', flowers: 'Pale flowering groundcover', lavender: 'Lavender-like plant', rosemary: 'Rosemary-like shrub',
  flowerpot: 'Terracotta flowers', wheat: 'Wheat stems', stone: 'Limestone rubble', bench: 'Stone bench',
  lantern: 'Village wall lantern',
};
const views = {
  elevated: [.63, .51, .74], front: [0, .06, 1], side: [1, .06, 0], rear: [0, .06, -1], low: [.38, -.20, .91],
};
const $ = (id) => document.getElementById(id);
const canvas = $('preview');
const inspector = $('inspector');
const select = $('asset');
const lighting = $('light');
const angle = $('angle');
const status = $('status');

function start() {
  const renderer = new WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  const scene = new Scene();
  const neutral = new Group(), night = new Group(), preview = new Group();
  const key = new DirectionalLight(0xffefde, 2.05);
  key.position.set(8, 11, 6);
  const rim = new DirectionalLight(0xd4e2ff, 1.12);
  rim.position.set(-6, 7, -10);
  neutral.add(new HemisphereLight(0xf5f6ff, 0xb4aaa0, 2.8), key, rim);
  addNightLights(night);
  const floor = new Mesh(new PlaneGeometry(180, 180), new MeshBasicMaterial());
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = .002;
  scene.add(neutral, night, preview, floor);
  const camera = new PerspectiveCamera(39, 1, .014, 400);
  const controls = new OrbitControls(camera, canvas);
  controls.listenToKeyEvents(canvas);
  const library = createPlantLibrary();
  const lampLight = new PointLight(0xffc486, .72, 3.2, 2);
  lampLight.position.set(.12, .035, .68);
  night.add(lampLight);
  let foreground;
  let lantern;
  let bounds;
  let request = 0;
  let frame;

  function render() {
    frame ??= requestAnimationFrame(() => {
      frame = undefined;
      renderer.render(scene, camera);
    });
  }

  function fit() {
    if (!bounds) return;
    const centre = bounds.getCenter(new Vector3());
    const size = bounds.getSize(new Vector3());
    const direction = new Vector3(...views[angle.value]).normalize();
    const fov = Math.tan(camera.fov * Math.PI / 360);
    const span = Math.max(size.y, Math.hypot(size.x, size.z) / camera.aspect);
    const distance = span / (2 * fov) * 1.27 + Math.max(size.x, size.z) * .40;
    controls.target.copy(centre);
    controls.minDistance = Math.max(.17, size.y * .10);
    controls.maxDistance = distance * 3.6;
    camera.position.copy(centre).addScaledVector(direction, distance);
    controls.update();
    render();
  }

  function illuminate() {
    night.visible = lighting.value === 'night';
    neutral.visible = !night.visible;
    lampLight.visible = select.value === 'lantern';
    scene.background = new Color(night.visible ? 0x354460 : 0x7b8585);
    floor.material.color.copy(scene.background);
    render();
  }

  async function choose() {
    const selected = select.value;
    const token = ++request;
    inspector.dataset.asset = selected;
    inspector.dataset.ready = 'false';
    status.removeAttribute('data-error');
    status.textContent = 'Loading model…';
    $('geometry').textContent = '—';
    status.hidden = false;
    preview.clear();
    bounds = undefined;
    render();
    try {
      let object;
      let triangles;
      if (selected === 'foreground-cypress') {
        foreground ??= loadForegroundTree();
        ({ scene: object, triangles } = await foreground);
      } else if (selected === 'lantern') {
        if (!lantern) {
          const { frame, pane, ironMaterial, glassMaterial } = createLanternModel();
          lantern = new Group();
          lantern.add(new Mesh(frame, ironMaterial), new Mesh(pane, glassMaterial));
          lantern.position.y = .427;
        }
        object = lantern;
        triangles = lantern.children.reduce((sum, { geometry }) =>
          sum + (geometry.index?.count ?? geometry.getAttribute('position').count) / 3, 0);
      } else {
        const { geometry, material } = library[selected];
        object = new Mesh(geometry, material);
        if (selected === 'cypress') object.scale.set(.91, 7.1, .91);
        triangles = geometry.getAttribute('position').count / 3;
      }
      if (token !== request) return;
      preview.add(object);
      bounds = new Box3().setFromObject(object, true);
      fit();
      $('geometry').textContent = `${triangles.toLocaleString('en')} triangles`;
      status.hidden = true;
      inspector.dataset.ready = 'true';
      lampLight.visible = selected === 'lantern';
    } catch (error) {
      foreground = undefined;
      if (token !== request) return;
      status.textContent = 'This asset could not be opened. Choose another asset or reload to try again.';
      status.setAttribute('data-error', '');
      console.warn(error.message);
    }
  }

  const query = new URLSearchParams(location.search);
  for (const [id, name] of Object.entries(names)) select.add(new Option(name, id));
  if (Object.hasOwn(names, query.get('asset'))) select.value = query.get('asset');
  if (query.get('light') === 'night') lighting.value = 'night';
  if (Object.hasOwn(views, query.get('angle'))) angle.value = query.get('angle');
  select.addEventListener('change', choose);
  lighting.addEventListener('change', illuminate);
  angle.addEventListener('change', fit);
  $('reset').addEventListener('click', fit);
  controls.addEventListener('change', render);
  new ResizeObserver(() => {
    if (!canvas.clientWidth || !canvas.clientHeight) return;
    camera.aspect = canvas.clientWidth / canvas.clientHeight;
    renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
    camera.updateProjectionMatrix();
    fit();
  }).observe(canvas);
  canvas.addEventListener('webglcontextlost', () => {
    inspector.dataset.ready = 'false';
    status.textContent = 'The graphics context stopped. Reload to continue.';
    status.hidden = false;
  });
  illuminate();
  void choose();
}

try { start(); } catch (error) { status.textContent = error.message; }
