# Phase 12C.3A · Production validation

## Source to site

The project authored 22 independent exteriors with Blender 4.5.17 LTS. The [original H1 and S1 kits](../blender/worlds/qingming-riverside/scripts/) retain their earlier defaults. New parameters adjust the eave, tint, roof rise and span for the new sites. A local six-site sample run preceded full production. After the first fit checks, the five alley roofs were brought within the original end envelope and the two close north-bank roofs were separated. The final `finished` and `matched` embedded GLBs were compared byte for byte before externalizing the six approved PNG dependencies. Blender saves are editable and have individual receipts. Binary identity is tested on exported geometry and ZIPs, not on unrelated Blender save metadata.

| Check | Recorded result |
| --- | --- |
| [Editable receipts](evidence/phase-12c3a/sources.json) | 22 packed .blend files, 8,724,922 bytes. Reopened each scene. Verified identity root, local metric scale, object parenting, material collection counts, SHA-256 of the file and its six packed images. |
| [Named components](evidence/phase-12c3a/facades.json) | Dimensions in width, height, thickness, local bottom order. Closed timber leaves are 26 mm thick, 2.03–2.06 m tall. Two 75 mm jambs. Closed wall bodies use solid infill volumes. No navigable cavity. Stage rear screen 200 mm. Blank sign reserves above 2.10 m. |
| [Delivered GLBs](evidence/phase-12c3a/validation.json) | 22 files, 8,756,836 bytes. Khronos 2.0.0-dev.3.10 gave zero errors, warnings or hints. 132 URI_GLB notices cover the six deliberately external, allowlisted local dependencies per model. Three.js r187 checked headers, roles, samplers, metadata, vertex attributes, shape and basis. |
| Mesh and texture accounting | 68,860 additional ordinary triangles and 3,580 stage triangles. 172,320 ordinary triangles in total. Four roles per addition, six distinct material roles across these assets and six unchanged PNGs totaling 219,911 bytes. 344 linked stile nodes in the additions. The runtime decides which repeated parts to instance per cell. |
| Protected payload | 260 of the original 266 runtime files byte-identical. Six changed runtime modules, one new catalog and 22 new GLBs. All 144 prior GLBs, six ordinary maps, the far library and index, original artwork link, Starry Night and assignments preserved. |

## Physical checks

[Live ownership](evidence/phase-12c3a/ownership.json) keeps collider object identity and regional tags. Transform every indexed part into the live pivot and yaw, including stock instances. Compare ground contacts to the terrain, check the actual tile bounds, clip each triangle at 2.10 m, then measure plan separation from the existing solid, roads, neighboring bodies, docks, boats, market stalls, vendor points and actor tracks. The low envelope of each model fits its existing collider. The minimum measured material height for shades was 2.368 m. The smallest full stall gap was 0.16 m. Door leaves and thresholds indicate scale and never grant access. The two inherited road-edge overlaps are detailed in the [bridge review](phase-12c3a-rainbow-architecture.md).

Conservative boxes and lane envelopes cannot certify every arbitrary animated pose. The retained boat/rigging test traverses all mesh descendants and still samples 2,881 times. Row and subtree tests restore each failed placement while checking every retained matrix. No changes to the 840.344 m route, six regions, 36 supports, 41 bidirectional seams, movement, landmark policy or 20 cells.

## Runtime contract

The original 34 hosts supply three GLBs each plus the packed far set. The catalog adds 21 ordinary hosts and `rural-theater`. Every addition declares `levels: [0]`. The manager resolves the requested policy before identity, scheduling, readiness or prefetch. In Automatic, a deliberate single-host proxy inspection is still available. Engineering output separates requested policy, active representation, 55 ordinary slots, the stage and 22 single-level hosts. Production exposes no engineering menu. The existing two-worker queue and atomic per-cell mask remain. The stage has individual material buckets. Other additions use static batching and selective instancing.

