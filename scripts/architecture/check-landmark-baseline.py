"""Compare a separately built ordinary tree with the instructor-accepted archive."""
import json
from pathlib import Path
import sys
from zipfile import ZipFile

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from package_zip import collect_paths, digest, package

ACCEPTED = 'd8a009f625f16be1b25f558013b48f99854cadf3c90cced5ed2c9c8ead6ff2d8'
archive, ordinary, output = map(Path, sys.argv[1:])
data = archive.read_bytes()
assert len(data) == 6165877 and digest(data) == ACCEPTED
paths = collect_paths(ordinary)
with ZipFile(archive) as baseline:
    assert len(paths) == 113 and baseline.namelist() == paths
    for name in paths:
        assert baseline.read(name) == (ordinary/name).read_bytes(), name

output.mkdir()
package(ordinary, output, archive.name, paths)
assert (output/archive.name).read_bytes() == data
receipt = dict(baseline=archive.name, sha256=ACCEPTED, bytes=len(data),
               identicalFiles=len(paths), identicalArchive=True,
               assignments=json.loads((ordinary/'assignments/manifest.json').read_bytes()),
               bridges={name:digest((ordinary/name).read_bytes()) for name in paths
                        if 'rainbow-bridge' in name and name.endswith('.glb')})
assert len(receipt['bridges']) == 3
(output/'baseline.json').write_text(json.dumps(receipt, indent=2)+'\n', encoding='utf8')
print(receipt)
