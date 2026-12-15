import { BufferGeometry, Float32BufferAttribute, Mesh, MeshLambertMaterial } from 'three';
import { createVillageLibrary } from './village-craft.js';
import { createRiversideScene } from './riverside-scene.js';
import { riverCraft } from './riverside-layout.js';
import { createRuralScene } from './rural-scene.js';
import { createProxyBatch } from './greybox-parts.js';

const timber = 0x725342;
const darkTimber = 0x554233;
const warmPlank = 0x997552;
const wornStone = 0x928874;
const earthPath = 0xb9a783;
const apron = 0xb7ad97;
const wheat = 0xa79b62;
const foliage = [0x758450, 0x89935e, 0x667a53, 0x8b8a59];

const scholarCrossing = {
  id: 'scholar-crossing', x: -215, z: 24.5, width: 6, depth: 7,
};
const tradingDock = {
  id: 'west-dock', x: -113, z: 10.5, width: 6, depth: 5,
};

export function createWestReach({ groundY }) {
  const footprints = [];
  const landmarks = [];
  const cells = [];
  const roads = [];
  let batch;

  function cell(id, centerX, build) {
    batch = createProxyBatch();
    const boats = build() ?? [];
    const group = batch.finish(id);
    for (const boat of boats) group.add(boat);
    cells.push({ id, centerX, group });
  }

  function obstacle(id, x, z, width, depth, minY, maxY, yaw = 0) {
    footprints.push({ id, x, z, halfWidth: width / 2, halfDepth: depth / 2, yaw, minY, maxY });
  }

  function envelope(id, region, x, y, z, width, height, depth, role, options = {}) {
    landmarks.push({ id, region, position: [x, y, z], size: [width, height, depth], yaw: 0, role, ...options });
  }

  function patch(x, z, width, depth, color, lift = .027) {
    batch.box(x, groundY(x, z) + lift - .04, z, width, .08, depth, color);
  }

  function path(id, region, points, width, color, role) {
    roads.push({ id, region, points, width, role });
    for (let i = 1; i < points.length; i += 1) {
      const [x1, z1] = points[i - 1];
      const [x2, z2] = points[i];
      const x = (x1 + x2) / 2;
      const z = (z1 + z2) / 2;
      const distance = Math.hypot(x2 - x1, z2 - z1);
      batch.box(x, groundY(x, z) - .014, z, distance + width * .56, .08, width, color,
        Math.atan2(z1 - z2, x2 - x1));
    }
  }

  function house(id, region, x, z, width, height, depth, options) {
    const ground = groundY(x, z);
    batch.tag(id);
    batch.building(x, ground, z, width, height, depth, options);
    batch.tag(null);
    obstacle(id, x, z, width + .25, depth + .25, ground, ground + height, options?.yaw);
    envelope(id, region, x, ground, z, width + 1, 1.19 * height + 1, depth + 1.14,
      region === 'R1' ? 'Rural house envelope' : 'Waterfront house or commercial frontage',
      { yaw: options?.yaw ?? 0, access: 'External frontage', collision: 'Solid building body' });
  }

  function tree(x, z, height, color) {
    const y = groundY(x, z);
    batch.tree(x, y, z, height, color);
    footprints.push({ id: 'west-tree', x, z, radius: height * .043, minY: y, maxY: y + height * .75 });
  }

  function cropRows(x, z, width, depth, color, rowColor, spacing = .72, stagger = 0) {
    patch(x, z, width, depth, color, .02);
    const ground = groundY(x, z);
    for (let offset = spacing; offset < depth - spacing; offset += spacing) {
      const inset = .45 + Math.abs(Math.sin(offset * 2.2)) * stagger;
      batch.box(x + stagger * Math.cos(offset), ground + .041, z - depth / 2 + offset,
        width - inset * 2, .058, .12, rowColor);
    }
  }

  function fence(id, x1, x2, z, y = groundY((x1 + x2) / 2, z)) {
    const length = x2 - x1;
    const x = (x1 + x2) / 2;
    for (const above of [.4, .74]) batch.box(x, y + above, z, length, .09, .11, timber);
    const n = Math.ceil(length / 2.6);
    for (let i = 0; i <= n; i += 1) {
      batch.box(x1 + i * length / n, y + .43, z, .14, .99, .14, darkTimber);
    }
    obstacle(id, x, z, length, .14, y, y + .94);
  }

  function irrigationBridge() {
    const { id, x, z, width, depth } = scholarCrossing;
    const y = groundY(x, z);
    const span = width;
    const ditchZ = 36;
    batch.box(x, -.08, ditchZ, span, .22, 30, 0x85886a);
    for (const sign of [-1, 1]) {
      const wallX = x + sign * (span / 2 - .20);
      batch.box(wallX, .53, ditchZ, .4, 1.23, 30, wornStone);
      batch.box(wallX, .94, ditchZ, .43, .12, 30, 0xa19778);
    }
    for (let i = 0; i < 20; i += 1) {
      batch.box(x - width / 2 + .15 + i * .30, y - .09, z, .30, .18, depth, i % 4 === 0 ? timber : warmPlank);
    }
    for (const dz of [-2.6, 2.6]) {
      batch.box(x, y - .26, z + dz, width, .23, .2, darkTimber);
      batch.box(x - 1.28, .63, z + dz, .19, .98, .23, darkTimber);
      batch.box(x + 1.28, .63, z + dz, .19, .98, .23, darkTimber);
    }
    fence('scholar-crossing-rail', x - width / 2, x + width / 2, z - depth / 2 + .12, y);
    fence('scholar-crossing-rail', x - width / 2, x + width / 2, z + depth / 2 - .12, y);
    envelope(id, 'R1', x, y, z, width, 1.0, depth, 'Small rural crossing', {
      access: 'Both X approaches connect to the main lane',
      clearance: '7 m deck between outer edges with guards at both sides', pivot: 'Deck center at finished floor',
    });
  }

  function theater() {
    const x = -168;
    const z = 43.6;
    const y = groundY(x, z);
    const deck = y + 1.18;
    const width = 13.0;
    const depth = 7.8;
    patch(-169.5, 34.7, 20.5, 11.8, 0xb4a17c, .016);
    patch(-177, 36.2, 7.2, 8.0, 0xb8a888, .02);
    batch.tag('rural-theater');
    batch.box(x, deck - .14, z, width, .28, depth, warmPlank);
    for (const px of [-6.15, -2.13, 2.13, 6.15]) {
      for (const pz of [-3.55, 3.55]) {
        batch.box(x + px, y + 2.18, z + pz, .22, 4.36, .22, 0x8d543b);
      }
    }
    batch.box(x, deck + 1.44, z + 3.50, width - .44, 2.89, .29, 0xc2a373);
    batch.roof(x + .04, y + 4.33, z + .05, width + .91, 1.75, depth + .83, 0xb59a69);
    batch.box(x, y + 4.28, z - 4.01, width + .7, .29, .15, 0x965342);
    for (const side of [-1, 1]) {
      batch.box(x + side * 4.32, deck + .76, z - 3.93, 4.13, .11, .13, 0x496a53);
      batch.box(x + side * 4.32, deck + .31, z - 3.93, 4.13, .12, .13, 0x496a53);
      batch.box(x + side * 3.11, deck + 1.93, z - 3.44, .22, 2.01, .15, 0xa27251);
    }
    batch.tag(null);
    obstacle('rural-stage-deck', x, z, width, depth, y, deck + 1.08);
    envelope('rural-theater', 'R1', x, y, z, width + .91, 6.08, depth + .83, 'Covered raised theater beside an open gathering area', {
      pivot: 'Platform center projected to bank ground',
      access: 'Public audience apron on the southern-facing front',
      collision: 'Scenic platform is solid',
      sightlines: 'Eye-height view from audience apron and from the R2a approach',
    });
  }

  function dock() {
    const { id, x, z, width, depth } = tradingDock;
    const y = groundY(x, z);
    for (let i = 0; i < 20; i += 1) {
      batch.box(x, y - .09, 8.125 + i * .25, width, .18, .25, i % 4 === 0 ? warmPlank : timber);
    }
    for (const dx of [-2.8, 2.8]) {
      batch.box(x + dx, y - .25, z, .21, .25, depth, darkTimber);
      for (const pz of [8.38, 10.45, 12.76]) {
        batch.box(x + dx, .92, pz, .21, 2.12, .21, darkTimber);
      }
      for (const yOffset of [.34, .75]) batch.box(x + dx, y + yOffset, z, .11, .10, 4.7, warmPlank);
      obstacle('west-dock-side', x + dx, z, .21, 4.7, y, y + .79);
    }
    patch(x, 15.29, 8.6, 4.65, apron);
    envelope(id, 'R2a', x, y, z, width, .85, depth, 'Walkable working landing', {
      access: 'Flush deck from near quay at Z 13',
      clearance: 'Center 5.4 m wide before player radius',
      pivot: 'Finished deck center with fixed river datum Y 0',
      collision: 'Side rails and non-walkable water at the open end',
    });
  }

  cell('R1 · Opening fields and orchard', -229, () => {
    cropRows(-242.4, 39.7, 10.5, 7.6, 0x908757, wheat, .83, .37);
    cropRows(-230.0, 40.4, 11.4, 8.4, 0x7d8655, 0x9b9c62, .63, .19);
    cropRows(-243.4, -29.0, 13.1, 7.4, 0xa79865, 0xb5a66d, .91, .45);
    cropRows(-226.8, -30.5, 15.2, 9.3, 0x8a905c, 0xa1a36b, .75, .30);
    cropRows(-207.3, 40.3, 7.7, 8.3, 0x8e895a, 0xb1a160, .87, .33);
    path('field-loop', 'R1', [[-249, 24], [-249, 34], [-224, 34], [-224, 24]], 2.5, earthPath,
      'Optional orchard and field path rejoining the main lane');
    fence('field-divider', -246, -226, 44.6);
    fence('field-divider', -245, -224, 35.65);
    for (const [index, [x, z, height]] of [
      [-252, 45.7, 6.6], [-249.4, 48.1, 4.7], [-225.6, 47.8, 6.6], [-222, 43.8, 5.3],
      [-239, 17.7, 5.9], [-231, 15.9, 5.4], [-224, 18.1, 6.1], [-206, 19.0, 5.5],
      [-248, -18.9, 6.4], [-226, -23.8, 5.2], [-211, -39.3, 6.7], [-200, -15.5, 5.3],
    ].entries()) tree(x, z, height, foliage[index % foliage.length]);
    house('orchard-shed', 'R1', -235, 47.8, 6.1, 2.4, 4.0,
      { wall: 0xa18b63, tile: 0x735e4a, yaw: -.13 });
    house('far-rural-cottage', 'R1', -219, -43.5, 8.2, 2.8, 5.6, { wall: 0xb8a783, tile: 0x5b6056 });
    irrigationBridge();
  });

  cell('R1 · Village and theater clearing', -179, () => {
    path('theater-loop', 'R1', [[-196, 24], [-196, 34], [-157, 34], [-157, 24]], 2.9, earthPath,
      'Open audience-side path with two junctions onto the main lane');
    theater();
    house('stage-village-farmhouse', 'R1', -190.3, 45, 8.7, 3.0, 6.6,
      { wall: 0xc3b18d, tile: 0x5f6558, timber: 0x77533a });
    house('stage-village-outbuilding', 'R1', -179.4, 46.7, 5.8, 2.5, 4.2, { wall: 0xb6a17d, tile: 0x665e51 });
    house('rural-river-shelter', 'R1', -158.1, 17.25, 6.2, 2.55, 4.7, { wall: 0xbaa87e, tile: 0x636058 });
    for (const [index, [x, z, height]] of [
      [-200, 45, 6.4], [-192, 16, 5.0], [-185, 18, 6.1], [-176, 15.2, 5.3],
      [-157, 44.1, 5.4], [-152.4, 39, 5.0], [-191, -20.4, 5.6], [-168, -16.0, 5.2],
      [-160, -34.1, 6.2],
    ].entries()) tree(x, z, height, foliage[index % foliage.length]);
  });

  cell('R2a · Timber landing and storage yards', -123, () => {
    path('landing-spur', 'R2a', [[-113, 24], [-113, 17], [-113, 14.1]], 3.9, apron,
      'Short quay approach to the west dock');
    // The path strip stops before the water; the boards continue it across Z 13.
    dock();
    house('west-quay-store', 'R2a', -121, 33.3, 13.2, 3.7, 6.8, { wall: 0xc8b48b, tile: 0x56605b });
    house('west-storage-wing', 'R2a', -137, 35.4, 8.9, 3.1, 6.4, { wall: 0xbba680, tile: 0x625f53 });
    house('quay-side-workshop', 'R2a', -128, 15.25, 9.3, 3.0, 3.7, { wall: 0xc5ad84, tile: 0x545e53 });
    house('far-bank-long-house', 'R2a', -133.7, -25.6, 15, 3.9, 7.6, { wall: 0xd5bf91, tile: 0x555952 });
    patch(-134, 29.8, 23, 6.8, 0xb0a083);
    for (const [x, z] of [[-119.5, 17.1], [-117.9, 15.45], [-120.1, 15.1], [-106.8, 15.7], [-106.5, 18.4]]) {
      const y = groundY(x, z);
      batch.box(x, y + .39, z, 1.32, .78, .87, warmPlank, .08);
      batch.box(x, y + .48, z, .13, .87, .96, darkTimber, .08);
      obstacle('west-cargo-crate', x, z, 1.32, .87, y, y + .92, .08);
    }
    for (const [index, [x, z, height]] of [
      [-148.9, 17.1, 6.6], [-142.2, 18.8, 5.9], [-134.0, 42.9, 5.6],
      [-122.5, -19.5, 5.8], [-117, -19.3, 5.2], [-109, -39, 7.1],
    ].entries()) tree(x, z, height, foliage[index % foliage.length]);
    envelope('moored-cargo-vessel', 'R2a', -124, 0, 8.1, 9.4, 2.6, 2.9, 'Moored covered cargo proxy', {
      pivot: 'Center on river surface', collision: 'Decorative boat outside walking supports',
      sightlines: 'Visible from dock and its quay approach',
    });
    return riverCraft.slice(0,2).map(spec=>mooredVessel(batch,spec));
  });

  cell('R2a · Fenced river lane and shop fronts', -81, () => {
    house('west-inn-front', 'R2a', -101, 32.8, 11.3, 3.5, 6.7,
      { wall: 0xd1bb93, tile: 0x485651, timber: 0x774934 });
    house('west-river-dwelling', 'R2a', -86.4, 36.0, 8.5, 2.95, 5.5,
      { wall: 0xc7b293, tile: 0x5c625b });
    house('bridgeward-shop-row', 'R2a', -72.5, 31.5, 12.4, 3.9, 6.3,
      { wall: 0xcbb38b, tile: 0x505b53, timber: 0x745641 });
    house('far-bank-outlying-shops', 'R2a', -95.0, -26.55, 15.1, 4.25, 6.9,
      { wall: 0xd8c59d, tile: 0x4e5e55 });
    fence('riverside-fence', -105, -88.5, 14.4);
    fence('riverside-fence', -86.7, -78, 14.4);
    for (const [index, [x, z, height]] of [
      [-101.8, 18.8, 5.58], [-96.8, 17.4, 5.25], [-87.5, 18.6, 5.8], [-70.8, 16.3, 4.9],
      [-107.3, 43, 6.1], [-90.0, 43.1, 6.5], [-78.0, -15.6, 5.6], [-92.0, -17.5, 5.2],
    ].entries()) tree(x, z, height, foliage[index % foliage.length]);
    for (const [start, count] of [[-105, 5], [-92, 3], [-83, 5], [-72, 3]]) {
      for (let i = 0; i < count; i += 1) {
        const x = start + i * 1.14;
        const z = 13.21 + Math.sin(i * 1.6 + start) * .16;
        const y = groundY(x, z);
        batch.crown(x, y + .16, z, .82, .44, .53, foliage[i % foliage.length]);
      }
    }
    return riverCraft.slice(2).map(spec=>mooredVessel(batch,spec));
  });

  // Both regions share one cache and the existing teardown owner.
  const library = createVillageLibrary();
  const rural = createRuralScene(cells, footprints, groundY, library);
  const {static: fixed, semi} = rural.state();
  const riverside = createRiversideScene(cells, footprints, library, fixed + semi);
  return { cells, footprints, landmarks, roads, rural, riverside, library };
}

