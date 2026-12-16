"""Make an isolated local review site. Never write into final/ or a ZIP."""
import json
import sys
from pathlib import Path
from shutil import copytree
from hashlib import sha256

garden = '--garden' in sys.argv
waterfront = '--waterfront' in sys.argv
cavalry = '--cavalry' in sys.argv
city = garden or waterfront or cavalry or '--city' in sys.argv
market = '--market' in sys.argv
riverside = '--riverside' in sys.argv or market
rural = '--rural' in sys.argv or riverside or city
base = Path('.review-output/phase-12c4b' if rural else '.review-output/phase-12c4a').absolute()
if riverside:
    base = base.parent/'phase-12c4c'
if market:
    base = base.parent/'phase-12c4d'
if garden:
    base = base.parent/'phase-12c4g'
elif waterfront:
    base = base.parent/'phase-12c4f'
elif city:
    base = base.parent/'phase-12c4e'
trial = market and '--sparse' in sys.argv
if cavalry:
    base = base/'cavalry'
    copytree(base.parent/'artwork', base/'artwork')
elif rural and not trial:
    copytree(base.parent/'phase-12c4a/artwork', base/'artwork')
target = base/('local-a' if trial else 'local-review')
assert target.resolve() == target and not target.exists()
site = base/('density-a' if trial else 'final')
runtime = site/'static'
inventory = json.loads((site/'runtime-inventory.json').read_bytes())
assert len(inventory['files']) == (321 if garden else 316 if waterfront else 312 if cavalry else 311 if city else 306 if market else 303 if riverside else 299 if rural else 294)
for entry in inventory['files']:
    assert sha256((runtime/entry['path']).read_bytes()).hexdigest() == entry['sha256']
data = (base/'artwork/4096.jpg').read_bytes()
report = json.loads((base/'artwork/measurements.json').read_bytes())
assert any(p['width'] == 4096 and p['sha256'] == sha256(data).hexdigest() for p in report['sizes'])
copytree(runtime, target)
folder = target/'src/worlds/qingming-riverside'
with (folder/'local-scroll.jpg').open('xb') as photo:
    photo.write(data)
(folder/'handscroll-image.js').write_text(
    "export const panorama = { file:'local-scroll.jpg', credit:'原畫・僅供本機' };\n", 'utf8')
print(target, 'local only', sha256(data).hexdigest())
