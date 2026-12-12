import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { Scene } from 'three';
import { PLAYER } from '../src/player-config.js';
import { createRiversideArchitecture } from '../src/worlds/qingming-riverside/architecture-prototype.js';
import {
  archMeshClearance, bridgeDimensions, createRainbowBridge, deckHeight,
} from '../src/worlds/qingming-riverside/bridge-prototype.js';
import { cityCrossing, cityGate, createCityReach } from '../src/worlds/qingming-riverside/handscroll-city.js';
import { createEastReach } from '../src/worlds/qingming-riverside/handscroll-east.js';
import {
  createHandscrollWalkingSurface, handscrollLimits, poolBounds, primaryRoads, questionSites, regionAt, regions,
  regionalTracks, riverReach, routePoints, routeStation, scaleAlternatives, timberBridge,
} from '../src/worlds/qingming-riverside/handscroll-layout.js';
import { coreHalfWidth, createHandscrollTerrain } from '../src/worlds/qingming-riverside/handscroll-terrain.js';
import { createWestReach } from '../src/worlds/qingming-riverside/handscroll-west.js';
import { createRiversideLandscape, groundY } from '../src/worlds/qingming-riverside/landscape-prototype.js';
import { prototypeBoatClearance, prototypeBoatPoses } from '../src/worlds/qingming-riverside/river-prototype.js';
import { cameraCandidates, recommendedPrototype } from '../src/worlds/qingming-riverside/visual-prototype.js';
import { createQingmingMarkerOptions } from '../src/worlds/qingming-riverside/walking-markers.js';
import { walkingBodyHeight } from '../src/worlds/qingming-riverside/walking-surfaces.js';

const outputDirectory = resolve(process.argv[2] ?? 'docs/evidence/phase-11b');
const round = (value) => Number(value.toFixed(4));
const distance = ([ax, az], [bx, bz]) => Math.hypot(bx - ax, bz - az);
const length = (points) => points.slice(1).reduce((sum, to, i) => sum + distance(points[i], to), 0);
const scene = new Scene();
const landscape = createRiversideLandscape(scene, { width: coreHalfWidth * 2 });
const architecture = createRiversideArchitecture();
const rainbow = createRainbowBridge(architecture.createMarketStalls);
const reaches = [createWestReach({ groundY }), createCityReach({ groundY }), createEastReach({ groundY })];
const terrain = createHandscrollTerrain();
const walking = createHandscrollWalkingSurface({ bridge: rainbow, landscape, architecture, reaches });
const footprints = [...landscape.footprints, ...architecture.footprints, ...rainbow.footprints,
  ...reaches.flatMap((reach) => reach.footprints)];
const roads = [
  ...primaryRoads.map((road) => ({ kind: 'primary', ...road })),
  ...reaches.flatMap((reach) => reach.roads).map((road) => ({ kind: 'optional', ...road })),
];
const anchors = createQingmingMarkerOptions(walking, questionSites).markerAnchors.map((anchor) => ({
  ...anchor,
  region: regionAt(anchor.x).id,
  nearestPlanRouteStationM: round(routeStation(anchor.x, anchor.z)),
  playerCanStand: walking.canStand(anchor.x, anchor.z, anchor.supportId),
}));
const water = [
  { id: 'main-river', minX: riverReach.minX, maxX: riverReach.maxX, minZ: -riverReach.halfWidth, maxZ: riverReach.halfWidth, surfaceY: 0 },
  { id: 'jinming-pool', ...poolBounds, surfaceY: 0 },
  { id: 'city-drainage', minX: cityCrossing.minX, maxX: cityCrossing.maxX, minZ: handscrollLimits.minZ, maxZ: cityCrossing.maxZ,
    note: 'Wet-colored drainage cut beneath the level stone crossing' },
];

function pointToSegment([x, z], [ax, az], [bx, bz]) {
  const dx = bx - ax, dz = bz - az;
  const mix = Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / (dx ** 2 + dz ** 2)));
  return Math.hypot(x - ax - mix * dx, z - az - mix * dz);
}

