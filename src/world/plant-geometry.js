import {
  BoxGeometry, BufferGeometry, Color, CylinderGeometry, Float32BufferAttribute, IcosahedronGeometry,
  LatheGeometry, MeshLambertMaterial, DoubleSide, Quaternion, Vector2, Vector3,
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { placementRandom } from './landscape-layout.js';

const TAU = 2 * Math.PI;
const up = new Vector3(0, 1, 0);
const palette = {
  bark: 0x605246, oliveDark: 0x52644a, oliveLeaf: 0x718261, olivePale: 0x87906e,
  cypressDark: 0x263f38, cypressMid: 0x364f45, cypressLight: 0x486553,
  grassDark: 0x526448, grassFresh: 0x79835a, straw: 0x8d8158,
  poppy: 0xa74c46, poppyDark: 0x612d30, lavender: 0x777389, fadedPurple: 0x92919c,
  rosemary: 0x546d5a, pale: 0xb2a99a, ochre: 0xbf9a62, soil: 0x44392d,
  clay: 0x946249, clayRim: 0xa26c4e, stone: 0x858079, stoneSide: 0x6d6a63,
};

function painted(geometry, tint, variation = .09) {
  const part = geometry.index ? geometry.toNonIndexed() : geometry;
  const position = part.getAttribute('position');
  const colors = [];
  const base = new Color(palette[tint]);
  for (let i = 0; i < position.count; i += 1) {
    const [x, y, z] = [position.getX(i), position.getY(i), position.getZ(i)];
    const mix = 1 + variation * Math.sin(x * 7.51 + z * 9.7 + y * 13.5)
      + .5 * variation * Math.cos(z * 13.9 + x * 3.26 - y * 6.2);
    colors.push(base.r * mix, base.g * mix, base.b * mix);
  }
  // The procedural palette uses vertex colors. All parts can share an untextured draw.
  part.deleteAttribute('uv');
  part.setAttribute('color', new Float32BufferAttribute(colors, 3));
  return part;
}

function facets(points, faces, tint, variation) {
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(points.flat(), 3));
  geometry.setIndex(faces.flat());
  geometry.computeVertexNormals();
  return painted(geometry, tint, variation);
}

function knob(x, y, z, rx, ry, rz, tint, seed, detail = 0) {
  const geometry = new IcosahedronGeometry(1, detail);
  const position = geometry.getAttribute('position');
  for (let i = 0; i < position.count; i += 1) {
    const [a, b, c] = [position.getX(i), position.getY(i), position.getZ(i)];
    const radius = 1 + .10 * Math.sin(6 * a + 4 * b - 5 * c + seed) + .055 * Math.cos(7 * b + 9 * c);
    position.setXYZ(i, a * radius, b * radius, c * radius);
  }
  geometry.rotateY(seed).scale(rx, ry, rz).translate(x, y, z);
  return painted(geometry, tint, .14);
}

function stem(start, end, base, tip, tint, sides = 5) {
  const a = new Vector3(...start), b = new Vector3(...end);
  const direction = b.clone().sub(a);
  const rotation = new Quaternion().setFromUnitVectors(up, direction.clone().normalize());
  return painted(new CylinderGeometry(tip, base, direction.length(), sides, 1, true)
    .applyQuaternion(rotation).translate(...a.lerp(b, .5)), tint, .10);
}

function trunk(rows, sides, tint) {
  const points = [], faces = [];
  rows.forEach(([x, y, z, radius], row) => {
    for (let i = 0; i < sides; i += 1) {
      const angle = TAU * i / sides + row * .29;
      const r = radius * (1 + .12 * Math.sin(angle * 3 + row * .58));
      points.push([x + Math.cos(angle) * r, y, z + Math.sin(angle) * r]);
      if (row === 0) continue;
      const j = (i + 1) % sides, below = (row - 1) * sides, here = row * sides;
      faces.push([below + i, here + i, below + j], [below + j, here + i, here + j]);
    }
  });
  return facets(points, faces, tint, .22);
}

