"""Rebuild twice against the accepted study inventory and verify the extraction."""
import json
from pathlib import Path
import subprocess
import sys
from zipfile import ZipFile

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from package_zip import collect_paths, digest, package

target = Path('.review-output/phase-12c3a/verification').absolute()
name = 'into-the-paintings-phase-12c3a-verification-web.zip'
study = Path('docs/evidence/phase-12c2/final/runtime-inventory.json')
expected = {f['path']: f['sha256'] for f in json.loads(study.read_bytes())['files']}
source = 'src/worlds/qingming-riverside/'
baseline = json.loads(study.read_bytes())
old = Path('.review-output/phase-12c2/final/verification') / baseline['archive']
if old.exists():
    assert digest(old.read_bytes()) == '470ef6c5abacf69f777650207f69c28565d23fe809efdd12c76bbf95e67c43cd'
changes = {source+n+'.js' for n in ('modular-building-assets', 'visual-prototype', 'handscroll-west',
                                     'architecture-prototype', 'modular-building-batches', 'modular-building-review')}
evidence = Path('docs/evidence/phase-12c3a')
hosts = json.loads((evidence/'ownership.json').read_bytes())
additional = {'assets/worlds/qingming-riverside/ordinary/'+p['id']+'-lod0.glb'
              for p in hosts['ordinary']+[hosts['theater']]}
assert len(additional) == 22 and not additional.intersection(expected)
assert len(expected) == 266 and target.resolve() == target
additional.add(source+'architecture-catalog.js')
changes.update(additional)
expected.update(dict.fromkeys(additional))
target.mkdir(parents=True, exist_ok=False)
tool = 'npm.cmd' if sys.platform == 'win32' else 'npm'
results = []
for folder in (target, target/'repeat'):
    if folder != target:
        folder.mkdir()
    site = folder/'build'
    subprocess.run([tool, 'run', 'build', '--', '--output', str(site)], check=True)
    assert collect_paths(site) == sorted(expected)
    for path, sha in expected.items():
        file = site/path
        data = file.read_bytes()
        if path in changes and path.endswith('.js'):
            file.write_bytes(data.replace(b'\r\n', b'\n'))
            continue
        if path in additional:
            assert data == Path(path).read_bytes()
            continue
        # Reproduce the recorded baseline line endings even on a different checkout.
        if digest(data) != sha and path.endswith(('.js', '.html', '.css', '.txt', '.json')):
            lf = data.replace(b'\r\n', b'\n')
            data = lf if digest(lf) == sha else lf.replace(b'\n', b'\r\n')
            file.write_bytes(data)
        assert digest(data) == sha, path
    results.append(package(site, folder, name, list(expected)))

assert results[0] == results[1] and (target/name).read_bytes() == (target/'repeat'/name).read_bytes()
with ZipFile(target/name) as archive:
    assert archive.testzip() is None
    archive.extractall(target/'static')
files = json.loads((target/'runtime-inventory.json').read_bytes())['files']
assert {f['path'] for f in files if f['sha256'] != expected[f['path']]} == changes
assert collect_paths(target/'static') == sorted(expected)
for entry in files:
    assert digest((target/'static'/entry['path']).read_bytes()) == entry['sha256']
assert [r['path'] for r in files if r['path'].startswith('assignments/')] == ['assignments/manifest.json']
assert json.loads((target/'static/assignments/manifest.json').read_bytes()) == {'schemaVersion': 1, 'units': []}
(evidence/'runtime-inventory.json').write_bytes((target/'runtime-inventory.json').read_bytes())
print(json.dumps(results[0]))
