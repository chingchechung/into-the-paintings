// Standalone Node verification of the ZIP extraction and a fresh course copy.
// Never point this script at a live site or a teacher's assignments directory.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { copyFile, constants, mkdir, mkdtemp, readFile, readdir, realpath, writeFile } from 'node:fs/promises';
import { extname, join, relative, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { serveSite } from '../scripts/serve.mjs';
import { exercise, markerProbes, units as templates } from './phase-15-practice.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const parent = join(root, '.review-output/phase-15');
export async function verifySite(version, frozen, pins, releaseSite) {
  assert(['rc1', 'rc2', 'release'].includes(version));
  const release = version === 'release';
  const dir = release ? join(root, '.release-artifacts/v1.1.0') : join(parent, version);
  const site = release ? resolve(releaseSite) : join(dir, 'static');
  const load = name => import(pathToFileURL(join(site, 'src', name + '.js')).href);
  const sha = data => createHash('sha256').update(data).digest('hex');
  const zip = release ? 'into-the-paintings-v1.1.0-web.zip' : 'into-the-paintings-v1.1.0-' + version + '-web.zip';
  assert.equal(relative(site, await realpath(site)), '');
  const inv = JSON.parse(await readFile(join(dir, 'runtime-inventory.json')));
  assert.equal(inv.archive, zip);
  assert.equal(inv.zipSha256, frozen);
  assert.equal(sha(await readFile(join(dir, zip))), frozen);
  assert.equal(await readFile(join(dir, 'SHA256SUMS.txt'), 'utf8'), frozen + '  ' + zip + '\n');
  assert.deepEqual(inv.files.map(f => f.sha256 + '  ' + f.path), pins);
  const paths = await readdir(site, { recursive: true, withFileTypes: true });
  assert(paths.every(p => p.isFile() || p.isDirectory()));
  assert.deepEqual(paths.filter(p => p.isFile()).map(p =>
    relative(site, join(p.parentPath, p.name)).replaceAll('\\', '/')).sort(), inv.files.map(f => f.path));
  const check = (data, entry) => {
    assert.equal(data.byteLength, entry.bytes, entry.path);
    assert.equal(sha(data), entry.sha256, entry.path);
  };
  for (const f of inv.files) check(await readFile(join(site, f.path)), f);
  const html = await readFile(join(site, 'index.html'), 'utf8');
  // The two citation anchors are deliberate outbound links. No remote subresources.
  const external = [...html.matchAll(/<(\w+)\b[^>]*?\s(?:src|href)="((?:https?:)?\/\/[^"]+)"/gi)];
  assert.deepEqual(external.map(([, tag, url]) => [tag, url]), [
    ['a', 'https://www.moma.org/collection/works/79802'],
    ['a', 'https://www.data.gouv.fr/datasets/rge-alti-r'],
  ]);
  const imports = JSON.parse(html.match(/<script type="importmap">([\s\S]*?)<\/script>/)[1]).imports;
  assert(Object.values(imports).every(path => path.startsWith('./vendor/three/')));
  const { resolvePainting, paintingUrl } = await load('painting-registry');
  const probes = await markerProbes(load);
  const assignmentURL = pathToFileURL(join(site, 'assignments') + '/');
  const nested = '/course/digital-electronics/into-the-paintings/';
  const mime = { '.js': 'application/javascript', '.html': 'text/html', '.css': 'text/css',
    '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.glb': 'model/gltf-binary',
    '.json': 'application/json', '.bin': 'application/octet-stream', '.txt': 'text/plain', '': 'text/plain' };

  async function loopback(folder, mount, run) {
    const { server } = await serveSite({ root: folder, mount, port: 0 });
    const base = new URL('http://127.0.0.1:' + server.address().port + mount);
    try { await run(base); }
    finally { await new Promise(resolve => server.close(resolve)); }
  }
  for (const mount of ['/', nested]) await loopback(site, mount, async base => {
    const get = file => fetch(new URL(file, base), { redirect: 'error' });
    for (const f of inv.files) {
      const response = await get(f.path);
      assert.equal(response.status, 200, f.path);
      assert.equal(response.headers.get('content-type').split(';')[0], mime[extname(f.path)], f.path);
      check(new Uint8Array(await response.arrayBuffer()), f);
    }
    for (const [query, id] of [['','starry-night'], ['?painting=starry-night','starry-night'],
      ['?painting=qingming-riverside','qingming-riverside'], ['?painting=unknown','starry-night'],
      ['?painting=starry-night&painting=qingming-riverside','starry-night']]) {
      const response = await get(query);
      assert.equal(response.status, 200);
      assert.equal(await response.text(), html);
      assert.equal(resolvePainting(new URL(response.url).searchParams).id, id);
      assert.equal(paintingUrl(response.url, id).pathname, mount);
    }
    for (const file of ['missing.js', 'assignments/S01.json', 'research-data/file', '.git/config',
      '.review-output/phase-15/rc1/runtime-inventory.json', ...(mount === '/' ? [] : ['/index.html'])]) {
      assert.equal((await get(file)).status, 404);
    }
    assert.deepEqual(await (await get('assignments/manifest.json')).json(), { schemaVersion: 1, units: [] });
    await exercise({ load, html, base, assignmentURL });
    console.log(mount, inv.files.length, 'files verified, MIME, entry queries, 404 and empty controller OK');
  });

  // Only the fresh generated sibling may receive synthetic or broken units.
  // Copy exactly the approved files, never recurse into other review outputs.
  const copy = await mkdtemp(join(parent, version === 'rc1' ? 'courses-' : version + '-courses-'));
  for (const { path } of inv.files) {
    if (path.startsWith('assignments/')) continue;
    const to = join(copy, path);
    await mkdir(resolve(to, '..'), { recursive: true });
    await copyFile(join(site, path), to, constants.COPYFILE_EXCL);
  }
  const courses = join(copy, 'assignments');
  await mkdir(courses);
  const put = (name, value) => writeFile(join(courses, name + '.json'),
    typeof value === 'string' ? value : JSON.stringify(value, null, 2) + '\n');
  const units = templates.map(unit => ({ ...unit, title: unit.title.replace('RC1', version.toUpperCase()) }));
  const manifest = { schemaVersion: 1, units: units.map(({unitId, title}) =>
    ({unitId, title, file: unitId + '.json'})) };
  await put('manifest', manifest);
  await put('S01', units[0]);

  async function faults({ start, refresh, state, el }) {
    const unchanged = regex => {
      assert.equal(state().unitId, 'S01');
      assert.deepEqual(state().passedIds, ['Q01']);
      assert.equal(state().formEligible, false);
      assert.equal(el('assignment-status')['data-error'], true);
      assert.match(el('assignment-status').textContent, regex);
    };
    await start('S02');
    unchanged(/S02\.json.*HTTP 404/);
    for (const [data, regex] of [['{', /not readable JSON/],
      [{ ...units[1], questions: [] }, /S02\.json.*questions/],
      [{ ...units[1], unitId: 'S03' }, /S02\.json.*unitId/],
      [{ ...units[1], title: 'Different' }, /different title/]]) {
      await put('S02', data);
      await start('S02');
      unchanged(regex);
    }
    await put('S02', units[1]);
    await put('manifest', { schemaVersion: 1, units: [manifest.units[0], manifest.units[0]] });
    await refresh();
    unchanged(/manifest\.json.*Refresh list/);
    assert.equal(el('assignment-start').disabled, true);
    await put('manifest', manifest);
    await refresh();
    assert.equal(state().listStatus, 'ready');
    assert.equal(state().availableUnits, 2);
    assert.equal(el('assignment-status')['data-error'], false);
    assert.deepEqual(state().passedIds, ['Q01']);
    console.log('Six HTTP/validation failures preserved progress, reported errors and recovered');
  }
  await loopback(copy, nested, async base => {
    for (const [i, world] of ['starry-night','qingming-riverside','starry-night','qingming-riverside'].entries()) {
      const url = paintingUrl(base, world);
      assert.equal(resolvePainting(url.searchParams).id, world);
      assert.equal(await (await fetch(url)).text(), html);
      await exercise({ load, html, base, assignmentURL, nearest: probes[world], world, faults: i === 0 ? faults : null });
    }
  });
  assert.deepEqual(await readdir(join(site, 'assignments')), ['manifest.json']);
  assert.deepEqual(JSON.parse(await readFile(join(site, 'assignments/manifest.json'))), { schemaVersion: 1, units: [] });
  console.log('Isolated synthetic site:', relative(root, copy));
  console.log(version.toUpperCase(), 'unchanged. No browser, external navigation, video access or Form submissions.');
}