function distanceToRoad(point, road) {
  return Math.min(...road.points.slice(1).map((end, i) => pointToSegment(point, road.points[i], end)));
}

function solverTrace(points) {
  walking.clear();
  let [x, z] = points[0];
  const firstSupport = walking.supports.find(({ id }) => walking.canStand(x, z, id));
  if (!firstSupport) return { followed: false, firstBlockedPosition: [x, z], reason: 'no initial support' };
  walking.place(x, z, firstSupport.id);
  let previousY = walking.state(x, z).footY;
  let planDistance = 0, profileLength = 0, ascent = 0, descent = 0, maxGrade = 0;
  const samples = [];
  const supportRuns = [];
  let nextSample = 0;
  const record = () => {
    const { supportId, footY } = walking.state(x, z);
    const sample = { stationM: round(planDistance), position: [round(x), round(footY), round(z)], supportId };
    if (supportRuns.at(-1)?.supportId !== supportId) supportRuns.push(sample);
    if (planDistance >= nextSample) {
      samples.push(sample);
      nextSample = planDistance + 10;
    }
  };
  const result = (followed, failure = {}) => ({
    followed, length3dM: round(profileLength), planDistanceReachedM: round(planDistance),
    ascentM: round(ascent), descentM: round(descent), maximumSampleGrade: round(maxGrade),
    ...walking.state(x, z), supportRuns, samples, ...failure,
  });
  record();
  for (let segment = 1; segment < points.length; segment += 1) {
    const [startX, startZ] = points[segment - 1];
    const [endX, endZ] = points[segment];
    const count = Math.ceil(distance(points[segment - 1], points[segment]) / 0.09);
    for (let index = 1; index <= count; index += 1) {
      const intendedX = index === count ? endX : startX + (endX - startX) * index / count;
      const intendedZ = index === count ? endZ : startZ + (endZ - startZ) * index / count;
      const horizontal = Math.hypot(intendedX - x, intendedZ - z);
      const [nextX, eyeY, nextZ] = walking.move(x, z, intendedX - x, intendedZ - z);
      if (Math.hypot(nextX - intendedX, nextZ - intendedZ) > 1e-6) {
        return result(false, { firstBlockedPosition: [round(intendedX), round(intendedZ)], reason: walking.state(nextX, nextZ).lastRejection });
      }
      x = nextX;
      z = nextZ;
      const footY = eyeY - PLAYER.eyeHeight;
      const elevation = footY - previousY;
      profileLength += Math.hypot(horizontal, elevation);
      planDistance += horizontal;
      ascent += Math.max(0, elevation);
      descent += Math.max(0, -elevation);
      if (horizontal > 1e-8) maxGrade = Math.max(maxGrade, Math.abs(elevation) / horizontal);
      previousY = footY;
      record();
    }
  }
  nextSample = 0;
  if (samples.at(-1)?.stationM !== round(planDistance)) record();
  return result(true);
}

const primaryLength = length(routePoints);
const routes = roads.map((road) => {
  const forward = solverTrace(road.points);
  const reverse = solverTrace(road.points.toReversed());
  const adjacentRoads = roads.filter((other) => other.id !== road.id
    && (road.points.some((point) => distanceToRoad(point, other) < 0.08)
       || other.points.some((point) => distanceToRoad(point, road) < 0.08)));
  return {
    ...road, planLengthM: round(length(road.points)),
    adjacentRoadIds: adjacentRoads.map(({ id }) => id),
    centerlineSolverForward: forward, centerlineSolverReverse: reverse,
  };
});
const outbound = solverTrace(routePoints), returnTrip = solverTrace(routePoints.toReversed());
const cityLoop = routes.find(({ id }) => id === 'city-side-street-loop');
const loopReplacedDistance = Math.abs(routeStation(...cityLoop.points.at(-1)) - routeStation(...cityLoop.points[0]));
const canonicalPose = cameraCandidates[recommendedPrototype.camera];
const cameraStation = routeStation(canonicalPose.position[0], canonicalPose.position[2]);
const sprintSpeed = PLAYER.walkSpeed * PLAYER.sprintMultiplier;
const duration = (distanceM) => ({
  uninterruptedWalkSeconds: round(distanceM / PLAYER.walkSpeed),
  uninterruptedSprintSeconds: round(distanceM / sprintSpeed),
});
const supportInventory = walking.supports.map(({ id, minX, maxX, minZ, maxZ, heightAt }) => ({
  id, minX, maxX, minZ, maxZ,
  centerY: round(heightAt((minX + maxX) / 2, (minZ + maxZ) / 2)),
  cornerY: [[minX, minZ], [minX, maxZ], [maxX, minZ], [maxX, maxZ]].map(([x, z]) => round(heightAt(x, z))),
}));

