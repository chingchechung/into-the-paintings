"""Write and independently reopen an explicitly inventoried static release."""

import hashlib
import json
from pathlib import Path
import re
import stat
import subprocess
import sys
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo


SAFE_PATH = re.compile(r"[a-zA-Z0-9_-][a-zA-Z0-9_.-]*(?:/[a-zA-Z0-9_-][a-zA-Z0-9_.-]*)*")
TIMESTAMP = (1980, 1, 1, 0, 0, 0)
MODE = stat.S_IFREG | 0o644


def validate_names(names):
    if (any(not SAFE_PATH.fullmatch(name) for name in names)
            or len({name.casefold() for name in names}) != len(names)):
        raise ValueError("Unsafe, duplicate or case-colliding runtime path.")


def collect_paths(root):
    paths = []
    for path in root.rglob("*"):
        info = path.lstat()
        if getattr(info, "st_file_attributes", 0) & stat.FILE_ATTRIBUTE_REPARSE_POINT:
            raise ValueError("Release staging contains a Windows reparse point.")
        if stat.S_ISREG(info.st_mode):
            paths.append(path.relative_to(root).as_posix())
        elif not stat.S_ISDIR(info.st_mode):
            raise ValueError("Release staging contains a non-regular entry.")
    validate_names(paths)
    return sorted(paths)


def digest(data):
    return hashlib.sha256(data).hexdigest()


def build_pinned_site(root, site, expected):
    """Build into an isolated directory using the accepted checkout line endings."""
    if site.exists():
        raise FileExistsError(site)
    subprocess.run(["node", "scripts/build.mjs", "--output", str(site)], cwd=root, check=True)
    if collect_paths(site) != sorted(expected):
        raise ValueError("Unexpected runtime list.")
    normalized = 0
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
                    normalized += 1
                    break
        if digest(path.read_bytes()) != sha:
            raise ValueError("Unexpected runtime bytes " + name)
    print(f"Matched {len(expected)} pinned files ({normalized} normalized line endings).")


def package(root, output, zip_name, expected):
    validate_names(expected)
    if not SAFE_PATH.fullmatch(zip_name) or "/" in zip_name:
        raise ValueError("Invalid release archive filename.")
    names = collect_paths(root)
    if names != sorted(expected):
        raise ValueError("Release staging differs from the runtime build inventory.")
    if [name for name in names if name.startswith("assignments/")] != ["assignments/manifest.json"]:
        raise ValueError("The candidate must include only the public bootstrap manifest.")
    manifest = json.loads((root / "assignments/manifest.json").read_bytes())
    if (not isinstance(manifest, dict) or type(manifest.get("schemaVersion")) is not int
            or manifest != {"schemaVersion": 1, "units": []}):
        raise ValueError("The candidate assignment manifest must be empty.")
    required = {"index.html", "architecture-review.html", "environment-review.html",
                "THIRD_PARTY_NOTICES.txt", "vendor/three/LICENSE"}
    if not required.issubset(names):
        raise ValueError("The staged release is missing a required entry page or notice.")

    archive = output / zip_name
    inventory = []
    with ZipFile(archive, "x", allowZip64=False) as writer:
        for name in names:
            payload = (root / name).read_bytes()
            entry = ZipInfo(name, date_time=TIMESTAMP)
            entry.create_system = 3
            entry.external_attr = MODE << 16
            writer.writestr(entry, payload, ZIP_DEFLATED, compresslevel=9)
            inventory.append({"path": name, "bytes": len(payload), "sha256": digest(payload)})

    with ZipFile(archive) as reader:
        archived_names = reader.namelist()
        validate_names(archived_names)
        if archived_names != names:
            raise ValueError("The ZIP paths differ from the staged file inventory.")
        for entry, expected_file in zip(reader.infolist(), inventory, strict=True):
            if (entry.create_system != 3 or entry.external_attr >> 16 != MODE
                    or entry.date_time != TIMESTAMP or entry.compress_type != ZIP_DEFLATED
                    or entry.file_size != expected_file["bytes"]
                    or digest(reader.read(entry)) != expected_file["sha256"]):
                raise ValueError(f"Invalid ZIP entry {entry.filename}.")

    archive_bytes = archive.read_bytes()
    checksum = digest(archive_bytes)
    report = {
        "archive": zip_name,
        "zipBytes": len(archive_bytes),
        "zipSha256": checksum,
        "runtimeBytes": sum(entry["bytes"] for entry in inventory),
        "files": inventory,
    }
    (output / "runtime-inventory.json").write_bytes((json.dumps(report, indent=2) + "\n").encode("utf-8"))
    (output / "SHA256SUMS.txt").write_bytes(f"{checksum}  {zip_name}\n".encode("ascii"))
    return {**report, "files": len(inventory)}


if __name__ == "__main__":
    source, output_dir, filename = sys.argv[1:]
    result = package(Path(source), Path(output_dir), filename, json.load(sys.stdin))
    print(json.dumps(result))
