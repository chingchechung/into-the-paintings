import {
  BoxGeometry, BufferGeometry, Color, CylinderGeometry, DoubleSide, Float32BufferAttribute, Group,
  Matrix4, Mesh, MeshLambertMaterial, PerspectiveCamera, Plane, PlaneGeometry, ShaderMaterial,
  SphereGeometry, UniformsLib, UniformsUtils, Vector3, Vector4, WebGLRenderTarget,
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { archClearance, bridgeDimensions } from './bridge-prototype.js';

const waterWidth = 2 * bridgeDimensions.waterHalfWidth;
const reflectionLayer = 2;
const reflectionWidth = 640;
const waterAppearance = {
  L1: { water: 0x858e75, shallow: 0x9a9d78, highlight: 0xd3c9a4 },
  L2: { water: 0x668880, shallow: 0x859979, highlight: 0xc0d2b1 },
};
const boatAppearance = {
  L1: { planking: 0x99754d, inside: 0x987b53, edge: 0x615740, timber: 0x715a3e, canvas: 0xb09862,
    fabric: 0x6f8481, cargo: 0xb28a54, bundles: 0xa59b81, crew: 0x426467, skin: 0xc18d6a },
  L2: { planking: 0x99643a, inside: 0xae8655, edge: 0x544b37, timber: 0x715033, canvas: 0xc2a66a,
    fabric: 0x56848a, cargo: 0xb68542, bundles: 0xa8a188, crew: 0x356b75, skin: 0xc98d66 },
};

const vertexShader = /* glsl */ `
  uniform mat4 reflectedViewProjection;
  varying vec2 riverPosition;
  varying vec4 reflectionPosition;
  #include <fog_pars_vertex>
  void main() {
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    vec4 mvPosition = viewMatrix * worldPosition;
    riverPosition = worldPosition.xz;
    reflectionPosition = reflectedViewProjection * worldPosition;
    gl_Position = projectionMatrix * mvPosition;
    #include <fog_vertex>
  }
`;

const fragmentShader = /* glsl */ `
  uniform vec3 waterColor;
  uniform vec3 shallowColor;
  uniform vec3 highlightColor;
  uniform float seconds;
  uniform float reflected;
  uniform float lowQuality;
  uniform float expanded;
  uniform float pool;
  uniform vec4 basin;
  uniform float reflectionFocus;
  uniform sampler2D reflectedScene;
  uniform vec4 cargo;
  uniform vec4 skiff;
  varying vec2 riverPosition;
  varying vec4 reflectionPosition;
  #include <fog_pars_fragment>

  float wake(vec4 source, float start, float size, float power) {
    vec2 offset = riverPosition - source.xy;
    float trail = -dot(offset, source.zw) - start;
    float across = abs(dot(offset, vec2(-source.w, source.z)));
    float ribbon = 1.0 - smoothstep(0.10, 0.44 + max(0.0, trail) * 0.025, abs(across - (0.48 + max(0.0, trail) * 0.18)));
    float taper = smoothstep(-0.35, 1.5, trail) * (1.0 - smoothstep(0.3 * size, size, trail));
    return clamp(ribbon, 0.0, 1.0) * taper * power * (0.74 + 0.26 * sin(trail * 2.1 - seconds * 2.0));
  }

  void main() {
    vec2 p = riverPosition - vec2(seconds * mix(0.36, 0.10, pool), 0.0);
    float bank = max(0.0, 13.0 - abs(riverPosition.y));
    if (pool > 0.0) {
      vec2 edge = min(riverPosition - basin.xz, basin.yw - riverPosition);
      bank = max(0.0, min(edge.x, edge.y));
    }
    float shoal = 1.0 - smoothstep(0.0, 3.6, bank);
    float contact = 1.0 - smoothstep(0.01, 0.32, bank);
    float bridgeContact = (1.0 - smoothstep(3.2, 7.0, abs(riverPosition.x)))
      * (0.22 + 0.78 * smoothstep(6.6, 11.5, abs(riverPosition.y)));
    vec3 color = mix(waterColor, shallowColor, shoal * 0.68) * (1.0 - contact * 0.17 - bridgeContact * 0.22);

    vec3 viewRay = cameraPosition - vec3(riverPosition.x, 0.0, riverPosition.y);
    float distanceToEye = length(viewRay);
    float detail = 1.0 - smoothstep(11.0, 58.0, distanceToEye);
    float grazing = 1.0 - clamp(abs(viewRay.y) / max(distanceToEye, 0.01), 0.0, 1.0);
    float broad = sin(0.30 * p.x + 1.75 * p.y + 0.69 * sin(0.26 * p.x - 0.53 * p.y));
    float fine = sin(4.25 * p.y + 0.23 * p.x + 0.71 * sin(0.58 * p.x - 0.86 * p.y)
      + 0.31 * cos(0.43 * p.x + 1.64 * p.y));
    float broken = 0.55 + 0.45 * sin(1.18 * p.x + 0.33 * p.y + 0.41 * broad);
    float ink = smoothstep(0.09, 0.98, broad) * 0.052
      + smoothstep(0.39, 0.98, fine) * broken * detail * 0.075 * (1.0 - lowQuality);
    float glint = smoothstep(0.25, 0.96, grazing) * 0.025;
    color = mix(color, highlightColor, ink + glint);

    if (reflected > 0.0 && reflectionPosition.w > 0.0) {
      vec2 sampleUV = 0.5 + 0.5 * reflectionPosition.xy / reflectionPosition.w;
      sampleUV += vec2(fine * 0.0028, broad * 0.0033) * (0.65 + 0.35 * detail);
      vec2 distanceToEdge = min(sampleUV, 1.0 - sampleUV);
      float border = smoothstep(0.006, 0.043, min(distanceToEdge.x, distanceToEdge.y));
      float reach = 1.0 - smoothstep(34.0, 67.0, abs(riverPosition.x));
      if (expanded > 0.0) {
        float localReach = 1.0 - smoothstep(42.0, 97.0, abs(riverPosition.x - cameraPosition.x));
        reach = mix(localReach, reach, reflectionFocus);
      }
      vec4 sampleColor = texture2D(reflectedScene, clamp(sampleUV, 0.0, 1.0));
      color = mix(color, sampleColor.rgb * vec3(0.91, 0.94, 0.88),
        sampleColor.a * border * reach * (0.15 + 0.30 * grazing * grazing) * (1.0 - 0.68 * contact));
    }

    float wakeEdge = smoothstep(0.25, 1.15, bank);
    float cargoWake = wake(cargo, 6.6, mix(12.0, 6.0, lowQuality), 0.28);
    vec2 skiffOffset = riverPosition - skiff.xy;
    float skiffWake = (1.0 - smoothstep(0.04, 0.23, abs(length(skiffOffset * vec2(0.57, 1.0)) - 1.58)))
      * 0.11 * (1.0 - lowQuality);
    color = mix(color, highlightColor, (1.0 - pool) * clamp((cargoWake + skiffWake) * wakeEdge, 0.0, 0.48));
    gl_FragColor = vec4(color, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    #include <fog_fragment>
  }
`;

const turnRadius = 3.15;
const reachEnd = 64;
const cargoSpeed = 0.96;
const cargoStartX = -14.6;
const skiffX = 27;
const skiffZ = -9;
const fullRouteLength = 4 * reachEnd + 2 * Math.PI * turnRadius;
const cargoEnvelope = Object.freeze({ halfLength: 7.48, halfWidth: 2.61, top: 3.03, bottom: -0.53 });
const skiffEnvelope = Object.freeze({ halfLength: 3.55, halfWidth: 1.58, top: 2.23, bottom: -0.42 });
const cargoMotion = { bob: 0.037, roll: 0.018, pitch: 0.012 };
const skiffMotion = { bob: 0.032, roll: 0.028, pitch: 0.013 };

export function prototypeBoatPoses(time) {
  const leg = 2 * reachEnd;
  const turn = Math.PI * turnRadius;
  const distance = time * cargoSpeed + reachEnd + cargoStartX;
  const phase = ((distance % fullRouteLength) + fullRouteLength) % fullRouteLength;
  let x, z, angle;
  if (phase < leg) {
    x = -reachEnd + phase;
    z = turnRadius;
    angle = 0;
  } else if (phase < leg + turn) {
    const offset = (phase - leg) / turnRadius;
    x = reachEnd + turnRadius * Math.sin(offset);
    z = turnRadius * Math.cos(offset);
    angle = -offset;
  } else if (phase < 2 * leg + turn) {
    x = reachEnd - (phase - leg - turn);
    z = -turnRadius;
    angle = Math.PI;
  } else {
    const offset = (phase - 2 * leg - turn) / turnRadius;
    x = -reachEnd - turnRadius * Math.sin(offset);
    z = -turnRadius * Math.cos(offset);
    angle = Math.PI - offset;
  }
  return [
    { id: 'cargo', x, y: cargoMotion.bob * Math.sin(1.13 * time), z, yaw: -angle,
      roll: cargoMotion.roll * Math.sin(0.86 * time), pitch: cargoMotion.pitch * Math.sin(1.28 * time + 0.24),
      headingX: Math.cos(angle), headingZ: Math.sin(angle), speed: cargoSpeed },
    { id: 'skiff', x: skiffX, y: skiffMotion.bob * Math.sin(1.31 * time + 1.2), z: skiffZ, yaw: 0.19,
      roll: skiffMotion.roll * Math.sin(0.97 * time + 0.4), pitch: skiffMotion.pitch * Math.sin(1.42 * time + 0.78),
      headingX: Math.cos(0.19), headingZ: -Math.sin(0.19), speed: 0 },
  ];
}

export function prototypeBoatClearance({
  bankEdge = bridgeDimensions.waterHalfWidth, endX = 110, archSoffit = archClearance,
} = {}) {
  const cargoTiltMargin = (cargoEnvelope.halfLength + cargoEnvelope.halfWidth + cargoEnvelope.top)
    * (cargoMotion.roll + cargoMotion.pitch);
  const cargoHeight = cargoEnvelope.top + cargoTiltMargin + cargoMotion.bob;
  const crossingHalfWidth = turnRadius + cargoEnvelope.halfWidth + cargoTiltMargin;
  const cargoTurnRadius = Math.hypot(cargoEnvelope.halfLength, cargoEnvelope.halfWidth) + cargoTiltMargin;
  const skiffTiltMargin = (skiffEnvelope.halfLength + skiffEnvelope.halfWidth + skiffEnvelope.top)
    * (skiffMotion.roll + skiffMotion.pitch);
  const skiffHalfWidth = Math.cos(0.19) * skiffEnvelope.halfWidth
    + Math.sin(0.19) * skiffEnvelope.halfLength + skiffTiltMargin;
  return {
    arch: archSoffit(crossingHalfWidth) - cargoHeight,
    cargoBank: bankEdge - Math.max(crossingHalfWidth, cargoTurnRadius + turnRadius),
    skiffBank: bankEdge - (Math.abs(skiffZ) + skiffHalfWidth),
    vessels: Math.abs(skiffZ) - skiffHalfWidth - crossingHalfWidth,
    endBank: endX - reachEnd - turnRadius - cargoTurnRadius,
    turnOuterX: reachEnd + turnRadius + cargoTurnRadius,
    bridgeCrossingOuterZ: crossingHalfWidth, bridgeCrossingTopY: cargoHeight,
    cargoEnvelope, skiffEnvelope,
  };
}

function stripGeometry(vertices, indices) {
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(vertices, 3));
  geometry.setAttribute('uv', new Float32BufferAttribute(new Float32Array(vertices.length * 2 / 3), 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

function hullStations(length, beam, scale) {
  return Array.from({ length: 17 }, (_, i) => {
    const t = (i - 8) / 8;
    return {
      x: length * t / 2,
      y: (0.47 + 0.43 * Math.abs(t) ** 3 + 0.12 * Math.max(0, t) ** 2) * scale,
      z: beam * (0.065 + 0.935 * Math.max(0, 1 - Math.abs(t) ** 2.2) ** 0.56) / 2,
    };
  });
}

function sides(stations, bottom, lowerFlare, upper, upperFlare) {
  const vertices = [];
  const indices = [];
  for (const side of [-1, 1]) {
    const start = vertices.length / 3;
    for (const p of stations) vertices.push(p.x, p.y + bottom, p.z * side * lowerFlare, p.x, p.y + upper, p.z * side * upperFlare);
    for (let i = start; i < start + 2 * (stations.length - 1); i += 2) {
      if (side < 0) indices.push(i, i + 1, i + 2, i + 2, i + 1, i + 3);
      else indices.push(i, i + 2, i + 1, i + 2, i + 3, i + 1);
    }
  }
  return stripGeometry(vertices, indices);
}

function deck(stations, offset) {
  const vertices = [];
  const indices = [];
  for (const p of stations) vertices.push(p.x, p.y + offset, -p.z * 0.97, p.x, p.y + offset, p.z * 0.97);
  for (let i = 0; i < 2 * (stations.length - 1); i += 2) indices.push(i, i + 1, i + 2, i + 1, i + 3, i + 2);
  return stripGeometry(vertices, indices);
}

function canopy(x0, x1, y, halfWidth, rise) {
  const vertices = [];
  const indices = [];
  const count = 10;
  for (let i = 0; i <= count; i += 1) {
    const angle = Math.PI * i / count;
    vertices.push(x0, y + rise * Math.sin(angle), halfWidth * Math.cos(angle),
      x1, y + rise * Math.sin(angle), halfWidth * Math.cos(angle));
    if (i < count) {
      const j = i * 2;
      indices.push(j, j + 1, j + 2, j + 1, j + 3, j + 2);
    }
  }
  return stripGeometry(vertices, indices);
}

const beamAxis = new Vector3(0, 1, 0);

function beam(a, b, radius) {
  const start = new Vector3(...a);
  const end = new Vector3(...b);
  const delta = end.clone().sub(start);
  const mesh = new Mesh();
  mesh.position.copy(start).lerp(end, 0.5);
  mesh.quaternion.setFromUnitVectors(beamAxis, delta.clone().normalize());
  mesh.updateMatrix();
  return new CylinderGeometry(radius, radius * 0.94, delta.length(), 5).applyMatrix4(mesh.matrix);
}

function crew(add, x, y, z, heading) {
  add('crew', new CylinderGeometry(0.16, 0.24, 0.64, 7).rotateZ(-0.12 * heading).translate(x, y + 0.85, z));
  add('timber', new CylinderGeometry(0.081, 0.077, 0.49, 6).translate(x - 0.086, y + 0.24, z + 0.075));
  add('timber', new CylinderGeometry(0.081, 0.077, 0.49, 6).translate(x + 0.090, y + 0.24, z - 0.070));
  add('skin', new SphereGeometry(0.115, 8, 5).translate(x + heading * 0.04, y + 1.27, z));
  add('canvas', new CylinderGeometry(0.055, 0.205, 0.105, 9).translate(x + heading * 0.04, y + 1.40, z));
  add('crew', beam([x - 0.12, y + 1.04, z], [x + 0.23 * heading, y + 0.99, z + 0.32], 0.065));
  add('crew', beam([x + 0.08, y + 1.06, z - 0.11], [x + 0.30 * heading, y + 0.99, z + 0.16], 0.064));
}

function createBoat(materials, large) {
  const group = new Group();
  group.name = large ? 'Low cargo boat with lowered rig' : 'Covered skiff on the far side';
  const pieces = new Map();
  const add = (slot, geometry) => {
    if (!pieces.has(slot)) pieces.set(slot, []);
    pieces.get(slot).push(geometry);
  };
  const box = (slot, x, y, z, w, h, d) => add(slot, new BoxGeometry(w, h, d).translate(x, y, z));
  const rail = (slot, a, b, radius) => add(slot, beam(a, b, radius));
  const scale = large ? 1 : .75;
  const stations = hullStations(large ? 13.8 : 6.3, large ? 3.85 : 2.12, scale);
  add('planking', sides(stations, -0.92 * scale, 0.49, 0, 1));
  add('inside', deck(stations, -0.055));
  add('edge', sides(stations, -0.146 * scale, 0.965, -0.095 * scale, 0.998));
  add('timber', sides(stations, -0.355 * scale, 0.811, -0.313 * scale, 0.836));
  for (const side of [-1, 1]) {
    for (let i = 1; i < stations.length - 1; i += 1) {
      const a = stations[i], b = stations[i + 1];
      rail('edge', [a.x, a.y + .035, a.z * side], [b.x, b.y + .035, b.z * side], .048);
      if (large && i >= 2 && i <= 13) {
        if (i % 2 === 0) rail('timber', [a.x, a.y, a.z * side * .85], [a.x, a.y + .51, a.z * side * .85], .049);
        rail('timber', [a.x, a.y + .49, a.z * side * .85], [b.x, b.y + .49, b.z * side * .85], .033);
      }
    }
  }
  const shelters = large
    ? [[-5.5, -2.4, 1.29, 1.34, .49], [2.56, 5.68, 1.33, 1.28, .53]]
    : [[-.98, 1.78, .96, .95, .46]];
  for (const [x0, x1, top, width, rise] of shelters) {
    add('canvas', canopy(x0, x1, top, width, rise));
    for (const z of [-width, width]) {
      for (const x of [x0 + .13, x1 - .13]) rail('timber', [x, .44, z], [x, top, z], .052);
      rail('edge', [x0, top, z], [x1, top, z], .034);
    }
    for (const x of [x0 + .04, (x0 + x1) / 2, x1 - .04]) {
      for (let i = 0; i < 9; i += 1) {
        const a = i * Math.PI / 9, b = (i + 1) * Math.PI / 9;
        rail('timber', [x, top + .024 + rise * Math.sin(a), width * Math.cos(a)],
          [x, top + .024 + rise * Math.sin(b), width * Math.cos(b)], .020);
      }
    }
  }
  const back = shelters[0];
  for (const z of [-.64, -.23, .24, .64]) {
    box('fabric', back[0] + .025, back[2] - .25, z, .046, .42, .31);
  }
  if (large) {
    for (const x of [-1.5, -.66, .18, 1.02]) {
      for (const z of [-.72, 0, .72]) {
        box('cargo', x, .74, z, .74, .45, .64);
        box('timber', x, .975, z, .045, .029, .66);
      }
    }
    for (const z of [-.36, .35]) box('bundles', -.27, 1.18, z, 1.36, .42, .61);
    for (const z of [-.63, .63]) {
      rail('timber', [-2.1, .47, z], [1.62, 1.48, z * .30], .026);
      rail('timber', [1.62, 1.48, z * .30], [2.2, .49, z], .026);
    }
    rail('timber', [-.2, .49, 0], [-.54, 2.79, .04], .083);
    rail('timber', [-5.67, 1.39, -.19], [4.19, 2.16, .29], .050);
    for (const end of [[-4.95, 1.18, -1.12], [4.09, 1.24, 1.20], [2.44, .79, -1.48]]) {
      rail('edge', [-.54, 2.79, .04], end, .016);
    }
    crew(add, 5.32, .67, .39, 1);
    crew(add, -4.16, .56, 1.26, -1);
    crew(add, 1.77, .48, -1.28, 1);
  } else {
    box('cargo', .20, .570, -.35, .54, .41, .40);
    crew(add, -1.96, .43, .19, -1);
  }
  for (const [slot, geometries] of pieces) {
    const combined = mergeGeometries(geometries);
    for (const geometry of geometries) geometry.dispose();
    group.add(new Mesh(combined, materials[slot]));
  }
  const oars = new Group();
  const data = large ? [[5.24, 1.44, .75, 1], [-3.84, 1.40, 1.55, 1], [1.82, 1.30, -1.54, -1]]
    : [[-1.82, .98, .39, 1]];
  for (const [x, y, z, side] of data) {
    const pivot = new Group();
    pivot.position.set(x, y, z);
    pivot.add(new Mesh(beam([-.37, .25, -.26 * side], [.91, -.94, .69 * side], .033), materials.timber));
    pivot.add(new Mesh(beam([.88, -.92, .67 * side], [1.16, -1.12, .83 * side], .077), materials.edge));
    oars.add(pivot);
  }
  group.add(oars);
  group.traverse((object) => object.layers.enable(reflectionLayer));
  return { group, oars };
}

// Each flat water rectangle forms a cone with the mirrored eye. Expand its
// four side planes by the shader's maximum UV warp and a filter/roundoff
// margin. This bounds all possible texture reads, including near the banks.
export function createWaterReceivers(reach, pool) {
  const river = {minX: reach?.minX ?? -110, maxX: reach?.maxX ?? 110,
    minZ: -waterWidth/2, maxZ: waterWidth/2};
  const volumes = (pool ? [river, pool] : [river]).map(bounds => ({
    bounds, planes: Array.from({length: 4}, () => new Plane()),
  }));
  const forward = new Vector3(), corner = new Vector3();
  let valid = false;
  function update(camera, width, height) {
    const eye = camera.position, h = -eye.y, m = camera.projectionMatrix.elements;
    valid = camera.isPerspectiveCamera && h > .16 && width > 0 && height > 0 &&
      m[0] > 0 && m[5] > 0 && m[1] === 0 && m[4] === 0 && m[11] === -1;
    if (!valid) return;
    forward.setFromMatrixColumn(camera.matrixWorld, 2).negate();
    // An NDC displacement at positive view depth d moves a ray by at
    // most pad*d. The oblique near plane changes neither XY nor W.
    const pad = (.006 + 4/width)/m[0] + (.007 + 4/height)/m[5] + .003;
    for (const {bounds, planes} of volumes) {
      planes[0].normal.set(h, eye.x-bounds.minX, 0);
      planes[1].normal.set(-h, bounds.maxX-eye.x, 0);
      planes[2].normal.set(0, eye.z-bounds.minZ, h);
      planes[3].normal.set(0, bounds.maxZ-eye.z, -h);
      for (const plane of planes) {
        plane.normal.normalize().addScaledVector(forward, pad);
        plane.constant = -plane.normal.dot(eye);
      }
    }
  }
  function accepts(box) {
    if (!valid) return true;
    next: for (const {planes} of volumes) {
      for (const plane of planes) {
        const n = plane.normal;
        corner.set(n.x >= 0 ? box.max.x : box.min.x, n.y >= 0 ? box.max.y : box.min.y,
          n.z >= 0 ? box.max.z : box.min.z);
        if (plane.distanceToPoint(corner) < -.1) continue next;
      }
      return true;
    }
    return false;
  }
  return {update, accepts};
}

export function createRiverPrototype({ reach = null, pool = null } = {}) {
  const group = new Group();
  group.name = 'Rainbow Bridge river and boat experiments';
  const uniforms = UniformsUtils.merge([UniformsLib.fog, {
    seconds: { value: 0 }, lowQuality: { value: 0 }, reflected: { value: 0 },
    expanded: { value: reach ? 1 : 0 }, pool: { value: 0 }, basin: { value: new Vector4() },
    reflectionFocus: { value: 1 },
    reflectedViewProjection: { value: new Matrix4() }, reflectedScene: { value: null },
    waterColor: { value: new Color() }, shallowColor: { value: new Color() }, highlightColor: { value: new Color() },
    cargo: { value: new Vector4() }, skiff: { value: new Vector4() },
  }]);
  const water = new Mesh(new PlaneGeometry(reach ? reach.maxX - reach.minX : 220, waterWidth).rotateX(-Math.PI / 2),
    new ShaderMaterial({ uniforms, vertexShader, fragmentShader, fog: true }));
  if (reach) water.position.x = (reach.minX + reach.maxX) / 2;
  water.name = 'Painted current, shallow edges and contact ripples';
  const materials = Object.fromEntries(Object.keys(boatAppearance.L1).map((slot) =>
    [slot, new MeshLambertMaterial({ name: 'Boat ' + slot, side: DoubleSide })]));
  const visuals = [createBoat(materials, true), createBoat(materials, false)];
  const boats = visuals.map(({ group: boat }) => boat);
  group.add(water, ...boats);
  let poolWater;
  if (pool) {
    // Both bodies are at Y=0 and use the same reflected camera and render target.
    const poolUniforms = { ...uniforms, pool: { value: 1 },
      basin: { value: new Vector4(pool.minX, pool.maxX, pool.minZ, pool.maxZ) } };
    poolWater = new Mesh(new PlaneGeometry(pool.maxX - pool.minX, pool.maxZ - pool.minZ).rotateX(-Math.PI / 2),
      new ShaderMaterial({ uniforms: poolUniforms, vertexShader, fragmentShader, fog: true }));
    poolWater.position.set((pool.minX + pool.maxX) / 2, 0, (pool.minZ + pool.maxZ) / 2);
    poolWater.name = 'Jinming Pool separate surface';
    group.add(poolWater);
  }
  const reflectionCamera = new PerspectiveCamera();
  const receivers = createWaterReceivers(reach, pool);
  reflectionCamera.layers.set(reflectionLayer);
  const plane = new Plane();
  const reflectedPosition = new Vector3();
  const reflectedDirection = new Vector3();
  const normal = new Vector3(0, 1, 0);
  const clippingPosition = new Vector3(0, 0.012, 0);
  const clip = new Vector4();
  const oppositeCorner = new Vector4();
  const clearColor = new Color();
  let reflectionTarget, reflectionFailed = false, reflectionAllowed = true, targetCheckRequired = false;
  let mode = 'a';
  let fallbackReason = 'procedural';
  let reflectionPasses = 0;
  let reflectionUpdated = false;
  let poses;

  function releaseReflection() {
    uniforms.reflected.value = 0;
    uniforms.reflectedScene.value = null;
    reflectionTarget?.dispose();
    reflectionTarget = undefined;
  }

  function setMode(id) {
    const key = String(id).toLowerCase();
    if (key !== 'a' && key !== 'b') return false;
    mode = key;
    if (mode === 'a') releaseReflection();
    return true;
  }

  function setStyle(id) {
    const key = String(id).toUpperCase();
    const appearance = waterAppearance[key];
    if (!appearance) return false;
    uniforms.waterColor.value.set(appearance.water);
    uniforms.shallowColor.value.set(appearance.shallow);
    uniforms.highlightColor.value.set(appearance.highlight);
    for (const [slot, material] of Object.entries(materials)) material.color.set(boatAppearance[key][slot]);
    return true;
  }

  function update(time) {
    if (poses && uniforms.seconds.value === time) return;
    uniforms.seconds.value = time;
    poses = prototypeBoatPoses(time);
    for (const [index, pose] of poses.entries()) {
      const { group: boat, oars } = visuals[index];
      boat.position.set(pose.x, pose.y, pose.z);
      boat.rotation.set(pose.roll, pose.yaw, pose.pitch, 'YXZ');
      oars.children.forEach((oar, sequence) => {
        oar.rotation.z = Math.sin(1.87 * time + sequence * 1.57) * (index === 0 ? .16 : .07);
        oar.rotation.x = Math.sin(1.87 * time + sequence * 1.57 + 1.25) * .10;
      });
      uniforms[pose.id].value.set(pose.x, pose.z, pose.headingX, pose.headingZ);
    }
  }

  function prepareReflectionCamera(camera) {
    camera.updateMatrixWorld();
    camera.getWorldPosition(reflectedPosition);
    if (reflectedPosition.y <= 0.16) return false;
    camera.getWorldDirection(reflectedDirection).reflect(normal);
    reflectionCamera.position.copy(reflectedPosition).reflect(normal);
    reflectionCamera.up.setFromMatrixColumn(camera.matrixWorld, 1).normalize().reflect(normal);
    reflectedDirection.add(reflectionCamera.position);
    reflectionCamera.lookAt(reflectedDirection);
    reflectionCamera.far = camera.far;
    reflectionCamera.updateMatrixWorld();
    reflectionCamera.projectionMatrix.copy(camera.projectionMatrix);
    uniforms.reflectedViewProjection.value.multiplyMatrices(reflectionCamera.projectionMatrix, reflectionCamera.matrixWorldInverse);

    // Perspective oblique near plane, as described by Lengyel. Keep only geometry
    // above the water and avoid globally changing stock material clip settings.
    plane.setFromNormalAndCoplanarPoint(normal, clippingPosition).applyMatrix4(reflectionCamera.matrixWorldInverse);
    clip.set(plane.normal.x, plane.normal.y, plane.normal.z, plane.constant);
    const e = reflectionCamera.projectionMatrix.elements;
    oppositeCorner.set((Math.sign(clip.x) + e[8]) / e[0], (Math.sign(clip.y) + e[9]) / e[5],
      -1, (1 + e[10]) / e[14]);
    const denominator = clip.dot(oppositeCorner);
    if (!Number.isFinite(denominator) || Math.abs(denominator) < .00001) return false;
    clip.multiplyScalar(2 / denominator);
    [e[2], e[6], e[10], e[14]] = [clip.x, clip.y, clip.z + 1, clip.w];
    reflectionCamera.projectionMatrixInverse.copy(reflectionCamera.projectionMatrix).invert();
    return true;
  }

  function renderReflection({ renderer, scene, camera, quality, render }) {
    uniforms.reflectionFocus.value = Math.min(1, Math.max(0, (109 - Math.abs(camera.position.x)) / 35));
    reflectionPasses = 0;
    reflectionUpdated = false;
    uniforms.reflected.value = 0;
    uniforms.lowQuality.value = quality === 'low' ? 1 : 0;
    if (mode !== 'b' || quality === 'low' || !reflectionAllowed || reflectionFailed) {
      fallbackReason = mode !== 'b' ? 'procedural'
        : quality === 'low' ? 'low-quality' : 'target-unavailable';
      releaseReflection();
      return;
    }
    if (!prepareReflectionCamera(camera)) {
      fallbackReason = 'invalid-reflection-view';
      return;
    }
    const height = Math.min(640, Math.max(1, Math.round(reflectionWidth / camera.aspect)));
    const previous = renderer.getRenderTarget();
    const previousCubeFace = renderer.getActiveCubeFace();
    const previousMipLevel = renderer.getActiveMipmapLevel();
    const previousShadows = renderer.shadowMap.autoUpdate;
    const previousShadowUpdate = renderer.shadowMap.needsUpdate;
    const previousBackground = scene.background;
    const previousClearAlpha = renderer.getClearAlpha();
    renderer.getClearColor(clearColor);
    try {
      if (!reflectionTarget) {
        reflectionTarget = new WebGLRenderTarget(reflectionWidth, height, { depthBuffer: true, stencilBuffer: false, samples: 0 });
        reflectionTarget.texture.name = 'Qingming selective bridge reflection';
        targetCheckRequired = true;
      } else if (height !== reflectionTarget.height) {
        reflectionTarget.setSize(reflectionWidth, height);
        targetCheckRequired = true;
      }
      renderer.shadowMap.autoUpdate = false;
      renderer.shadowMap.needsUpdate = false;
      scene.background = null;
      renderer.setClearColor(0, 0);
      renderer.setRenderTarget(reflectionTarget);
      if (targetCheckRequired) {
        const gl = renderer.getContext();
        if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) throw new Error('Incomplete reflection target');
        targetCheckRequired = false;
      }
      if (!renderer.autoClear) renderer.clear();
      if (render) {
        receivers.update(reflectionCamera, reflectionWidth, height);
        render(renderer, scene, reflectionCamera, receivers);
      } else renderer.render(scene, reflectionCamera);
      uniforms.reflectedScene.value = reflectionTarget.texture;
      uniforms.reflected.value = 1;
      reflectionPasses = 1;
      reflectionUpdated = true;
      fallbackReason = null;
    } catch {
      reflectionFailed = true;
      fallbackReason = 'target-unavailable';
    } finally {
      renderer.setRenderTarget(previous, previousCubeFace, previousMipLevel);
      renderer.shadowMap.autoUpdate = previousShadows;
      renderer.shadowMap.needsUpdate = previousShadowUpdate;
      scene.background = previousBackground;
      renderer.setClearColor(clearColor, previousClearAlpha);
    }
    if (reflectionFailed) releaseReflection();
  }

  setStyle('L1');
  update(0);
  return {
    group, boats, setMode, setStyle, update, renderReflection,
    setReflectionAvailable(value) {
      reflectionAllowed = Boolean(value);
      if (!reflectionAllowed) releaseReflection();
    },
    state() {
      return {
        mode, actualMode: uniforms.reflected.value ? 'b' : 'a',
        reflectionPasses, reflectionUpdated, reflectionReason: fallbackReason,
        reflectionTarget: reflectionTarget ? [reflectionTarget.width, reflectionTarget.height] : null,
        reflectionBytes: reflectionTarget ? reflectionTarget.width * reflectionTarget.height * 8 : 0,
        boats: poses, clearance: prototypeBoatClearance(),
      };
    },
    dispose() {
      releaseReflection();
      group.traverse((object) => object.geometry?.dispose());
      water.material.dispose();
      poolWater?.material.dispose();
      for (const material of Object.values(materials)) material.dispose();
    },
  };
}
