import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { Matrix4, Quaternion, Raycaster, Scene, Vector3 } from 'three';
import { createRiversideArchitecture } from '../src/worlds/qingming-riverside/architecture-prototype.js';
import { bridgeDimensions, createRainbowBridge } from '../src/worlds/qingming-riverside/bridge-prototype.js';
import { createHandscrollCells } from '../src/worlds/qingming-riverside/handscroll-cells.js';
import { cityCrossing, cityGate, createCityReach } from '../src/worlds/qingming-riverside/handscroll-city.js';
import { createEastReach } from '../src/worlds/qingming-riverside/handscroll-east.js';
import {
  createHandscrollWalkingSurface, handscrollLimits, poolBounds, primaryRoads, regionalTracks, routeStation, timberBridge,
} from '../src/worlds/qingming-riverside/handscroll-layout.js';
import { coreHalfWidth, createHandscrollTerrain } from '../src/worlds/qingming-riverside/handscroll-terrain.js';
import { createWestReach } from '../src/worlds/qingming-riverside/handscroll-west.js';
import { createRiversideLandscape, groundY } from '../src/worlds/qingming-riverside/landscape-prototype.js';

const load = async (name) => JSON.parse(await readFile(new URL(`../docs/evidence/phase-11b/${name}.json`, import.meta.url), 'utf8'));
const [acceptedLayout, acceptedRoadNetwork] = await Promise.all([load('world-layout'), load('road-network')]);
const architecture = createRiversideArchitecture();
const bridge = createRainbowBridge(architecture.createMarketStalls);
const landscape = createRiversideLandscape(new Scene(), { width: 2 * coreHalfWidth });
const reaches = [createWestReach({ groundY }), createCityReach({ groundY }), createEastReach({ groundY })];
const walking = createHandscrollWalkingSurface({ bridge, landscape, architecture, reaches });

test('Phase 11C preserves the accepted roads, crossings, support heights and portals', () => {
  assert.deepEqual(handscrollLimits, acceptedLayout.reviewBounds);
  assert.deepEqual({ rainbow: bridgeDimensions, timber: timberBridge, cityShortCrossing: cityCrossing, cityGate },
    acceptedLayout.majorCrossings);
  assert.deepEqual(poolBounds, Object.fromEntries(Object.keys(poolBounds).map((key) => [key, acceptedLayout.water[1][key]])));
  assert.equal(Number(routeStation(487, 24).toFixed(4)), 840.3436);
  const roads = [...primaryRoads, ...reaches.flatMap((reach) => reach.roads)];
  const geometry = ({ id, points }) => ({ id, points });
  assert.deepEqual(roads.map(geometry), acceptedRoadNetwork.roads.map(geometry));
  // Keep the exact archived 11C arrays and specify the R3 and R5 additions separately.
  const branches = [
    {from:'pool-west',to:'garden-dam-rise',axis:'x',at:405,min:47,max:51},
    {from:'pool-east',to:'garden-court-rise',axis:'z',at:70,min:462,max:470},
    {from:'pool-backwalk',to:'garden-court-rise',axis:'z',at:70,min:405,max:462},
    {from:'far-inland',to:'drill-ground',axis:'z',at:-51,min:55,max:89},
    {from:'city-inland',to:'estate-garden',axis:'z',at:-51,min:229,max:258},
    {from:'garden-court-rise',to:'garden-courts',axis:'z',at:76,min:405,max:470},
    {from:'garden-dam-rise',to:'garden-twins',axis:'x',at:410,min:47,max:51},
  ];
  const added = id => branches.some(b=>b.to===id);
  assert.deepEqual(walking.transitions.filter(t=>!added(t.to)), acceptedLayout.transitions);
  assert.deepEqual(walking.transitions.filter(t=>added(t.to)), branches);
  const round = (x) => Number(x.toFixed(4));
  const groundProfiles = walking.supports.map(({ id, minX, maxX, minZ, maxZ, heightAt }) => ({
    id, minX, maxX, minZ, maxZ,
    centerY: round(heightAt((minX + maxX) / 2, (minZ + maxZ) / 2)),
    cornerY: [[minX, minZ], [minX, maxZ], [maxX, minZ], [maxX, maxZ]].map(([x, z]) => round(heightAt(x, z))),
  }));
  assert.deepEqual(groundProfiles.filter(p=>!added(p.id)), acceptedLayout.supports);
  assert.deepEqual(groundProfiles.filter(p=>added(p.id)),[...branches.filter(b=>b.at===-51).map(b=>({
    id:b.to,minX:b.min,maxX:b.max,minZ:-79,maxZ:-51,centerY:1.2,cornerY:[1.2,1.2,1.2,1.2],
  })),
    {id:'garden-court-rise',minX:405,maxX:470,minZ:70,maxZ:76,centerY:1.8,cornerY:[1.2,2.4,1.2,2.4]},
    {id:'garden-courts',minX:405,maxX:470,minZ:76,maxZ:105,centerY:2.4,cornerY:[2.4,2.4,2.4,2.4]},
    {id:'garden-dam-rise',minX:405,maxX:410,minZ:47,maxZ:51,centerY:1.65,cornerY:[1.2,1.2,2.1,2.1]},
    {id:'garden-twins',minX:410,maxX:423,minZ:47,maxZ:51,centerY:2.1,cornerY:[2.1,2.1,2.1,2.1]},
  ]);
});