- [Chrome](evidence/phase-12c3a/controls-chrome.json) and [Edge](evidence/phase-12c3a/controls-msedge.json) exercised Automatic, every fixed level, individual overrides and UI status. 124 distinct GLBs across the comparisons. New hosts kept one LOD0 key each. No unexpected 404. A failed old-host LOD0 retained the previous representation until failure, then restored the one proxy. One missing normal map returned all 56 hosts to proxies and released the image leases.
- [Production Chrome](evidence/phase-12c3a/production-chrome.json) and [Edge](evidence/phase-12c3a/production-msedge.json) ran from the extracted site with only `?painting=qingming-riverside`. A conditional debugger observation read submitted state without enabling review. 1,239 and 1,214 sampled frames respectively. All 55 ordinary assets plus the theater were ready at LOD0. Zero changes, zero new builds after the first nine commits, no duplicate proxies. The independent 12 landmark placements still switched. Cold Low ignored the engineering query. A simulated missing near-bank LOD0 restored one proxy.
- [Delayed handover](evidence/phase-12c3a/cancellation.json) held a new gallery fetch across Painting Selection under Automatic and Fixed LOD0. During the 150 ms navigation delay the previous document can still request resources. The incoming Starry Night document made zero Qingming requests. Both full and interrupted shutdowns recorded zero keys, images, leases, prepared bytes and batches.

## Reproduction

Use a fresh development checkout for authoring. Keep the previous extraction and install the pinned dependencies. Use Blender 4.5.17 and the local Khronos CLI library at `.review-output/phase-4-validator/package/index.js`. Paths assume the repository root and an unused verification directory. This procedure rebuilds only the new production assets.

```powershell
$base = '.review-output/phase-12c3a'
New-Item -ItemType Directory -Path $base -Force | Out-Null
$blender = '.review-output/phase-4-toolchain/blender-4.5.17-windows-x64/blender.exe'
$env:BLENDER_USER_RESOURCES = Join-Path $PWD "$base/settings"
$tools = 'blender/worlds/qingming-riverside/scripts'
node scripts/architecture/remaining-profile.mjs
foreach ($run in 'finished','matched') {
    & $blender -b --factory-startup -t 4 --python-exit-code 1 --python "$tools/remaining_architecture.py" -- "$base/all.json" "$base/$run"
}
node scripts/architecture/remaining-export.mjs "$base/finished" production "$base/matched"
& $blender -b --factory-startup -t 2 --python-exit-code 1 --python "$tools/verify_remaining_sources.py"
node scripts/architecture/verify-remaining.mjs
python scripts/architecture/package-remaining.py
$env:PAINTINGS_BUILD_OUTPUT = "$base/verification/static"
npm.cmd test
npm.cmd run test:geography
node tests/phase-12c2-final-entry.mjs --remaining
node tests/phase-12c2-fixed-controls.mjs --remaining
node tests/phase-12c2-fixed-cancellation.mjs --remaining
.\scripts\architecture\ordinary-regression.ps1 -Remaining -Run regression-chrome -Select 'chrome|entry'
.\scripts\architecture\ordinary-regression.ps1 -Remaining -Run regression-edge -Select 'msedge'
```

The original exploratory pass used `samples.json` and `study1` instead of `all.json` and `finished`, then `remaining-export.mjs .review-output/phase-12c3a/study1 samples` and an isolated `study-site` build before the production export. The sample switch writes a temporary six-host catalog. Use a separate scratch checkout if exploring this step. The retained sample images predate the final styling adjustments.

For images run `node tests/phase-12c3a-views.mjs before` and `after` on the two extractions. The optional `samples` argument targets the retained study site. Run `node tests/phase-12c3a-motion.mjs` and `node scripts/architecture/remaining-gallery.mjs`. Gallery creation validates all 59 pose pairs and all sample poses. The [performance protocol](phase-12c3a-performance-results.md) uses a separate headed session.
