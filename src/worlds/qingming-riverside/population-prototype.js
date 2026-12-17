import {
  BoxGeometry, Color, CylinderGeometry, DynamicDrawUsage, Frustum, Group, InstancedMesh,
  LatheGeometry, Matrix4, Mesh, MeshLambertMaterial, Sphere, SphereGeometry, TorusGeometry,
  Vector2, Vector3,
} from 'three';

const counts = { sparse: 20, medium: 40, dense: 80 };
const tau = Math.PI * 2;
const coatColors = ['#4e6971', '#748070', '#976757', '#a79372', '#7c7975', '#58767a', '#b4a68b', '#5f6555'];
const trouserColors = ['#aaa393', '#747a74', '#818788', '#b5a88c'];
const skinColors = ['#c49773', '#bd8a68', '#d1a885', '#ad7e60'];
const cap = '#3d4440';
const reed = '#a98755';
const hipHeight = .719;
const shoeSize = [.112, .075, .199];
const shoeOffset = [0, -.678, .043];

// Each lap follows the two shoulders of a lane and rounds both ends at a fixed radius.
const tracks = [
  { min: -30.6, max: -5.6, center: 18.8, radius: 1.68, speed: 0.99 },
  { min: 5.6, max: 22.1, center: 19.6, radius: 1.9, speed: 0.95 },
  { min: -31, max: -5.6, center: -16.5, radius: 0.72, speed: 0.93 },
  { min: 5.6, max: 30, center: -16.9, radius: 0.95, speed: 1.02 },
  { min: -13, max: 13, center: 0, radius: 1.24, speed: 0.9, deck: true },
];

const defaultVendorSites = [
  [-12, 24.4], [7.5, 25], [-6.4, 27.3], [12.2, 28.3], [25, 24.4],
  [-9, -22.75], [8, -20.25], [-17, -18.2], [21, -18.8],
];
const foregroundPorterIndex = 10;

function setTrackPose(track, time, progress, pose) {
  const left = track.min + track.radius;
  const right = track.max - track.radius;
  const straight = right - left;
  const bend = Math.PI * track.radius;
  const length = 2 * (straight + bend);
  const distance = ((time * track.speed + progress * length) % length + length) % length;
  let along;
  let across;
  let dAlong;
  let dAcross;
  if (distance < straight) {
    along = left + distance;
    across = track.center - track.radius;
    dAlong = 1;
    dAcross = 0;
  } else if (distance < straight + bend) {
    const angle = -Math.PI / 2 + (distance - straight) / track.radius;
    along = right + Math.cos(angle) * track.radius;
    across = track.center + Math.sin(angle) * track.radius;
    dAlong = -Math.sin(angle);
    dAcross = Math.cos(angle);
  } else if (distance < 2 * straight + bend) {
    along = right - (distance - straight - bend);
    across = track.center + track.radius;
    dAlong = -1;
    dAcross = 0;
  } else {
    const angle = Math.PI / 2 + (distance - 2 * straight - bend) / track.radius;
    along = left + Math.cos(angle) * track.radius;
    across = track.center + Math.sin(angle) * track.radius;
    dAlong = -Math.sin(angle);
    dAcross = Math.cos(angle);
  }
  pose.x = track.deck ? across : along;
  pose.z = track.deck ? along : across;
  pose.heading = track.deck ? Math.atan2(dAcross, dAlong) : Math.atan2(dAlong, dAcross);
}

