import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { Box3, Texture, Vector3 } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { verifyQingmingAsset } from './verify-qingming-asset.mjs';
import { createRiversideArchitecture } from '../../src/worlds/qingming-riverside/architecture-prototype.js';
import { archMeshClearance, bridgeDimensions, deckHeight } from '../../src/worlds/qingming-riverside/bridge-prototype.js';
import { createRiverPrototype, prototypeBoatClearance } from '../../src/worlds/qingming-riverside/river-prototype.js';

const [authoringPath, validatorPath] = process.argv.slice(2);
assert(authoringPath && validatorPath, 'Supply the production output directory and local Khronos validator path.');
const root = resolve(authoringPath);
const khronos = createRequire(import.meta.url)(resolve(validatorPath));
const inventory = JSON.parse(await readFile(new URL('../../docs/asset-specifications/qingming-riverside/asset-inventory.json', import.meta.url)));
const bridge = inventory.assetClasses.find(({ id }) => id === 'rainbow-bridge');
const profile = JSON.parse(await readFile(join(root, 'bridge-profile.json')));
const stops = profile.stations.map(({ z }) => z);
const { landingHeight, halfLength, halfWidth, halfOpening, aisleWidth } = bridgeDimensions;
const tolerance = .00005;
const bankEdge = 12.73;
const materialRoles = bridge.requiredMaterialSlots;
const rows = (start, end, count) => Array.from({ length: count + 1 }, (_, i) => start + (end - start) * i / count);
const zRows = [...new Set([...stops, ...rows(-halfLength, halfLength, 4200), -13, 13])].sort((a, b) => a - b);

