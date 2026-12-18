import { createHash } from 'node:crypto';
import { lstat, mkdir, readFile, readdir, realpath, writeFile } from 'node:fs/promises';
import { dirname, relative, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import { buildingMaterialIds } from '../src/world/building-materials.js';
import { structures as buildings } from '../src/worlds/qingming-riverside/architecture-catalog.js';
import { maps, directory } from '../src/worlds/qingming-riverside/modular-building-registry.js';
import { landmarks } from '../src/worlds/qingming-riverside/landmark-registry.js';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const three = resolve(root, 'node_modules/three');
const authoredFiles = [
  'index.html',
  'architecture-review.html',
  'environment-review.html',
  'THIRD_PARTY_NOTICES.txt',
  'assets/materials/ground/ground-cover.png',
  'assets/materials/ground/limestone-paving.png',
  'assets/materials/ground/packed-earth.png',
  'assets/materials/ground/surface-detail.png',
  'assets/models/church.glb',
  'assets/models/east-branch-house.glb',
  'assets/models/first-cross-house.glb',
  'assets/models/second-cross-house.glb',
  'assets/models/west-branch-house.glb',
  ...buildings.flatMap(p=>p.files.map(f=>directory+f.file)),
  ...maps.map(f=>directory+f.file),
  'assets/worlds/qingming-riverside/building-far.bin',
  ...landmarks.flatMap(({ files }) => files),
  'assets/sky/night-panorama.webp',
  'assets/vegetation/foreground-cypress.glb',
  'assets/worlds/qingming-riverside/hero-assets/rainbow-bridge.glb',
  'assets/worlds/qingming-riverside/hero-assets/rainbow-bridge-lod1.glb',
  'assets/worlds/qingming-riverside/hero-assets/rainbow-bridge-lod2.glb',
  'src/architecture-review.css',
  'src/architecture-review.js',
  'src/architecture.js',
  'src/audio-synthesis.js',
  'src/camera-view.js',
  'src/document-lifecycle.js',
  'src/education/contract.js',
  'src/education/demo.js',
  'src/education/learning.css',
  'src/education/learning.js',
  'src/education/loader.js',
  'src/education/magic-circles.js',
  'src/education/marker-display.js',
  'src/education/markers.js',
  'src/education/session.js',
  'src/environment-audio.js',
  'src/environment-review.js',
  'src/main.js',
  'src/measure.js',
  'src/navigation.js',
  'src/painting-registry.js',
  'src/player-config.js',
  'src/render-viewport.js',
  'src/scene.js',
  'src/sky/directions.js',
  'src/sky/hybrid-tsl.js',
  'src/sky/index.js',
  'src/sky/panorama.js',
  'src/sky/procedural.js',
  'src/style.css',
  'src/starry-night.js',
  'src/viewpoints.js',
  'src/world-controls.js',
  'src/world/alpilles-profile.js',
  'src/world/building-materials.js',
  'src/world/config.js',
  'src/world/environment-motion-nodes.js',
  'src/world/environment-motion.js',
  'src/world/foreground-tree.js',
  'src/world/ground-cover.js',
  'src/world/ground-material-nodes.js',
  'src/world/ground-materials.js',
  'src/world/landscape-layout.js',
  'src/world/landscape.js',
  'src/world/lanterns.js',
  'src/world/lighting.js',
  'src/world/plant-geometry.js',
  'src/world/ridges.js',
  'src/world/roads.js',
  'src/world/terrain.js',
  'src/world/village.js',
  'src/world/walking.js',
  'src/worlds/qingming-riverside/architecture-prototype.js',
  'src/worlds/qingming-riverside/bridge-asset.js',
  'src/worlds/qingming-riverside/architecture-catalog.js',
  ...['assets','batches','far','far-index','policy','registry','resources','review'].map(name=>'src/worlds/qingming-riverside/modular-building-'+name+'.js'),
  'src/worlds/qingming-riverside/bridge-prototype.js',
  'src/worlds/qingming-riverside/greybox-parts.js',
  'src/worlds/qingming-riverside/handscroll-cells.js',
  'src/worlds/qingming-riverside/ground-motif.js',
  'src/worlds/qingming-riverside/handscroll-city.js',
  'src/worlds/qingming-riverside/handscroll-east.js',
  'src/worlds/qingming-riverside/handscroll-layout.js',
  'src/worlds/qingming-riverside/handscroll-diagram.svg',
  'src/worlds/qingming-riverside/handscroll-image.js',
  'src/worlds/qingming-riverside/handscroll-mapping.js',
  'src/worlds/qingming-riverside/handscroll-overview.css',
  'src/worlds/qingming-riverside/handscroll-overview.js',
  'src/worlds/qingming-riverside/handscroll-terrain.js',
  'src/worlds/qingming-riverside/handscroll-west.js',
  'src/worlds/qingming-riverside/rural-layout.js',
  'src/worlds/qingming-riverside/rural-scene.js',
  'src/worlds/qingming-riverside/riverside-layout.js',
  'src/worlds/qingming-riverside/riverside-scene.js',
  'src/worlds/qingming-riverside/market-layout.js',
  'src/worlds/qingming-riverside/market-goods.js',
  'src/worlds/qingming-riverside/market-scene.js',
  'src/worlds/qingming-riverside/city-scenes.js',
  'src/worlds/qingming-riverside/garden-architecture.js',
  'src/worlds/qingming-riverside/garden-landscape.js',
  'src/worlds/qingming-riverside/garden-deer.js',
  'src/worlds/qingming-riverside/garden-layout.js',
  'src/worlds/qingming-riverside/garden-scene.js',
  'src/worlds/qingming-riverside/waterfront-scene.js',
  'src/worlds/qingming-riverside/waterfront-layout.js',
  'src/worlds/qingming-riverside/waterfront-buildings.js',
  'src/worlds/qingming-riverside/waterfront-craft.js',
  'src/worlds/qingming-riverside/city-craft.js',
  'src/worlds/qingming-riverside/city-field.js',
  'src/worlds/qingming-riverside/city-cavalry.js',
  'src/worlds/qingming-riverside/city-estate.js',
  'src/worlds/qingming-riverside/city-street.js',
  'src/worlds/qingming-riverside/quay-goods.js',
  'src/worlds/qingming-riverside/river-moorings.js',
  'src/worlds/qingming-riverside/village-craft.js',
  'src/worlds/qingming-riverside/village-actors.js',
  'src/worlds/qingming-riverside/village-props.js',
  'src/worlds/qingming-riverside/landmark-assets.js',
  'src/worlds/qingming-riverside/landmark-registry.js',
  'src/worlds/qingming-riverside/landmark-textures.js',
  'src/worlds/qingming-riverside/landscape-prototype.js',
  'src/worlds/qingming-riverside/population-prototype.js',
  'src/worlds/qingming-riverside/river-prototype.js',
  'src/worlds/qingming-riverside/visual-prototype.js',
  'src/worlds/qingming-riverside/walking-layout.js',
  'src/worlds/qingming-riverside/walking-markers.js',
  'src/worlds/qingming-riverside/walking-surfaces.js',
];
const threeModules = ['three.module.js', 'three.core.js', 'three.webgpu.js', 'three.tsl.js'];
const threeAddons = [
  'loaders/GLTFLoader.js',
  'controls/OrbitControls.js',
  'utils/BufferGeometryUtils.js',
  'utils/SkeletonUtils.js',
];

async function readRegular(path) {
  if (!(await lstat(path)).isFile() || relative(path, await realpath(path))) {
    throw new Error(`Expected a regular build input at ${path}.`);
  }
  return readFile(path);
}

async function ensureBuildDirectory(path) {
  await mkdir(path).catch((error) => {
    if (error.code !== 'EEXIST') throw error;
  });
  if (!(await lstat(path)).isDirectory()) throw new Error(`Use a regular build directory at ${path}.`);
}

async function buildMaterials(emit) {
  const materialSource = resolve(root, 'blender/materials/architecture');
  const authoringCatalog = JSON.parse(await readRegular(resolve(materialSource, 'catalog.json')));
  if (authoringCatalog.schemaVersion !== 1) throw new Error('Expected version 1 of the material catalogue.');
  const runtimeCatalog = { schemaVersion: 1, materials: {} };
  const imageFiles = new Map();
  for (const id of buildingMaterialIds) {
    const definition = authoringCatalog.materials[id];
    if (!definition) throw new Error(`Expected ${id} in the material catalogue.`);
    const maps = {};
    for (const [channel, map] of Object.entries(definition.maps)) {
      const key = `${map.colorSpace}:${map.sha256}`;
      if (!imageFiles.has(key)) {
        if (!/^[a-z0-9_-]+\.png$/i.test(map.file)) throw new Error(`Invalid material filename for ${id}.`);
        const image = await readRegular(resolve(materialSource, map.file));
        if (createHash('sha256').update(image).digest('hex') !== map.sha256) throw new Error(`Material hash mismatch for ${map.file}.`);
        await emit(`assets/materials/buildings/${map.file}`, image);
        imageFiles.set(key, map.file);
      }
      maps[channel] = { ...map, file: imageFiles.get(key) };
    }
    runtimeCatalog.materials[id] = { ...definition, maps };
  }
  await emit('assets/materials/buildings/catalog.json', `${JSON.stringify(runtimeCatalog, null, 2)}\n`);
}

export async function buildSite(output = resolve(root, 'dist')) {
  const dist = resolve(output);
  const manifest = JSON.parse(await readRegular(resolve(three, 'package.json')));
  if (manifest.version !== '0.187.0') {
    throw new Error(`Expected Three.js 0.187.0. Found ${manifest.version}. Run npm ci.`);
  }
  const assignmentPath = 'assignments/manifest.json';
  const assignmentManifest = await readRegular(resolve(root, assignmentPath));
  const bootstrap = JSON.parse(assignmentManifest);
  if (bootstrap.schemaVersion !== 1 || !Array.isArray(bootstrap.units) || bootstrap.units.length
    || Object.keys(bootstrap).length !== 2) throw new Error('The project bootstrap manifest must be empty. Stage approved course exports separately.');

  const assignmentOutput = resolve(dist, 'assignments');
  const parent = dirname(dist);
  if (relative(parent, await realpath(parent))) throw new Error('Use a regular build parent directory.');
  await ensureBuildDirectory(dist);
  await ensureBuildDirectory(assignmentOutput);
  const existing = await readdir(assignmentOutput, { withFileTypes: true });
  if (existing.some((entry) => entry.name !== 'manifest.json' || !entry.isFile())) {
    throw new Error('The build assignments directory contains extra files. Use a clean build and stage approved course exports separately.');
  }

  const emitted = new Map();
  const directories = new Set([dist, assignmentOutput]);
  async function prepareDirectory(path) {
    if (directories.has(path)) return;
    await prepareDirectory(dirname(path));
    await ensureBuildDirectory(path);
    directories.add(path);
  }

  async function emit(name, bytes) {
    const key = name.toLowerCase();
    if (emitted.has(key)) throw new Error(`Duplicate build output ${name}.`);
    const destination = resolve(dist, name);
    await prepareDirectory(dirname(destination));
    await writeFile(destination, bytes, { flag: 'wx' }).catch(async (error) => {
      if (error.code !== 'EEXIST') throw error;
      const existingFile = await lstat(destination);
      if (!existingFile.isFile() || existingFile.nlink !== 1) throw error;
      await writeFile(destination, bytes);
    });
    emitted.set(key, name);
  }

  await emit(assignmentPath, assignmentManifest);
  for (const name of authoredFiles) await emit(name, await readRegular(resolve(root, name)));
  await buildMaterials(emit);
  for (const name of threeModules) {
    await emit(`vendor/three/${name}`, await readRegular(resolve(three, 'build', name)));
  }
  for (const name of threeAddons) {
    await emit(`vendor/three/addons/${name}`, await readRegular(resolve(three, 'examples/jsm', name)));
  }
  await emit('vendor/three/LICENSE', await readRegular(resolve(three, 'LICENSE')));
  return [...emitted.values()].sort();
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const { values } = parseArgs({ options: { output: { type: 'string' } } });
  const files = await buildSite(values.output);
  console.log('Built ' + (values.output ?? 'dist/') + ' with ' + files.length + ' files, Three.js r187 and its MIT notice.');
}
