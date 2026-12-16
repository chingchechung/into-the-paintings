import assert from 'node:assert/strict';
import test from 'node:test';
import { Box3, Scene } from 'three';
import { createRiversideArchitecture } from '../src/worlds/qingming-riverside/architecture-prototype.js';
import { createRainbowBridge } from '../src/worlds/qingming-riverside/bridge-prototype.js';
import { createHandscrollCells } from '../src/worlds/qingming-riverside/handscroll-cells.js';
import { createCityReach } from '../src/worlds/qingming-riverside/handscroll-city.js';
import { createEastReach } from '../src/worlds/qingming-riverside/handscroll-east.js';
import { createHandscrollWalkingSurface, handscrollLimits } from '../src/worlds/qingming-riverside/handscroll-layout.js';
import { createHandscrollTerrain, coreHalfWidth } from '../src/worlds/qingming-riverside/handscroll-terrain.js';
import { createWestReach } from '../src/worlds/qingming-riverside/handscroll-west.js';
import { createRiversideLandscape, groundY } from '../src/worlds/qingming-riverside/landscape-prototype.js';

const architecture = createRiversideArchitecture();
const bridge = createRainbowBridge(architecture.createMarketStalls);
const landscape = createRiversideLandscape(new Scene(), { width: coreHalfWidth * 2 });
const reaches = [createWestReach({ groundY }), createCityReach({ groundY }), createEastReach({ groundY })];
const entries = [...createHandscrollTerrain().cells, ...reaches.flatMap((reach) => reach.cells)];
const centralModels = [landscape.group, architecture.group, bridge.group];
const cells = createHandscrollCells(entries, centralModels);

test('visual cell boxes are finite, local to their reach and compatible with the near-view cull', () => {
  const boxes = entries.map(({ id, group }) => {
    const box = new Box3().setFromObject(group);
    assert(!box.isEmpty(), id);
    assert([...box.min.toArray(), ...box.max.toArray()].every(Number.isFinite), id);
    assert(box.min.x >= -295 && box.max.x <= 520, `${id} has a vertex outside the backdrop bounds`);
    assert(box.min.y >= -2 && box.max.y <= 26, `${id} exceeds the local scenery height envelope`);
    const extended = id === 'land-9' || id === 'land-10';
    if (extended) assert.equal(box.max.z,144); // rear court edge + 1 m margin + 38 m relief
    assert(box.min.z >= -126 && box.max.z <= (extended ? 144 : 129), `${id} exceeds the outer relief envelope`);
    return { id, group, box };
  });
  for (let x = handscrollLimits.minX; x <= handscrollLimits.maxX; x += .5) {
    cells.update(x);
    for (const { id, group, box } of boxes) {
      const horizontalDistance = Math.max(0, box.min.x - x, x - box.max.x);
      if (horizontalDistance < 120) assert(group.visible, `${id} culled prematurely at x=${x}`);
    }
  }
});

test('rapid region changes restore local reflection activity and leave walking supports available', () => {
  const walking = createHandscrollWalkingSurface({ architecture, bridge, landscape, reaches });
  const sync = (x) => {
    cells.update(x);
    const state = cells.state();
    assert.equal(state.totalCells, 20);
    assert(state.visibleCells.length < state.totalCells);
    for (const { id, group } of entries) {
      const reflected = state.reflectiveCells.includes(id);
      assert(!reflected || group.visible, id);
      group.traverse((object) => { if (object.isMesh) assert.equal(object.layers.isEnabled(2), reflected, id); });
    }
    return state;
  };
  const canonical = sync(-23);
  assert(centralModels.every((group) => group.visible));
  for (const x of [487, -257, 174, 320]) {
    assert.notDeepEqual(sync(x).visibleCells, canonical.visibleCells);
    assert(walking.canStand(-23, 21.4, 'near-bank'));
    assert(walking.canStand(487, 24, 'garden-terrace'));
  }
  assert.deepEqual(sync(-23), canonical);
  assert(centralModels.every((group) => group.visible));
});
