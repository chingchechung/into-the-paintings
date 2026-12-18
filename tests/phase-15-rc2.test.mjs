import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { Scene, PerspectiveCamera, Raycaster, Vector3, NormalBlending } from 'three';

// Can also run directly against the verified ZIP extraction.
const site = process.env.RC2_SITE ? pathToFileURL(resolve(process.env.RC2_SITE) + '/') : new URL('../', import.meta.url);
const load = name => import(new URL('src/' + name + '.js', site));
const q = name => load('worlds/qingming-riverside/' + name);
const { createDocumentLifecycle } = await load('document-lifecycle');
const { createMarkerDisplay, markerRange } = await load('education/marker-display');
const { CAMERA_MODE } = await load('camera-view');
const { updatePracticeMarkers } = await q('visual-prototype');
const { questionSites, createHandscrollWalkingSurface, riverReach, poolBounds } = await q('handscroll-layout');
const { createQingmingMarkerOptions } = await q('walking-markers');
const { ruyiMarkerStyle, motifRadius } = await q('ground-motif');
const { coreHalfWidth, createHandscrollTerrain } = await q('handscroll-terrain');
const { groundY, createRiversideLandscape } = await q('landscape-prototype');
const { createRainbowBridge } = await q('bridge-prototype');
const { createRiversideArchitecture } = await q('architecture-prototype');

// Build every regional obstacle group, including the market additions.
const scene = new Scene();
const landscape = createRiversideLandscape(scene, {width: coreHalfWidth * 2});
const architecture = createRiversideArchitecture();
const bridge = createRainbowBridge(architecture.createMarketStalls);
const river = (await q('river-prototype')).createRiverPrototype({reach:riverReach, pool:poolBounds});
const west = (await q('handscroll-west')).createWestReach({groundY});
const city = (await q('handscroll-city')).createCityReach({groundY});
const east = (await q('handscroll-east')).createEastReach({groundY});
const terrain = createHandscrollTerrain();
const cell = terrain.cells.find(c => c.id === 'land-4');
const market = (await q('market-scene')).createMarketScene({
  cell, library: west.library, boats: river.boats, bridge, architecture, firstId: 96,
});
architecture.footprints.push(...market.footprints);
(await q('city-scenes')).createCityScenes(city, west.library, 232);
(await q('waterfront-scene')).createWaterfront(east, west.library, 378);
(await q('garden-scene')).createGarden(east, west.library, 492);
const surface = createHandscrollWalkingSurface({bridge, landscape, architecture, reaches:[west, city, east]});
const options = createQingmingMarkerOptions(surface, questionSites);
const ids = options.markerAnchors.map(m => m.id);
const ground = [landscape.group, ...terrain.cells.map(c => c.group)];
for (const obj of ground) obj.updateMatrixWorld(true);

function fixture(t) {
  const colors = new Set();
  const ctx = new Proxy({ fill() { colors.add(this.fillStyle); } }, {
    get: (obj, key) => obj[key] ?? (() => {}),
  });
  globalThis.Path2D = class { arc() {} };
  globalThis.document = {createElement: tag => {
    assert.equal(tag, 'canvas');
    return {getContext: () => ctx};
  }};
  t.after(() => { delete globalThis.document; delete globalThis.Path2D; });
  const win = new EventTarget();
  const life = createDocumentLifecycle(win, {});
  const layer = new Scene();
  const markers = createMarkerDisplay(layer, {...options, ...ruyiMarkerStyle(surface, landscape.nearPaving, life)});
  const group = layer.children[0];
  const camera = new PerspectiveCamera();
  const learning = {walkingMarkers: true, setNearest(id) { this.nearest = id; }};
  function frame({mode = CAMERA_MODE.WALKING_VIEW, clean = false, reduced = false, quality = 'review'} = {}) {
    updatePracticeMarkers(markers, learning, clean, mode, camera, reduced, .016, quality);
    return markers.state();
  }
  function stand(i, dx = 0) {
    const {x,z,supportId} = options.markerAnchors[i];
    const y = surface.place(x + dx, z, supportId);
    assert.notEqual(y, null);
    camera.position.set(x + dx, y + 1.66, z);
  }
  const stop = () => win.dispatchEvent(new Event('pagehide'));
  t.after(stop);
  stand(0);
  return {markers, group, learning, frame, stand, stop, colors};
}

