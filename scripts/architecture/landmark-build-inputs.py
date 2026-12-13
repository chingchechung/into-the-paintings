"""Recreate the mixed line endings of the accepted Windows build in an isolated input tree."""
from pathlib import Path
from shutil import copyfile, copytree
from subprocess import check_output
import sys

target = Path(sys.argv[1]).absolute()
assert target.parent.resolve() == Path('.review-output/phase-12b').resolve()
target.mkdir()
paths = check_output(['git','ls-files','-z','--','src','assets','blender/materials/architecture',
                      'assignments/manifest.json','scripts/build.mjs','package.json',
                      '*.html','THIRD_PARTY_NOTICES.txt']).decode().strip('\0').split('\0')
bridge = 'src/worlds/qingming-riverside/bridge-asset.js'
assert bridge in paths
for name in paths:
    src = Path(name)
    assert src.is_file() and src.resolve() == src.absolute()
    dest = target/name
    dest.parent.mkdir(parents=True,exist_ok=True)
    if name == bridge:
        git_bytes = check_output(['git','show','HEAD:'+name])
        assert src.read_bytes().replace(b'\r\n',b'\n') == git_bytes
        dest.write_bytes(git_bytes)
    else:
        copyfile(src,dest)
copytree('node_modules/three',target/'node_modules/three')
