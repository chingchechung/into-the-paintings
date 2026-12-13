import assert from 'node:assert/strict';
import { copyFile, cp, lstat, mkdir, readFile, realpath, writeFile } from 'node:fs/promises';
import { dirname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const repo = fileURLToPath(new URL('../../', import.meta.url));
const [runtimePath, samplePath, outputPath] = process.argv.slice(2);
assert(runtimePath && samplePath && outputPath, 'Supply the isolated ordinary runtime, sample outputs, and a fresh review site path.');
const runtime = resolve(runtimePath);
const samples = resolve(samplePath);
const output = resolve(outputPath);
const phaseRoot = resolve(repo, '.review-output', 'phase-12a');
assert([runtime, samples, output].every((path) => path.startsWith(phaseRoot + sep)), 'Use ignored Phase 12A paths.');
assert(runtime !== output && samples !== output && !output.startsWith(runtime + sep), 'Use a fresh sibling output.');
assert.equal(await realpath(dirname(output)), dirname(output), 'Output parent must resolve to a regular directory.');
assert.equal(await realpath(runtime), runtime);
assert.equal(await realpath(samples), samples);
assert((await lstat(join(runtime, 'index.html'))).isFile(), 'Build the ordinary runtime first.');
assert.deepEqual(JSON.parse(await readFile(join(runtime, 'assignments/manifest.json'), 'utf8')), { schemaVersion: 1, units: [] });

const inventory = JSON.parse(await readFile(join(samples, 'validation/sample-inventory.json'), 'utf8'));
assert.deepEqual(inventory.samples.map(({ variant }) => variant), ['m1', 'm2', 'p1', 'p2', 'r1', 'r2', 'approach']);
await mkdir(output);
await cp(runtime, output, { recursive: true, force: false });
const context = join(output, 'context');
await cp(runtime, context, { recursive: true, force: false, errorOnExist: true });
await mkdir(join(output, 'samples'));
for (const { assetId } of inventory.samples) {
  assert(/^rainbow-bridge-(m[12]|p[12]|r[12]|approach)$/.test(assetId));
  const name = assetId + '.glb';
  await copyFile(join(samples, 'glb', name), join(output, 'samples', name));
}
const src = join(repo, 'review', 'phase-12a');
for (const asset of ['rainbow-bridge.html', 'rainbow-bridge.css', 'rainbow-bridge-preview.js']) {
  await copyFile(join(src, asset), join(output, asset));
}
await copyFile(join(src, 'context-sample.js'), join(context, 'context-sample.js'));

// Insert the hook solely in the isolated context copy. The ordinary static build stays byte-for-byte identical.
const world = join(context, 'src/worlds/qingming-riverside/visual-prototype.js');
const source = await readFile(world, 'utf8');
const insertion = '  const bridge = createRainbowBridge(architecture.createMarketStalls);';
assert.equal(source.split(insertion).length, 2, 'Context review hook requires the reviewed bridge initialization.');
await writeFile(world, 'import { installMasonrySample } from "../../../context-sample.js";\n' + source.replace(insertion,
  insertion + '\n  params.set("bridge", "proxy");\n  void installMasonrySample({ bridge, renderer, params, stage, lifecycle });'));
const style = join(context, 'src/style.css');
await writeFile(style, await readFile(style, 'utf8') + '\n.bridge-sample-label { position: absolute; left: 1.25rem; bottom: 1.25rem; ' +
  'z-index: 8; background: #222c28; color: white; padding: .5rem .75rem; border-radius: .25rem; text-decoration: none; }\n');
console.log('Built review-only gallery and C2 context at ' + output);
