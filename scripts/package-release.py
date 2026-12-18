"""Promote the reviewed v1.1.0 RC2 archive without recompression or changes to the candidate."""

import argparse
from io import BytesIO
import json
from pathlib import Path
import re
import subprocess
from tempfile import TemporaryDirectory, mkdtemp
from zipfile import ZipFile

from package_zip import build_pinned_site, collect_paths, digest, validate_names

ROOT = Path(__file__).resolve().parents[1]
REVIEW = ROOT / ".review-output/phase-15"
RC2 = REVIEW / "rc2"
OUTPUT = ROOT / ".release-artifacts/v1.1.0"
SOURCE = "into-the-paintings-v1.1.0-rc2-web.zip"
NAME = "into-the-paintings-v1.1.0-web.zip"
SHA = "4a3c387dbc8cc31846a88cc7ffbfa37efcbbea6f1299cd8b4149a55d1bddf70b"
INVENTORY = "runtime-inventory.json"
SUMS = "SHA256SUMS.txt"

# Supplement the exact archive and file pins. Never print matching content.
CREDENTIAL = re.compile(
    rb"gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[\w]{30,}|-----BEGIN [A-Z0-9 ]*PRIVATE KEY-----"
    rb"|AIza[\w-]{35}|(?:AKIA|ASIA)[A-Z0-9]{16}|sk-(?:proj-)?[\w-]{32,}"
    rb"|(?i:(?:api[_-]?key|access[_-]?token|client[_-]?secret|password)['\"]?\s*[:=]\s*['\"][^'\"]{8,}['\"])"
)


def require(condition, message):
    if not condition:
        raise ValueError(message)


def accepted_archive():
    data = (RC2 / SOURCE).read_bytes()
    require(len(data) == 20_188_213 and digest(data) == SHA, "Unrecognized RC2 archive")
    with ZipFile(BytesIO(data)) as archive:
        names = archive.namelist()
        validate_names(names)
        require(len(names) == 322 and sorted(names) == names and archive.testzip() is None, "Bad RC2 entries")
        require([n for n in names if n.startswith("assignments/")] == ["assignments/manifest.json"]
                and json.loads(archive.read("assignments/manifest.json")) == {"schemaVersion": 1, "units": []},
                "Only the empty bootstrap is allowed")
        require({"index.html", "THIRD_PARTY_NOTICES.txt", "vendor/three/LICENSE"} <= set(names),
                "Entry page or notices missing")
        files = []
        for name in names:
            payload = archive.read(name)
            require(not CREDENTIAL.search(payload), "Possible credential in " + name)
            files.append({"path": name, "bytes": len(payload), "sha256": digest(payload)})
    size = sum(f["bytes"] for f in files)
    require(size == 65_009_354, "Unexpected runtime size")
    inventory = dict(archive=SOURCE, zipBytes=len(data), zipSha256=SHA, runtimeBytes=size, files=files)
    require(json.loads((RC2 / INVENTORY).read_bytes()) == inventory
            and (RC2 / SUMS).read_text("ascii") == f"{SHA}  {SOURCE}\n", "RC2 metadata mismatch")
    return data, {**inventory, "archive": NAME}


def check_release(folder, data, inventory):
    require(collect_paths(folder) == sorted([NAME, INVENTORY, SUMS]), "Unexpected release files")
    official = (folder / NAME).read_bytes()
    require(official == data, "Release ZIP differs from RC2")
    require((folder / SUMS).read_bytes() == f"{SHA}  {NAME}\n".encode("ascii"), "Incorrect release checksum")
    require(json.loads((folder / INVENTORY).read_bytes()) == inventory, "Incorrect release inventory")
    return official


def promote(data, inventory):
    if OUTPUT.exists() or OUTPUT.is_symlink():
        raise FileExistsError(f"Preserving {OUTPUT}. Use npm run verify:release.")
    OUTPUT.parent.mkdir(exist_ok=True)
    with TemporaryDirectory(dir=OUTPUT.parent) as temp:
        site = Path(temp) / "build"
        pins = {f["path"]: f["sha256"] for f in inventory["files"]}
        build_pinned_site(ROOT, site, pins)
        with ZipFile(BytesIO(data)) as archive:
            for name in pins:
                require((site / name).read_bytes() == archive.read(name), "Source build differs at " + name)
        print("Isolated source build matches RC2 byte for byte (322/322).")
        bundle = Path(temp) / "bundle"
        bundle.mkdir()
        (bundle / NAME).write_bytes(data)
        (bundle / INVENTORY).write_bytes((json.dumps(inventory, indent=2) + "\n").encode("utf-8"))
        (bundle / SUMS).write_bytes(f"{SHA}  {NAME}\n".encode("ascii"))
        check_release(bundle, data, inventory)
        OUTPUT.mkdir()  # Exclusive reservation even if two packaging jobs ran concurrently.
        for path in bundle.iterdir():
            path.rename(OUTPUT / path.name)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--verify", action="store_true", help="audit the existing release without modifying it")
    args = parser.parse_args()
    manifest = json.loads((ROOT / "package.json").read_bytes())
    lock = json.loads((ROOT / "package-lock.json").read_bytes())
    require(manifest["version"] == lock["version"] == lock["packages"][""]["version"] == "1.1.0",
            "Wrong project version")
    require(OUTPUT.resolve() == OUTPUT and RC2.resolve() == RC2, "Unexpected artifact directory link")
    data, inventory = accepted_archive()
    if not args.verify:
        promote(data, inventory)
    official = check_release(OUTPUT, data, inventory)
    print(f"{NAME}: {len(official)} bytes, 322 files, {inventory['runtimeBytes']} runtime bytes, SHA-256 {digest(official)}")
    if not args.verify:
        return
    site = Path(mkdtemp(prefix="release-check-", dir=REVIEW)) / "static"
    with ZipFile(BytesIO(official)) as archive:
        require(archive.testzip() is None, "Release CRC failed")
        archive.extractall(site)
    print("Release extraction:", site.relative_to(ROOT).as_posix(), flush=True)
    subprocess.run(["node", "tests/phase-15-rc2.mjs", "--release", str(site)], cwd=ROOT, check=True)


if __name__ == "__main__":
    main()
