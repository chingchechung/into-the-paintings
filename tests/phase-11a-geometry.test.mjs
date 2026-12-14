import assert from 'node:assert/strict';
import test from 'node:test';
import { Box3, PerspectiveCamera, Raycaster, Scene, Vector3 } from 'three';
import { PLAYER } from '../src/player-config.js';
import { createRiversideArchitecture } from '../src/worlds/qingming-riverside/architecture-prototype.js';
import {
  archMeshClearance, bridgeDimensions, createRainbowBridge, deckHeight,
} from '../src/worlds/qingming-riverside/bridge-prototype.js';
import { createRiversideLandscape, groundY } from '../src/worlds/qingming-riverside/landscape-prototype.js';
import { createPopulationPrototype } from '../src/worlds/qingming-riverside/population-prototype.js';
import { createRiverPrototype, prototypeBoatClearance } from '../src/worlds/qingming-riverside/river-prototype.js';
import { createRiversideWalkingSurface } from '../src/worlds/qingming-riverside/walking-layout.js';

const architecture = createRiversideArchitecture();
const landscape = createRiversideLandscape(new Scene());
const bridge = createRainbowBridge(architecture.createMarketStalls);

test('the supported bridge deck follows the real mesh and both banks at walking grade', () => {
  const body = bridge.group.getObjectByName('Rainbow Bridge deck and soffit');
  const down = new Vector3(0, -1, 0);
  const ray = new Raycaster();
  const origin = new Vector3();
  const { halfLength, rampInner, landingHeight } = bridgeDimensions;
  const walking = createRiversideWalkingSurface({ bridge, landscape, architecture });
  let agreement = 0;
  let grade = 0;
  for (let i = -2100; i <= 2100; i += 1) {
    const z = i / 100;
    const height = deckHeight(z);
    const support = z > rampInner ? 'near-approach' : z < -rampInner ? 'far-approach' : 'bridge-deck';
    assert.equal(walking.sampleHeight(support, 0, z), height);
    if (i !== -2100) grade = Math.max(grade, Math.abs(height - deckHeight((i - 1) / 100)) * 100);
    ray.set(origin.set(0, 10, z), down);
    const [hit] = ray.intersectObject(body);
    assert(hit, 'The shell has continuous footing at ' + z);
    agreement = Math.max(agreement, Math.abs(height - hit.point.y));
  }
  assert(agreement < 1e-5, 'Mesh/profile agreement ' + agreement);
  assert(grade > .38 && grade < PLAYER.maxGrade, 'Maximum sampled grade ' + grade);
  for (const [side, approach, bank] of [[1, 'near-approach', 'near-bank'], [-1, 'far-approach', 'far-bank']]) {
    const landing = side * halfLength;
    assert.equal(walking.sampleHeight(bank, 0, landing), landingHeight);
    assert.equal(walking.sampleHeight(approach, 0, landing), landingHeight);
    const rampJoin = side * rampInner;
    assert.equal(walking.sampleHeight(approach, 0, rampJoin), walking.sampleHeight('bridge-deck', 0, rampJoin));
  }
});

test('the market retains a continuous aisle and the banks, stalls, railings and docks have bounded clearance', () => {
  const walking = createRiversideWalkingSurface({ bridge, landscape, architecture });
  for (const [side, bankId, approachId] of [[1, 'near-bank', 'near-approach'], [-1, 'far-bank', 'far-approach']]) {
    assert.notEqual(walking.place(0, side * 26, bankId), null);
    const result = walking.move(0, side * 26, 0, -side * 52);
    assert(Math.abs(result[2] + side * 26) < 1e-6, 'Clear end-to-end center line');
    assert.equal(walking.state(result[0], result[2]).supportId, side === 1 ? 'far-bank' : 'near-bank');
    for (const z of [side * 19.8, side * 20.9]) {
      assert.notEqual(walking.place(0, z, approachId), null);
      const [x] = walking.move(0, z, 8, 0);
      assert(x > 3.65 && x <= 4.22 - .08 - PLAYER.radius, 'Side rail radius stop, x=' + x);
    }
  }
  assert.notEqual(walking.place(0, -.05, 'bridge-deck'), null);
  const [stalledAt] = walking.move(0, -.05, 8, 0);
  assert(stalledAt >= 1.8 - PLAYER.radius && stalledAt < 3);
  assert(!walking.canStand(2.65, -.05, 'bridge-deck'), 'Market stock is solid');
  assert(!walking.canStand(5.6, 0, 'bridge-deck'), 'No usable floor beside the arch');
  assert(!walking.canStand(0, 10, 'near-west-quay'), 'No water or under-arch support');

  for (const dock of architecture.dockSupports) {
    const x = (dock.minX + dock.maxX) / 2;
    const side = dock.id === 'near-dock' ? 1 : -1;
    const shore = side * bridgeDimensions.waterHalfWidth;
    const waterEnd = side === 1 ? dock.minZ : dock.maxZ;
    const start = shore + side;
    assert.equal(walking.sampleHeight(dock.id, x, shore), groundY(x, shore));
    assert.notEqual(walking.place(x, start, dock.bankId), null);
    const position = walking.move(x, start, 0, -side * 6);
    assert(position[2] * side < shore * side - 2);
    assert(position[2] * side >= waterEnd * side + PLAYER.radius - 1e-7);
    assert.equal(walking.state(position[0], position[2]).supportId, dock.id);
    const [edge] = walking.move(position[0], position[2], 3, 0);
    assert(edge <= dock.maxX - PLAYER.radius + 1e-7, 'Dock width protected');
  }
});

