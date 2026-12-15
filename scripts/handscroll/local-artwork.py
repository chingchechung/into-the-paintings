"""Make an isolated local review site. Never write into final/ or a ZIP."""
import json
from pathlib import Path
from shutil import copytree
from hashlib import sha256

base = Path('.review-output/phase-12c4a').absolute()
target = base/'local-review'
assert target.resolve() == target and not target.exists()
runtime = base/'final/static'
inventory = json.loads((base/'final/runtime-inventory.json').read_bytes())
assert len(inventory['files']) == 294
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
