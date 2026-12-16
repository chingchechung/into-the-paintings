"""Validate the local evidence and emit compact Markdown tables on stdout."""
from pathlib import Path
import hashlib
import json
import zipfile

root = Path('.review-output')
old = root/'phase-12c4d'
base = root/'phase-12c4e'


def read(path):
    return json.loads((path/'report.json').read_bytes())


def table(columns, rows):
    def line(values):
        return '| ' + ' | '.join(map(str, values)) + ' |'
    print(line(columns))
    print(line(['---']*len(columns)))
    for row in rows:
        print(line(row))
    print()


def both(series):
    return '/'.join(f"{series[k+'Ms']:.1f}" for k in ('p50', 'p95'))


def render(r):
    t = r['timing']
    def passes(prefix):
        return f"{t[prefix+'DrawsMedian']}/{t[prefix+'TrianglesMedian']}"
    gpu = r['gpuMedianMs']
    return [f"{r['drawCallMedian']}/{r['triangleMedian']}", passes('main'), passes('reflection'),
            both(t['frameCPU']), both(t['submittedIntervals']), f"{gpu:.2f}" if gpu is not None else '—',
            both(t['actorUpdate']), '/'.join(str(t['overMs'][n]) for n in ['33', '50', '100']),
            t['submittedIntervals']['samples']]


def compare(runs):
    data = []
    for pair in zip(*runs, strict=True):
        a, b = pair
        assert (a['name'], a['pose'], a['fov'], a['quality']) == (b['name'], b['pose'], b['fov'], b['quality'])
        for label, r in zip(('#23', 'R3'), pair):
            assert r['water'] == r['river']['actualMode'] == ('b' if r['quality'] == 'review' else 'a')
            assert r['timing']['hiddenCallbacks'] == 0 and r['buildings']['rebuilds']['count'] == 9
            assert len(r['buildings']['placements']) == 56
            assert all(p['activeLod'] == 0 and not p['proxyVisible'] for p in r['buildings']['placements'].values())
            if r['name'] in ('long', 'sprint', 'through'):
                full = r['name'] != 'through'
                assert r['timing']['regions'] == (['R1', 'R2a'] if full else []) + ['R2b', 'R3', 'R4']
                assert r['end']['position'][0] > 272 and abs(r['end']['position'][2]+24) < .45
            data.append([a['name'], label, *render(r)])
    assert len(data) == 42
    return data


def loading(versions):
    rows = []
    for (name, data), letter in zip(versions.items(), 'abcde', strict=True):
        folder = root/('phase-12c4'+letter)/'final'
        inv = json.loads((folder/'runtime-inventory.json').read_bytes())
        path = folder/inv['archive']
        assert hashlib.sha256(path.read_bytes()).hexdigest() == inv['zipSha256']
        with zipfile.ZipFile(path) as files:
            assert sorted(files.namelist()) == sorted(e['path'] for e in inv['files'])
            assert [p for p in files.namelist() if p.startswith('assignments/')] == ['assignments/manifest.json']
            assert json.loads(files.read('assignments/manifest.json')) == {'schemaVersion': 1, 'units': []}
            assert all(hashlib.sha256(files.read(e['path'])).hexdigest() == e['sha256'] for e in inv['files'])
        for s in data['loads']:
            rows.append([name, s['quality'], f"{len(inv['files'])} / {inv['zipBytes']:,} / {inv['runtimeBytes']:,}",
                         s['files'], f"{s['bodyBytes']:,}", *[round(s[k]) for k in ('assets', 'first', 'lastResponse')]])
    return rows


def visible(views, quality):
    def counts(r):
        c = r['count']
        return f"{c['depthVisible']}/{c['atLeast16px']}"

    def split(r):
        g = r['count']['groups']
        return '/'.join(str(g.get(k,{}).get('visible',0)) for k in ('dynamic', 'semi', 'static'))

    def resources(r):
        a = r['count']['resources']
        return '/'.join(str(a[k]) for k in ('geometries', 'materials', 'textures', 'instancedMeshes', 'instances'))

    rows = []
    for a, b in zip(*(v['runs'] for v in views), strict=True):
        assert a['pose'] == b['pose'] and a['name'] == b['name'] and a['quality'] == b['quality']
        if b['quality'] == quality:
            rows.append([b['name'], counts(a), counts(b), split(a), split(b), b['count']['groups']['R3']['visible'],
                         resources(a), resources(b)])
    assert len(rows) == 35
    return rows


def report():
    versions = {v: read(old/('timing-pr'+v[1:])) for v in ('#20', '#21', '#22')}
    versions.update({'#23': read(base/'timing-pr23'), 'R3': read(base/'timing-city')})
    earlier = read(old/'timing-dense')
    views = [read(base/n) for n in ('control23', 'city')]
    for r in [*versions.values(), earlier, *views]:
        assert not r['errors'] and r['gpu'] == earlier['gpu'] and r['browser'] == earlier['browser']
    print('## Archive and local load samples\n')
    table(['Build', 'Quality', 'Files / ZIP B / unpacked B', 'Requests', 'Decoded B', 'Assets', 'First', 'Last'],
          loading(versions))
    headers = ['Pose', 'Build', 'Total', 'Main', 'Mirror', 'CPU', 'Interval', 'GPU', 'Actors', '>33/50/100', 'Frames']
    for quality in ('review', 'low'):
        print('## '+quality.title()+' · cumulative controls\n')
        trend = []
        for name in ('C2', 'far', 'up'):
            poses = []
            for v, result in {**dict(list(versions.items())[:3]), '#23 old': earlier,
                              '#23': versions['#23'], 'R3': versions['R3']}.items():
                r = next(x for x in result['runs'] if x['name'] == name and x['quality'] == quality)
                poses.append(r['pose'])
                trend.append([name, v, *render(r)])
            assert all(p == poses[0] for p in poses)
        table(headers, trend)
        print('## '+quality.title()+' · paired trials\n')
        table(headers, compare([[r for r in versions[v]['runs'] if r['quality'] == quality] for v in ('#23', 'R3')]))
        print('## '+quality.title()+' · visible figures and scene resources\n')
        table(['Pose', '#23', 'R3', 'D/S/F before', 'D/S/F after', 'New', 'Resources before', 'Resources after'],
              visible(views, quality))


if __name__ == '__main__':
    report()
