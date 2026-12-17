// Controller-level RC1 probe. No browser, rendering, privileged keys or real destinations.
import assert from 'node:assert/strict';
import { Scene } from 'three';
import { sampleUnit, formUrl, videoUrl } from './education-contract-cases.mjs';

export const units = [sampleUnit(1, 4), sampleUnit(2, 5, 'S02')];
for (const unit of units) {
  unit.title = `RC1 synthetic v${unit.schemaVersion} · ${unit.questions.length} questions`;
  for (const q of unit.questions) q.prompt = 'Local test only. Do not follow the video or form links.';
}
export const manifest = { schemaVersion: 1, units: units.map(({unitId, title}) =>
  ({unitId, title, file: unitId + '.json'})) };

// Use the shipped surface solvers and world-specific anchors. These are
// support placements near each marker, not a rendering or a navigation run.
export async function markerProbes(load) {
  const star = await load('education/markers');
  const { walkingSurface } = await load('scene');
  const q = name => load('worlds/qingming-riverside/' + name);
  const { createHandscrollWalkingSurface, questionSites } = await q('handscroll-layout');
  const { createQingmingMarkerOptions } = await q('walking-markers');
  const { createRiversideLandscape, groundY } = await q('landscape-prototype');
  const { coreHalfWidth } = await q('handscroll-terrain');
  const architecture = (await q('architecture-prototype')).createRiversideArchitecture();
  const bridge = (await q('bridge-prototype')).createRainbowBridge(architecture.createMarketStalls);
  const landscape = createRiversideLandscape(new Scene(), { width: coreHalfWidth * 2 });
  const reaches = [(await q('handscroll-west')).createWestReach({ groundY }),
    (await q('handscroll-city')).createCityReach({ groundY }),
    (await q('handscroll-east')).createEastReach({ groundY })];
  const solver = createHandscrollWalkingSurface({ architecture, bridge, landscape, reaches });
  const { markerAnchors, canReachMarker } = createQingmingMarkerOptions(solver, questionSites);
  const { findNearestMarker } = await load('education/marker-display');
  const { PLAYER } = await load('player-config');
  const origins = [[-19.4,20.1], [-192,24], [175,-24], [328,25], [481,24]];
  return {
    'starry-night'(index, active) {
      const {x, y, z} = star.markerAnchors[index];
      return star.nearestEligibleMarker({x, y: y + PLAYER.eyeHeight, z},
        star.markerAnchors.filter(m => active.includes(m.id)), walkingSurface);
    },
    'qingming-riverside'(index, active) {
      const [x,z] = origins[index];
      assert.notEqual(solver.place(x, z, markerAnchors[index].supportId), null);
      return findNearestMarker({x,z}, markerAnchors.filter(m => active.includes(m.id)),
        null, null, canReachMarker);
    },
  };
}

// Minimal element adapter for just the events consumed by learning.js and
// world-controls.js. Fail on missing IDs in the real, extracted document.
class Element {
  handlers = new Map();
  classList = { toggle() {} };
  open = false;
  addEventListener(name, handler) {
    assert(!this.handlers.has(name), 'Unexpected duplicate ' + name);
    this.handlers.set(name, handler);
  }
  fire(name, event = {}) {
    return this.handlers.get(name)({ target: this, currentTarget: this, preventDefault() {}, ...event });
  }
  replaceChildren(...items) { this.options = items; this.value = items[0]?.value ?? ''; }
  append(...items) { this.children = items; }
  focus() { document.activeElement = this; }
  setAttribute(key, value) { this[key] = value; }
  toggleAttribute(key, value) { this[key] = value; }
  removeAttribute(key) { delete this[key]; }
  querySelectorAll() { return []; }
  showModal() { this.open = true; }
  close(value) { this.open = false; this.returnValue = value; this.fire('close'); }
}