function buildRoster(vendorSites, regionalTracks) {
  let seed = 0x0e5117;
  const random = () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 2 ** 32;
  };
  const roster = [];
  const routeOffsets = [0.12, 0.3, 0.17, 0.06, 0.24];
  // Progress follows a low-discrepancy order. Added actors fill the longer gaps at each density.
  const progress = [0, .5, .25, .75, .125, .625, .375, .875, .0625, .5625, .3125, .8125, .1875, .6875, .4375, .9375];
  let vendorIndex = 0;
  const routePopulation = [0, 0, 0, 0, 0];
  for (let index = 0; index < counts.dense; index += 1) {
    const vendor = [0, 4, 9, 16, 23, 32, 44, 58, 72].includes(index) && vendorIndex < vendorSites.length;
    const trackIndex = [4, 0, 1, 4, 2, 1, 3, 0, 3, 2][(index - vendorIndex) % 10] ?? 0;
    const track = vendor ? null : tracks[trackIndex];
    const role = vendor ? 'vendor' : !track.deck && index % 7 === 3 ? 'porter' : 'pedestrian';
    const coat = index === 0 ? coatColors[2] : coatColors[Math.floor(random() * coatColors.length)];
    const trousers = trouserColors[Math.floor(random() * trouserColors.length)];
    const skin = skinColors[Math.floor(random() * skinColors.length)];
    roster.push({
      role, track, coat, trousers, skin,
      site: vendor ? vendorSites[vendorIndex] : null,
      progress: vendor ? 0 : progress[routePopulation[trackIndex]++] + routeOffsets[trackIndex],
      scale: .92 + random() * .15,
      longCoat: vendor || (role === 'pedestrian' && random() > .47),
      strawHat: role === 'porter' && random() > .25,
      phase: random() * tau,
    });
    if (vendor) vendorIndex += 1;
  }
  for (const track of regionalTracks) {
    for (let rank = 0; rank < track.count * 2; rank += 1) {
      const regional = { rank, count: track.count, id: track.region };
      roster.push({
        role: 'pedestrian', track, regional, site: null, progress: (rank * 0.61803398875) % 1,
        coat: coatColors[Math.floor(random() * coatColors.length)],
        trousers: trouserColors[Math.floor(random() * trouserColors.length)],
        skin: skinColors[Math.floor(random() * skinColors.length)],
        scale: .94 + random() * .12, longCoat: random() > .45, strawHat: false, phase: random() * tau,
      });
    }
  }
  return roster;
}

function lathe(points, segments = 8) {
  return new LatheGeometry(points.map(([radius, height]) => new Vector2(radius, height)), segments);
}

function createParts() {
  const basketRim = new TorusGeometry(.153, .012, 4, 10).rotateX(Math.PI / 2);
  return {
    coat: lathe([[0, -.4], [.27, -.4], [.251, -.36], [.176, -.11], [.195, .13], [.235, .22], [.185, .26], [.09, .29], [0, .29]], 10),
    belt: new CylinderGeometry(.184, .186, .058, 10),
    facing: new BoxGeometry(.036, .224, .020),
    head: lathe([[0, -.164], [.065, -.164], [.068, -.096], [.098, -.077], [.113, .0], [.108, .083], [.072, .13], [0, .138]], 10),
    clothCap: lathe([[0, 0], [.116, 0], [.118, .035], [.105, .084], [.068, .105], [0, .108]], 10),
    strawHat: lathe([[0, 0], [.226, 0], [.23, .017], [.118, .067], [.063, .117], [0, .121]], 12),
    sleeve: lathe([[0, -.319], [.078, -.319], [.102, -.285], [.097, -.12], [.09, -.024], [.058, .008], [0, .009]], 7),
    hand: new SphereGeometry(.045, 7, 5),
    trousers: lathe([[0, -.65], [.058, -.65], [.062, -.44], [.092, -.28], [.1, -.075], [.098, .008], [0, .008]], 7),
    shoe: new BoxGeometry(...shoeSize),
    basket: lathe([[0, -.13], [.108, -.13], [.13, -.097], [.153, .10], [.153, .13], [.137, .13], [.122, -.102], [0, -.102]], 10),
    basketRim,
    rod: new CylinderGeometry(.012, .012, 1, 5),
  };
}

