import { copyFile, cp, mkdir, readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const dist = resolve(root, 'dist');
const three = resolve(root, 'node_modules/three');
const manifest = JSON.parse(await readFile(resolve(three, 'package.json'), 'utf8'));
if (manifest.version !== '0.187.0') {
  throw new Error(`Expected Three.js 0.187.0. Found ${manifest.version}. Run npm ci.`);
}

const vendor = resolve(dist, 'vendor/three');
await mkdir(vendor, { recursive: true });
for (const entry of ['index.html', 'architecture-review.html', 'src', 'assets']) {
  await cp(resolve(root, entry), resolve(dist, entry), { recursive: true });
}
for (const module of ['three.module.js', 'three.core.js', 'three.webgpu.js', 'three.tsl.js']) {
  await copyFile(resolve(three, 'build', module), resolve(vendor, module));
}
for (const addon of [
  'loaders/GLTFLoader.js', 'controls/OrbitControls.js',
  'utils/BufferGeometryUtils.js', 'utils/SkeletonUtils.js',
]) {
  const destination = resolve(vendor, 'addons', addon);
  await mkdir(resolve(destination, '..'), { recursive: true });
  await copyFile(resolve(three, 'examples/jsm', addon), destination);
}
await copyFile(resolve(three, 'LICENSE'), resolve(vendor, 'LICENSE'));
console.log('Built dist/ with Three.js r187 and its MIT notice.');