const waterClearance = prototypeBoatClearance({ archSoffit: archMeshClearance });
const legacyLandmarks = [
  { id: 'rainbow-bridge', region: 'R2b', position: [0, bridgeDimensions.landingHeight, 0],
    size: [bridgeDimensions.halfWidth * 2, round(deckHeight(0) - bridgeDimensions.landingHeight), bridgeDimensions.halfLength * 2],
    yaw: 0, role: 'Accepted single-opening Rainbow Bridge; vertical dimension is walking deck rise',
    entries: [[0, deckHeight(bridgeDimensions.halfLength), bridgeDimensions.halfLength],
      [0, deckHeight(-bridgeDimensions.halfLength), -bridgeDimensions.halfLength]],
    deckCrownY: deckHeight(0), groundContact: 'Existing north and south bank approaches',
    passage: { aisleWidth: bridgeDimensions.aisleWidth, archOpeningWidth: bridgeDimensions.halfOpening * 2,
      centerSoffitY: archMeshClearance(0), minimumCalculatedCargoSoffitMarginM: waterClearance.arch },
    collision: 'Existing deck ramps, parapets, and market stall collision footprints', viewTarget: [0, 4, 0] },
  ...architecture.dockSupports.map(({ id, minX, maxX, minZ, maxZ, heightAt, bankId }) => ({
    id, region: 'R2b', position: [(minX + maxX) / 2, heightAt(), (minZ + maxZ) / 2],
    size: [maxX - minX, 0, maxZ - minZ], yaw: 0, role: 'Accepted quay extension (walkable surface envelope)',
    adjacent: [bankId], entries: [[(minX + maxX) / 2, heightAt(), Math.abs(minZ) < Math.abs(maxZ) ? maxZ : minZ]],
    groundContact: 'Deck over water; nominal ground contact uses the accepted dock elevation',
    collision: 'Bounded layered dock support and existing edge footprints',
  })),
  ...prototypeBoatPoses(recommendedPrototype.time).map(({ id, x, y, z, yaw }) => {
    const { halfLength, halfWidth, top, bottom } = waterClearance[id + 'Envelope'];
    return { id: 'rainbow-' + id, region: 'R2b', position: [x, y, z],
      size: [halfLength * 2, top - bottom, halfWidth * 2], yaw, waterlineToBottomM: bottom,
      role: 'Accepted vessel at the review reference time (position is the waterline pivot)',
      groundContact: 'Waterline pivot', collision: 'No walkable support', attitudeSampleTimeSeconds: recommendedPrototype.time };
  }),
];
const landmarkAssets = [...reaches.flatMap((reach) => reach.landmarks), ...legacyLandmarks]
  .map((landmark) => {
    const { position: [x, y, z], size, pivot, yaw, region } = landmark;
    const byWater = water.filter(({ minX, maxX, minZ, maxZ }) => x >= minX - 7 && x <= maxX + 7
      && z >= minZ - 7 && z <= maxZ + 7);
    const [width, height, lengthM] = size;
    const entrances = landmark.entries ?? (landmark.entrance ? [landmark.entrance] : []);
    const turn = yaw ?? 0;
    const cosine = Math.cos(turn), sine = Math.sin(turn);
    const localFootprints = footprints.filter((footprint) => {
      const dx = footprint.x - x, dz = footprint.z - z;
      const localX = cosine * dx - sine * dz, localZ = sine * dx + cosine * dz;
      return Math.abs(localX) <= width / 2 + .5 && Math.abs(localZ) <= lengthM / 2 + .5;
    });
    return {
      ...landmark,
      pivot: pivot ?? landmark.position,
      position: [round(x), round(y), round(z)],
      dimensionsM: { xWidth: round(width), yHeight: round(height), zLength: round(lengthM) },
      yawRadians: round(yaw ?? 0),
      groundContact: landmark.groundContact ?? 'Local authored base elevation',
      walkableEntrances: entrances,
      clearanceEnvelope: landmark.passage ?? null,
      adjacentRoadIds: roads.filter((road) => road.region === region && distanceToRoad([x, z], road) < 16).map(({ id }) => id),
      adjacentWaterIds: byWater.map(({ id }) => id),
      footprintIdsCenteredWithinEnvelope: [...new Set(localFootprints.map(({ id }) => id).filter(Boolean))],
      viewsProposed: {
        close: 'Review from the closest public approach shown on the layout.',
        middle: 'Check its silhouette and road or water edge relationship.',
        distant: landmark.viewTarget ?? 'Check recognition in the regional panorama.',
      },
    };
  })
  .sort((a, b) => regions.findIndex(({ id }) => id === a.region) - regions.findIndex(({ id }) => id === b.region));

