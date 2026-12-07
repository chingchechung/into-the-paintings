import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { chromium } from 'playwright-core';
import { serveSite } from './serve.mjs';

const { values: options } = parseArgs({ options: {
  'baseline-root': { type: 'string' },
  'selected-root': { type: 'string' },
  output: { type: 'string' },
} });
assert(options['baseline-root'], 'Supply a build of the merged Phase 2.1 baseline with --baseline-root.');
const output = options.output
  ? resolve(options.output)
  : fileURLToPath(new URL('../docs/evidence/phase-3/', import.meta.url));

// Visual estimates from MoMA's full canvas, measured from the artwork edges.
const artwork = {
  cypress: [0.20, 0.06], spire: [0.565, 0.63], swirl: [0.46, 0.32],
  venus: [0.355, 0.53], moon: [0.905, 0.185],
};

async function measure(browser, root) {
  const { server, url } = await serveSite({ port: 0, root });
  const page = await browser.newPage();
  try {
    const analysisUrl = new URL('analysis.html', url).href;
    await page.route(analysisUrl, (route) => route.fulfill({
      contentType: 'text/html',
      body: '<!doctype html><script type="importmap">{"imports":{"three":"./vendor/three/three.module.js"}}</script>',
    }));
    await page.goto(analysisUrl);
    return await page.evaluate(async () => {
      const local = (path) => new URL(path, location.href).href;
      const [THREE, { createWorld }, { viewpoints }, { FRAME, features, frameRay }, worldConfig] = await Promise.all([
        import('three'), import(local('src/scene.js')), import(local('src/viewpoints.js')),
        import(local('src/sky/directions.js')), import(local('src/world/config.js')),
      ]);
      const fov = worldConfig.PAINTING_CAMERA?.fov ?? FRAME.fov;
      const { position, yaw, pitch } = viewpoints.canonical;
      const camera = new THREE.PerspectiveCamera(fov, 1, 0.08, 3600);
      camera.position.fromArray(position);
      camera.rotation.set(pitch, yaw, 0, 'YXZ');
      camera.updateMatrixWorld(true);

      const scene = new THREE.Scene();
      const world = createWorld(new THREE.Group());
      scene.add(world);
      scene.updateMatrixWorld(true);
      const renderer = new THREE.WebGLRenderer({ antialias: false });
      const ids = { terrain: 32, ridge: 64, cypress: 96, village: 128, spire: 160, road: 192, roof: 224, other: 255 };
      const categories = [
        [/^Distance ridge/, ids.ridge], [/^Foreground cypress/, ids.cypress],
        [/^Pointed church steeple$/, ids.spire], [/village roofs$/i, ids.roof],
        [/^(Village masonry|Warm village windows|Church portal)/, ids.village],
        [/Packed-earth descent/, ids.road], [/^(Playable hillside|Distant valley floor)/, ids.terrain],
      ];
      const materials = new Map();
      const surfaces = [];
      world.traverse((mesh) => {
        if (!mesh.isMesh) return;
        const id = categories.find(([pattern]) => pattern.test(mesh.name))?.[1] ?? ids.other;
        const side = mesh.material.side;
        const key = id * 4 + side;
        if (!materials.has(key)) {
          materials.set(key, new THREE.MeshBasicMaterial({
            color: new THREE.Color().setRGB(id / 255, 0, 0), side, toneMapped: false,
          }));
        }
        mesh.material = materials.get(key);
        if (mesh.isInstancedMesh) mesh.instanceColor = null;
        surfaces.push({ mesh, id });
      });

      function apex(id) {
        const point = new THREE.Vector3();
        const best = new THREE.Vector3(0, -Infinity, 0);
        const instance = new THREE.Matrix4();
        for (const { mesh, id: category } of surfaces) {
          if (category !== id) continue;
          const vertices = mesh.geometry.getAttribute('position');
          const count = mesh.isInstancedMesh ? mesh.count : 1;
          for (let index = 0; index < count; index += 1) {
            if (mesh.isInstancedMesh) mesh.getMatrixAt(index, instance);
            for (let vertex = 0; vertex < vertices.count; vertex += 1) {
              point.fromBufferAttribute(vertices, vertex);
              if (mesh.isInstancedMesh) point.applyMatrix4(instance);
              point.applyMatrix4(mesh.matrixWorld);
              if (point.y > best.y) best.copy(point);
            }
          }
        }
        if (!Number.isFinite(best.y)) throw new Error(`No landmark geometry for ID ${id}`);
        return best;
      }

      const cypress = apex(ids.cypress);
      const spire = apex(ids.spire);
      const celestial = Object.fromEntries(['swirl', 'venus', 'moon'].map((key) => [
        key, new THREE.Vector3(...frameRay(...features[key])).multiplyScalar(100).add(camera.position),
      ]));
      const round = (number) => Number(number.toFixed(4));
      function project(vector) {
        const point = vector.clone().project(camera);
        return [round((point.x + 1) / 2), round((1 - point.y) / 2)];
      }

      function inspect(width, height, buffer) {
        const valid = new Set([0, ...Object.values(ids)]);
        const groups = { village: [ids.village, ids.roof, ids.spire], roofs: [ids.roof], spire: [ids.spire], cypress: [ids.cypress] };
        const groupEntries = Object.entries(groups);
        const boxes = Object.fromEntries(groupEntries.map(([key]) => [key, [width, height, -1, -1]]));
        const count = new Map();
        let lowerRoad = 0;
        const ridgeY = Array(width).fill(null);
        for (let y = 0; y < height; y += 1) {
          for (let x = 0; x < width; x += 1) {
            const id = buffer[((height - 1 - y) * width + x) * 4];
            if (!valid.has(id)) throw new Error(`Unknown ID mask value ${id}`);
            count.set(id, (count.get(id) ?? 0) + 1);
            if (id === ids.road && y >= 0.75 * height) lowerRoad += 1;
            if (id === ids.ridge && ridgeY[x] === null) ridgeY[x] = y / height;
            for (const [key, categories] of groupEntries) {
              if (!categories.includes(id)) continue;
              const bounds = boxes[key];
              bounds[0] = Math.min(bounds[0], x);
              bounds[1] = Math.min(bounds[1], y);
              bounds[2] = Math.max(bounds[2], x + 1);
              bounds[3] = Math.max(bounds[3], y + 1);
            }
          }
        }
        for (const [name, box] of Object.entries(boxes)) {
          if (box[2] < 0) throw new Error(`No visible ${name} in the measurement frame`);
          boxes[name] = [box[0] / width, box[1] / height, box[2] / width, box[3] / height].map(round);
        }
        return {
          boxes, skyArea: round((count.get(0) ?? 0) / (width * height)),
          roadArea: round((count.get(ids.road) ?? 0) / (width * height)),
          roadInLowerQuarter: round(lowerRoad / (width * height / 4)),
          ridge: [0.05, 0.15, 0.25, 0.35, 0.45, 0.55, 0.65, 0.75, 0.85, 0.95].map((x) => {
            const y = ridgeY[Math.floor(x * width)];
            return [x, y === null ? null : round(y)];
          }),
        };
      }

      try {
        const views = [];
        for (const [width, height] of [[500, 400], [640, 360]]) {
          renderer.setSize(width, height, false);
          camera.aspect = width / height;
          camera.updateProjectionMatrix();
          const target = new THREE.WebGLRenderTarget(width, height);
          try {
            renderer.setRenderTarget(target);
            renderer.render(scene, camera);
            const pixels = new Uint8Array(width * height * 4);
            renderer.readRenderTargetPixels(target, 0, 0, width, height, pixels);
            views.push({
              maskResolution: [width, height],
              anchors: { cypress: project(cypress), spire: project(spire),
                ...Object.fromEntries(Object.entries(celestial).map(([key, point]) => [key, project(point)])) },
              ...inspect(width, height, pixels),
            });
          } finally {
            renderer.setRenderTarget(null);
            target.dispose();
          }
        }
        return { position, yaw, pitch, fov, skyHeading: 0, worldApex: { cypress: cypress.toArray(), spire: spire.toArray() }, views };
      } finally {
        renderer.dispose();
      }
    });
  } finally {
    await page.close();
    await new Promise((done) => server.close(done));
  }
}

