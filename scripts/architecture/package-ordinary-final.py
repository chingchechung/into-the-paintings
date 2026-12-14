"""Rebuild twice against the accepted study inventory and verify the extraction."""
import json
from pathlib import Path
import subprocess
import sys
from zipfile import ZipFile

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from package_zip import collect_paths, digest, package

target = Path('.review-output/phase-12c2/final/verification').absolute()
name = 'into-the-paintings-phase-12c2-final-verification-web.zip'
study = Path('docs/evidence/phase-12c2/fixed-lod-study/inventory.json')
expected = {f['path']: f['sha256'] for f in json.loads(study.read_bytes())['entries']}
source = 'src/worlds/qingming-riverside/'
changes = {source+'modular-building-assets.js', source+'visual-prototype.js'}
assert len(expected) == 266 and target.resolve() == target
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
        if path in changes:
            file.write_bytes(data.replace(b'\r\n', b'\n'))
            continue
        # Reproduce the recorded study line endings even on a different checkout.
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
print(json.dumps(results[0]))