function meshInventory(group) {
  let meshBatches = 0, triangles = 0;
  group.traverse((object) => {
    if (!object.isMesh) return;
    meshBatches += 1;
    const { geometry } = object;
    triangles += (geometry.index?.count ?? geometry.getAttribute('position').count) / 3 * (object.count ?? 1);
  });
  return { meshBatches, triangles };
}

const cells = [...terrain.cells, ...reaches.flatMap((reach) => reach.cells)].map(({ id, centerX, halfSpan, group }) => ({
  id, centerX, halfSpan: halfSpan ?? null, centerRegion: regionAt(centerX).id, ...meshInventory(group),
}));
let station = 0;
const regionInventory = regions.map((region, index) => {
  const road = routes[index];
  const start = station;
  station += length(road.points);
  return {
    ...region,
    nominalStationM: region.station,
    implementedPlanStationsM: [round(start), round(station)],
    implementedPlanLengthM: road.planLengthM,
    implementedCenterlineLength3dM: road.centerlineSolverForward.followed ? road.centerlineSolverForward.length3dM : null,
    ...duration(road.planLengthM),
    primaryRoadId: road.id,
    optionalRoadIds: routes.filter(({ kind, region: regionId }) => kind === 'optional' && regionId === region.id).map(({ id }) => id),
    questionIds: anchors.filter(({ region: regionId }) => regionId === region.id).map(({ id }) => id),
    landmarkIds: landmarkAssets.filter(({ region: regionId }) => regionId === region.id).map(({ id }) => id),
    supportIds: supportInventory.filter(({ minX, maxX }) => minX < region.maxX && maxX > region.minX).map(({ id }) => id),
    cells: cells.filter(({ centerRegion }) => centerRegion === region.id),
    localPopulationTracks: regionalTracks.filter(({ region: regionId }) => regionId === region.id),
  };
});

const frame = { scale: 1.82, left: 64, top: 119 };
const xPixel = (x) => round(frame.left + (x - riverReach.minX) * frame.scale);
const zPixel = (z) => round(frame.top + (z - handscrollLimits.minZ) * frame.scale);
const escape = (text) => String(text).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');
const regionColors = ['#e7e8d6', '#ede3cd', '#ebd7bd', '#eee2d2', '#e3e5d8', '#e2e8d8'];
const rect = ({ minX, maxX, minZ, maxZ }, attrs) =>
  '<rect x="' + xPixel(minX) + '" y="' + zPixel(minZ) + '" width="' + round((maxX - minX) * frame.scale)
  + '" height="' + round((maxZ - minZ) * frame.scale) + '" ' + attrs + '/>';
