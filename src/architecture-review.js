import {
  Box3, Color, DirectionalLight, Group, HemisphereLight, Mesh, MeshBasicMaterial,
  PerspectiveCamera, PlaneGeometry, Scene, Vector3, WebGLRenderer,
} from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { modelUrl } from './architecture.js';
import { addNightLights } from './world/lighting.js';
import { buildingAnchors } from './world/village.js';

const samples = {
  church: [
    ['portal', 'Portal and entrance', [0, 1.8, 7.05], [2, 1.2, 4.6]],
    ['windows', 'Lancet windows', [4.42, 4.1, 0], [5.1, 1.1, 2.9]],
    ['tower', 'Bell tower and steeple', [0, 15.2, 5.54], [6, 2.4, 15]],
    ['roof', 'Nave roof and eaves', [2.5, 8.6, -1.2], [7.7, 5.8, -6]],
  ],
  'west-branch-house': [
    ['portal', 'Door, steps and plaster', [-1.08, 1.70, 3.70], [2, .8, 4.6]],
    ['windows', 'Window and shutters', [-2.04, 4.90, 3.70], [1.4, .10, 3.5]],
    ['roof', 'Canal tiles and eaves', [3.3, 6.7, 2.1], [6, 3.9, 4.3]],
    ['tower', 'Roof and chimney', [1.86, 7.9, -1.13], [5.6, 5.4, -5.5]],
  ],
  'east-branch-house': [
    ['portal', 'Recessed limestone entrance', [-.83, 1.545, 3.95], [2, .8, 4.6]],
    ['windows', 'Blue-gray shutters and masonry', [-1.88, 4.866, 3.95], [1.4, .2, 3.7]],
    ['roof', 'Hip and terracotta eaves', [0, 7.55, 2.95], [5.6, 4.8, 5.9]],
    ['tower', 'Hipped roof and chimney', [.65, 8.86, -1.34], [5.7, 5.4, -5.4]],
  ],
  'first-cross-house': [
    ['portal', 'Central door and steps', [0, 1.60, 3.55], [2, .8, 4.6]],
    ['windows', 'Louvred shutters and lintels', [0, 5.24, 3.55], [1.4, .2, 3.6]],
    ['roof', 'Gable and terracotta eaves', [3.18, 7.7, 1.9], [6, 3.9, 4.3]],
    ['tower', 'Raised-rim chimney', [1.21, 8.9, -1.76], [5.6, 5.4, -5.5]],
  ],
  'second-cross-house': [
    ['portal', 'Offset doorway and ironwork', [1.76, 1.43, 3.4], [2, .8, 4.6]],
    ['windows', 'Asymmetric timber window', [-2.33, 4.93, 3.4], [1.4, .2, 3.6]],
    ['masonry', 'Exposed stone and worn plaster', [3.17, 3.2, 3.4], [2.3, .7, 4.1]],
    ['roof', 'Canal tiles and older gable', [-2.55, 7.7, 2.12], [-5.6, 3.9, 4.8]],
    ['tower', 'Low masonry chimney', [-1.38, 8.82, 1.06], [-5.6, 5.4, 4.7]],
  ],
};

const sharedAngles = [
  ['elevated', 'Elevated three-quarter'],
  ['front', 'Front facade'], ['rear', 'Rear facade'],
  ['left', 'Left side'], ['right', 'Right side'],
  ['eye', 'Front at eye height'], ['low', 'Front near ground'],
];
const overviewDirections = {
  elevated: [.58, .60, .72], front: [0, .035, 1], rear: [0, .035, -1],
  left: [-1, .035, 0], right: [1, .035, 0],
};

const $ = (id) => document.getElementById(id);
const root = $('inspector');
const canvas = $('preview');
const angle = $('angle');
const status = $('status');