function deckAndSoffit(scene) {
  scene.position.y = landingHeight;
  scene.updateMatrixWorld(true);
  const buckets = Array.from({ length: 84 }, () => []);
  const section = (z) => Math.max(0, Math.min(buckets.length - 1, Math.floor((z + halfLength) * 2)));
  let minSoffitError = Infinity;
  let maxRailHeight = -Infinity;
  let minRailAisle = Infinity;
  let checkedArchEdges = 0;
  const vertex = new Vector3();
  function checkSoffit(y, z) {
    if (Math.abs(z) > halfOpening + tolerance) return;
    minSoffitError = Math.min(minSoffitError, y - archMeshClearance(z));
    checkedArchEdges += 1;
  }
  scene.traverse((mesh) => {
    if (!mesh.isMesh) return;
    const { index, attributes } = mesh.geometry;
    assert(attributes.tangent && attributes.uv && attributes.color);
    assert(materialRoles.includes(mesh.material.name));
    const timber = mesh.material.name === 'timber_rail';
    const vertices = Array.from({ length: attributes.position.count }, (_, i) =>
      vertex.fromBufferAttribute(attributes.position, i).applyMatrix4(mesh.matrixWorld).toArray());
    for (const [x, y, z] of vertices) {
      assert(Math.abs(z) <= halfLength + tolerance, 'Mesh protrudes beyond a landing seam.');
      if (!timber) continue;
      const height = y - deckHeight(z);
      assert(Math.abs(x) >= 4.14 - tolerance && Math.abs(x) <= 4.3 + tolerance, 'Rail escaped the lateral collision strip.');
      maxRailHeight = Math.max(maxRailHeight, height);
      minRailAisle = Math.min(minRailAisle, Math.abs(x) - aisleWidth / 2);
    }
    const elements = index?.count ?? vertices.length;
    for (let i = 0; i < elements; i += 3) {
      const points = [0, 1, 2].map((offset) => vertices[index ? index.getX(i + offset) : i + offset]);
      const [a, b, c] = points;
      const lowZ = Math.min(a[2], b[2], c[2]);
      const highZ = Math.max(a[2], b[2], c[2]);
      if (lowZ <= halfOpening && highZ >= -halfOpening) {
        // On each profile interval the clearance over the soffit is linear. Its minimum
        // occurs at a vertex or where a triangle edge meets one of the profile planes.
        for (const [, y, z] of points) checkSoffit(y, z);
        for (const [from, to] of [[a, b], [b, c], [c, a]]) {
          const minZ = Math.min(from[2], to[2]);
          const maxZ = Math.max(from[2], to[2]);
          for (const z of stops) {
            if (z <= minZ || z >= maxZ || Math.abs(z) > halfOpening) continue;
            checkSoffit(from[1] + (to[1] - from[1]) * (z - from[2]) / (to[2] - from[2]), z);
          }
        }
      }
      if (timber) continue;
      const ux = b[0] - a[0], uz = b[2] - a[2], vx = c[0] - a[0], vz = c[2] - a[2];
      const determinant = ux * vz - uz * vx;
      if (Math.abs(determinant) < 1e-10) continue;
      const entry = { a, ux, uz, vx, vz, determinant, uy: b[1] - a[1], vy: c[1] - a[1] };
      for (let cell = section(lowZ - tolerance); cell <= section(highZ + tolerance); cell += 1) buckets[cell].push(entry);
    }
  });
  assert(minSoffitError >= -tolerance, `Geometry intrudes into the accepted aperture by ${-minSoffitError} m`);
  assert(maxRailHeight <= 1.04005, `Rail casing reaches ${maxRailHeight} m above the deck`);
  assert(minRailAisle > 2.3, 'Rail geometry entered the central aisle.');
  let minimum = Infinity, maximum = -Infinity, missing = 0, maxSoffitRecess = -Infinity, missingSoffit = 0, count = 0, archSamples = 0;
  let farthestSoffit;
  const xs = rows(-halfWidth + .00001, halfWidth - .00001, 32);
  for (const z of zRows) {
    for (const x of xs) {
      let top = -Infinity;
      let underside = Infinity;
      for (const { a, ux, uz, vx, vz, determinant, uy, vy } of buckets[section(z)]) {
        const dx = x - a[0], dz = z - a[2];
        const u = (dx * vz - dz * vx) / determinant;
        const v = (ux * dz - uz * dx) / determinant;
        if (u < -1e-7 || v < -1e-7 || u + v > 1 + 1e-7) continue;
        const y = a[1] + u * uy + v * vy;
        top = Math.max(top, y);
        underside = Math.min(underside, y);
      }
      count += 1;
      if (Number.isFinite(top)) {
        minimum = Math.min(minimum, top - deckHeight(z));
        maximum = Math.max(maximum, top - deckHeight(z));
      } else missing += 1;
      if (Math.abs(z) <= halfOpening) {
        archSamples += 1;
        if (!Number.isFinite(underside)) missingSoffit += 1;
        else if (underside - archMeshClearance(z) > maxSoffitRecess) {
          maxSoffitRecess = underside - archMeshClearance(z);
          farthestSoffit = [x, underside, z];
        }
      }
    }
  }
  assert(missing === 0 && minimum >= -.02005 && maximum <= .0001,
    `Deck profile miss: ${missing} missing, ${minimum} to ${maximum} m`);
  assert(missingSoffit === 0 && maxSoffitRecess < .060, `Soffit miss: ${missingSoffit} missing, ${maxSoffitRecess} m recess at ${farthestSoffit}`);
  return { deck: { samples: count, minOffsetM: minimum, maxOffsetM: maximum, missing },
    soffit: { samples: archSamples, checkedArchEdges, minOffsetM: minSoffitError, maxRecessM: maxSoffitRecess, farthestSoffit, missing: missingSoffit },
    rail: { maxHeightM: maxRailHeight, minDistanceFromAisleM: minRailAisle } };
}