test('deck pedestrians keep planted soles on the common deck and repeat a fixed-time pose', () => {
  const actors = createPopulationPrototype({ deckHeight, groundY });
  actors.setDensity('dense');
  actors.setTechnique('individual');
  const camera = new PerspectiveCamera(84, 16 / 9, .08, 180);
  camera.position.set(-25, 12, 12);
  camera.lookAt(0, 5, 0);
  let feet = 0;
  const corner = new Vector3();
  function sample(time) {
    actors.update(time, camera);
    actors.group.updateMatrixWorld();
    const roots = actors.group.children[0].children.filter((person) => person.visible && Math.abs(person.position.z) <= 13);
    return roots.map((root) => {
      assert.equal(root.position.y, deckHeight(root.position.z));
      const clearances = root.children.slice(1).map((leg) => {
        const shoe = leg.children[1];
        const positions = shoe.geometry.attributes.position;
        let minimum = Infinity;
        for (let i = 0; i < positions.count; i += 1) {
          corner.fromBufferAttribute(positions, i).applyMatrix4(shoe.matrixWorld);
          minimum = Math.min(minimum, corner.y - deckHeight(corner.z));
        }
        feet += 1;
        assert(minimum > -.003, 'A shoe underside must clear the deck: ' + minimum);
        return minimum;
      });
      assert(Math.min(...clearances) < .008, 'At least one shoe remains planted');
      return [root.position.toArray(), clearances];
    });
  }
  const fixed = sample(6);
  for (let time = 0; time < 40; time += .25) sample(time);
  assert.deepEqual(sample(6), fixed);
  assert(feet >= 4000);
});

test('actual animated cargo, skiff, rigging and oars clear the triangulated arch, shoreline and docks', () => {
  const conservative = prototypeBoatClearance({ bankEdge: 12.73, archSoffit: archMeshClearance });
  assert(conservative.arch > .60);
  assert(conservative.cargoBank > 1.2 && conservative.skiffBank > 1.2);
  assert(conservative.vessels > .32);

  const river = createRiverPrototype();
  const [, cargo, skiff] = river.group.children;
  const cargoBox = new Box3();
  const skiffBox = new Box3();
  const point = new Vector3();
  const docks = architecture.dockSupports.map((dock) => {
    const envelope = new Box3();
    const side = dock.id === 'near-dock' ? 1 : -1;
    architecture.group.traverse(mesh=>{
      if(!mesh.isMesh)return;
      const positions = mesh.geometry.attributes.position;
      for (let i = 0; i < positions.count; i += 1) {
        point.fromBufferAttribute(positions, i);
        const bankDistance = point.z * side;
        if (point.x >= dock.minX - .001 && point.x <= dock.maxX + .001 && bankDistance >= 9 && bankDistance <= 13.5) {
          envelope.expandByPoint(point);
        }
      }
    });
    const outerTip = (side === 1 ? envelope.min.z : envelope.max.z) * side;
    assert(Math.abs(outerTip - 9.215) < .001, 'Include the exposed joist tips beyond the playable boards');
    return envelope;
  });
  function separation(a, b) {
    return Math.max(b.min.x - a.max.x, a.min.x - b.max.x, b.min.y - a.max.y, a.min.y - b.max.y,
      b.min.z - a.max.z, a.min.z - b.max.z);
  }
  let arch = Infinity;
  let cargoDock = Infinity;
  let skiffDock = Infinity;
  let vessels = Infinity;
  for (let i = 0; i <= 2880; i += 1) {
    river.update(i / 10);
    cargoBox.setFromObject(cargo);
    skiffBox.setFromObject(skiff);
    if (cargoBox.max.x >= -4.4 && cargoBox.min.x <= 4.4) {
      const outerZ = Math.max(Math.abs(cargoBox.min.z), Math.abs(cargoBox.max.z));
      arch = Math.min(arch, archMeshClearance(outerZ) - cargoBox.max.y);
    }
    for (const hull of [cargoBox, skiffBox]) assert(Math.max(Math.abs(hull.min.z), Math.abs(hull.max.z)) < 12.73);
    cargoDock = Math.min(cargoDock, ...docks.map((dock) => separation(cargoBox, dock)));
    skiffDock = Math.min(skiffDock, ...docks.map((dock) => separation(skiffBox, dock)));
    vessels = Math.min(vessels, separation(cargoBox, skiffBox));
  }
  assert(arch > 1.3 && arch < 1.4, 'Swept sampled arch clearance ' + arch);
  assert(cargoDock > 3.45, 'Cargo/dock clearance ' + cargoDock);
  assert(skiffDock > 16.5, 'Skiff/dock clearance ' + skiffDock);
  assert(vessels > 1.5, 'Vessel separation ' + vessels);
});