test('RC2 keeps all five sites and conforms across the full pavement, road edge and terrace', t => {
  assert.deepEqual(questionSites, [
    ['Q01', -19.4, 18.5, 'near-west-quay'], ['Q02', -192, 25.6, 'near-bank'],
    ['Q03', 177, -24, 'city-bank'], ['Q04', 330, 25, 'near-bank'], ['Q05', 483, 24, 'garden-terrace'],
  ]);
  const {markers, group, frame} = fixture(t);
  markers.setAttempt(ids, []);
  const before = surface.state(-19.4, 18.5);
  frame();
  const mesh = group.children[2];
  const ray = new Raycaster();
  ray.far = .32;
  const gaps = [];
  for (const {id, x, z, supportId} of options.markerAnchors) {
    for (let i = -20; i <= 20; i++) for (let j = -20; j <= 20; j++) {
      const a = x + i * motifRadius / 20, b = z + j * motifRadius / 20;
      assert(surface.canStand(a,b,supportId), id);
      const y = surface.sampleHeight(supportId,a,b);
      assert(Number.isFinite(y));
      // Inset boundary rays below float32 precision. Check the whole quad, including the transparent margin.
      ray.set(new Vector3(x + (a-x)*.9999, y + .16, z + (b-z)*.9999), new Vector3(0,-1,0));
      const top = ray.intersectObject(mesh)[0];
      const floor = ray.intersectObjects(ground)[0];
      assert(top && floor, `${id} missing sample at ${a}, ${b}`);
      const gap = top.point.y - floor.point.y;
      assert(Math.abs(gap - .006) < .00005, `${id} at ${a},${b} gap ${gap}`);
      gaps.push(gap);
    }
  }
  t.diagnostic(`${gaps.length} rays, ${Math.min(...gaps)} to ${Math.max(...gaps)} m lift`);
  assert.deepEqual(surface.state(-19.4,18.5), before);
});

test('one static daylight batch follows arrows, active IDs, completion, motion and view gates', t => {
  const {markers, group, learning, frame, stand, colors} = fixture(t);
  assert.equal(frame().drawCalls, 0);
  assert.equal(group.children.length, 0);
  const four = ids.slice(0,4);
  markers.setAttempt(four, []);
  assert.equal(frame({mode:CAMERA_MODE.PAINTING_VIEW}).drawCalls, 0);
  assert.equal(group.children.length, 0);
  const first = frame({mode: CAMERA_MODE.TRANSITIONING});
  assert.equal(learning.nearest, null);
  assert.equal(first.drawCalls, 3);
  assert.equal(first.circles.style, 'ruyi');
  assert.deepEqual(first.circles.visibleIds, four);
  const [arrows, labels, motif] = group.children;
  assert.equal(arrows.count, 4);
  assert.equal(labels.geometry.drawRange.count, 24);
  assert.equal(group.children.length, 3);
  const {geometry, material} = motif;
  assert.equal(material.depthTest, true);
  assert.equal(material.depthWrite, false);
  assert.equal(material.blending, NormalBlending);
  assert.equal(motif.layers.mask, 1);
  assert(colors.has('#d9a750') && colors.has('#439376'));
  const indices = () => Array.from(geometry.index.array.slice(0,geometry.drawRange.count));
  const uv = geometry.attributes.uv, pos = geometry.attributes.position;
  assert(indices().every(i => pos.getX(i) < 482 && uv.getX(i) <= .5));
  stand(4);
  assert.equal(frame().nearestId, null);
  markers.setAttempt(ids, ['Q01','Q05']);
  const full = frame({quality:'low', reduced:true});
  assert.equal(learning.nearest, 'Q05');
  assert.equal(arrows.count, 5);
  assert.deepEqual(full.circles.visibleIds, ids);
  assert.deepEqual(full.circles.completedIds, ['Q01','Q05']);
  assert.equal(full.circles.triangles, first.circles.triangles + 2);
  for (const i of indices()) {
    const x = pos.getX(i);
    const done = Math.abs(x + 19.4) < 1 || x > 482;
    assert(done ? uv.getX(i) >= .5 : uv.getX(i) <= .5);
  }
  const version = () => [pos.version, uv.version, geometry.index.version, material.map.version];
  const old = version();
  for (const opt of [{clean:true}, {mode:CAMERA_MODE.PAINTING_VIEW}]) {
    assert.deepEqual(frame(opt).circles.visibleIds, []);
    assert.equal(learning.nearest, null);
    assert.equal(group.visible, false);
  }
  assert.deepEqual(frame().circles.completedIds, ['Q01','Q05']);
  assert.deepEqual(version(), old);
  learning.walkingMarkers = false;
  markers.setAttempt([], []);
  assert.equal(frame().drawCalls, 0);
  learning.walkingMarkers = true;
  markers.setAttempt(ids, ['Q01','Q05']);
  assert.deepEqual(frame().circles.completedIds, ['Q01','Q05']);
  markers.setAttempt(four, []);
  frame();
  assert(indices().every(i => pos.getX(i) < 482 && uv.getX(i) <= .5));
  t.diagnostic(`${first.circles.triangles} / ${full.circles.triangles} ornament triangles`);
});