function sweptBoats(minSoffitOffset) {
  const lowestPermittedSoffit = (z) => archMeshClearance(z) + Math.min(0, minSoffitOffset);
  const engine = createRiverPrototype();
  const [, cargo, skiff] = engine.group.children;
  assert(cargo && skiff);
  const architecture = createRiversideArchitecture();
  const point = new Vector3();
  const docks = architecture.dockSupports.map((dock) => {
    const envelope = new Box3();
    const sign = dock.id === 'near-dock' ? 1 : -1;
    for (const mesh of architecture.group.children) {
      const positions = mesh.geometry.attributes.position;
      for (let i = 0; i < positions.count; i += 1) {
        point.fromBufferAttribute(positions, i);
        const z = point.z * sign;
        if (point.x >= dock.minX - .001 && point.x <= dock.maxX + .001 && z >= 9 && z <= 13.5) envelope.expandByPoint(point);
      }
    }
    assert(!envelope.isEmpty());
    return envelope;
  });
  const cargoBox = new Box3();
  const skiffBox = new Box3();
  const separation = (a, b) => Math.max(b.min.x - a.max.x, a.min.x - b.max.x, b.min.y - a.max.y, a.min.y - b.max.y,
    b.min.z - a.max.z, a.min.z - b.max.z);
  const outerZ = (box) => Math.max(Math.abs(box.min.z), Math.abs(box.max.z));
  const bridgeX = 4.4;
  const step = .025;
  const stop = 288;
  const report = { timestamps: 1 + stop / step, timeStepS: step, durationS: stop, cargoPassageTimestamps: 0,
    cargoSoffitM: Infinity, skiffLateralToBridgeM: Infinity, cargoDockM: Infinity, skiffDockM: Infinity,
    cargoBankM: Infinity, skiffBankM: Infinity, interVesselM: Infinity };
  for (let i = 0; i < report.timestamps; i += 1) {
    engine.update(i * step);
    cargoBox.setFromObject(cargo);
    skiffBox.setFromObject(skiff);
    if (cargoBox.max.x >= -bridgeX && cargoBox.min.x <= bridgeX) {
      report.cargoPassageTimestamps += 1;
      report.cargoSoffitM = Math.min(report.cargoSoffitM, lowestPermittedSoffit(outerZ(cargoBox)) - cargoBox.max.y);
    }
    report.skiffLateralToBridgeM = Math.min(report.skiffLateralToBridgeM, skiffBox.min.x - bridgeX);
    report.cargoBankM = Math.min(report.cargoBankM, bankEdge - outerZ(cargoBox));
    report.skiffBankM = Math.min(report.skiffBankM, bankEdge - outerZ(skiffBox));
    report.cargoDockM = Math.min(report.cargoDockM, ...docks.map((dock) => separation(cargoBox, dock)));
    report.skiffDockM = Math.min(report.skiffDockM, ...docks.map((dock) => separation(skiffBox, dock)));
    report.interVesselM = Math.min(report.interVesselM, separation(cargoBox, skiffBox));
  }
  const baseline = prototypeBoatClearance({ bankEdge, archSoffit: archMeshClearance });
  const conservative = prototypeBoatClearance({ bankEdge, archSoffit: lowestPermittedSoffit });
  assert(report.cargoPassageTimestamps > 1000 && report.cargoSoffitM >= 1.3);
  for (const key of ['skiffLateralToBridgeM', 'cargoDockM', 'skiffDockM', 'cargoBankM', 'skiffBankM', 'interVesselM']) assert(report[key] > 0);
  assert(Math.abs(conservative.arch - baseline.arch) <= tolerance);
  return { baseline, conservative, observedMovingMeshAABBs: report };
}

const results = [];
for (const lod of [0, 1, 2]) {
  const id = lod ? `rainbow-bridge-lod${lod}` : 'rainbow-bridge';
  const file = `${id}.glb`;
  const bytes = await readFile(join(root, 'glb', file));
  const classContract = { ...bridge, id, proposedTriangleBudget: { lod0: bridge.proposedTriangleBudget[`lod${lod}`] } };
  const report = await verifyQingmingAsset(bytes, { assetId: id, inventory: { assetClasses: [classContract] } });
  const checked = await khronos.validateBytes(new Uint8Array(bytes), { uri: file });
  assert.equal(checked.issues.numErrors + checked.issues.numWarnings, 0, JSON.stringify(checked.issues.messages));
  const loader = new GLTFLoader();
  loader.register(() => ({ name: 'OfflineProductionTextures', loadTexture: () => Promise.resolve(new Texture()) }));
  const { scene } = await loader.parseAsync(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '');
  const builtRoot = scene.children[0];
  assert.deepEqual(builtRoot.userData.worldPivotMetres, [0, landingHeight, 0]);
  assert.equal(builtRoot.userData.lod, lod);
  assert.equal(report.images.length, 6);
  assert.equal(report.meshCount, 4);
  const analysis = deckAndSoffit(scene);
  const rgbaMipBytes = Math.round(report.images.reduce((sum, image) => sum + image.width * image.height * 4 * 4 / 3, 0));
  results.push({ ...report, lod, rgbaMipBytes, denseGeometry: analysis,
    boats: sweptBoats(analysis.soffit.minOffsetM), validator: { version: checked.validatorVersion, ...checked.issues } });
  console.log(id, report.triangles, 'triangles;', analysis.deck.samples, 'deck checks;', analysis.soffit.samples, 'soffit checks.');
}
const imagesOf = ({ images }) => images.map(({ sha256 }) => sha256).sort();
assert.deepEqual(imagesOf(results[0]), imagesOf(results[1]));
assert.deepEqual(imagesOf(results[0]), imagesOf(results[2]));
await writeFile(join(root, 'production-validation.json'), JSON.stringify(results, null, 2) + '\n');
