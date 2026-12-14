"""Build twice in fresh isolated directories. Only normalize documented JS line endings."""
from pathlib import Path
import json
import subprocess
import sys
from zipfile import ZipFile

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from package_zip import collect_paths, digest, package

phase = Path('.review-output/phase-12c2').absolute()
refine = sys.argv[2:] == ['--lod']
target = Path(sys.argv[1]).absolute()
baseline = Path('.review-output/phase-12b/production/verification/into-the-paintings-phase-12b2-verification-web.zip')
if refine:
    baseline = phase / 'verification/into-the-paintings-phase-12c2-verification-web.zip'
    phase = phase/'refinement'
assert phase.resolve() == phase and target.parent == phase
assert digest(baseline.read_bytes()) == (
    'abd5f88460029ea7a1f4fce4fa3e2144ff9324565175b2115ccfed9457a24a22' if refine else
    '9f601c3b95229c44409b9153d5d3b4b40549842229bc8643266f0d912e7bb29b')
name = 'into-the-paintings-phase-12c2-verification-web.zip'
if refine:
    name = 'into-the-paintings-phase-12c2-lod-verification-web.zip'
target.mkdir(exist_ok=True)
assert target.resolve() == target and not any((target/f).exists() for f in ('repeat','static','build',name))
source = 'src/worlds/qingming-riverside/'
changes = {source + f + '.js' for f in ('handscroll-city','handscroll-east','handscroll-west','greybox-parts','visual-prototype')}
if refine:
    changes = {source+'modular-building-'+s+'.js' for s in ('assets','batches','resources','review')}
    changes.add(source+'visual-prototype.js')
tool = 'npm.cmd' if sys.platform == 'win32' else 'npm'
results = []
with ZipFile(baseline) as accepted:
    assert len(accepted.namelist()) == (262 if refine else 149) and not accepted.testzip()
    for folder in (target, target/'repeat'):
        if folder != target:
            folder.mkdir()
        site = folder/'build'
        subprocess.run([tool,'run','build','--','--output',str(site)], check=True)
        paths = collect_paths(site)
        assert len(paths) == (266 if refine else 262) and set(accepted.namelist()) <= set(paths)
        new = set(paths) - set(accepted.namelist())
        models = {s for s in paths if s.startswith('assets/worlds/qingming-riverside/ordinary/')}
        assert sum(s.endswith('.glb') for s in models) == 102
        assert sum(s.endswith('.png') for s in models) == 6
        if refine:
            scripts = {source+'modular-building-'+s+'.js' for s in ('far','far-index','policy')}
            assert new == scripts | {'assets/worlds/qingming-riverside/building-far.bin'}
        else:
            assert models <= new
            assert new-models == {source+'modular-building-'+s+'.js' for s in ('registry','assets','batches','review','resources')}
        assert sum(s.endswith('.glb') and 'qingming-riverside' in s for s in set(accepted.namelist())-models) == 36
        for path in paths:
            file = site/path
            data = file.read_bytes()
            if path in changes or path in new:
                if path.endswith('.js'):
                    file.write_bytes(data.replace(b'\r\n',b'\n'))
                continue
            original = accepted.read(path)
            if data != original and path.endswith(('.js','.html','.css','.txt','.json')):
                lf = data.replace(b'\r\n',b'\n')
                data = lf.replace(b'\n',b'\r\n') if b'\r\n' in original else lf
                file.write_bytes(data)
            assert data == original, path
        results.append(package(site,folder,name,paths))
assert results[0] == results[1] and (target/name).read_bytes() == (target/'repeat'/name).read_bytes()
with ZipFile(target/name) as archive:
    archive.extractall(target/'static')
for item in json.loads((target/'runtime-inventory.json').read_bytes())['files']:
    assert digest((target/'static'/item['path']).read_bytes()) == item['sha256']
print(json.dumps(results[0]))