"""Build twice in fresh isolated directories. Only normalize documented JS line endings."""
from pathlib import Path
import json
import subprocess
import sys
from zipfile import ZipFile

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from package_zip import collect_paths, digest, package

phase = Path('.review-output/phase-12b/production').absolute()
target = Path(sys.argv[1]).absolute()
baseline = Path('.review-output/phase-12a/production-final/zip/into-the-paintings-phase-12a2-verification-web.zip')
assert phase.resolve() == phase and target.parent == phase
assert digest(baseline.read_bytes()) == 'd8a009f625f16be1b25f558013b48f99854cadf3c90cced5ed2c9c8ead6ff2d8'
name = 'into-the-paintings-phase-12b2-verification-web.zip'
target.mkdir()
source = 'src/worlds/qingming-riverside/'
changes = {source + f + '.js' for f in ('handscroll-city','handscroll-east','handscroll-cells','visual-prototype')}
tool = 'npm.cmd' if sys.platform == 'win32' else 'npm'
results = []
with ZipFile(baseline) as accepted:
    assert len(accepted.namelist()) == 113 and not accepted.testzip()
    for folder in (target, target/'repeat'):
        if folder != target:
            folder.mkdir()
        site = folder/'build'
        subprocess.run([tool,'run','build','--','--output',str(site)], check=True)
        paths = collect_paths(site)
        assert len(paths) == 149 and set(accepted.namelist()) <= set(paths)
        new = set(paths) - set(accepted.namelist())
        assert len([s for s in new if s.startswith('assets/worlds/qingming-riverside/landmarks/') and s.endswith('.glb')]) == 33
        assert {s for s in new if not s.endswith('.glb')} == {source+'landmark-'+s+'.js' for s in ('registry','assets','textures')}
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