function createActor(person, geometry, materialFor) {
  const root = new Group();
  const body = new Group();
  root.add(body);
  root.scale.setScalar(person.scale);
  const parts = [];

  function part(parent, name, color, x, y, z) {
    const mesh = new Mesh(geometry[name], materialFor(color));
    mesh.position.set(x, y, z);
    mesh.frustumCulled = false;
    parent.add(mesh);
    parts.push({ name, mesh, color });
    return mesh;
  }

  const hemScale = person.longCoat ? 1.48 : 1;
  const coat = part(body, 'coat', person.coat, 0, 1.35 - .29 * hemScale, 0);
  coat.scale.set(1, hemScale, .65);
  part(body, 'belt', '#574f44', 0, .935, 0).scale.z = .67;
  part(body, 'facing', '#d8c7a3', .045, 1.212, .143).rotation.z = .43;
  part(body, 'head', person.skin, 0, 1.515, .006).scale.z = .89;
  part(body, person.strawHat ? 'strawHat' : 'clothCap', person.strawHat ? '#ae9060' : cap, 0, 1.585, -.002);

  const arms = [];
  const legs = [];
  for (const side of [-1, 1]) {
    const arm = new Group();
    arm.position.set(side * .213, 1.273, .005);
    body.add(arm);
    part(arm, 'sleeve', person.coat, side * .027, -.01, 0).scale.z = .9;
    part(arm, 'hand', person.skin, side * .027, -.348, .004);
    arms.push(arm);

    const leg = new Group();
    leg.position.set(side * .087, hipHeight, .006);
    root.add(leg);
    part(leg, 'trousers', person.trousers, 0, 0, 0).scale.z = .85;
    part(leg, 'shoe', '#433f37', ...shoeOffset);
    legs.push(leg);
  }

  let loads;
  if (person.role === 'porter') {
    loads = new Group();
    loads.position.set(0, 1.343, -.035);
    body.add(loads);
    const shoulderPole = part(loads, 'rod', '#6d583d', 0, 0, 0);
    shoulderPole.rotation.z = Math.PI / 2;
    shoulderPole.scale.set(1.55, 1.28, 1.55);
    for (const side of [-1, 1]) {
      const cargo = new Group();
      cargo.position.x = side * .567;
      loads.add(cargo);
      const handle = part(cargo, 'rod', '#977953', 0, -.21, 0);
      handle.scale.y = .42;
      part(cargo, 'basket', reed, 0, -.503, 0);
      part(cargo, 'basketRim', '#725a37', 0, -.375, 0);
    }
  }

  const pose = { x: 0, y: 0, z: 0, heading: 0 };
  return { ...person, root, body, arms, legs, loads, parts, pose, sampledAt: NaN };
}

function animate(actor, time) {
  if (time === actor.sampledAt) return;
  actor.sampledAt = time;
  const step = time * (actor.track ? actor.track.speed * 6.1 : 1.28) + actor.phase;
  const signal = Math.sin(step);
  if (actor.role === 'vendor') {
    actor.body.position.y = 0;
    actor.body.rotation.set(.02 + .025 * signal, .08 * signal, 0);
    actor.arms[0].rotation.set(-.34 + .16 * signal, 0, -.09);
    actor.arms[1].rotation.set(-.55 - .14 * signal, 0, .10);
    return;
  }
  const porter = actor.role === 'porter';
  actor.body.position.y = .015 * (1 - Math.cos(step * 2));
  actor.body.rotation.set(porter ? .105 : .02, .06 * signal, -.032 * signal);
  actor.arms[0].rotation.set(porter ? -.4 + .12 * signal : .28 * signal, 0, porter ? -.51 : -.085);
  actor.arms[1].rotation.set(porter ? -.82 - .14 * signal : -.28 * signal, 0, porter ? .32 : .085);
  actor.legs[0].rotation.x = -.34 * signal;
  actor.legs[1].rotation.x = .34 * signal;
  if (porter) actor.loads.rotation.set(.08 * signal, 0, .045 * signal);
}