const hullMaterial = new MeshLambertMaterial({ color: 0x795437 });

function mooredVessel(batch, {x,z,length,width,covered}) {
  const shape = [[-.50, .22], [-.40, .62], [-.27, .94], [0, 1], [.26, .94], [.40, .62], [.50, .16]];
  const vertices = [];
  const triangle = (a, b, c) => vertices.push(...a, ...b, ...c);
  for (let i = 1; i < shape.length; i += 1) {
    const [start, a] = shape[i - 1];
    const [end, b] = shape[i];
    for (const side of [-1, 1]) {
      const aX = x + start * length;
      const bX = x + end * length;
      const aY = .54 + .24 * (1 - a);
      const bY = .54 + .24 * (1 - b);
      const aTop = [aX, aY, z + side * a * width / 2];
      const aBase = [aX, -.06, z + side * a * width * .34];
      const bTop = [bX, bY, z + side * b * width / 2];
      const bBase = [bX, -.06, z + side * b * width * .34];
      if (side > 0) {
        triangle(aBase, bBase, aTop);
        triangle(aTop, bBase, bTop);
      } else {
        triangle(aBase, aTop, bBase);
        triangle(aTop, bTop, bBase);
      }
      const aDeck = [aX, .49, z];
      const bDeck = [bX, .49, z];
      if (side > 0) {
        triangle(aDeck, aTop, bDeck);
        triangle(aTop, bTop, bDeck);
      } else {
        triangle(aDeck, bDeck, aTop);
        triangle(aTop, bDeck, bTop);
      }
    }
  }
  if (covered) {
    for (const dx of [-.25, .12]) {
      for (const dz of [-.32, .32]) batch.box(x + length * dx, .99, z + width * dz, .08, .97, .08, darkTimber);
    }
    batch.roof(x - length * .055, 1.44, z, length * .53, .52, width * .86, 0xa58b62);
    batch.box(x + length * .26, .73, z - .23, length * .17, .41, width * .47, warmPlank);
  }
  const hull = new BufferGeometry();
  hull.setAttribute('position', new Float32BufferAttribute(vertices, 3));
  hull.computeVertexNormals();
  return new Mesh(hull, hullMaterial);
}