export async function exercise({ load, html, nearest, base, assignmentURL, faults, world }) {
  const { createLearning } = await load('education/learning');
  const { createWorldControls } = await load('world-controls');
  const { createDocumentLifecycle } = await load('document-lifecycle');
  const nodes = new Map([...html.matchAll(/\bid="([^"]+)"/g)].map(m => [m[1], new Element()]));
  const el = id => { assert(nodes.has(id), id); return nodes.get(id); };
  const before = { fetch: globalThis.fetch, FormData: globalThis.FormData };
  const requests = [];
  Object.assign(globalThis, {
    document: Object.assign(new Element(), { getElementById: el, createElement: () => new Element() }),
    Option: class { constructor(text, value) { this.text = text; this.value = value; } },
    FormData: class { constructor(form) { this.get = key => form[key]; } },
    fetch(url, options) {
      assert.equal(new URL('.', url).href, assignmentURL.href);
      assert.equal(options.cache, 'no-store');
      assert.equal(options.redirect, 'manual');
      const file = url.href.slice(assignmentURL.href.length);
      assert.match(file, /^(manifest|S0[12])\.json$/);
      requests.push(file);
      return before.fetch(new URL('assignments/' + file, base), options);
    },
  });
  try {
    let active, enabled, restored = 0, reloads = 0;
    const canvas = el('world'), stage = el('stage');
    const win = Object.assign(new EventTarget(), { location: { reload() { reloads++; } } });
    const life = createDocumentLifecycle(win, stage);
    const learning = createLearning({ canvas, setInputEnabled: v => { enabled = v; },
      onMarkers: ids => { active = ids; } });
    life.onStop(learning.stop);
    const controls = createWorldControls({ stage, canvas, learning,
      restore() { restored++; learning.setNearest(null); } });
    const state = learning.state;
    const click = id => el(id).fire('click');
    const refresh = () => click('assignment-refresh');
    const start = async id => {
      el('assignment-select').value = id;
      const loading = click('assignment-start');
      if (el('assignment-confirm').open) el('assignment-confirm').close('replace');
      await loading;
    };
    const mode = value => {
      el('learning-mode').value = value;
      el('learning-mode').fire('change');
    };
    function open(index) {
      const marker = nearest(index, active);
      assert.equal(marker, 'Q0' + (index + 1));
      learning.setNearest(marker);
      assert.match(el('question-prompt').textContent, /· X$/);
      document.fire('keydown', { code: 'KeyX', target: canvas });
      assert.equal(state().questionId, marker);
      assert.equal(enabled, false);
      assert.equal(el('question-video').href, videoUrl);
      assert.match(el('question-prompt-text').textContent, /Local test/);
    }
    function answer(label) {
      const form = el('question-answer');
      form.answer = label;
      form.fire('change');
      form.fire('submit');
    }
    function gate(unlocked) {
      assert.equal(state().formEligible, unlocked);
      for (const link of ['assignment-form','question-form']) {
        assert.equal(el(link).href, unlocked ? formUrl : undefined);
        assert.equal(el(link).hidden, !unlocked);
      }
    }
    await learning.start();
    assert.equal(state().unitId, null);
    assert.deepEqual(active, []);
    if (!world) {
      assert.equal(state().listStatus, 'empty');
      assert.equal(el('assignment-start').disabled, true);
      assert.match(el('assignment-status').textContent, /No published assignments/);
      assert.deepEqual(requests, ['manifest.json']);
      return;
    }
    await refresh();
    assert.equal(state().availableUnits, 2);
    assert.deepEqual(requests, ['manifest.json','manifest.json']);
    for (const unit of units) {
      await start(unit.unitId);
      assert.equal(state().unitId, unit.unitId);
      assert.equal(state().demo, false);
      assert.equal(state().passedCount, 0);
      assert.deepEqual(active, unit.questions.map(q => q.id));
      if (unit === units[0]) {
        assert.equal(nearest(4, active), null);
        learning.setNearest('Q05');
        document.fire('keydown', { code: 'KeyX', target: canvas });
        assert.equal(state().questionId, null);
      }
      for (const [i, q] of unit.questions.entries()) {
        open(i);
        gate(false);
        assert.equal(el('question-options').options.length, q.options.length);
        answer(q.correctOption ? 'A' : 'B');
        assert.match(el('question-feedback').textContent, /Incorrect/);
        assert.equal(state().passedCount, i);
        gate(false);
        answer(q.correctOption ?? q.correctOptions[i % 2]);
        assert.equal(state().passedCount, i + 1);
        assert.equal(el('question-explanation-video').href, videoUrl);
        gate(i + 1 === unit.questions.length);
        click('question-close');
        assert.equal(enabled, true);
        if (i === 0) {
          click('restore');
          click('clean');
          assert(controls.clean);
          click('show-controls');
          mode('art');
          assert.deepEqual(active, []);
          assert.equal(learning.walkingMarkers, false);
          mode('practice');
          assert.deepEqual(state().passedIds, ['Q01']);
          if (faults && unit === units[0]) await faults({ start, refresh, state, el });
        }
      }
      for (let i = 0; i < unit.questions.length; i++) {
        open(i);
        gate(true);
        click('question-close');
      }
    }
    assert.equal(restored, 2);
    open(0);
    win.dispatchEvent(new Event('pagehide'));
    for (let i = 0; i < 2; i++) win.dispatchEvent(Object.assign(new Event('pageshow'), { persisted: true }));
    assert.equal(reloads, 1);
    assert(stage.hidden && stage.inert);
    assert.equal(state().unitId, null);
    assert.deepEqual(active, []);
    assert.equal(state().modalOpen, false);
    gate(false);
    console.log(world, 'S01 + S02, marker probes, X, retry, Form gate, practice/art, teardown OK');
  } finally {
    Object.assign(globalThis, before);
    delete globalThis.document;
    delete globalThis.Option;
  }
}
