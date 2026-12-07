import { createHash } from 'node:crypto';
import { copyFile, cp, mkdir, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildingMaterialIds } from '../src/world/building-materials.js';

const root = fileURLToPath(new URL('../', import.meta.url));
const dist = resolve(root, 'dist');
const three = resolve(root, 'node_modules/three');
const manifest = JSON.parse(await readFile(resolve(three, 'package.json'), 'utf8'));
if (manifest.version !== '0.187.0') {
  throw new Error(`Expected Three.js 0.187.0. Found ${manifest.version}. Run npm ci.`);
}

const vendor = resolve(dist, 'vendor/three');
await mkdir(vendor, { recursive: true });
for (const entry of ['index.html', 'architecture-review.html', 'environment-review.html', 'src', 'assets']) {
  await cp(resolve(root, entry), resolve(dist, entry), { recursive: true });
}

const materialSource = resolve(root, 'blender/materials/architecture');
const materialOutput = resolve(dist, 'assets/materials/buildings');
const authoringCatalog = JSON.parse(await readFile(resolve(materialSource, 'catalog.json'), 'utf8'));
if (authoringCatalog.schemaVersion !== 1) throw new Error('Expected version 1 of the material catalogue.');
await mkdir(materialOutput, { recursive: true });
const runtimeCatalog = { schemaVersion: 1, materials: {} };
const imageFiles = new Map();
for (const id of buildingMaterialIds) {
  const definition = authoringCatalog.materials[id];
  if (!definition) throw new Error(`Expected ${id} in the material catalogue.`);
  const maps = {};
  for (const [channel, map] of Object.entries(definition.maps)) {
    const key = `${map.colorSpace}:${map.sha256}`;
    if (!imageFiles.has(key)) {
      const image = await readFile(resolve(materialSource, map.file));
      if (createHash('sha256').update(image).digest('hex') !== map.sha256) throw new Error(`Material hash mismatch for ${map.file}.`);
      await writeFile(resolve(materialOutput, map.file), image);
      imageFiles.set(key, map.file);
    }
    maps[channel] = { ...map, file: imageFiles.get(key) };
  }
  runtimeCatalog.materials[id] = { ...definition, maps };
}
await writeFile(resolve(materialOutput, 'catalog.json'), `${JSON.stringify(runtimeCatalog, null, 2)}\n`);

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
