"""Two fresh RC2 builds using the frozen RC1 inventory plus its reviewed five-file delta."""

import argparse
import json
from pathlib import Path
import subprocess
from tempfile import TemporaryDirectory, mkdtemp
from zipfile import ZipFile

from package_zip import collect_paths, digest, package

ROOT = Path(__file__).resolve().parents[1]
EVIDENCE = ROOT / "docs/evidence/phase-15"
NAME = "into-the-paintings-v1.1.0-rc2-web.zip"
QE = "src/worlds/qingming-riverside/"
MOTIF = QE + "ground-motif.js"
CHANGES = {"src/main.js", "src/painting-registry.js", QE + "landscape-prototype.js",
           QE + "visual-prototype.js", MOTIF}


def require(ok, message):
    if not ok:
        raise ValueError(message)


def pins(file):
    lines = (EVIDENCE / file).read_text("ascii").splitlines()
    result = {name: sha for sha, name in (line.split("  ", 1) for line in lines)}
    require(len(result) == len(lines), "Duplicate entry in " + file)
    return result


def build(folder, expected):
    site = folder / "build"
    subprocess.run(["node", "scripts/build.mjs", "--output", str(site)], cwd=ROOT, check=True)
    require(collect_paths(site) == sorted(expected), "Unexpected RC2 runtime list")
    for name, sha in expected.items():
        path = site / name
        data = path.read_bytes()
        if digest(data) == sha:
            continue
        if path.suffix in {".txt", ".js", ".html", ".css", ".svg", ".json"}:
            # Only change staging line endings when the result matches a reviewed digest.
            lf = data.replace(b"\r\n", b"\n")
            for candidate in (lf, lf.replace(b"\n", b"\r\n")):
                if digest(candidate) == sha:
                    path.write_bytes(candidate)
                    break
        require(digest(path.read_bytes()) == sha, "Unexpected runtime bytes " + name)
    return package(site, folder, NAME, list(expected))


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--repeat", action="store_true", help="reserve a fresh sibling for another pair")
    args = parser.parse_args()
    base, changes = pins("pr28-sha256.txt"), pins("rc2-changes-sha256.txt")
    require(len(base) == 321 and set(changes) == CHANGES and changes.keys() - base.keys() == {MOTIF},
            "Unexpected change set relative to RC1")
    require(all(base.get(p) != sha for p, sha in changes.items()), "RC2 change matches RC1")
    expected = base | changes
    parent = ROOT
    for component in (".review-output", "phase-15"):
        parent /= component
        parent.mkdir(exist_ok=True)
        require(parent.resolve() == parent and not parent.is_symlink(), "Unsafe output parent")
    if args.repeat:
        output = Path(mkdtemp(prefix="rc2-repeat-", dir=parent))
    else:
        output = parent / "rc2"
        output.mkdir()  # Never replace a prior extraction or checksum.
    with TemporaryDirectory(dir=output) as first, TemporaryDirectory(dir=output) as second:
        a, b = Path(first), Path(second)
        report = build(a, expected)
        require(report == build(b, expected), "Build summaries differ")
        artifacts = [NAME, "runtime-inventory.json", "SHA256SUMS.txt"]
        for file in artifacts:
            require((a / file).read_bytes() == (b / file).read_bytes(), "Rebuild differs " + file)
        require(digest((a / NAME).read_bytes()) == report["zipSha256"], "ZIP mismatch")
        site = output / "static"
        site.mkdir()
        with ZipFile(a / NAME) as archive:
            require(archive.testzip() is None and archive.namelist() == sorted(expected), "ZIP CRC or path error")
            archive.extractall(site)
        require(collect_paths(site) == sorted(expected), "Extraction list mismatch")
        for name, sha in expected.items():
            require(digest((site / name).read_bytes()) == sha, "Extraction mismatch " + name)
        for file in artifacts:
            (a / file).rename(output / file)
    print(output.relative_to(ROOT))
    print(json.dumps(report))


if __name__ == "__main__":
    main()
