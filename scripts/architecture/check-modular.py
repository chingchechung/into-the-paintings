"""Compare an isolated ordinary build against the accepted 12B.2 archive."""
import json
from pathlib import Path
import sys
from zipfile import ZipFile

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from package_zip import collect_paths, digest, package

ROOT = Path(__file__).resolve().parents[2]
BASE = ROOT / '.review-output/phase-12b/production/verification'
WORK = ROOT / '.review-output/phase-12c1/verification'
EVIDENCE = ROOT / 'docs/evidence/phase-12c1/ordinary'
NAME = 'into-the-paintings-phase-12b2-verification-web.zip'
SHA256 = '9f601c3b95229c44409b9153d5d3b4b40549842229bc8643266f0d912e7bb29b'


def verify(work):
    if work.resolve() != work or not work.is_relative_to(WORK):
        raise ValueError('Expected an isolated Phase 12C.1 verification directory.')
    raw, site, packed = work/'raw', work/'static', work/'repacked'
    if raw.resolve() != raw or site.exists() or packed.exists():
        raise ValueError('Use a fresh verification folder containing only the raw input build and logs.')

    archive = BASE/NAME
    inventory = json.loads((ROOT/'docs/evidence/phase-12b/production/runtime-inventory.json').read_bytes())
    baseline = archive.read_bytes()
    if digest(baseline) != SHA256 or len(baseline) != 15142191:
        raise ValueError('Unexpected Phase 12B.2 ZIP.')
    paths = collect_paths(raw)
    normalized, models, payload = [], {}, {}
    with ZipFile(archive) as accepted:
        if len(paths) != 149 or paths != accepted.namelist():
            raise ValueError('Ordinary file list differs from accepted release.')
        for name in paths:
            original = accepted.read(name)
            data = (raw/name).read_bytes()
            if data != original and name.endswith(('.js', '.css', '.json', '.html', '.txt')):
                # Adapt only the build's newlines. Never substitute archive contents.
                before = data
                data = data.replace(b'\r\n', b'\n')
                if b'\r\n' in original:
                    data = data.replace(b'\n', b'\r\n')
                normalized.append(dict(path=name, rawSha256=digest(before),
                                       rawBytes=len(before), canonicalBytes=len(data)))
            if data != original:
                raise ValueError(f'Unexpected runtime change in {name}')
            payload[name] = data
            if name.startswith('assets/worlds/qingming-riverside/') and name.endswith('.glb'):
                if (ROOT/name).read_bytes() != original:
                    raise ValueError(f'Source model changed in {name}')
                models[name] = digest(data)
    if len(models) != 36 or sum('/hero-assets/' in p for p in models) != 3:
        raise ValueError('Unexpected Qingming GLB inventory.')
    site.mkdir()
    for name, data in payload.items():
        target = site/name
        target.parent.mkdir(exist_ok=True, parents=True)
        target.write_bytes(data)
    packed.mkdir()
    result = package(site, packed, NAME, paths)
    if ((packed/NAME).read_bytes() != baseline or
            json.loads((packed/'runtime-inventory.json').read_bytes()) != inventory):
        raise ValueError('ZIP or runtime inventory mismatch.')
    return dict(**result, rawIdenticalFiles=len(paths)-len(normalized),
                canonicalIdenticalFiles=len(paths), identicalArchive=True, lineEndings=normalized,
                assignments=json.loads(payload['assignments/manifest.json']), qingmingGlbSha256=models)


if __name__ == '__main__':
    # A rerun can point at a fresh subdirectory of verification containing raw/.
    report = verify(WORK if len(sys.argv) == 1 else Path(sys.argv[1]).absolute())
    EVIDENCE.mkdir(exist_ok=True, parents=True)
    receipt = EVIDENCE/'archive.json'
    if not receipt.exists():
        receipt.write_bytes((json.dumps(report, indent=2)+'\n').encode('utf8'))
    print(json.dumps({k: v for k, v in report.items() if k != 'qingmingGlbSha256'}))
