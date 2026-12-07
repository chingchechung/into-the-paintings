import assert from 'node:assert/strict';
import { resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { chromium } from 'playwright-core';
import { serveSite } from '../serve.mjs';

const { values } = parseArgs({ options: {
  root: { type: 'string' },
  model: { type: 'string', default: '.review-output/phase-4-smoke/assets/models/metric-smoke.glb' },
} });
const { server, url } = await serveSite({ port: 0, root: values.root, mount: '/review/blender/' });
let browser;
try {
  browser = await chromium.launch({ channel: 'chrome' });
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
  await page.route('**/phase-4-smoke.html', (route) => route.fulfill({
    contentType: 'text/html',
    body: '<!doctype html><script type="importmap">{"imports":{"three":"./vendor/three/three.module.js","three/addons/":"./vendor/three/addons/"}}</script>',
  }));
  await page.route('**/metric-smoke.glb', (route) => route.fulfill({
    path: resolve(values.model), contentType: 'model/gltf-binary',
  }));
  await page.goto(new URL('phase-4-smoke.html', url).href);
  const smoke = await page.evaluate(async () => {
    const THREE = await import('three');
    const { GLTFLoader } = await import('three/addons/loaders/GLTFLoader.js');
    const loaded = await new GLTFLoader().loadAsync(new URL('metric-smoke.glb', location.href).href);
    const dimensions = new THREE.Box3().setFromObject(loaded.scene, true).getSize(new THREE.Vector3()).toArray();
    let front;
    let maps = 0;
    loaded.scene.traverse((object) => {
      if (object.userData.entranceFacing === '+Z') front = object.getWorldPosition(new THREE.Vector3()).toArray();
      if (object.isMesh && object.material.map?.image && object.material.normalMap?.image) maps += 1;
    });
    const renderer = new THREE.WebGLRenderer({ antialias: false });
    const scene = new THREE.Scene();
    scene.add(loaded.scene, new THREE.HemisphereLight(0xffffff, 0xb0b0b0, 2));
    const camera = new THREE.PerspectiveCamera(42, 1, .1, 50);
    camera.position.set(4, 4, 7);
    camera.lookAt(0, 1.5, 0);
    renderer.setSize(240, 240);
    renderer.render(scene, camera);
    const draws = renderer.info.render.calls;
    renderer.dispose();
    return { revision: THREE.REVISION, dimensions, front, maps, draws };
  });
  assert.equal(smoke.revision, '187');
  assert(smoke.dimensions.every((value, index) => Math.abs(value - [2, 3, 1.005][index]) < 1e-4));
  assert(smoke.front[2] > 0 && smoke.maps === 1 && smoke.draws === 2);
  assert.deepEqual(errors, []);
  console.log(JSON.stringify({ browser: browser.version(), ...smoke }));
} finally {
  await browser?.close();
  await new Promise((resolveClose) => server.close(resolveClose));
}