function settleDeckFeet(actor, deckHeight) {
  const { pose, legs, scale } = actor;
  const yawSine = Math.sin(pose.heading);
  const yawCosine = Math.cos(pose.heading);
  const sole = shoeOffset[1] - shoeSize[1] / 2;
  let lowest = Infinity;
  let planted = legs[0];
  for (const leg of legs) {
    const sine = Math.sin(leg.rotation.x);
    const cosine = Math.cos(leg.rotation.x);
    let clearance = Infinity;
    for (let end = -1; end <= 1; end += 2) {
      const localZ = shoeOffset[2] + end * shoeSize[2] / 2;
      const worldY = pose.y + (hipHeight + sole * cosine - localZ * sine) * scale;
      const worldZ = pose.z + (-leg.position.x * yawSine + (leg.position.z + sole * sine + localZ * cosine) * yawCosine) * scale;
      const acrossZ = Math.abs(shoeSize[0] * .5 * yawSine * scale);
      clearance = Math.min(clearance, worldY - Math.max(deckHeight(worldZ - acrossZ), deckHeight(worldZ + acrossZ)));
    }
    // Move the leg inside the coat while leaving the body anchor and gait intact.
    leg.position.y = hipHeight + Math.max(0, .003 - clearance) / scale;
    if (clearance < lowest) {
      lowest = clearance;
      planted = leg;
    }
  }
  if (lowest > .003) planted.position.y -= (lowest - .003) / scale;
}

function geometrySize(geometry) {
  let bytes = geometry.index?.array.byteLength ?? 0;
  for (const attribute of Object.values(geometry.attributes)) bytes += attribute.array.byteLength;
  return bytes;
}