function describe(model) {
  const box = new Box3().setFromObject(model, true);
  const materials = new Set();
  const textures = new Set();
  let triangles = 0;
  let primitiveCount = 0;
  model.traverse((object) => {
    if (!object.isMesh) return;
    primitiveCount += 1;
    triangles += (object.geometry.index?.count ?? object.geometry.attributes.position.count) / 3;
    const uses = Array.isArray(object.material) ? object.material : [object.material];
    for (const material of uses) {
      materials.add(material);
      for (const value of Object.values(material)) {
        if (value?.isTexture) textures.add(value.source);
      }
    }
  });
  const size = box.getSize(new Vector3());
  const texturesInfo = [...textures].map(({ data }) => [data.width, data.height]);
  const materialInfo = [...materials].map((material) => ({
    name: material.name, standard: material.isMeshStandardMaterial === true,
    albedo: Boolean(material.map), normal: Boolean(material.normalMap),
    emissive: Boolean(material.emissive?.getHex() && material.emissiveIntensity > 0),
  }));
  return { box, size, materials, info: { bounds: [box.min.toArray(), box.max.toArray()],
    dimensions: size.toArray(), primitiveCount, triangles, textures: texturesInfo, materials: materialInfo } };
}

function neutralLights() {
  const lights = new Group();
  const key = new DirectionalLight(0xfff1de, 2.40);
  key.position.set(7, 16, 10);
  const rim = new DirectionalLight(0xdbe8ff, 1.45);
  rim.position.set(-11, 8, -7);
  lights.add(new HemisphereLight(0xffffff, 0x9b9790, 2.05), key, rim);
  return lights;
}

function activeRadio(groupName) {
  return document.querySelector(`input[name="${groupName}"]:checked`).value;
}

function fitDistance(box, direction, verticalSlope, aspect) {
  const center = box.getCenter(new Vector3());
  const horizontal = new Vector3(0, 1, 0).cross(direction).normalize();
  const vertical = direction.clone().cross(horizontal);
  const point = new Vector3();
  const slope = verticalSlope * .87;
  let distance = 0;
  for (const x of [box.min.x, box.max.x]) {
    for (const y of [box.min.y, box.max.y]) {
      for (const z of [box.min.z, box.max.z]) {
        point.set(x, y, z).sub(center);
        const screenFit = Math.max(Math.abs(point.dot(vertical)) / slope, Math.abs(point.dot(horizontal)) / (slope * aspect));
        distance = Math.max(distance, point.dot(direction) + screenFit);
      }
    }
  }
  return distance;
}

function showStatus(message, failure = false) {
  status.textContent = message;
  status.hidden = !message;
  status.toggleAttribute('data-error', failure);
}