function olive() {
  const parts = [trunk([[0, -.045, 0, .248], [.01, .37, .025, .224], [-.12, .88, .09, .167],
    [-.11, 1.39, .11, .125], [.16, 1.81, .11, .088], [.30, 2.30, .02, .038]], 9, 'bark')];
  const branches = [[-.88, 2.48, .64], [.97, 2.69, -.17], [-.77, 2.88, -.55], [.75, 2.33, .89], [.18, 3.05, -.64]];
  branches.forEach(([x, y, z], i) => {
    parts.push(stem([-.08, 1.15 + i * .12, .09], [x * .60, y * .86, z * .58], .082, .046, 'bark'));
    parts.push(stem([x * .60, y * .86, z * .58], [x, y, z], .045, .022, 'bark'));
    parts.push(knob(x, y + .20, z, .87, .48 + i * .035, .86, i % 2 ? 'oliveLeaf' : 'oliveDark', i * 1.88, 1));
    parts.push(knob(x + .21, y + .38, z + .22, .63, .37, .59, 'olivePale', i * 1.88 + 3));
    parts.push(knob(x - .29, y + .14, z - .22, .61, .35, .63, 'oliveLeaf', i * 1.53 + 1));
  });
  return parts;
}

function cypress() {
  const parts = [trunk([[0, -.06, 0, .197], [.035, .14, .018, .15], [-.04, .48, -.016, .09],
    [-.10, .76, .01, .033], [-.14, .97, 0, .015]], 8, 'bark')];
  const layers = [
    [0, .39, 0, .65, .32, .50], [-.30, .37, .12, .46, .24, .39], [.31, .41, -.04, .43, .28, .41],
    [-.23, .60, -.06, .40, .26, .33], [.20, .58, .058, .35, .25, .31],
    [-.13, .75, .03, .29, .22, .22], [.015, .81, -.11, .24, .17, .20], [-.16, .89, .03, .16, .11, .14],
  ];
  layers.forEach(([x, y, z, w, h, d], index) => {
    parts.push(knob(x, y, z, w, h, d, ['cypressDark', 'cypressMid', 'cypressLight'][index % 3], index * 2.4, index < 3 ? 1 : 0));
  });
  return parts;
}

function blades(amount, spread, height, rng) {
  const parts = [];
  for (let i = 0; i < amount; i += 1) {
    const a = TAU * i / amount + .42 * rng();
    const x = Math.cos(a), z = Math.sin(a);
    const reach = spread * (.42 + .57 * rng());
    const width = .015 + .014 * rng();
    const rise = height * (.52 + .48 * rng());
    const start = .18 * reach;
    const mid = .57 * reach;
    parts.push(facets([
      [x * start - z * width, -.024, z * start + x * width], [x * start + z * width, -.024, z * start - x * width],
      [x * mid - z * width * .75, rise * .61, z * mid + x * width * .75], [x * mid + z * width * .75, rise * .59, z * mid - x * width * .75],
      [x * reach, rise, z * reach],
    ], [[0, 1, 2], [1, 3, 2], [2, 3, 4]], ['grassDark', 'grassFresh', 'straw'][i % 3], .04));
  }
  return parts;
}

function petals(x, y, z, width, color, angle, number) {
  const points = [[x, y, z]], triangles = [];
  for (let petal = 0; petal < number; petal += 1) {
    const a = angle + TAU * petal / number;
    const i = points.length;
    for (const [offset, reach, rise] of [[-.52, .81, .35], [0, 1.11, .47], [.52, .83, .32]]) {
      points.push([x + width * Math.cos(a + offset) * reach, y + width * rise, z + width * Math.sin(a + offset) * reach]);
    }
    triangles.push([0, i + 1, i], [0, i + 2, i + 1]);
  }
  return facets(points, triangles, color, .07);
}

function bouquet(kind, n, spread, lift, seed) {
  const random = placementRandom(seed);
  const parts = blades(n + 2, spread * .86, spread * 1.13, random);
  const muted = kind === 'pale' ? 'ochre' : 'poppyDark';
  for (let i = 0; i < n; i += 1) {
    const angle = 2.399963 * i + random() * .3;
    const radius = spread * (.42 + .48 * random());
    const x = Math.cos(angle) * radius, z = Math.sin(angle) * radius;
    const y = lift * (.62 + .38 * random());
    const width = kind === 'poppy' ? .075 + .025 * random() : .057 + .023 * random();
    parts.push(stem([x * .20, -.024, z * .28], [x, y, z], .009, .005, 'grassDark', 3));
    parts.push(petals(x, y, z, width, kind, angle, kind === 'poppy' ? 4 : 5));
    parts.push(knob(x, y + .012, z, width * .30, .014, width * .30, muted, angle));
  }
  return parts;
}

