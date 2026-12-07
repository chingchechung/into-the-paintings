import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { Group, RepeatWrapping, SRGBColorSpace, Texture } from 'three';
import { cultivatedAreas, orchardAreas, sampleGroundCover } from '../src/world/ground-cover.js';
import { createGroundMaterials, groundImages } from '../src/world/ground-materials.js';
import { addRidges } from '../src/world/ridges.js';
import { addRoads, roadEdges, roadNodes, routes } from '../src/world/roads.js';
import { addTerrain, groundY } from '../src/world/terrain.js';
import { buildingAnchors } from '../src/world/village.js';

function surfaceMeshes() {
  const group = new Group();
  return { terrain: addTerrain(group), roads: addRoads(group), ridges: addRidges(group) };
}

function geometryHash({ geometry }) {
  const hash = createHash('sha256');
  for (const { array } of [geometry.getAttribute('position'), geometry.index].filter(Boolean)) {
    hash.update(Buffer.from(array.buffer, array.byteOffset, array.byteLength));
  }
  return hash.digest('hex');
}

test('terrain, paving and all three ridge meshes match the accepted Phase 5.3 geometry bytes', () => {
  const { terrain, roads, ridges } = surfaceMeshes();
  const geometryHashes = [
    '33aa03639e7e2c79fda0ee5f16a44a46b709972901c09e8d0d9c3b432c63e229',
    'c3775c38d21cbef812eb2fb7d779c5f5bdd40e8a8a0ada4a8b216f1ef14bc81f',
    'a255287a1987a012b5a24b8f3ba9c3a2e6db3a0bed4651cbb1925e2ef754970a',
    'f63b414a82d8ae2c4c2f723596b56e75bdeec7d3c0cef3e823c2e6a74db5dc86',
    '3fb7ca30ebedf2bfb8788c054d14e8df13d49d3c84bfe88b8b62f26a7489bd4d',
  ];
  assert.deepEqual([terrain, roads, ...ridges].map(geometryHash), geometryHashes);
  assert.equal(createHash('sha256').update(JSON.stringify({ roadNodes, roadEdges, routes })).digest('hex'),
    '50995c0e76790e1832ca8d447a94b4b9348bc1e999791041dfa3bb2f1a8f1889');
  const elevations = [];
  for (let z = -175; z <= 170; z += 3.7) for (let x = -150; x <= 150; x += 3.9) elevations.push(groundY(x, z));
  assert.equal(createHash('sha256').update(JSON.stringify(elevations)).digest('hex'),
    'a5593ca0c1bb7cd890bc6d261b3f95a688f41734eb2a5b897e2f7a5b3d9381c1');
  const depth = roads.geometry.getAttribute('groundEdge');
  assert.equal(depth.count, roads.geometry.getAttribute('position').count);
  assert(depth.array.every((amount) => amount >= 0 && amount <= 1.7 + 1e-6));
  assert(depth.array.some((amount) => amount === 0) && depth.array.some((amount) => amount > 1.5));
});

test('regional texture masks are deterministic and leave compact bare approaches to buildings', () => {
  const { rgb, crop, orchard, foundation } = sampleGroundCover(5, 64);
  assert.deepEqual(sampleGroundCover(5, 64).rgb, rgb);
  assert.equal(crop + orchard + foundation, 0);
  assert(cultivatedAreas.every(({ x, z }) => sampleGroundCover(x, z).crop > .94));
  assert(orchardAreas.every(({ x, z }) => sampleGroundCover(x, z).orchard > .94));
  for (const anchor of buildingAnchors) {
    const forward = anchor.depth / 2 + .49;
    const nearEntrance = sampleGroundCover(anchor.x + forward * Math.sin(anchor.yaw), anchor.z + forward * Math.cos(anchor.yaw));
    assert.equal(nearEntrance.foundation, 1, anchor.id);
    assert.equal(nearEntrance.vegetation, 0, anchor.id);
  }
});

test('ground resources are local RGBA textures with fixed shared dimensions', async () => {
  await Promise.all(Object.values(groundImages).map(async ({ file, size }) => {
    const png = await readFile(new URL(`../assets/materials/ground/${file}`, import.meta.url));
    assert.equal(png.subarray(12, 16).toString(), 'IHDR');
    assert.equal(png.readUInt32BE(16), size);
    assert.equal(png.readUInt32BE(20), size);
    assert.equal(png[25], 6);
  }));
});

function uniforms(material) {
  const shader = { uniforms: {}, vertexShader: '#include <common>\n#include <begin_vertex>', fragmentShader: '#include <common>\n#include <color_fragment>' };
  material.onBeforeCompile(shader);
  return shader.uniforms;
}

test('ground and road share their texture objects and the mountain layers share a single material', async () => {
  const meshes = surfaceMeshes();
  const urls = [];
  const system = createGroundMaterials(meshes, { loadTexture: async (url) => { urls.push(url); return new Texture(); } });
  assert.equal(system.state().status, 'fallback');
  const loading = system.load();
  assert.equal(system.load(), loading);
  await loading;
  assert.equal(system.state().status, 'ready');
  assert.equal(system.state().uniqueTextures, 4);
  assert.equal(new Set(urls.map(({ href }) => href)).size, 4);
  assert(urls.every(({ pathname }) => pathname.includes('/assets/materials/ground/')));
  assert.equal(system.state().estimatedTextureBytes, 2446672);
  const grass = uniforms(meshes.terrain.material);
  const road = uniforms(meshes.roads.material);
  assert.equal(grass.coverTexture.value, road.coverTexture.value);
  assert.equal(grass.coverTexture.value.colorSpace, SRGBColorSpace);
  assert.equal(grass.detailTexture.value, uniforms(meshes.ridges[0].material).detailTexture.value);
  assert.equal(road.pavingTexture.value.wrapT, RepeatWrapping);
  assert(meshes.ridges.every((mesh) => mesh.material === meshes.ridges[0].material));
});

test('missing detail maps substitute neutral textures and missing broad cover leaves the original scene visible', async () => {
  const surfaces = surfaceMeshes();
  const loadWithout = (name) => async (url) => {
    if (url.pathname.endsWith(`/${name}`)) throw new Error('Expected test failure');
    return new Texture();
  };
  const paversMissing = createGroundMaterials(surfaces, { loadTexture: loadWithout('limestone-paving.png') });
  await paversMissing.load();
  assert.equal(paversMissing.state().status, 'degraded');
  assert.deepEqual(paversMissing.state().missingTextures, ['limestone-paving.png']);
  assert.equal(paversMissing.state().uniqueTextures, 3);
  assert(uniforms(surfaces.roads.material).pavingTexture.value.isDataTexture);

  const original = surfaceMeshes();
  const materials = [original.terrain.material, original.roads.material, ...original.ridges.map((mesh) => mesh.material)];
  const atlasMissing = createGroundMaterials(original, { loadTexture: loadWithout('ground-cover.png') });
  await atlasMissing.load();
  assert.equal(atlasMissing.state().status, 'degraded');
  assert.equal(atlasMissing.state().uniqueTextures, 0);
  assert.deepEqual([original.terrain.material, original.roads.material, ...original.ridges.map((mesh) => mesh.material)], materials);
});
