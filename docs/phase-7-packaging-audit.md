# Phase 7 packaging audit

## Official v1.0.0 package

| Artifact | Verified value |
| --- | --- |
| Local website ZIP | `.release-artifacts/into-the-paintings-v1.0.0-web.zip` |
| Exact ZIP size | 4,867,108 bytes |
| ZIP SHA-256 | `151bce78fcc2524804dd12ff777f401b31f9fecf4d5aec2527e8178c68538499` |
| Runtime inventory | 86 files and 10,778,458 bytes uncompressed |
| Local sidecars | `.release-artifacts/SHA256SUMS.txt` and `.release-artifacts/runtime-inventory.json`, both naming the stable ZIP |

After `npm.cmd ci --no-audit` and `npm.cmd run build`, two `npm.cmd run package` runs used fresh staging directories. An independent comparison verified the two output ZIPs and both sidecars byte for byte, then compared the official ZIP directly with accepted RC2 `ac5ae84`. The ZIPs matched. The runtime inventories differ only by the external archive name. All 86 paths, lengths and SHA-256 values matched the accepted inventory and the files in both clean extractions. The sole `assignments/` entry is the empty v1 bootstrap manifest. The RC1 and RC2 ZIPs retain their original bytes. [RC2 reference inventory](evidence/phase-7-refinement/packaging-inventory.json) · [Final verification](phase-7-release-candidate.md#stable-release-preparation)

## RC2 package

| Artifact | Verified value |
| --- | --- |
| Local ZIP | `.release-artifacts/into-the-paintings-v1.0.0-rc2-web.zip` |
| ZIP size | 4,867,108 bytes |
| ZIP SHA-256 | `151bce78fcc2524804dd12ff777f401b31f9fecf4d5aec2527e8178c68538499` |
| Uncompressed runtime | 86 files, 10,778,458 bytes |
| Toolchain | Windows 11 x64 build 26300, Node.js 24.14.0, npm 11.21.1, Python 3.14.3, zlib-ng runtime 1.3.1 |

Two `npm.cmd run package` runs each used a fresh staging tree and exited 0. The two written ZIPs, `SHA256SUMS.txt` sidecars and `runtime-inventory.json` sidecars matched byte for byte. An independent Python ZIP read verified the exact inventory, safe relative paths, unique case-insensitive names, CRCs, lengths and SHA-256 for all entries. The only `assignments/` entry is `manifest.json` with `schemaVersion: 1` and `units: []`. The archive keeps the notices and Three.js license. [RC2 per-file hashes](evidence/phase-7-refinement/packaging-inventory.json)

The RC1 ZIP remains in `.release-artifacts/` with its original size and SHA-256. RC1 and RC2 have the same 86 paths. Comparing their bytes identified exactly three changed entries (`index.html`, `src/main.js`, and `src/style.css`). Chrome and Edge served the actual RC2 extraction at three mount points over HTTP. A second extraction hosted disposable synthetic v1 and v2 files, with units placed before their manifest. [Static retest](evidence/phase-7-refinement/static.json) · [部署步驟](deployment.md)

## RC1 historical evidence

The v1.0.0-rc1 website is an ordinary static ZIP. Its root contains `index.html`, both inspectors, `assets/`, `src/`, `vendor/`, `assignments/manifest.json`, and `THIRD_PARTY_NOTICES.txt`. The assignments directory contains only the public bootstrap manifest with `schemaVersion: 1` and `units: []`. The archive uses an explicit runtime list and a fresh build, so the development `dist/` and private coursework directories stay outside the packaging input. [Runtime inventory and per-file SHA-256](evidence/phase-7/packaging-inventory.json)

| Artifact and inventory | Verified value |
| --- | --- |
| Local archive | `.release-artifacts/into-the-paintings-v1.0.0-rc1-web.zip` |
| Exact ZIP size | 4,867,592 bytes |
| ZIP SHA-256 | `0ac4fc6463086f84d6e67e0cb275c15da7d0ba3d31058002503c301dcfba2318` |
| Checksum and inventory | `.release-artifacts/SHA256SUMS.txt` and `.release-artifacts/runtime-inventory.json` |
| Uncompressed static files | 86 files, 10,780,421 bytes |
| Packaging environment | Windows 11 x64, build 26300, Node.js 24.14.0, npm 11.21.1, Python 3.14.3 with zlib-ng runtime 1.3.1 |

## Reproduce and verify v1.0.0

```powershell
npm.cmd ci
npm.cmd run package
Get-FileHash -Algorithm SHA256 -LiteralPath '.release-artifacts/into-the-paintings-v1.0.0-web.zip'
Get-Content -LiteralPath '.release-artifacts/SHA256SUMS.txt'
```

Packaging uses Node.js 22 or newer and Python 3.10 or newer. The packager uses `python` on Windows and `python3` elsewhere. Set `PAINTINGS_PYTHON` to select a different interpreter. Python's standard-library ZIP support is used at build time. [Node entry point](../scripts/package.mjs) · [ZIP writer and read-back checks](../scripts/package_zip.py)

Each command builds a new staged tree and checks the exact installed Three.js version, the empty manifest, and the source hashes of all material maps it copies. ZIP entries are sorted by path, use forward slashes, and carry a fixed 1980-01-01 00:00:00 timestamp and a regular-file mode of 0644. The writer uses DEFLATE level 9 and then reopens the archive to check paths, lengths, modes, CRCs and each SHA-256 against staging. The Node entry point checks the resulting ZIP and checksum file again at the final local paths.

Two independent packaging runs matched every staged path, size and SHA-256, the archive size and all ZIP bytes. The RC1 portability check also reproduced RC1 from a separate Unicode/space source copy. These results apply to identical input bytes with the tested compression toolchain. Line endings in an independently checked out source tree and changes in the compression library can affect the ZIP bytes.

Negative checks rejected six path sets covering a leading slash, `..`, a drive-qualified path, backslashes, duplicates and case collisions. Separate checks rejected an extra file in staging and a populated staging manifest before a ZIP was written. A normal build pointed at a disposable populated assignments directory rejected the extra file and preserved the fixture. That guard remains in the normal development build.

An independent extraction of RC1 into `.review-output/phase-7/archive-clean/` verified all 86 extracted file sizes and SHA-256 hashes and confirmed the empty assignments directory contents. The source runtime list excludes authoring files, raw geographic records, caches, packages, tests, regression images and coursework. [Release-candidate execution results](phase-7-release-candidate.md)

## Baseline and runtime content

The merged Gate 6 reference `64eaf585e0d5ad5baf97590a851a8cb657c799af` staged 85 files and 10,780,304 bytes. The RC adds the 1,301-byte notice. One manifest and eight education source/style files differ in raw hashes solely because the baseline copy uses CRLF where the candidate inputs use LF, accounting for 1,184 fewer bytes. These nine files match after newline normalization and all other shared files match byte-for-byte. The far ridge profile, accepted visual assets, and vendored Three.js are among the byte-identical files. [Baseline performance and build](phase-7-performance-baseline.md)

Three.js remains `0.187.0`. All nine vendored entries matched the installed locked package byte-for-byte, including the four runtime modules, four addon files and the upstream MIT license. Playwright Core `1.65.2` is a development-only dependency and contributes zero archive entries. The archive notice retains the IGN product, producer, revision date, extraction date, transformation and Open Licence 2.0 reference. The runtime references MoMA by link to its collection record. [Dependency locks](../package-lock.json) · [Third-party notices](../THIRD_PARTY_NOTICES.txt) · [Geographic provenance](phase-2-geographic-data.md)

## Portability checks

In an isolated C: path containing `外部 工作目錄/作品 中文副本`, the sibling working directory `執行 命令` ran `npm.cmd --prefix <copy> ci --offline --cache <cache>`, `npm.cmd --prefix <copy> run build`, `npm.cmd --prefix <copy> run package`, and the copied offline assignment validator. Direct `node` invocations of the copied build and package scripts from that sibling directory reproduced the same ZIP hash. The validator passed for both the empty generated manifest and a separate UTF-8 synthetic export with v1 four-question and v2 five-question units. The loopback static server passed eight MIME checks at HTTP root and at the three-level course mount. Both mounts returned the empty manifest on GET and 404 for a missing assignment. [Deployment and physical-drive results](deployment.md)

An isolated path with Unicode and spaces on D: repeated offline npm installation, build, validation and package from a sibling working directory and matched the C: ZIP checksum. Windows reported drive D: on disk 0 and C: on disk 1. A separate serving check passed the nested mount, the empty manifest, six MIME types and a missing-unit response. The disposable D: copy was then removed. [Cross-drive results](evidence/phase-7/cross-drive.json)
