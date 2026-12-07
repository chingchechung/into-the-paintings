import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { Group, NoColorSpace, RepeatWrapping, SRGBColorSpace, Texture, Vector3 } from 'three';
import { buildingMaterialIds, createBuildingMaterials } from '../src/world/building-materials.js';
import { groundY } from '../src/world/terrain.js';
import { addVillage, buildingAnchors } from '../src/world/village.js';

const catalogue = JSON.parse(await readFile(new URL('../blender/materials/architecture/catalog.json', import.meta.url))).materials;

test('village keeps 26 houses in grouped PBR batches and the five unchanged replacement proxies', () => {
  const scene = new Group();
  const { hideProxy, materials } = addVillage(scene, groundY);
  const simplified = scene.children.filter((mesh) => mesh.name.startsWith('Village ') && mesh.name.includes(' · '));
  assert.deepEqual(new Set(simplified.flatMap(({ userData }) => userData.proxyIds)),
    new Set(buildingAnchors.filter(({ replacementCandidate }) => !replacementCandidate).map(({ id }) => id)));
  assert(simplified.every(({ isInstancedMesh }) => isInstancedMesh));
  assert.equal(materials.state().houses, 26);
  assert.equal(materials.state().materialCount, buildingMaterialIds.length);
  assert.equal(materials.state().batches, 16);
  assert.equal(materials.state().uniqueTextures, 0);

  const tiles = simplified.filter(({ name }) => name.endsWith(' · roof_tile'));
  assert.equal(tiles.length, 3, 'Eaves and both roof forms');
  assert(tiles.every((mesh) => mesh.material === tiles[0].material));
  const wall = simplified.find(({ name }) => name.endsWith(' · plaster'));
  const footing = simplified.find(({ name }) => name.endsWith(' · limestone'));
  assert.equal(wall.geometry.getAttribute('position'), footing.geometry.getAttribute('position'));
  assert.notEqual(wall.geometry.getAttribute('buildingSize'), footing.geometry.getAttribute('buildingSize'));

  for (const anchor of buildingAnchors.filter(({ replacementCandidate }) => replacementCandidate)) hideProxy(anchor.id);
  assert(scene.children.filter(({ visible }) => visible).every((mesh) => simplified.includes(mesh)));
});

test('instanced wall and roof UV axes produce metre repeats for unequal dimensions', () => {
  const scene = new Group();
  addVillage(scene, groundY);
  const box = scene.getObjectByName('Village solids · plaster');
  const size = (geometry, index) => new Vector3().fromBufferAttribute(geometry.getAttribute('buildingSize'), index);
  const span = (geometry, axis, vertex, instance) => {
    return new Vector3().fromBufferAttribute(geometry.getAttribute(axis), vertex).multiply(size(geometry, instance)).length();
  };
  const front = Array.from(box.geometry.getAttribute('normal').array).findIndex((_, index, array) => index % 3 === 0 && array[index + 2] === 1) / 3;
  const frontSpans = Array.from({ length: box.count }, (_, index) => span(box.geometry, 'buildingU', front, index));
  assert(new Set(frontSpans).size > 1, 'The shared wall geometry derives repeat count from each wall width');
  assert.equal(frontSpans[0], size(box.geometry, 0).x);
  assert.equal(span(box.geometry, 'buildingV', front, 0), size(box.geometry, 0).y);

  for (const name of ['gables', 'hips']) {
    const roof = scene.getObjectByName(`Village ${name} · roof_tile`).geometry;
    const { x, y, z } = size(roof, 0);
    assert.equal(roof.getAttribute('uv').count, roof.getAttribute('position').count);
    assert.equal(span(roof, 'buildingU', 6, 0), z);
    assert(Math.abs(span(roof, 'buildingV', 6, 0) - Math.hypot(x / 2, y)) < 1e-5);
    const endRun = name === 'hips' ? .27 * z : 0;
    assert(Math.abs(span(roof, 'buildingV', 0, 0) - Math.hypot(endRun, y)) < 1e-5);
  }
});

test('catalogue uses one decoded texture per content hash and colour space', async () => {
  const requests = [];
  const materials = createBuildingMaterials([{ wall: 'plaster', roof: 'roof_tile' }], {
    readCatalog: async () => catalogue,
    loadTexture: async (url) => {
      requests.push(url.pathname.split('/').pop());
      return new Texture();
    },
  });
  const meshes = new Map(buildingMaterialIds.map((id) => [id, {}]));
  for (const [id, mesh] of meshes) materials.bind(id, mesh);
  const promise = materials.load();
  assert.equal(materials.load(), promise);
  await promise;
  const paint = meshes.get('plaster').material;
  assert.equal(materials.state().status, 'ready');
  assert.equal(materials.state().texturedHouses, 1);
  assert.equal(requests.length, 15);
  assert.equal(materials.state().uniqueTextures, requests.length);
  assert.equal(new Set(requests).size, requests.length);
  assert.equal(paint.normalMap, meshes.get('plaster_ochre').material.normalMap);
  assert.equal(paint.normalMap, meshes.get('stone_trim').material.normalMap);
  assert.equal(paint.map.colorSpace, SRGBColorSpace);
  assert.equal(paint.normalMap.colorSpace, NoColorSpace);
  assert.equal(paint.map.wrapT, RepeatWrapping);
  assert.equal(paint.normalScale.x, catalogue.plaster.normalScale);
  assert.equal(meshes.get('dark').material.metalness, catalogue.dark.metallicFactor);
  assert.equal(meshes.get('glow').material.emissiveIntensity, catalogue.glow.emissiveStrength);
});

test('a missing albedo retains the catalogue colour and leaves successful textures usable', async () => {
  const materials = createBuildingMaterials([{ wall: 'plaster', roof: 'roof_tile' }], {
    readCatalog: async () => catalogue,
    loadTexture: async (url) => {
      if (url.pathname.endsWith('/plaster-albedo.png')) throw new Error('Missing image');
      return new Texture();
    },
  });
  const wall = {};
  const roof = {};
  materials.bind('plaster', wall);
  materials.bind('roof_tile', roof);
  await materials.load();
  assert.equal(materials.state().status, 'degraded');
  assert.deepEqual(materials.state().missingTextures, ['plaster-albedo.png']);
  assert.equal(wall.material.map, null);
  assert.equal(wall.material.color.getHex(), 0xa08f80);
  assert(wall.material.normalMap.isTexture);
  assert(roof.material.map.isTexture);
});