function diagram(baseline, selected) {
  const labels = { cypress: 'Cypress tip', spire: 'Steeple tip', swirl: 'Swirl', venus: 'Venus', moon: 'Moon' };
  const colors = { cypress: '#80dec5', spire: '#ffa78c', swirl: '#92bfff', venus: '#ffe196', moon: '#ffe196' };
  const panels = [['Phase 2.1 baseline', baseline], ['Phase 3 proposal', selected]];
  const panelsSvg = panels.map(([name, data], index) => {
    const view = data.views[0];
    const left = 30 + index * 580;
    const map = ([x, y]) => [left + x * 550, 88 + y * 440];
    const box = (key, color) => {
      const [x1, y1, x2, y2] = view.boxes[key];
      const [x, y] = map([x1, y1]);
      return `<rect x="${x}" y="${y}" width="${(x2 - x1) * 550}" height="${(y2 - y1) * 440}" fill="none" stroke="${color}" stroke-dasharray="4 4" opacity=".7"/>`;
    };
    const projected = Object.entries(view.anchors).map(([key, point]) => {
      const [x, y] = map(point);
      const [referenceX, referenceY] = map(artwork[key]);
      const [dx, anchor] = point[0] > 0.82 ? [-9, 'end'] : [9, 'start'];
      return `<path d="M${referenceX} ${referenceY}L${x} ${y}" stroke="${colors[key]}" opacity=".55"/><circle cx="${referenceX}" cy="${referenceY}" r="5" fill="none" stroke="${colors[key]}"/><circle cx="${x}" cy="${y}" r="3" fill="${colors[key]}"/><text x="${x + dx}" y="${y - 8}" text-anchor="${anchor}" fill="${colors[key]}">${labels[key]}</text>`;
    }).join('\n');
    const ridge = view.ridge.filter(([, y]) => y !== null).map((point) => map(point).join(',')).join(' ');
    return `<text x="${left}" y="75" class="heading">${name}</text><rect x="${left}" y="88" width="550" height="440" fill="url(#grid)" stroke="#607599"/>${box('village', '#ffa78c')}${box('cypress', '#80dec5')}<polyline points="${ridge}" stroke="#8ca2c5" fill="none" opacity=".55"/>${projected}<text x="${left}" y="550">Visible sky ${(view.skyArea * 100).toFixed(1)}% · visible road geometry ${(view.roadArea * 100).toFixed(2)}% of frame</text>`;
  }).join('\n');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1190 608" role="img" aria-labelledby="title description">
  <title id="title">Original Painting View composition anchors</title>
  <desc id="description">Two normalized 5:4 grids show measured project landmark projections, visible cypress and village bounds, and a sampled ridge outline. Hollow dots show visual reference positions estimated from the full MoMA canvas.</desc>
  <defs><pattern id="grid" width="55" height="44" patternUnits="userSpaceOnUse"><rect width="55" height="44" fill="#142039"/><path d="M55 0H0V44" fill="none" stroke="#35486a" opacity=".46"/></pattern></defs>
  <style>text{font:14px system-ui,sans-serif;fill:#c6d2ed}.heading{font-size:18px;font-weight:600;fill:#edf2ff}.title{font-size:25px;font-weight:650;fill:#f2f6ff}</style>
  <rect width="1190" height="608" fill="#10192b"/>
  <text x="30" y="39" class="title">Original Painting View · project geometry and directional sky</text>
  ${panelsSvg}
  <text x="30" y="583">Filled dots: prototype projections · Hollow dots: MoMA visual guides · Dashed outlines: visible village and cypress · Gray line: sampled visible ridge</text>
</svg>\n`;
}

await mkdir(output, { recursive: true });
const browser = await chromium.launch({ channel: 'chrome' });
try {
  const baseline = await measure(browser, resolve(options['baseline-root']));
  const selected = await measure(browser, options['selected-root'] && resolve(options['selected-root']));
  const metrics = { reference: artwork, baseline, selected };
  await writeFile(join(output, 'composition-metrics.json'), `${JSON.stringify(metrics, null, 2)}\n`);
  await writeFile(join(output, 'composition-anchors.svg'), diagram(baseline, selected));
  console.log('Wrote project-only composition metrics and anchor diagram.');
} finally {
  await browser.close();
}