function start() {
  const context = canvas.getContext('webgl2', { antialias: true, alpha: false });
  if (!context) throw new Error('WebGL 2 is unavailable. Enable hardware acceleration and reload.');
  const renderer = new WebGLRenderer({ canvas, context });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  const scene = new Scene();
  const night = new Group();
  addNightLights(night);
  const neutral = neutralLights();
  const building = new Group();
  const floor = new Mesh(new PlaneGeometry(1000, 1000), new MeshBasicMaterial());
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -.012;
  scene.add(neutral, night, floor, building);

  const camera = new PerspectiveCamera(39, 1, 0.045, 600);
  camera.position.set(10, 9, 19);
  const controls = new OrbitControls(camera, canvas);
  controls.listenToKeyEvents(canvas);
  controls.maxPolarAngle = Math.PI * .73;
  controls.minDistance = .7;
  const loader = new GLTFLoader();
  const cache = new Map();
  let selected;
  let current;
  let request = 0;
  let changed;
  let contextLost = false;

  function render() {
    if (!changed && !contextLost) changed = requestAnimationFrame(() => {
      changed = null;
      if (!contextLost) renderer.render(scene, camera);
    });
  }

  function lighting() {
    const isNight = activeRadio('lighting') === 'night';
    night.visible = isNight;
    neutral.visible = !isNight;
    scene.background = new Color(isNight ? 0x2c3b55 : 0x687380);
    floor.material.color.copy(scene.background);
    render();
  }

  function setAngle() {
    if (!current) return;
    const { box, size } = current;
    const center = box.getCenter(new Vector3());
    const target = center.clone();
    const up = Math.tan(camera.fov * Math.PI / 360);
    const offset = new Vector3();
    const fit = fitDistance(box, new Vector3(0, 0, 1), up, camera.aspect);
    const angleId = angle.value;
    if (overviewDirections[angleId]) {
      offset.fromArray(overviewDirections[angleId]).normalize();
      offset.multiplyScalar(fitDistance(box, offset, up, camera.aspect));
    } else if (angleId === 'eye' || angleId === 'low') {
      target.y = size.y * .48;
      offset.set(0, (angleId === 'eye' ? 1.66 : .48) - target.y, fit);
    } else {
      const [, , point, spacing] = samples[selected].find(([id]) => id === angleId);
      target.fromArray(point);
      offset.fromArray(spacing).multiplyScalar(Math.max(1, 1.18 / camera.aspect));
    }
    const eye = target.clone().add(offset);
    controls.target.copy(building.localToWorld(target));
    camera.position.copy(building.localToWorld(eye));
    controls.maxDistance = fit * 3;
    controls.update();
    render();
  }

  function wireframe() {
    const enabled = $('wireframe').checked;
    for (const material of current?.materials ?? []) material.wireframe = enabled;
    render();
  }

  async function selectBuilding() {
    selected = activeRadio('building');
    const id = selected;
    const loadRequest = ++request;
    root.dataset.model = id;
    root.dataset.ready = 'false';
    building.clear();
    current = undefined;
    angle.replaceChildren(...[...sharedAngles, ...samples[id]].map(([key, label]) => new Option(label, key)));
    angle.disabled = true;
    $('reset').disabled = true;
    $('dimensions').textContent = '—';
    $('geometry').textContent = '—';
    showStatus('Loading model…');
    render();

    if (!cache.has(id)) {
      cache.set(id, loader.loadAsync(modelUrl(id).href).then(({ scene: model }) => ({ model, ...describe(model) })));
    }
    try {
      const result = await cache.get(id);
      if (loadRequest !== request) return;
      current = result;
      building.rotation.y = buildingAnchors.find((anchor) => anchor.id === id).yaw;
      building.add(current.model);
      const { size, info } = current;
      $('dimensions').textContent = [size.x, size.z, size.y].map((number) => number.toFixed(2)).join(' × ') + ' m';
      $('geometry').textContent = `${info.triangles.toLocaleString('en')} triangles · ${info.materials.length} materials`;
      angle.disabled = false;
      $('reset').disabled = false;
      setAngle();
      wireframe();
      showStatus('');
      root.dataset.ready = 'true';
    } catch {
      cache.delete(id);
      if (loadRequest !== request) return;
      showStatus('This model could not be loaded. Choose another building or reload to retry.', true);
    }
  }

  controls.addEventListener('change', render);
  new ResizeObserver(() => {
    const { clientWidth, clientHeight } = canvas;
    if (!clientWidth || !clientHeight) return;
    camera.aspect = clientWidth / clientHeight;
    renderer.setSize(clientWidth, clientHeight, false);
    camera.updateProjectionMatrix();
    render();
  }).observe(canvas);
  for (const input of document.querySelectorAll('input[name="building"]')) input.addEventListener('change', selectBuilding);
  for (const input of document.querySelectorAll('input[name="lighting"]')) input.addEventListener('change', lighting);
  angle.addEventListener('change', setAngle);
  $('reset').addEventListener('click', setAngle);
  $('wireframe').addEventListener('change', wireframe);
  canvas.addEventListener('webglcontextlost', () => {
    contextLost = true;
    showStatus('The graphics context stopped. Reload to continue.', true);
  });
  if (new URLSearchParams(location.search).get('review') === '1') {
    window.__architectureReview = () => ({ selected, contextLost, angle: angle.value, lighting: activeRadio('lighting'),
      position: camera.position.toArray(), target: controls.target.toArray(), stats: current?.info ?? null });
  }
  lighting();
  selectBuilding();
}

try { start(); } catch (error) {
  showStatus(error.message, true);
}
