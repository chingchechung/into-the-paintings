import { copyFile, cp, mkdir, readFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const dist = resolve('dist');
const three = resolve('node_modules/three');
const manifest = JSON.parse(await readFile(resolve(three, 'package.json'), 'utf8'));
if (manifest.version !== '0.187.0') {
  throw new Error(`Expected Three.js 0.187.0. Found ${manifest.version}. Run npm ci.`);
}

const vendor = resolve(dist, 'vendor/three');
await mkdir(vendor, { recursive: true });
for (const entry of ['index.html', 'src', 'assets']) {
  await cp(resolve(entry), resolve(dist, entry), { recursive: true });
}
for (const module of ['three.module.js', 'three.core.js', 'three.webgpu.js', 'three.tsl.js']) {
  await copyFile(resolve(three, 'build', module), resolve(vendor, module));
}
await copyFile(resolve(three, 'LICENSE'), resolve(vendor, 'LICENSE'));
console.log('Built dist/ with Three.js r187 and its MIT notice.');
