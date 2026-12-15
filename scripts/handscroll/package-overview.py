"""Build and compare two clean sites, then reopen the distributable ZIP."""
import json
from pathlib import Path
import subprocess
import sys
from zipfile import ZipFile

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from package_zip import collect_paths, digest, package

target = Path('.review-output/phase-12c4a/final').absolute()
name = 'into-the-paintings-phase-12c4a-verification-web.zip'
baseline = json.loads(Path('docs/evidence/phase-12c3a/runtime-inventory.json').read_bytes())
old = Path('.review-output/phase-12c3a/verification') / baseline['archive']
if old.exists():
    assert digest(old.read_bytes()) == baseline['zipSha256']
expected = {f['path']: f['sha256'] for f in baseline['files']}
source = 'src/worlds/qingming-riverside/'
additional = {source+'handscroll-'+p for p in
              ['overview.js', 'mapping.js', 'image.js', 'diagram.svg', 'overview.css']}
assert len(expected) == 289 and not additional.intersection(expected)
changes = additional | {source+'visual-prototype.js'}
expected.update(dict.fromkeys(additional))
assert target.resolve() == target and not any(p.endswith(('.jpg', '.jpeg')) for p in expected)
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
            assert b'research-data/' not in data and b'data:image' not in data
            file.write_bytes(data.replace(b'\r\n', b'\n'))
            continue
        # Reproduce recorded line endings even on a different checkout.
        if digest(data) != sha and path.endswith(('.js', '.html', '.css', '.txt', '.json')):
            lf = data.replace(b'\r\n', b'\n')
            data = lf if digest(lf) == sha else lf.replace(b'\n', b'\r\n')
            file.write_bytes(data)
        assert digest(data) == sha, path
    assert (site/source/'handscroll-image.js').read_text('utf8').endswith('export const panorama = null;\n')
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
