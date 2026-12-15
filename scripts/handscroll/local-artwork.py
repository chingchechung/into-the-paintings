"""Make an isolated local review site. Never write into final/ or a ZIP."""
import json
import sys
from pathlib import Path
from shutil import copytree
from hashlib import sha256

riverside = '--riverside' in sys.argv
rural = '--rural' in sys.argv or riverside
base = Path('.review-output/phase-12c4b' if rural else '.review-output/phase-12c4a').absolute()
if riverside:
    base = base.parent/'phase-12c4c'
if rural:
    copytree(base.parent/'phase-12c4a/artwork', base/'artwork')
target = base/'local-review'
assert target.resolve() == target and not target.exists()
runtime = base/'final/static'
inventory = json.loads((base/'final/runtime-inventory.json').read_bytes())
assert len(inventory['files']) == (303 if riverside else 299 if rural else 294)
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