const label = (x, z, value, attrs) =>
  '<text x="' + xPixel(x) + '" y="' + zPixel(z) + '" ' + attrs + '>' + escape(value) + '</text>';
const circle = (x, z, r, attrs, title) =>
  '<circle cx="' + xPixel(x) + '" cy="' + zPixel(z) + '" r="' + r + '" ' + attrs + '><title>' + escape(title) + '</title></circle>';
const polyline = (points, attrs) =>
  '<polyline points="' + points.map(([x, z]) => xPixel(x) + ',' + zPixel(z)).join(' ') + '" ' + attrs + '/>';

function layoutDiagram() {
  const plotMinZ = handscrollLimits.minZ;
  const plotMaxZ = handscrollLimits.maxZ;
  const shapes = [
    '<rect width="1504" height="451" fill="#faf8f1"/>',
    '<text x="64" y="37" font-size="26" font-weight="bold">Qingming handscroll greybox</text>',
    '<text x="64" y="61" font-size="13" fill="#485c52">Implemented plan coordinates · equal X/Z scale · metres</text>',
  ];
  const shortNames = ['Rural landscape', 'Settlement and docks', 'Rainbow Bridge market', 'City and commerce',
    'Working waterfront', 'Pool and gardens'];
  for (const [index, region] of regionInventory.entries()) {
    const center = (region.minX + region.maxX) / 2;
    shapes.push(rect({ minX: region.minX, maxX: region.maxX, minZ: plotMinZ, maxZ: plotMaxZ }, 'fill="' + regionColors[index] + '"'));
    shapes.push(label(center, -63, region.id + ' · ' + shortNames[index], 'text-anchor="middle" font-size="12" font-weight="bold"'));
    shapes.push(label(center, -56, region.implementedPlanLengthM.toFixed(1) + ' m', 'text-anchor="middle" font-size="10" fill="#495d52"'));
  }
  for (let x = -250; x <= 475; x += 25) {
    shapes.push(polyline([[x, plotMinZ], [x, plotMaxZ]], 'stroke="#3d5145" stroke-opacity=".11" stroke-width=".65"'));
    if (x % 50 === 0) shapes.push(label(x, 78, x, 'font-size="10" text-anchor="middle" fill="#495d52"'));
  }
  for (const { minX } of regions.slice(1)) {
    shapes.push(polyline([[minX, plotMinZ], [minX, plotMaxZ]], 'stroke="#4d6759" stroke-opacity=".44" stroke-dasharray="4 4"'));
  }
  for (const body of water) shapes.push(rect(body, 'fill="#91b5ae" stroke="#709c96"'));
  shapes.push(label(-142, 1, 'MAIN RIVER', 'text-anchor="middle" font-size="10" font-weight="bold" fill="#385a54"'));
  shapes.push(label(435, 61, 'JINMING POOL', 'text-anchor="middle" font-size="10" font-weight="bold" fill="#385a54"'));
  for (const landmark of landmarkAssets) {
    const { id, role, position: [x, , z], size: [width, , depth], yaw = 0 } = landmark;
    shapes.push('<g transform="rotate(' + round(-yaw * 180 / Math.PI) + ' ' + xPixel(x) + ' ' + zPixel(z)
      + ')"><title>' + escape(id + ' — ' + role) + '</title>'
      + rect({ minX: x - width / 2, maxX: x + width / 2, minZ: z - depth / 2, maxZ: z + depth / 2 },
        'fill="#815e50" fill-opacity=".29" stroke="#765a4c" stroke-opacity=".68" stroke-width=".7"') + '</g>');
  }
  for (const road of routes.filter(({ kind }) => kind === 'optional')) {
    shapes.push(polyline(road.points, 'fill="none" stroke="#525f78" stroke-width="1.8" stroke-dasharray="3 2" stroke-linejoin="round"'));
  }
  shapes.push(polyline(routePoints, 'fill="none" stroke="#faf8ed" stroke-width="5.3" stroke-linecap="round" stroke-linejoin="round"'));
  shapes.push(polyline(routePoints, 'fill="none" stroke="#9a4e33" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"'));
  for (const [x, z, name] of [
    [-211, 65, 'Rural crossing'], [-111, 43, 'Settlement quay'], [11, 48, 'Rainbow Bridge'],
    [111, -42, 'City wall'], [109, -9, 'City gate'], [186, -43, 'Side street'],
    [317, -2, 'Wooden bridge'], [340, 38, 'Songzhu Hall'], [383, 46, 'Garden entrance'],
  ]) {
    shapes.push(label(x, z, name, 'text-anchor="middle" font-size="9" fill="#483c33" paint-order="stroke" stroke="#faf8f1" stroke-opacity=".85" stroke-width="2.1"'));
  }
  const [cameraX, , cameraZ] = canonicalPose.position;
  shapes.push(circle(cameraX, cameraZ, 4.6, 'fill="#173d3b" stroke="#f6fbef" stroke-width="1.3"', 'C2 canonical painting camera'));
  shapes.push(label(cameraX - 11, cameraZ + 12, 'C2', 'font-size="10" font-weight="bold"'));
  for (const { id, x, z, supportId } of anchors) {
    shapes.push(circle(x, z, 3.9, 'fill="#f5e9bc" stroke="#465835" stroke-width="1.4"', id + ' on ' + supportId));
    shapes.push(label(x + 3, z + (id === 'Q01' ? -6 : 10), id, 'font-size="10" font-weight="bold" paint-order="stroke" stroke="#faf8f1" stroke-width="1.7"'));
  }
  shapes.push(polyline([[-250, 98], [-200, 98]], 'stroke="#3c4e43" stroke-width="2"'));
  shapes.push(polyline([[-250, 95], [-250, 101]], 'stroke="#3c4e43" stroke-width="1.2"'));
  shapes.push(polyline([[-200, 95], [-200, 101]], 'stroke="#3c4e43" stroke-width="1.2"'));
  shapes.push(label(-225, 108, '50 m', 'text-anchor="middle" font-size="10"'));
  shapes.push(polyline([[-152, 98], [-133, 98]], 'stroke="#9a4e33" stroke-width="2.6"'));
  shapes.push(label(-129, 100, 'Primary route', 'font-size="11"'));
  shapes.push(polyline([[-60, 98], [-42, 98]], 'stroke="#525f78" stroke-width="1.8" stroke-dasharray="3 2"'));
  shapes.push(label(-38, 100, 'Optional route', 'font-size="11"'));
  shapes.push(rect({ minX: 34, maxX: 47, minZ: 96, maxZ: 100 }, 'fill="#815e50" fill-opacity=".45" stroke="#765a4c"'));
  shapes.push(label(51, 100, 'Asset envelope', 'font-size="11"'));
  shapes.push(circle(142, 98, 4.6, 'fill="#173d3b"', 'Camera legend symbol'));
  shapes.push(label(148, 100, 'Canonical camera', 'font-size="11"'));
  shapes.push(circle(247, 98, 3.9, 'fill="#f5e9bc" stroke="#465835" stroke-width="1.4"', 'Question legend symbol'));
  shapes.push(label(253, 100, 'Temporary question', 'font-size="11"'));
  shapes.push(label(370, 100, 'X increases east  ·  +Z down', 'font-size="11"'));
  shapes.push('<text x="64" y="431" font-size="11" fill="#53665a">Analytical plan from runtime data. Browser-measured paths are in the separate traversal evidence.</text>');
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1504 451" role="img" aria-labelledby="title">'
    + '<title id="title">Qingming handscroll greybox world layout</title><g font-family="system-ui,sans-serif" fill="#23372e">\n'
    + shapes.join('\n') + '\n</g></svg>\n';
}