export function createPopulationPrototype({ deckHeight, groundY, vendorSites = defaultVendorSites, regionalTracks = [] }) {
  const group = new Group();
  group.name = 'Rainbow Bridge decorative population';
  const individual = new Group();
  individual.name = 'Independent animated hierarchies';
  const batch = new Group();
  batch.name = 'Instanced costume and load parts';
  group.add(batch);

  const geometry = createParts();
  const materials = new Map();
  function materialFor(color) {
    if (!materials.has(color)) materials.set(color, new MeshLambertMaterial({ color }));
    return materials.get(color);
  }

  const actors = buildRoster(vendorSites, regionalTracks).map((person) => createActor(person, geometry, materialFor));
  const slots = new Map();
  for (const actor of actors) {
    individual.add(actor.root);
    for (const { name } of actor.parts) slots.set(name, (slots.get(name) ?? 0) + 1);
  }
  const batchMaterial = new MeshLambertMaterial();
  const batches = new Map();
  for (const [name, limit] of slots) {
    const mesh = new InstancedMesh(geometry[name], batchMaterial, limit);
    mesh.name = 'Population instances · ' + name;
    mesh.instanceMatrix.setUsage(DynamicDrawUsage);
    mesh.setColorAt(0, new Color(0xffffff));
    mesh.instanceColor.setUsage(DynamicDrawUsage);
    mesh.count = 0;
    mesh.frustumCulled = false;
    batch.add(mesh);
    batches.set(name, { mesh, used: 0, colors: [], dirtyColor: false, range: {start: 0, count: 0} });
  }
  const geometryBytes = Object.values(geometry).reduce((total, piece) => total + geometrySize(piece), 0);
  const instanceBytes = [...batches.values()].reduce((total, { mesh }) =>
    total + mesh.instanceMatrix.array.byteLength + mesh.instanceColor.array.byteLength, 0);
  const frustum = new Frustum();
  const viewProjection = new Matrix4();
  const previousProjection = new Matrix4();
  const bound = new Sphere(new Vector3(), 1.16);
  let density = 'sparse';
  let technique = 'batched';
  let compositionRefinement = false;
  let dirty = true;
  let visibleCount = 0;
  let visibleRegional = 0;
  let perUpdateMs = 0;
  let lastTime;
  let lastQuality;

  function setDensity(value) {
    if (!Object.hasOwn(counts, value)) return false;
    if (density !== value) {
      density = value;
      dirty = true;
    }
    return true;
  }

  function setTechnique(value) {
    if (value !== 'batched' && value !== 'individual') return false;
    if (technique !== value) {
      group.remove(technique === 'batched' ? batch : individual);
      group.add(value === 'batched' ? batch : individual);
      technique = value;
      dirty = true;
    }
    return true;
  }

  function setCompositionRefinement(enabled) {
    if (compositionRefinement === enabled) return;
    compositionRefinement = enabled;
    dirty = true;
  }

  function update(time, camera, quality = 'review') {
    const started = performance.now();
    camera.updateMatrixWorld();
    viewProjection.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    if (!dirty && time === lastTime && quality === lastQuality && previousProjection.equals(viewProjection)) {
      perUpdateMs = 0;
      return;
    }
    dirty = false;
    previousProjection.copy(viewProjection);
    lastTime = time;
    lastQuality = quality;
    frustum.setFromProjectionMatrix(viewProjection);
    visibleCount = 0;
    visibleRegional = 0;
    const count = counts[density];
    const nearDistance = quality === 'low' ? 13 : 19;
    const farDistance = quality === 'low' ? 47 : 76;
    const poseRate = quality === 'low' ? 6 : 10;
    for (const bucket of batches.values()) bucket.used = 0;
    for (let index = 0; index < actors.length; index += 1) {
      const actor = actors[index];
      actor.root.visible = false;
      const { pose, track, site, regional } = actor;
      if (regional) {
        if (regional.rank >= regional.count * count / counts.medium
          || camera.position.x < track.min - farDistance || camera.position.x > track.max + farDistance
          || Math.abs(camera.position.z - track.center) > farDistance + track.radius) continue;
      } else if (index >= count) continue;
      if (track) {
        const offset = compositionRefinement && index === foregroundPorterIndex ? .5 : 0;
        setTrackPose(track, time, actor.progress + offset, pose);
      }
      else {
        [pose.x, pose.z] = site;
        pose.heading = pose.z > 0 ? Math.PI : 0;
      }
      pose.y = track?.deck ? deckHeight(pose.z) : groundY(pose.x, pose.z);
      bound.center.set(pose.x, pose.y + .86, pose.z);
      const distance = bound.center.distanceTo(camera.position);
      if (distance > farDistance || !frustum.intersectsSphere(bound)) continue;
      if (regional) visibleRegional += 1;
      else visibleCount += 1;
      actor.root.visible = true;
      actor.root.position.set(pose.x, pose.y, pose.z);
      actor.root.rotation.y = pose.heading;
      animate(actor, distance < nearDistance ? time : Math.floor(time * poseRate) / poseRate);
      if (track?.deck) settleDeckFeet(actor, deckHeight);
      if (technique !== 'batched') continue;
      actor.root.updateMatrixWorld(true);
      for (const part of actor.parts) {
        const bucket = batches.get(part.name);
        bucket.mesh.setMatrixAt(bucket.used, part.mesh.matrixWorld);
        // Each material is an immutable palette entry. Compare the compacted
        // slot, since the visible roster changes at frustum boundaries.
        const color = part.mesh.material.color;
        if (bucket.colors[bucket.used] !== color) {
          bucket.colors[bucket.used] = color;
          bucket.mesh.setColorAt(bucket.used, color);
          bucket.dirtyColor = true;
        }
        bucket.used += 1;
      }
    }
    if (technique === 'batched') {
      for (const bucket of batches.values()) {
        const { mesh, used, range } = bucket;
        mesh.count = used;
        if (!used) continue;
        // All active matrices are rewritten. The suffix is never drawn.
        mesh.instanceMatrix.clearUpdateRanges();
        range.count = used * 16;
        mesh.instanceMatrix.updateRanges.push(range);
        mesh.instanceMatrix.needsUpdate = true;
        if (bucket.dirtyColor) {
          mesh.instanceColor.needsUpdate = true;
          bucket.dirtyColor = false;
        }
      }
    }
    perUpdateMs = performance.now() - started;
  }

  function state() {
    const subjects = {};
    for (const { role, pose, track } of actors) {
      if (!subjects[role] && (role !== 'pedestrian' || !track.deck)) subjects[role] = { ...pose };
      if (subjects.pedestrian && subjects.vendor && subjects.porter) break;
    }
    return { density, technique, count: counts[density], visibleCount, perUpdateMs, geometryBytes, instanceBytes,
      batchCount: batches.size, subjects, visibleRegional,
      configuredRegional: regionalTracks.reduce((total, track) => total + Math.ceil(track.count * counts[density] / counts.medium), 0) };
  }

  return { group, setDensity, setTechnique, setCompositionRefinement, update, state };
}