function shrub(kind) {
  const isLavender = kind === 'lavender';
  const random = placementRandom(isLavender ? 2841 : 11095);
  const amount = isLavender ? 6 : 8;
  const parts = blades(7, .25, .26, random);
  for (let i = 0; i < amount; i += 1) {
    const a = 2.399963 * i;
    const r = (isLavender ? .19 : .36) * (.66 + .35 * random());
    const x = Math.cos(a) * r, z = Math.sin(a) * r;
    const y = (isLavender ? .52 : .35) * (.63 + .37 * random());
    parts.push(stem([0, -.023, 0], [x, y, z], .014, .007, isLavender ? 'grassDark' : 'bark', 3));
    if (isLavender) {
      parts.push(knob(x * .91, y - .035, z * .94, .036, .07, .038, 'lavender', a));
      parts.push(knob(x, y + .042, z, .034, .071, .034, i % 3 ? 'lavender' : 'fadedPurple', a + 1));
    } else {
      parts.push(knob(x, y -.042, z, .123, .09, .085, 'rosemary', a));
      if (i % 3 === 0) parts.push(knob(x + .033, y + .022, z, .037, .027, .039, 'fadedPurple', a));
    }
  }
  return parts;
}

function pot() {
  const section = [[.0, .01], [.127, .017], [.150, .061], [.206, .258], [.232, .274], [.232, .304],
    [.205, .309], [.188, .275], [.116, .054], [0, .054]];
  const potGeometry = new LatheGeometry(section.map(([r, y]) => new Vector2(r, y)), 11);
  const lip = new LatheGeometry([[.231, .282], [.235, .293], [.230, .303], [.222, .307]].map(([r, y]) => new Vector2(r, y)), 11);
  const flowers = bouquet('pale', 4, .182, .295, 5191).map((part) => part.translate(0, .246, 0));
  return [painted(potGeometry, 'clay', .08), painted(lip, 'clayRim', .06),
    painted(new CylinderGeometry(.174, .17, .031, 11).translate(0, .231, 0), 'soil'), ...flowers]
    .map((part) => part.translate(0, -.025, 0));
}

function wheat() {
  const random = placementRandom(909);
  const parts = blades(8, .39, .53, random);
  for (let i = 0; i < 5; i += 1) {
    const a = 2.399963 * i;
    const radius = .17 + random() * .11;
    const x = Math.cos(a) * radius, z = Math.sin(a) * radius;
    const y = .48 + random() * .28;
    parts.push(stem([x * .60, -.03, z * .60], [x, y, z], .012, .008, 'straw', 3));
    parts.push(knob(x, y + .035, z, .028, .087, .032, 'ochre', a));
  }
  return parts;
}

function bench() {
  return [
    painted(new BoxGeometry(1.60, .11, .5).translate(0, .41, 0), 'stone', .15),
    ...[-.56, .56].map((x) => painted(new BoxGeometry(.24, .40, .39).translate(x, .18, 0), 'stoneSide', .14)),
  ];
}

const factories = {
  cypress, olive, grass: () => blades(9, .31, .52, placementRandom(917)),
  poppy: () => bouquet('poppy', 4, .31, .65, 5491), flowers: () => bouquet('pale', 5, .31, .43, 919),
  lavender: () => shrub('lavender'), rosemary: () => shrub('rosemary'), flowerpot: pot, wheat,
  stone: () => [knob(0, .025, 0, .30, .145, .24, 'stone', 14)], bench,
};
const doubleSided = new Set(['grass', 'poppy', 'flowers', 'lavender', 'rosemary', 'wheat', 'flowerpot']);

export function createPlantLibrary() {
  const opaque = new MeshLambertMaterial({ name: 'Vegetation and stone · solid', vertexColors: true });
  const folded = new MeshLambertMaterial({ name: 'Leaves and petals · two-sided', vertexColors: true, side: DoubleSide });
  return Object.fromEntries(Object.entries(factories).map(([kind, build]) => {
    const geometry = mergeGeometries(build());
    geometry.computeBoundingBox();
    geometry.computeBoundingSphere();
    return [kind, { geometry, material: doubleSided.has(kind) ? folded : opaque }];
  }));
}
