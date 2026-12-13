import assert from 'node:assert/strict';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { Raycaster, Texture, Vector3 } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { verifyQingmingAsset } from './verify-qingming-asset.mjs';
import { archMeshClearance, bridgeDimensions, deckHeight } from '../../src/worlds/qingming-riverside/bridge-prototype.js';
import { prototypeBoatClearance } from '../../src/worlds/qingming-riverside/river-prototype.js';

const root = process.argv[2];
assert(root, 'Supply the sample output directory containing glb/ and authoring.json.');
const y0 = bridgeDimensions.landingHeight;
const between = (a, b, steps) => Array.from({ length: steps + 1 }, (_, i) => a + (b - a) * i / steps);
const opening = between(-6, 6, 48).slice(0, -1).map((a) => ({ label: `arch slice ${a.toFixed(2)}`,
  min: [-4.38, -1.55, a], max: [4.38, Math.min(archMeshClearance(a), archMeshClearance(a + .25)) - y0, a + .25],
}));
const deckSamples = (xs, zs) => xs.flatMap((x) => zs.map((z) => [x, deckHeight(z) - y0, z]));
const slots = {
  m: ['stone_body', 'stone_arch_trim'], p: ['stone_paving'], r: ['timber_rail'],
  a: ['stone_body', 'stone_arch_trim', 'stone_paving', 'timber_rail'],
};
const limits = { m: [8.80, 2.34, 12], p: [3.6, 2.5, 8], r: [.16, 3.6, 6.16], a: [8.61, 4, 6] };
const budgets = { m: 5500, p: 2500, r: 1800, a: 2500 };
const authoring = JSON.parse(await readFile(join(root, 'authoring.json')));
assert.deepEqual(authoring.map(({ variant }) => variant), ['m1', 'm2', 'p1', 'p2', 'r1', 'r2', 'approach']);
const assetClasses = authoring.map(({ assetId: id, variant }) => {
  const type = variant[0];
  const checks = { maxLocalSizeM: limits[type] };
  if (type === 'm') checks.protectedBoxesM = opening;
  if (type === 'p') checks.deckRaySamplesM = deckSamples([-1.1, 0, .9], [11.15, 12.8, 14, 16.3, 18.85]);
  if (type === 'a') checks.deckRaySamplesM = deckSamples([0], [17.15, 18.25, 19.8, 20.7, 21, 21.5, 22.8]);
  if (checks.deckRaySamplesM) checks.deckToleranceM = .019;
  return { id, requiredMaterialSlots: slots[type], proposedTriangleBudget: { lod0: budgets[type] },
    proposedTextureBudget: { maxEdgePx: 256 }, machineClearanceChecks: checks };
});

const directory = join(root, 'validation');
await mkdir(directory, { recursive: true });
await writeFile(join(directory, 'sample-specification.json'), JSON.stringify({ assetClasses }, null, 2) + '\n');
const results = [];
for (const source of authoring) {
  const { assetId, variant } = source;
  const bytes = await readFile(join(root, source.glb));
  const report = await verifyQingmingAsset(bytes, { assetId, inventory: { assetClasses } });
  const loader = new GLTFLoader();
  loader.register(() => ({ name: 'OfflineSampleTexture', loadTexture: () => Promise.resolve(new Texture()) }));
  const parsed = await loader.parseAsync(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '');
  const json = parsed.parser.json;
  for (const material of json.materials) {
    assert(Number.isInteger(material.pbrMetallicRoughness?.baseColorTexture?.index), `${material.name} needs embedded albedo`);
    assert(Number.isInteger(material.normalTexture?.index), `${material.name} needs embedded normal detail`);
    assert(Number.isInteger(material.pbrMetallicRoughness?.metallicRoughnessTexture?.index), `${material.name} needs embedded roughness`);
    assert.equal(material.pbrMetallicRoughness.metallicFactor, 0);
  }
  assert(json.meshes.every(({ primitives }) => primitives.every(({ attributes }) => attributes.COLOR_0 !== undefined)), 'Retain authored piece tones.');
  parsed.scene.updateMatrixWorld(true);
  const meshes = [];
  parsed.scene.traverse((mesh) => { if (mesh.isMesh) meshes.push(mesh); });
  let soffit;
  if (variant.startsWith('m')) {
    const ray = new Raycaster();
    let count = 0;
    let minimum = Infinity;
    let maximum = -Infinity;
    for (const x of [-3.4, 0, 3.4]) for (const z of between(-5.75, 5.75, 46)) {
      ray.set(new Vector3(x, -1, z), new Vector3(0, 1, 0));
      const top = ray.intersectObjects(meshes, false)[0];
      assert(top, `${assetId}: missing soffit at x/z ${x}/${z}`);
      const delta = top.point.y + y0 - archMeshClearance(z);
      minimum = Math.min(minimum, delta);
      maximum = Math.max(maximum, delta);
      count += 1;
    }
    assert(minimum > -.00005 && maximum < .050, `${assetId}: sample soffit deviation ${minimum} to ${maximum} m`);
    soffit = { samples: count, minimumDifferenceM: minimum, maximumDifferenceM: maximum };
  }
  let maximumRaisedY = -Infinity;
  let minimumRelativeY = Infinity;
  for (const mesh of meshes) {
    if (!variant.startsWith('r') && mesh.material.name !== 'stone_paving') continue;
    const positions = mesh.geometry.attributes.position;
    for (let i = 0; i < positions.count; i += 1) {
      const vertex = new Vector3().fromBufferAttribute(positions, i).applyMatrix4(mesh.matrixWorld);
      const delta = vertex.y + y0 - deckHeight(vertex.z);
      maximumRaisedY = Math.max(maximumRaisedY, delta);
      minimumRelativeY = Math.min(minimumRelativeY, delta);
    }
  }
  if (variant.startsWith('r')) assert(maximumRaisedY <= 1.04001, 'Rail above existing top envelope.');
  if (variant.startsWith('p') || variant === 'approach') assert(maximumRaisedY < .0001, 'Raised paving would depart from the accepted support.');
  const estimate = report.images.reduce((bytes, image) => bytes + image.width * image.height * 4, 0);
  results.push({ ...source, ...report, ...(soffit ? { soffit } : {}),
    ...Number.isFinite(maximumRaisedY) && { maximumRaisedY, minimumRelativeY },
    embeddedImageBytes: report.images.reduce((sum, image) => sum + image.bytes, 0),
    decodedRgbaBytesEstimate: estimate, mipmappedRgbaBytesEstimate: Math.round(estimate * 4 / 3) });
  console.log(`${assetId}: ${report.triangles} triangles, ${report.meshCount} meshes, ${report.images.length} images, ${report.bytes} B`);
}
const cargo = prototypeBoatClearance({ archSoffit: archMeshClearance });
await writeFile(join(directory, 'sample-inventory.json'), JSON.stringify({ profileSource: 'Accepted runtime',
  note: 'Component envelopes and clearance samples. Full bridge swept clearance and integration are separate.',
  acceptedRuntimeClearance: cargo, samples: results }, null, 2) + '\n');