test('support reachability and the 2.65 m boundary stay independent of the ornament', t => {
  const {markers, frame, stand} = fixture(t);
  assert.equal(markerRange, 2.65);
  markers.setAttempt(ids, []);
  for (let i = 0; i < ids.length; i++) {
    stand(i);
    assert.equal(frame().nearestId, ids[i]);
  }
  stand(4,-2.649);
  assert.equal(frame().nearestId, 'Q05');
  stand(4,-2.651);
  assert.equal(frame().nearestId, null);
  assert.equal(options.canReachMarker({x:483,z:24}, {...options.markerAnchors[4],supportId:'near-bank'}), false);
});

test('leaving the painting releases the shared ornament once', t => {
  const {markers, group, frame, stop} = fixture(t);
  markers.setAttempt(ids, []);
  frame();
  const mesh = group.children[2];
  const released = [];
  for (const item of [mesh.material, mesh.material.map, mesh.geometry]) {
    item.addEventListener('dispose', () => released.push(item));
  }
  stop();
  stop();
  assert.equal(mesh.parent, null);
  assert.equal(released.length, 3);
  assert.equal(new Set(released).size, 3);
});

test('both document titles, selection details, museum links and accessible labels use the real entry', async t => {
  const html = await readFile(new URL('index.html', site), 'utf8');
  t.after(() => { delete globalThis.document; delete globalThis.window; delete globalThis.location; });
  for (const day of [false,true]) {
    class Element extends EventTarget {
      children = [];
      dataset = {};
      classList = {toggle() {}};
      append(...items) { this.children.push(...items); }
      setAttribute(key, val) { this[key] = val; }
    }
    const nodes = new Map([...html.matchAll(/\bid="([^"]+)"/g)].map(m => [m[1], new Element()]));
    const get = id => nodes.get(id);
    for (const id of ['world-title','world-subtitle']) {
      get(id).textContent = html.split('id="' + id + '">')[1].split('<')[0];
    }
    get('world-description').hidden = true;
    globalThis.location = {search: day ? '?painting=qingming-riverside' : ''};
    globalThis.window = new EventTarget();
    globalThis.document = { documentElement: new Element(), title: html.match(/<title>(.*?)<\/title>/)[1],
      createElement: () => new Element(), getElementById: get };
    // End the document after the synchronous UI has been built, before the async WebGL mount.
    const entry = new URL('src/main.js?title-check=' + day, site);
    document.createElement = () => {
      if (!get('stage').hidden) queueMicrotask(() => window.dispatchEvent(new Event('pagehide')));
      return new Element();
    };
    await import(entry);
    const en = 'Along the River During the Qingming Festival — Qing Court Version';
    const zh = '清明上河圖（清院本）';
    assert.equal(document.title, day ? zh + ' · ' + en : 'Starry Night · Hillside and Village');
    assert.equal(get('world-title').textContent, day ? zh : 'Starry Night');
    assert.equal(get('world-subtitle').textContent, day ? '1736' : 'Hillside and Village');
    assert.equal(get('world-description').hidden, !day);
    const [night, scroll] = get('painting-options').children;
    assert.equal(night.children[0].textContent, 'The Starry Night');
    assert.equal(scroll.children[0].textContent, en);
    assert.equal(scroll.children[1].textContent, zh + ' · Chen Mei, Sun Hu, Jin Kun, Dai Hong, and Cheng Zhidao · 1736');
    assert.equal((day ? scroll : night)['aria-current'], 'true');
    assert.equal(get('museum-link').href, day ? 'https://theme.npm.edu.tw/selection/Article.aspx?sNo=04000988'
      : 'https://www.moma.org/collection/works/79802');
    if (day) {
      assert.equal(get('world-description').textContent, en);
      assert.equal(get('stage')['aria-label'], document.title);
      assert(get('world')['aria-label'].includes(en));
      assert.equal(get('museum-name').textContent, 'Original at National Palace Museum, Taipei');
      assert.doesNotMatch(get('status').textContent, /prototype|development/i);
    }
  }
});

test('Starry Night rosette, shared marker display, progression and formal anchors retain RC1 content', async () => {
  const pins = await readFile(new URL('../docs/evidence/phase-15/pr28-sha256.txt', import.meta.url),'utf8');
  const paths = ['src/education/magic-circles.js','src/education/markers.js','src/education/marker-display.js',
    'src/starry-night.js','src/education/session.js','src/education/contract.js','src/education/learning.js',
    'src/worlds/qingming-riverside/handscroll-layout.js','src/worlds/qingming-riverside/walking-surfaces.js'];
  for (const path of paths) {
    const data = await readFile(new URL(path,site),'utf8');
    const lf = data.replaceAll('\r\n','\n');
    const versions = process.env.RC2_SITE ? [data] : [lf, lf.replaceAll('\n','\r\n')];
    assert(versions.some(s => pins.includes(createHash('sha256').update(s).digest('hex') + '  ' + path)),path);
  }
});
