# Phase 11B regression and private verification archive

Base `179170cbd43d5e3af734c5bb0bc64437caff6ba7` is the verified PR #12 merge. The local review ran on Windows with Node v24.14.0, npm 11.21.1, Chrome 159.0.8154.58 and Edge 159.0.4402.55. [Validation receipts](evidence/phase-11b/regression-results.json)

| Check | Observed result |
| --- | --- |
| Clean dependency installation and static build | `npm.cmd ci --cache .npm-cache --no-audit --no-fund` succeeded. The clean Phase 11B build emitted 109 files with Three.js r187 and its notice. |
| Unit, geography and assignment compatibility | 110 unit tests and four geography checks passed. The public manifest passed the Python validator. The installed dependencies and shared assignment contract match the base. |
| Full road and support network | The production solver passed the complete route twice, six primary segments and seven optional routes in both directions, 16 support transitions per full walk and zero rejected steps on the intended alignment. Bounds, rails, city wall, water and stacked support cases have focused tests. |
| Qingming functional and regional checks | The Phase 10 functional smoke passed in Chrome and Edge. The final extracted build passed six regional keyboard cases, mouse look and canonical restoration from all six regions in both browsers. The full walk covers all three minor crossings, and the solver independently checks both docks and the causeway. Review uses Water B, Low and an unavailable target use Water A, and the target recovers. These suites check motion pause, reduced motion and rendering errors. |
| End-to-end keyboard travel | Chrome and Edge walked from the rural end to the garden at normal speed and returned using Shift. All four passes crossed 16 support seams with zero rejected movement. Q02, Q03 and Q05 passed and persisted through Original Painting View. |
| Accepted Phase 11A comparison | The accepted link-refinement site passed its earlier bridge/boat regression in both browsers, four crossings per browser. Phase 11B uses the new supported regional question locations and its current regression drives the new crossings. |
| Multi-world and learning | Both browsers passed 11 URL and network cases, eight history scenarios, 16 actual Back/Forward Cache restorations and 20 completed stress switches. Synthetic v1/v2 responses exercised wrong-answer retry, eligibility and the Form link, in-document preservation, painting and history resets, delayed replacement and artwork link isolation. |
| Starry Night behavioral regression | Both browsers passed the existing Starry Night navigation and backend suite, including Hybrid C, WebGPU/TSL comparison and its WebGL path. No Starry Night scene code, source assets, assignment module or dependency file changed. |
| Starry Night rendered comparison | Both browsers passed 14 matched canvas pairs against the verified Phase 11A archive. Edge had exact pixel matches throughout. Chrome's fixed canonical frame differed in two pixels by at most 3 RGB levels. Its largest matched-view count above the eight-level threshold was 567 pixels (0.0274% of the first-cross-street frame), below the existing 0.1% tolerance. |
| Extracted static archive | Both browsers passed root and two nested HTTP mounts, MIME and missing-resource checks, bootstrap demos and physically staged synthetic v1/v2 units. The synthetic unit files live in a separate extraction and their manifest passed the Python validator. |

The first garden photographs revealed a pale gap between water and land and an exposed edge behind the terrace. The final terrain adds pool revetments and terrace backing. The package audit verified the shoreline patch changed only `handscroll-terrain.js` from the prior verification build. Captures, performance timings and the Edge walk use the final build. The Chrome walk exercised the preceding build with the same support and camera code. Tests use synthetic coursework and local static servers. Actual Form submission and university TLS were outside verification. [Runtime frames and trace methods](evidence/phase-11b/README.md)

## Verification archive

`.review-output/phase-11b/verification-zip/into-the-paintings-phase-11b-verification-web.zip` is a local verification artifact. The release workflow's unchanged deterministic ZIP writer ran twice with fresh staging directories. Both ZIPs, checksum files and inventories match byte for byte.

| Property | Verified value |
| --- | --- |
| ZIP bytes | 4,936,160 |
| Runtime files | 109 |
| Uncompressed runtime bytes | 10,983,375 |
| ZIP SHA-256 | `ebb250b750b5084b3ce928c2caf90a3f3e8421f1c7ee35728fa261eb574b8d9a` |
| Coursework | `assignments/manifest.json` only, with `schemaVersion: 1` and `units: []` |

The archive passed CRC, allowlist and per-file SHA-256 checks against the separate static build. All 36 asset and vendor files match the accepted Phase 11A archive and official v1.0.0. The archived registry exactly matches the accepted Phase 11A link-refinement build. The two unchanged walking modules have Windows newline differences relative to the earlier archive and match after newline normalization. The v1.0.0, Phase 9, both Phase 10 and Phase 11A archive hashes were rechecked. All 22 local artwork originals still match the Phase 8.1 research inventory. Private coursework, research material, development dependencies, test evidence and backups are excluded. [Build inventory](evidence/phase-11b/build-inventory.json) · [Archive audit](evidence/phase-11b/archive-verification.json)

To repeat packaging from the repository root, use `buildSite` for the file allowlist and the existing ZIP writer with a fresh output directory. The writer packages the checked-out file bytes, so keep the same checkout line endings when comparing archive hashes.

```powershell
@'
import { mkdir, mkdtemp } from 'node:fs/promises';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { buildSite } from './scripts/build.mjs';
const root = '.review-output/phase-11b';
await mkdir(root, { recursive: true });
const stage = join(await mkdtemp(join(root, 'stage-')), 'web');
const output = await mkdtemp(join(root, 'verify-'));
const files = await buildSite(stage);
console.log(execFileSync('python', ['-B', 'scripts/package_zip.py', stage, output,
  'into-the-paintings-phase-11b-verification-web.zip'], {
  input: JSON.stringify(files), encoding: 'utf8',
}));
console.log(output);
'@ | node --input-type=module -
```
