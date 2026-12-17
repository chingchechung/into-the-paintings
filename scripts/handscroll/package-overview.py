"""Build and compare two clean sites, then reopen the distributable ZIP."""
import json
from pathlib import Path
import subprocess
import sys
from zipfile import ZipFile

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from package_zip import collect_paths, digest, package

optimization = '--optimization' in sys.argv
integration = '--integration' in sys.argv or optimization
garden = '--garden' in sys.argv
waterfront = '--waterfront' in sys.argv
cavalry = '--cavalry' in sys.argv
city = garden or waterfront or cavalry or '--city' in sys.argv
market = '--market' in sys.argv and not city
trial = market and '--sparse' in sys.argv
riverside = '--riverside' in sys.argv or market
rural = '--rural' in sys.argv or riverside or city
phase = 'phase-12c4g' if garden else 'phase-12c4f' if waterfront else 'phase-12c4e' if city else 'phase-12c4d' if market else 'phase-12c4c' if riverside else 'phase-12c4b' if rural else 'phase-12c4a'
if integration:
    assert sys.argv[1:] == (['--optimization'] if optimization else ['--integration'])
    phase = 'phase-12c5b' if optimization else 'phase-12c5a'
target = Path('.review-output', phase, 'density-a' if trial else 'final').absolute()
if cavalry:
    target = target.parent/'cavalry'/'final'
suffix = '-cavalry' if cavalry else '-a' if trial else ''
name = f'into-the-paintings-{phase}{suffix}-verification-web.zip'
control = Path('.review-output/phase-12c4a/final' if rural else '.review-output/phase-12c3a/verification')
if riverside:
    control = Path('.review-output/phase-12c4b/final')
if market:
    control = Path('.review-output/phase-12c4c/final')
if city:
    control = Path('.review-output/phase-12c4d/final')
if cavalry:
    control = target.parents[1]/'final'
if waterfront:
    control = target.parents[1]/'phase-12c4e/cavalry/final'
if garden:
    control = target.parents[1]/'phase-12c4f/final'
if integration:
    control = target.parents[1]/('phase-12c5a/final' if optimization else 'phase-12c4g/final')
inventory = control if rural or integration else Path('docs/evidence/phase-12c3a')
baseline = json.loads((inventory/'runtime-inventory.json').read_bytes())
old = control / baseline['archive']
if optimization:
    assert old.is_file() and baseline['zipSha256'] == 'f529b42663b78b9b1891abd37b333da156f89868f72683226d052d659d0ca7da'
elif integration:
    assert old.is_file() and baseline['zipSha256'] == 'e5ee466af58b4c76c3742c2eb669bec58883fc93a4b6986cc58b0e52795027d5'
elif garden:
    assert old.is_file() and baseline['zipSha256'] == '1255c0c75e542063904de6bb6e3f4219af0199d2e584a363291945dce2dddf6f'
elif waterfront:
    assert old.is_file() and baseline['zipSha256'] == 'f230b47fe06ce290a59a4ae7f15674e96b034ee63e03bfbefcf21b909d36fbee'
elif cavalry:
    assert old.is_file() and baseline['zipSha256'] == '4661c75885b8b903bdf10a6ad539bbc06a86bc6fc39bd17dfe71339e0d8ac3cc'
elif city:
    assert baseline['zipSha256'] == '577d71c48e74856d253fa9900a8315c862ad961b71339a624a8c4908876a23c0'
elif market:
    assert baseline['zipSha256'] == 'c3874dd74dbc958fe4ea2538cc38b927834fcf880dc35eb144ccd87c75fa6cd8'
elif riverside:
    assert baseline['zipSha256'] == 'c6576c0d83a92b628ed9b1e3db6cba86c4e91f5272a51cc2e5c90b288b360784'
elif rural:
    assert baseline['zipSha256'] == '45ccde712c5be54459a691158e4812773257eaa136dec2e38ac50c8c3e60db37'
if old.exists():
    assert digest(old.read_bytes()) == baseline['zipSha256']
expected = {f['path']: f['sha256'] for f in baseline['files']}
source = 'src/worlds/qingming-riverside/'
additional = {source+'handscroll-'+p for p in
              ['overview.js', 'mapping.js', 'image.js', 'diagram.svg', 'overview.css']}
if rural:
    additional = {source+p+'.js' for p in
                  ['rural-scene', 'rural-layout', 'village-actors', 'village-props', 'village-craft']}
if riverside:
    additional = {source+p+'.js' for p in
                  ['quay-goods', 'river-moorings', 'riverside-layout', 'riverside-scene']}
if market:
    additional = {source+p+'.js' for p in ['market-scene', 'market-layout', 'market-goods']}
if city:
    additional = {source+'city-'+p+'.js' for p in ['scenes','craft','field','street','estate']}
if cavalry:
    additional = {source+'city-cavalry.js'}
if waterfront:
    additional = {source+'waterfront-'+p+'.js' for p in ['layout', 'scene', 'buildings', 'craft']}
if garden:
    additional = {source+'garden-'+p+'.js' for p in ['layout', 'scene', 'architecture', 'landscape', 'deer']}
if integration:
    additional = set()
assert len(expected) == (321 if integration else 316 if garden else 312 if waterfront else 311 if cavalry else 306 if city else 303 if market else 299 if riverside else 294 if rural else 289) and not additional.intersection(expected)
changes = additional | {source+'visual-prototype.js'}
if garden:
    changes.update(source+p+'.js' for p in ['handscroll-layout','handscroll-mapping','handscroll-terrain'])
elif cavalry:
    changes.update(source+p+'.js' for p in ['city-scenes','city-field','walking-surfaces','village-craft'])
elif city and not waterfront:
    changes.update(source+p+'.js' for p in ['handscroll-layout','handscroll-mapping','handscroll-terrain','landscape-prototype','market-scene'])
elif rural and not waterfront:
    changes.add(source+'handscroll-west.js')
if market:
    changes.update(source+p+'.js' for p in ['village-actors', 'village-craft'])
elif riverside:
    changes.update(source+p+'.js' for p in ['village-craft', 'village-props', 'village-actors', 'rural-scene', 'handscroll-cells'])
if optimization:
    changes = {source+p+'.js' for p in [
        'architecture-prototype', 'bridge-prototype', 'garden-scene', 'handscroll-cells',
        'market-scene', 'modular-building-assets', 'modular-building-batches',
        'population-prototype', 'river-prototype', 'village-craft', 'visual-prototype', 'waterfront-scene',
    ]}
elif integration:
    changes = {source+p+'.js' for p in
               ['rural-scene', 'village-craft', 'riverside-scene', 'city-street', 'handscroll-terrain']}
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
        if trial and path == source+'market-layout.js':
            # Only the private contrast build selects the smaller roster.
            flag = b"export const marketDensity = 'B';"
            assert data.count(flag) == 1
            data = data.replace(flag, flag.replace(b"'B'", b"'A'"))
        if path in changes:
            assert b'research-data/' not in data and b'data:image' not in data
            file.write_bytes(data.replace(b'\r\n', b'\n'))
            continue
        # Reproduce recorded line endings even on a different checkout.
        if digest(data) != sha and path.endswith(('.js', '.html', '.css', '.txt', '.json', '.svg')):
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