const common = { phase: '11B', units: 'metres', source: 'Live Qingming runtime modules, without browser rendering' };
const files = {
  'world-layout.json': {
    ...common, coordinateSystem: 'X follows the scroll reading direction; Y up; positive Z toward the near bank',
    reviewBounds: handscrollLimits, water, regions: regionInventory.map(({ id, name, minX, maxX, nominalStationM }) =>
      ({ id, name, minX, maxX, nominalStationM })),
    roadIds: roads.map(({ id }) => id), majorCrossings: {
      rainbow: bridgeDimensions, timber: timberBridge, cityShortCrossing: cityCrossing, cityGate,
    },
    canonicalCamera: { id: recommendedPrototype.camera, ...canonicalPose, fov: recommendedPrototype.fov,
      nearestPlanRouteStationM: round(cameraStation) },
    temporaryQuestions: anchors, supports: supportInventory, transitions: walking.transitions,
  },
  'region-inventory.json': {
    ...common, countsNote: 'Cell triangle counts are raw geometry and instance counts; they are not rendered frame measurements.',
    populationNote: 'Track counts are the authored regional targets. R2b uses the accepted population implementation.',
    sharedBridgeGeometry: meshInventory(rainbow.group), regions: regionInventory,
  },
  'road-network.json': {
    ...common, traceMethod: 'Centered polyline followed with the production layered solver in steps of at most 0.09 m; these are geometric checks. Browser traversal evidence is separate.',
    bounds: handscrollLimits, scaleCandidates: scaleAlternatives.map((nominalM) => ({ nominalM, ...duration(nominalM) })),
    primaryPlanLengthM: round(primaryLength), continuousCenterlineForward: outbound, continuousCenterlineReverse: returnTrip,
    nominalToImplementedNote: 'Station plans remain 840 m nominal. Calculated travel times assume continuous maximum horizontal speed and exclude observation stops. Road widths are authored path widths.',
    times: { walkMps: PLAYER.walkSpeed, sprintMps: round(sprintSpeed), endpointToEndpoint: duration(primaryLength),
      canonicalProjectionToWest: duration(cameraStation), canonicalProjectionToEast: duration(primaryLength - cameraStation) },
    citySideStreetDetour: { routeId: cityLoop.id, detourM: cityLoop.planLengthM, replacedPrimaryM: round(loopReplacedDistance),
      extraDistanceM: round(cityLoop.planLengthM - loopReplacedDistance), ...duration(cityLoop.planLengthM - loopReplacedDistance) },
    walkingBody: { radiusM: PLAYER.radius, heightM: walkingBodyHeight, maxGrade: PLAYER.maxGrade, maxStepM: PLAYER.maxStep },
    roads: routes,
  },
  'hero-asset-envelopes.json': {
    ...common, status: 'Greybox envelopes for spatial review; construction dimensions and views are provisional',
    basis: 'Authored pivots and dimensions before yaw. Empty entrances mean no public walk-through is specified. Water adjacency uses a 7 m planar margin. Footprint IDs indicate centers inside or within half a metre of an envelope; they can also describe neighboring assets.',
    assets: landmarkAssets.map(({ collision, walkableEntrances, ...asset }) => ({
      ...asset, walkableEntrances,
      collision: collision ?? (walkableEntrances.length ? 'Review documented walking approach and adjacent support/footprints'
        : 'No designated through-route; local footprints or neighboring support bounds govern access'),
    })),
  },
  'temporary-question-anchors.json': {
    ...common, status: 'Temporary Phase 11B exercise anchors', markerMotif: 'Auspicious Clouds and Ruyi Motifs',
    coursework: 'IDs only; text and submission settings are supplied through the shared coursework contract.',
    anchors,
  },
};
await mkdir(outputDirectory, { recursive: true });
await Promise.all([
  ...Object.entries(files).map(([name, data]) => writeFile(resolve(outputDirectory, name), JSON.stringify(data, null, 2) + '\n')),
  writeFile(resolve(outputDirectory, 'world-layout.svg'), layoutDiagram()),
]);
console.log(JSON.stringify({
  outputDirectory, primaryPlanLengthM: round(primaryLength), outbound: outbound.followed, return: returnTrip.followed,
  roads: routes.map(({ id, centerlineSolverForward: forward, centerlineSolverReverse: reverse }) =>
    ({ id, forward: forward.followed || forward.firstBlockedPosition, reverse: reverse.followed || reverse.firstBlockedPosition })),
}, null, 2));
