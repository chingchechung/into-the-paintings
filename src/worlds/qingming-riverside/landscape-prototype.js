import {
  BoxGeometry, Color, CylinderGeometry, Fog, Group, HemisphereLight, DirectionalLight, IcosahedronGeometry,
  InstancedMesh, Mesh, MeshLambertMaterial, Object3D, PlaneGeometry,
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { bridgeDimensions } from './bridge-prototype.js';

export const walkBounds = Object.freeze({ minX: -99, maxX: 99, minZ: -51, maxZ: 51 });
const crest = (value, center, halfWidth) => {
  const distance = Math.min(1, Math.abs(value - center) / halfWidth);
  return .5 + .5 * Math.cos(distance * Math.PI);
};
export const groundY = (x, z) => bridgeDimensions.landingHeight + 1.95 * crest(x, -23, 14) * crest(z, 21.4, 8);

const daylight = {
  l1: { air: 0xdad6c2, top: 0xfff3d9, bounce: 0xa0a58b, sky: 1.53, sun: 1.05,
    soil: 0xb0aa82, paving: 0xb9a788, bank: 0xa29677, leaf: 0x788564, twig: 0x71634a },
  l2: { air: 0xcadadb, top: 0xfff3df, bounce: 0x95947c, sky: 1.37, sun: 1.44,
    soil: 0xa5a176, paving: 0xbfac88, bank: 0x998d73, leaf: 0x748c57, twig: 0x755d40 },
};

const trees = [
  [-46, 17, 5.4], [-37, 16.5, 5.1], [-36, 25, 4.6], [-45, 30, 5.6], [-58, 27, 6], [-76, 23, 5.0],
  [29, 16.5, 4.7], [38, 17.4, 5.2], [43, 28, 5.7], [59, 18.7, 6.1], [65, 30, 4.9], [84, 23, 5.7],
  [-66, -19, 5.5], [-52, -19, 4.8], [-41, -23, 6.1], [-20, -21, 5.7], [-12, -29, 4.5],
  [11, -21, 5.3], [21, -23, 4.8], [31, -18, 4.7], [49, -22, 6.8], [69, -26, 5.6],
  [-56, -44, 7], [-22, -45, 6.4], [0, -47, 7.0], [16, -45, 6.6], [44, -46, 7.1], [73, -44, 7.4],
];

function groundMesh(near, material, width) {
  const geometry = new PlaneGeometry(width, 42, Math.floor(width * 146 / 220), 34);
  geometry.rotateX(-Math.PI / 2);
  geometry.translate(0, 0, near ? 34 : -34);
  const vertices = geometry.attributes.position;
  for (let i = 0; i < vertices.count; i += 1) vertices.setY(i, groundY(vertices.getX(i), vertices.getZ(i)));
  geometry.computeVertexNormals();
  return new Mesh(geometry, material);
}

function bankPath(sign, material, reachWidth) {
  const { halfWidth, halfLength } = bridgeDimensions;
  const width = reachWidth - 3;
  const outer = (width / 2 - halfWidth) / 2;
  function patch(pathWidth, start, end, x, landing = false) {
    const path = new PlaneGeometry(pathWidth, end - start, Math.ceil(pathWidth / 1.5), Math.ceil((end - start) / .7));
    path.rotateX(-Math.PI / 2);
    path.translate(x, 0, sign * (start + end) / 2);
    const vertices = path.attributes.position;
    for (let i = 0; i < vertices.count; i += 1) {
      const z = vertices.getZ(i);
      const raised = landing ? .04 * (Math.abs(z) - start) / (end - start) : .04;
      vertices.setY(i, groundY(vertices.getX(i), z) + raised);
    }
    path.computeVertexNormals();
    return path;
  }
  // The approach replaces the paving inside the bridge footprint. Feather the
  // remaining central paving down to the exact stone seam at both landings.
  const parts = [-1, 1].map((side) => patch(2 * outer, 17.5, 23.5, side * (halfWidth + outer)));
  parts.push(patch(2 * halfWidth, halfLength, 23.5, 0, true));
  const path = mergeGeometries(parts);
  for (const piece of parts) piece.dispose();
  return new Mesh(path, material);
}

export function createRiversideLandscape(scene, { width = 220 } = {}) {
  const group = new Group();
  group.name = 'Quay, earth terraces and riverbank vegetation';
  const soil = new MeshLambertMaterial();
  const paving = new MeshLambertMaterial();
  const stone = new MeshLambertMaterial();
  const leaf = new MeshLambertMaterial();
  const twig = new MeshLambertMaterial();
  const haze = new Color();
  const hemisphere = new HemisphereLight();
  const sun = new DirectionalLight();
  sun.position.set(-24, 38, 18);
  const fill = new DirectionalLight(0xc5d3cc, .14);
  fill.position.set(12, 6, -16);
  scene.fog = new Fog(0xdad6c2, 36, 143);
  scene.add(hemisphere, sun, fill);
  group.add(groundMesh(true, soil, width), groundMesh(false, soil, width));

  let nearPaving;
  for (const sign of [-1, 1]) {
    const path = bankPath(sign, paving, width);
    if (sign === 1) nearPaving = path.geometry;
    group.add(path);
    const edge = new Mesh(new BoxGeometry(width, 1.85, 1.1), stone);
    edge.position.set(0, .275, sign * 13.53);
    group.add(edge);
  }

  const leafBatch = new InstancedMesh(new IcosahedronGeometry(1, 1), leaf, trees.length * 12);
  const branchBatch = new InstancedMesh(new CylinderGeometry(1, 1.55, 1, 7), twig, trees.length * 4);
  const sample = new Object3D();
  const subtle = new Color();
  function place(batch, id, x, y, z, sx, sy, sz, tilt, turn, variant) {
    sample.position.set(x, y, z);
    sample.scale.set(sx, sy, sz);
    sample.rotation.set(tilt, turn, tilt * .50);
    sample.updateMatrix();
    batch.setMatrixAt(id, sample.matrix);
    batch.setColorAt(id, subtle.setRGB(variant, variant, variant));
  }
  for (const [i, [x, z, h]] of trees.entries()) {
    const y = groundY(x, z);
    for (let j = 0; j < 4; j += 1) {
      const offset = j ? (j - 2) * .5 : 0;
      place(branchBatch, i * 4 + j, x + offset, y + h * (.32 + j * .085), z + offset * .3,
        h * (j ? .026 : .045), h * (j ? .62 : .70), h * .034, j ? (j - 2) * .19 : -.045, j * 2, .84 + .05 * j);
    }
    for (let j = 0; j < 12; j += 1) {
      const angle = j * 2.39 + i * 2.1;
      const spread = h * (.09 + (j % 5) * .060);
      place(leafBatch, i * 12 + j, x + Math.cos(angle) * spread, y + h * (.60 + (j % 6) * .072),
        z + Math.sin(angle) * spread, h * (.17 + (j % 3) * .035), h * (.23 + (j % 4) * .029),
        h * (.16 + (j % 2) * .043), .17 * Math.sin(angle), angle, .68 + (j % 5) * .078);
    }
  }
  group.add(leafBatch, branchBatch);

  const reeds = new InstancedMesh(new IcosahedronGeometry(1, 0), leaf, 60);
  for (let i = 0; i < 60; i += 1) {
    const x = (i % 30) * 6.6 - 96 + Math.sin(i * 6.3) * 2;
    const z = (i < 30 ? 1 : -1) * (13.9 + .54 * Math.sin(i * 2.7));
    place(reeds, i, x, groundY(x, z) + .15, z, 1.1, .40 + (i % 3) * .14, .36, .06, i * .7, .66 + (i % 4) * .06);
  }
  group.add(reeds);

  const hills = new MeshLambertMaterial({ color: 0x899875 });
  for (const [x, z, w, h] of [[-90, -87, 44, 13], [-40, -82, 48, 11], [13, -93, 58, 15], [64, -86, 51, 12], [100, -84, 36, 9]]) {
    const hill = new Mesh(new IcosahedronGeometry(1, 2), hills);
    // Cut back only the foot of the two backdrop hills at the field.
    // Keep their height and the skyline behind the palisade.
    if (x >= 64) {
      const points = hill.geometry.attributes.position;
      for (let i=0;i<points.count;i++) {
        const worldX=x+w*points.getX(i);
        if (worldX>=46&&worldX<=99&&points.getZ(i)>0)
          points.setZ(i,points.getZ(i)*.21);
      }
      hill.geometry.computeVertexNormals();
    }
    hill.position.set(x, -7, z);
    hill.scale.set(w, h, 21);
    group.add(hill);
  }

  const footprints = trees.map(([x, z, h]) => {
    const y = groundY(x, z);
    return { id: 'bank-tree', x, z, radius: h * .051, minY: y, maxY: y + h * .7 };
  });
  return {
    group, footprints, nearPaving,
    reflectionObjects: [group.children[2], group.children[3], group.children[4], group.children[5]],
    setStyle(id) {
      const palette = daylight[id];
      haze.set(palette.air);
      scene.background = haze;
      scene.fog.color.copy(haze);
      hemisphere.color.set(palette.top);
      hemisphere.groundColor.set(palette.bounce);
      hemisphere.intensity = palette.sky;
      sun.color.set(id === 'l1' ? 0xfff4da : 0xffeacb);
      sun.intensity = palette.sun;
      soil.color.set(palette.soil);
      paving.color.set(palette.paving);
      stone.color.set(palette.bank);
      leaf.color.set(palette.leaf);
      twig.color.set(palette.twig);
    },
  };
}
