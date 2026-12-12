import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { BoxGeometry } from 'three';
import { verifyQingmingAsset } from '../scripts/architecture/verify-qingming-asset.mjs';
import { createCityReach } from '../src/worlds/qingming-riverside/handscroll-city.js';
import { createEastReach } from '../src/worlds/qingming-riverside/handscroll-east.js';
import { createWestReach } from '../src/worlds/qingming-riverside/handscroll-west.js';
import { groundY } from '../src/worlds/qingming-riverside/landscape-prototype.js';

const inventory = JSON.parse(await readFile(new URL('../docs/asset-specifications/qingming-riverside/asset-inventory.json', import.meta.url)));
const calibration = JSON.parse(await readFile(new URL('./fixtures/phase-11c-calibration.json', import.meta.url)));
const assetId = calibration.assetClasses[0].id;

function calibrationGlb({ rightX = .96, frontZ = 1.6, externalImage = false } = {}) {
  const geometry = new BoxGeometry();
  const bytes = [];
  const views = [];
  const accessors = [];
  let byteOffset = 0;
  function accessor(attribute, componentType, type) {
    const { array, count } = attribute;
    const data = Buffer.from(array.buffer, array.byteOffset, array.byteLength);
    accessors.push({ bufferView: views.length, componentType, type, count });
    views.push({ buffer: 0, byteOffset, byteLength: data.length });
    byteOffset += data.length;
    bytes.push(data);
    return accessors.length - 1;
  }
  const attributes = { POSITION: accessor(geometry.attributes.position, 5126, 'VEC3'),
    NORMAL: accessor(geometry.attributes.normal, 5126, 'VEC3'), TEXCOORD_0: accessor(geometry.attributes.uv, 5126, 'VEC2') };
  accessors[attributes.POSITION].min = [-.5, -.5, -.5];
  accessors[attributes.POSITION].max = [.5, .5, .5];
  const indices = accessor(geometry.index, 5123, 'SCALAR');
  geometry.dispose();
  const json = {
    asset: { version: '2.0' }, buffers: [{ byteLength: byteOffset }], bufferViews: views, accessors,
    meshes: [{ primitives: [{ attributes, indices, material: 0 }] }], materials: [{ name: 'calibration_surface' }],
    scenes: [{ nodes: [0] }], scene: 0,
    nodes: [{ name: assetId, extras: { assetId, frontAxis: '+Z' }, children: [1, 2, 3, 4] },
      { name: 'Facade +Z', translation: [.35, .2, frontZ], extras: { entranceFacing: '+Z' } },
      { mesh: 0, translation: [-.96, 1.25, 0], scale: [.48, 2.5, 3.2] },
      { mesh: 0, translation: [rightX, 1.25, 0], scale: [.48, 2.5, 3.2] },
      { mesh: 0, translation: [0, 2.75, 0], scale: [2.4, .5, 3.2] }],
  };
  if (externalImage) json.images = [{ uri: 'https://example.invalid/texture.png' }];
  const jsonText = JSON.stringify(json);
  const jsonBytes = Buffer.from(jsonText.padEnd(Math.ceil(jsonText.length / 4) * 4));
  const binary = Buffer.concat(bytes);
  const header = Buffer.alloc(20);
  header.write('glTF');
  header.writeUInt32LE(2, 4);
  header.writeUInt32LE(28 + jsonBytes.length + binary.length, 8);
  header.writeUInt32LE(jsonBytes.length, 12);
  header.write('JSON', 16);
  const binHeader = Buffer.alloc(8);
  binHeader.writeUInt32LE(binary.length);
  binHeader.write('BIN\0', 4);
  return Buffer.concat([header, jsonBytes, binHeader, binary]);
}

test('Phase 11C asset specifications list all families and track their live proxy origins', () => {
  assert.equal(inventory.schemaVersion, 1);
  assert.equal(inventory.worldId, 'qingming-riverside');
  const classes = inventory.assetClasses;
  assert.deepEqual(classes.map(({ id }) => id), ['rainbow-bridge', 'large-wooden-bridge', 'city-gate-and-tower',
    'city-wall-modules', 'small-wooden-crossings', 'small-stone-crossings', 'riverside-shop-modules', 'rural-houses',
    'commercial-buildings', 'inns-and-restaurants', 'courtyard-buildings', 'songzhu-hall-candidate', 'garden-ceremonial-gateway',
    'garden-pavilions', 'palace-buildings', 'quays-and-docks', 'working-cargo-boats', 'small-covered-boats',
    'market-stalls', 'street-props']);
  const actual = new Map([createWestReach({ groundY }), createCityReach({ groundY }), createEastReach({ groundY })]
    .flatMap(({ landmarks }) => landmarks.map(({ id, position }) => [id, position])));
  let matched = 0;
  for (const spec of classes) {
    assert.equal(spec.approvalStatus, 'working-specification');
    assert(spec.requiredMaterialSlots.length && spec.localResearchImages.length && spec.validationRequirements.length);
    assert(spec.runtimeGlb.startsWith('assets/worlds/qingming-riverside/'));
    assert(spec.authoringSource.startsWith('blender/worlds/qingming-riverside/'));
    assert(spec.proposedTriangleBudget.lod0 > spec.proposedTriangleBudget.lod1);
    assert(spec.proposedTriangleBudget.lod1 > spec.proposedTriangleBudget.lod2);
    for (const site of spec.currentWorldPlacement) {
      assert(site.worldOriginM.every(Number.isFinite) && Number.isFinite(site.worldYawRadians));
      assert(site.localDimensionsM.every((extent) => Number.isFinite(extent) && extent >= 0));
      if (!actual.has(site.proxyId)) continue;
      matched += 1;
      actual.get(site.proxyId).forEach((axis, i) => assert(Math.abs(axis - site.worldOriginM[i]) < 1e-4, site.proxyId));
    }
  }
  assert(matched >= 49, 'All known runtime landmark positions are kept in sync.');
  const [bridge, timber, gate] = classes;
  assert.deepEqual(bridge.currentWorldPlacement[0].worldOriginM, [0, 1.2, 0]);
  assert.deepEqual(timber.currentWorldPlacement[0].worldOriginM, [320, 1.2, 0]);
  assert.deepEqual(gate.currentWorldPlacement[0].worldOriginM, [111, 1.2, -24]);
  assert.deepEqual(bridge.machineClearanceChecks.deckRaySamplesM[5], [0, 5.25, 0]);
  assert.equal(classes.find(({ id }) => id === 'market-stalls').expectedInitialInstanceCount, 27);
});

test('the GLB checker decodes and measures the synthetic opening and positive-Z pivot', async () => {
  const result = await verifyQingmingAsset(calibrationGlb(), { assetId, inventory: calibration });
  assert.deepEqual(result.localPivotM, [0, 0, 0]);
  assert.deepEqual(result.localFrontMarkerM, [.35, .2, 1.6]);
  assert.equal(result.triangles, 36);
  assert.equal(result.verifiedOpeningCount, 1);
  assert.equal(result.deck.samples, 3);
  assert(result.deck.maxDifferenceM < .002);
});

test('the checker rejects a blocked opening, reversed asset orientation and external images', async () => {
  await assert.rejects(verifyQingmingAsset(calibrationGlb({ rightX: .90 }), { assetId, inventory: calibration }), /protected opening/);
  await assert.rejects(verifyQingmingAsset(calibrationGlb({ frontZ: -1.6 }), { assetId }), /positive Z side/);
  await assert.rejects(verifyQingmingAsset(calibrationGlb({ externalImage: true }), { assetId }), /without a URI/);
});
