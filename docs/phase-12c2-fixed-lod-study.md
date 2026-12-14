# Phase 12C.2 · Fixed building detail study

2026-12-14 (Asia/Taipei) · [Draft PR #18](https://github.com/chingchechung/into-the-paintings/pull/18) · [Side-by-side walking frames](evidence/phase-12c2/fixed-lod-study/index.html) · [Measured runs](evidence/phase-12c2/fixed-lod-study/measurements.md)

**Decision recorded.** The instructor passed all seven checks on `b4837572e62d06cc3139b259fff415bed602c92e` and selected [Fixed LOD0 for production](phase-12c2-final.md). This document preserves the original experiment, its Automatic production baseline and its local site on port 8124.

**Background.** The instructor reported that changing window frames, lattice, timber posts, beams and eave supports still distracted from walking through the gate and shopping street at `bcd0547da7d9deaafa6c5474030ea8e2ebfd39e4`. This records the instructor's description of the recording. All measurements and images here come from new browser runs. The original 19/19 acceptance stands.

## Instructor setup

Run in PowerShell from the review workstation if the local server is stopped.

```powershell
Set-Location -LiteralPath 'C:\Codex_program\into-the-paintings'
node scripts/serve.mjs 8124 /paintings/ .review-output/phase-12c2/fixed-lod-study/verification/static
```

[Automatic](http://localhost:8124/paintings/?painting=qingming-riverside&review=1&building-lod=auto) · [Fixed LOD0](http://localhost:8124/paintings/?painting=qingming-riverside&review=1&building-lod=lod0) · [Fixed LOD1](http://localhost:8124/paintings/?painting=qingming-riverside&review=1&building-lod=lod1) · [Fixed LOD2](http://localhost:8124/paintings/?painting=qingming-riverside&review=1&building-lod=lod2) · [Fixed LOD3](http://localhost:8124/paintings/?painting=qingming-riverside&review=1&building-lod=lod3)

1. Open **Settings → Building LOD Policy**. Wait for **Fixed LOD0 · 34/34 ready**, or the equivalent selected level. Keep the batching strategy on `auto`. **Show diagnostics** displays counts, memory, timing and errors. Turn it off for a clean comparison. [Settings example](evidence/phase-12c2/fixed-lod-study/settings.jpg)
2. Walk through the gate, past the inn, turn into the side street and return. Try normal and Shift speeds, then switch levels in place. Compare the near window bars and post outlines, turn responsiveness, the river, and the return to Original Painting View. Use a fresh direct link for cold loading. A same-page switch intentionally reuses the cache.
3. Changing policy clears per-building overrides. A fixed policy disables individual detail selection until Automatic returns. **Original Painting View** keeps both policy and education progress. Leaving the painting releases resources. An ordinary visit ignores `building-lod` and keeps Automatic. For a fresh checkout, run `npm.cmd ci`, create the verification parent directory, then run `npm.cmd run build -- --output .review-output/phase-12c2/fixed-lod-study/verification/static`.

## What the experiment isolates

Only the 34 ordinary placements change. Each fixed textured level requests its 34 original GLBs and six local PNGs with at most two concurrent model jobs. Direct LOD3 uses the existing 281,556-byte library. A cell keeps its last valid batch until the requested sources resolve, then commits the whole cell. Missing resources retain procedural fallback with a visible error. Ready counts committed selections. Automatic counts settled choices, including off-cell proxies. A fixed level requires 34 matching models and no outstanding ordinary requests or assemblies.

All 20 spatial cells, reflection masks, frustum checks, specialist meshes, instancing and the shared materials remain active. Eight cells hold the 34 placements. A fresh fixed load assembled each of those eight cells once. A hidden batch remains reusable. The diagnostics frustum count uses per-building part spheres and does not test occlusion. The measurements use actual Three.js submissions for the whole scene and separately for ordinary models.

In the [ten-frame sequences](evidence/phase-12c2/fixed-lod-study/index.html) look at the right-hand side wall of shop 174. Automatic changes from LOD1 at x 155.54 m to LOD0 at about x 155.79 m. The window bars, two upright posts and horizontal rail appear together. Fixed LOD0 shows these details on both frames. The fixed alternatives preserve their own reduced detail. Frames were captured separately from timing and may not advance by identical distances.

| Automatic before | Automatic after | Fixed LOD0 at the first position |
|---|---|---|
| ![Window at LOD1](evidence/phase-12c2/fixed-lod-study/pictures-headed/auto-0.jpg) | ![Window at LOD0](evidence/phase-12c2/fixed-lod-study/pictures-headed/auto-1.jpg) | ![Fixed LOD0](evidence/phase-12c2/fixed-lod-study/pictures-headed/lod0-0.jpg) |

## Walking performance

Headed Chrome 159.0.8154.58 on Windows 10.0.26300, Core i7-12700, Intel UHD Graphics 770 driver 30.0.101.1002. Viewport 1920 × 1080, DPR 1. The 1920 × 1079 Review canvas used Water B, Low rendered at 1382 × 777 with Water A. All modes used L2, time 6, medium batched population and paused environment motion. The direct links preserve the usual motion setting. Measurements use real W and Shift keys with programmatic yaw at the waypoints. Position and height came from the walking solver. The first movement used the standard 50° to 62° transition.

**Gate and shops.** Start at x 82, z −24, cross the gate to x 186, pass the inn and shops, turn back to x 142, enter the z −40 side street, walk east and return through the gate. Each policy covered about 266 m. Outbound used 3.8 m/s Review, return used 5.7 m/s Low. On a separate visit, the two primary policies exchanged leg settings. The columns below use the first matched run, with 26 and 27 seconds of measured frames inside the two legs. All times are in milliseconds.

| Policy | Out GPU p50 / p95 / p99 | Out CPU p50 | Out submitted p95 | Return GPU p50 | Return submitted p95 | Ordinary changes out / back |
|---|---:|---:|---:|---:|---:|---:|
| Automatic | 12.24 / 17.64 / 19.92 | 1.3 | 16.9 | 6.16 | 33.5 | 48 / 63 |
| Fixed LOD0 | 12.62 / 18.06 / 19.01 | 1.4 | 33.3 | 6.34 | 33.5 | 0 / 0 |
| Fixed LOD1 | 11.65 / 18.69 / 20.63 | 1.8 | 33.3 | 6.29 | 33.7 | 0 / 0 |
| Fixed LOD2 | 10.85 / 15.69 / 16.69 | 1.7 | 17.0 | 6.42 | 33.6 | 0 / 0 |
| Fixed LOD3 | 8.94 / 14.87 / 18.59 | 1.9 | 17.1 | 5.32 | 33.6 | 0 / 0 |

Fixed LOD0 still recorded 21 independent landmark level changes, including the gate, wall and bridge, and eight changes of the visible cell set on this round trip. Events include off-screen objects. These remain possible sources of visible changes. The data does not establish that every event was perceptible.

With speed and water exchanged between legs, [Automatic](evidence/phase-12c2/fixed-lod-study/swap-headed/auto.json) and [Fixed LOD0](evidence/phase-12c2/fixed-lod-study/swap-headed/lod0.json) took 7.64 and 9.54 ms median GPU time outward in Low. Both submitted at 33.5 ms p95. Returning in Review, GPU medians were 10.43 and 9.56 ms and submitted p95 was 16.8 and 33.3 ms respectively. Fixed LOD0 recorded three intervals above 50 ms (maximum 67.8 ms) on this return. Ordinary changes totaled 109 and zero respectively.


### Dense street repeats

Two sessions per primary mode ran the 117 m commercial street from x 127 to 244 and back with W, Review Water B and the standard walking camera. Each leg included a 30-second timed window. The first pair ran Automatic first, the second pair Fixed LOD0 first. The renderer and GPU timer were sampled separately from screenshots. Each cell in the timing columns lists east / west, in ms.

| Visit | GPU p50 | GPU p95 | CPU submit p50 | Submitted p50 | Submitted p95 | Max interval | Intervals >50 ms |
|---|---|---|---|---|---|---|---|
| [Automatic 1](evidence/phase-12c2/fixed-lod-study/dense-headed/auto.json) | 8.82 / 10.89 | 10.37 / 18.54 | 1.5 / 1.7 | 16.7 / 16.7 | 16.8 / 17.0 | 66.5 / 33.5 | 1 / 0 |
| [Fixed LOD0 1](evidence/phase-12c2/fixed-lod-study/dense-headed/lod0.json) | 12.63 / 12.26 | 18.69 / 18.02 | 1.4 / 1.6 | 16.7 / 16.7 | 33.3 / 33.3 | 33.7 / 33.6 | 0 / 0 |
| [Fixed LOD0 2](evidence/phase-12c2/fixed-lod-study/repeat-headed/lod0.json) | 12.23 / 12.78 | 18.97 / 18.68 | 1.4 / 1.6 | 16.7 / 16.7 | 33.3 / 33.3 | 33.8 / 33.6 | 0 / 0 |
| [Automatic 2](evidence/phase-12c2/fixed-lod-study/repeat-headed/auto.json) | 14.30 / 14.62 | 18.18 / 17.20 | 2.6 / 3.6 | 16.7 / 16.7 | 33.4 / 34.1 | 99.9 / 66.4 | 2 / 10 |

Each Automatic pair logged 73 eastbound and 71 westbound level changes across all placements. Each fixed pair had zero changes and zero cell rebuilds. Fixed LOD0 carried higher geometry cost and more consistent timing across these runs. Its p95 was slower than the first Automatic visit and similar to the second. The second Automatic visit also had higher CPU time. We cannot attribute that run-to-run difference solely to the policy, infer sustained 60 FPS, or predict other machines from these samples.

## Actual submission and loading

One matched 50° engineering view at x 151, z −24 facing east, Review B. Draws / triangles are actual renderer counts for one audited frame per mode. Each pass matched the adjacent 1,450 ms window's medians.

| Policy | Main scene | Main ordinary only | Reflection | Reflection ordinary only |
|---|---:|---:|---:|---:|
| Automatic | 78 / 49,168 | 17 / 18,920 | 56 / 26,700 | 16 / 18,240 |
| Fixed LOD0 | 90 / 97,020 | 29 / 66,772 | 63 / 66,910 | 23 / 58,450 |
| Fixed LOD1 | 88 / 54,112 | 27 / 23,864 | 61 / 29,756 | 21 / 21,296 |
| Fixed LOD2 | 88 / 39,686 | 27 / 9,438 | 61 / 16,858 | 21 / 8,398 |
| Fixed LOD3 | 67 / 36,696 | 6 / 6,448 | 45 / 14,228 | 5 / 5,768 |

Review C2 was 218 draws / 309,888 triangles for Automatic and 232 / 337,848 for Fixed LOD0. At the riverside it was 255 / 284,718 and 267 / 319,236. The [complete tables](evidence/phase-12c2/fixed-lod-study/measurements.md) include both water modes, gate, commercial street, side street, reverse, riverside, C2, callback and submitted intervals, slow counts, memory and rebuilds.

The following first visits used fresh browser contexts on localhost. Ready time is the first observed settled ordinary state since navigation, including page startup. Body bytes include ordinary GLBs, PNGs and the far library when requested. Source and merged columns are CPU array bytes at entry. Allocations are renderer geometry / texture counts. These are separate from the artwork's full-inventory triangle totals.

| Policy | Ready ms | Body bytes | Source bytes | Merged bytes | Allocations | Full inventory triangles |
|---|---:|---:|---:|---:|---:|---:|
| Automatic | 690 | 281,556 | 394,524 | 160,404 | 129 / 14 | Mixed |
| Fixed LOD0 | 773 | 12,776,627 | 12,692,528 | 10,974,692 | 140 / 20 | 103,460 |
| Fixed LOD1 | 725 | 4,833,983 | 4,381,224 | 3,399,336 | 139 / 20 | 36,196 |
| Fixed LOD2 | 684 | 2,111,231 | 1,659,868 | 1,309,840 | 139 / 20 | 13,930 |
| Fixed LOD3 | 468 | 281,556 | 394,524 | 298,236 | 129 / 14 | 9,270 |

Direct LOD0 loaded no LOD1, LOD2 or LOD3 resources. Its additional instance arrays used 14,288 bytes. The six shared 256² maps cost an estimated 2 MiB including mipmaps. These are array and texture estimates, separate from driver memory. Initial cell callback p95 was 1.9 ms for LOD0. Automatic deferred work, reaching 37 model jobs and 7,501,680 prepared bytes by the end of the gate loop. Its 43 outbound and 58 return cell builds took 1.6 and 2.8 ms p95. Fixed policies had none during movement. Local load times do not model school network throughput. Switching levels in one page can retain all 102 geometry entries and the far library until the painting is left.


## Traversal and validation

On the [full route](evidence/phase-12c2/fixed-lod-study/long-headed/lod0.json) Fixed LOD0 covered 839.31 m in 147.25 s at Shift speed with Review B. The solver visited all six regions and 17 successive supports without a rejected step. The measured path rounds corners within 0.25 m of each waypoint. Cell visibility covered 3–26 of the 34 active buildings. The eight prepared cells required no rebuilds, no further ordinary loads and zero level changes over 8,622 sampled frames. GPU p50 / p95 / p99 was 9.57 / 17.59 / 19.44 ms during the 144-second sample. Submitted intervals were 16.7 ms median, 16.9 ms p95 and 34.2 ms maximum.

Across all 23 walking windows the maximum submitted interval was 100.0 ms. There were 20 intervals above 50 ms, zero above 100 ms and zero above 250 ms. The [historical Low issue](phase-12c2-long-session-performance.md) remains open. Chrome previously recorded 81 intervals above 250 ms and a 507.3 ms maximum, Edge a 506.1 ms maximum. The new samples do not cover an equivalent long Low session. Scheduling, geometry, world behavior and the default policy remain unchanged.

- The [isolated build](evidence/phase-12c2/fixed-lod-study/inventory.json) contains 266 files, 56,019,734 bytes and only the empty bootstrap assignment manifest. Against the previous verification inventory, the three substantive changes are Qingming's building manager, review UI and world integration. Eleven other scripts differ only by line endings. All 144 GLBs, 25 PNGs and the far library match byte for byte. Prior sites, archives and measurements remain separate.
- [Chrome](evidence/phase-12c2/fixed-lod-study/controls-chrome.json) and [Edge](evidence/phase-12c2/fixed-lod-study/controls-msedge.json) passed ordinary-mode isolation, invalid parameter handling, all five policies, override reset, single representation per host, shared texture reuse, Q03 progress and Original Painting View. While a request was held, shop 189 retained LOD3. Its simulated HTTP 404 left a reported error and a proxy with 33/34 ready. The ordinary model queue peaked at two. The corrected viewer check decoded 50 full canvas captures and verified the settled labels at all five live links.
- The first Chrome lifecycle attempt saw a request for an ordinary resource after the Starry Night navigation **request**. The original zero-request criterion passed on rerun in [Chrome](evidence/phase-12c2/fixed-lod-study/lifecycle/chrome.json) and [Edge](evidence/phase-12c2/fixed-lod-study/lifecycle/msedge.json), 14 cases each. A [separate probe](evidence/phase-12c2/fixed-lod-study/cancellation.json) held one GLB and delayed navigation by 150 ms. Document loader IDs attributed 3–5 late requests per case to the still-running Qingming document, zero to Starry Night. All five teardown counters reached zero in both browsers for Automatic and Fixed LOD0. This reproduces a timing risk for the original assertion. The first run did not capture loader IDs.
- [Regression results](evidence/phase-12c2/fixed-lod-study/regression.json) include 147/147 unit and 4/4 geography tests plus 18 browser jobs covering entry, coursework, world switching, lifecycle, collision, traversal, bridges, the full scroll, canonical views and the historical gallery. Chrome and Edge each passed four crossings, 20 stress switches and 14 Starry Night visual comparisons. The largest mean RGB difference from the reviewed C2 control was 0.000963 (rounded up), below the existing 0.1 limit. The first Chrome gallery launch failed before page load because Chrome blocked the automatically chosen localhost port 2049. The same test passed on retry with a fresh port. No real Form was submitted.

<details>
<summary>Verification commands from the repository root</summary>

The pre-change suite passed 145 tests. For this study the output parent was created before rerunning the isolated build. The Q03 check includes an actual step into walking mode. Browser timings were collected one run at a time before the parallel functional suites. The lifecycle and viewer entries below reflect the final passing runs. Regression output directories must be new for a repeat.

```powershell
New-Item -ItemType Directory -Path .review-output/phase-12c2/fixed-lod-study/verification
npm.cmd run build -- --output .review-output/phase-12c2/fixed-lod-study/verification/static
node scripts/architecture/verify-fixed-study.mjs
$env:PAINTINGS_BUILD_OUTPUT='.review-output/phase-12c2/fixed-lod-study/verification/static'
npm.cmd test
npm.cmd run test:geography
# Use a separate shell for the following browser tests.
node tests/phase-12c2-fixed-controls.mjs
node tests/phase-12c2-fixed-study.mjs views headed
node tests/phase-12c2-fixed-study.mjs dense headed auto lod0
node tests/phase-12c2-fixed-study.mjs gate headed
node tests/phase-12c2-fixed-study.mjs pictures headed
node tests/phase-12c2-fixed-study.mjs repeat headed lod0 auto
node tests/phase-12c2-fixed-study.mjs long headed lod0
node tests/phase-12c2-fixed-study.mjs swap headed auto lod0
node scripts/architecture/fixed-lod-summary.mjs
node tests/phase-12c2-lifecycle.mjs --fixed-study
node tests/phase-12c2-fixed-cancellation.mjs
# Start the instructor site in a separate terminal before the link test.
node tests/phase-12c2-fixed-viewer.mjs
.\scripts\architecture\ordinary-regression.ps1 -FixedStudy -Run regression-chrome -Select 'chrome|entry'
.\scripts\architecture\ordinary-regression.ps1 -FixedStudy -Run regression-edge -Select 'msedge'
.\scripts\architecture\ordinary-regression.ps1 -FixedStudy -Run regression-retry -Select '^gallery-chrome$'
```

</details>

**Original review brief.** Compare the ease of turning and passing the shopfronts against the extra initial transfer. Check whether a lower fixed level preserves enough detail. If another change catches the eye, note the location and direction for comparison with the landmark and visibility logs. The decision is recorded above. Cross-fade, replacement assets and Phase 12C.3A remain outside this study.