test('moved proxy bodies, obstacles and landmark envelopes agree on the same placement', () => {
  const ids = ['orchard-shed', 'quay-side-workshop', 'city-inn-proxy', 'working-bank-storehouse', 'working-bank-shop'];
  const matrix = new Matrix4();
  const pose = new Vector3();
  const rotation = new Quaternion();
  const size = new Vector3();
  for (const id of ids) {
    const reach = reaches.find(({ landmarks }) => landmarks.some((landmark) => landmark.id === id));
    const { position: [x, y, z], size: [width, , depth] } = reach.landmarks.find((landmark) => landmark.id === id);
    const obstacle = reach.footprints.find((row) => row.x === x && row.z === z && row.id === (id === 'city-inn-proxy' ? 'city-shop' : id));
    assert(obstacle, id);
    assert(!walking.canStand(x, z), id);
    const center = new Vector3(x, (obstacle.minY + obstacle.maxY) / 2, z);
    const naturalBody = new Vector3(width - 1, obstacle.maxY - y, depth - 1.14);
    let foundBody = false;
    for (const { group } of reach.cells) group.traverse((mesh) => {
      if (!mesh.isInstancedMesh || mesh.geometry.type !== 'BoxGeometry') return;
      for (let i = 0; i < mesh.count; i += 1) {
        mesh.getMatrixAt(i, matrix);
        matrix.decompose(pose, rotation, size);
        foundBody ||= pose.distanceTo(center) < .001 && size.distanceTo(naturalBody) < .001;
      }
    });
    assert(foundBody, id);
  }

  const westTrack = regionalTracks.find(({ region }) => region === 'R2a');
  const workshop = reaches[0].footprints.find(({ id }) => id === 'quay-side-workshop');
  assert(workshop.z + workshop.halfDepth < westTrack.center - westTrack.radius);
  const eastTrack = regionalTracks.find(({ region, center }) => region === 'R4' && center < 0);
  for (const id of ['working-bank-storehouse', 'working-bank-shop']) {
    const obstacle = reaches[2].footprints.find((row) => row.id === id);
    assert(obstacle.z - obstacle.halfDepth > eastTrack.center + eastTrack.radius, id);
  }
});

test('backland has visible terrain and only the two mapped garden paths gain support', () => {
  const terrain = createHandscrollTerrain();
  const meshes = terrain.cells.flatMap(({ group }) => {
    group.updateMatrixWorld(true);
    return group.children.filter((child) => child.isMesh);
  });
  const down = new Vector3(0, -1, 0);
  const surfaceAt = (x, z) => new Raycaster(new Vector3(x, 30, z), down).intersectObjects(meshes, false)[0]?.point.y;
  for (const [x, z] of [[-280, 24], [0, -75], [496, 42], [471, 74], [458, 105], [465, 106]]) {
    assert(Number.isFinite(surfaceAt(x, z)), `${x}, ${z}`);
    assert.equal(walking.place(x, z), null);
  }
  assert(Math.abs(surfaceAt(85.9, 78) - surfaceAt(86.1, 78)) <= .025);
  assert.equal(walking.place(425, 48), null);
  for(const [x,z,h] of [[465,74,2],[435,95,2.4],[407,49,1.56],[412,49,2.1]]){
    assert(Math.abs(surfaceAt(x,z)-h)<1e-5);
    assert(Math.abs(walking.place(x,z)-h)<1e-5);
  }
});

test('outer tree instances have finite metre-scale transforms outside walking supports', () => {
  const matrix = new Matrix4();
  const position = new Vector3();
  const rotation = new Quaternion();
  const scale = new Vector3();
  let trees = 0;
  for (const { group } of createHandscrollTerrain().cells) group.traverse((mesh) => {
    if (!mesh.isInstancedMesh || mesh.geometry.type !== 'CylinderGeometry') return;
    for (let i = 0; i < mesh.count; i += 1) {
      mesh.getMatrixAt(i, matrix);
      matrix.decompose(position, rotation, scale);
      assert(matrix.elements.every(Number.isFinite));
      assert(scale.y > 1 && scale.y < 6, 'Terrain trunk height in metres');
      assert.equal(walking.place(position.x, position.z), null);
      trees += 1;
    }
  });
  assert(trees >= 50);
});

test('visual cell changes and a rapid return never affect the accepted walking supports', () => {
  const { cells } = createHandscrollTerrain();
  const visibility = createHandscrollCells([...cells, ...reaches.flatMap((reach) => reach.cells)], []);
  visibility.update(-23);
  const canonical = visibility.state();
  assert.equal(canonical.totalCells, 20);
  for (const [x, z, expectedHeight] of [[487, 24, 2.8], [-257, 24, 1.2], [177, -24, 1.2], [320, 0, 3.9]]) {
    visibility.update(x);
    const state = visibility.state();
    assert(state.visibleCells.length < canonical.totalCells);
    assert(state.reflectiveCells.every((id) => state.visibleCells.includes(id)));
    const ground = walking.place(x, z);
    assert(ground !== null && Math.abs(ground - expectedHeight) < 1e-9);
  }
  visibility.update(-23);
  assert.deepEqual(visibility.state(), canonical);
});
