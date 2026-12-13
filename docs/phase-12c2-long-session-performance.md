# Full-world navigation and endurance · Phase 12C.2

2026-12-13 (Asia/Taipei) · Based on PR #17 merge `1ca472f9a4006fb9adc78ecaf7cf05f8e7e2943e`

**The route stayed open, but long frame gaps recurred.** Headless Chrome completed 905.016 s of continuous measurement in one Qingming document. There were **81 submitted intervals over 250 ms**, maximum **507.3 ms**. Of those, 78 occurred during held movement, all on Low. Seventy-six contained no ordinary-building rebuild. Edge showed two similar Low gaps in a shorter focused run. The historical [508 ms interval](phase-11c-long-session-performance.md) remains unexplained. The data do not establish a cause or a fix.

[Chrome session](evidence/phase-12c2/endurance/chrome-session.json) · [Movement trace](evidence/phase-12c2/endurance/chrome-walk.csv) · [Building events](evidence/phase-12c2/endurance/chrome-buildings.json) · [Long intervals](evidence/phase-12c2/endurance/chrome-long-intervals.csv)

[Edge session](evidence/phase-12c2/endurance/msedge-session.json) · [Movement trace](evidence/phase-12c2/endurance/msedge-walk.csv) · [Building events](evidence/phase-12c2/endurance/msedge-buildings.json) · [Long intervals](evidence/phase-12c2/endurance/msedge-long-intervals.csv)

## Complete main route

| Chrome Review | Distance | Active time | Movement frames | Support changes | Rejected substeps | Peak active hosts | Peak batches | Peak triangles |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Rural start → final outlook | 839.042 m | 220.801 s | 11,655 | 16 | 0 | 13 | 22 | 24,102 |
| Final outlook → rural start | 839.170 m | 147.223 s | 7,758 | 16 | 0 | 13 | 22 | 23,762 |

Both walks passed through all six regions, including Rainbow Bridge, the city gate, timber bridge, waterfront crossing and final garden ramp. Residual elevation above the permitted slope was zero. The two walks each activated 32 of the 34 hosts. The first walk populated 89 distinct ordinary-building model keys and the reverse used those same 89. The opposite-bank detours are important for testing the other two hosts.

The [prototype estimate](phase-12c1-world-scaling-estimate.md) predicted 17 active hosts. Along the primary route with actual automatic selection, occupancy reached 13. The forward peak of 22 batches occurred near X = 162.6 m. The peak of 24,102 triangles was near X = 172.3 m with five LOD0 shops, the LOD0 inn and five additional buildings at coarser detail. Active merged arrays reached 2,487,384 bytes there. These assembly counts describe complete active geometry before frustum rejection. See the matched performance study for the actual main/reflection draws and net change relative to the displaced proxies.

The Chrome session covered 30 walks, **3,419.671 m**, 738.538 active movement seconds, 33,938 movement frames and 77 support changes. This includes the two full directions, six focused walks and two cycles of eleven detours. The first cycle populated the remaining model levels. The second exercised the same areas under alternating quality and pace. All 30 returns retained Q02, Q03 and Q05.

Edge completed seven focused walks over 51.669 s before the painting changes. These covered 265.551 m, 47.003 active seconds, 1,898 movement frames and 13 support changes. Both browsers exercised Q02 retry, Rainbow Bridge, the large timber bridge, an urban shopping-street reversal, the side street, dock and palace. Edge visited 29 ordinary-building hosts and fetched 54 model keys. Every walk in both browsers ended on the specified support with zero rejected substeps and zero excess height residual.

## Frame pacing

The Chrome timer covers 905.016 s, within 905.644 s of test operations before painting changes. The Edge timer covers the first 45.005 s of its shorter navigation run. Counts use strict greater-than thresholds and times are in ms.

| Browser and interval | Count | p50 | p95 | p99 | Maximum | >50 | >100 | >250 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Chrome 159.0.8154.58, submitted | 40,050 | 19.1 | 39.2 | 41.2 | **507.3** | 84 | 83 | 81 |
| Chrome, browser callback | 45,530 | 18.9 | 20.9 | 22.1 | 489.6 | 84 | 83 | 81 |
| Edge 159.0.4402.55, submitted | 1,726 | 19.8 | 40.0 | 41.5 | **506.1** | 2 | 2 | 2 |
| Edge, browser callback | 2,293 | 19.1 | 21.2 | 22.4 | 488.1 | 2 | 2 | 2 |

Chrome had 5,480 intentional skips. Edge had 567. Very long gaps also occurred in the browser callback stream, so the Low submission cap alone cannot account for all the missing time. Neither run reported hidden callbacks or disjoint GPU queries. Chrome GPU p50 / p95 / p99 was 9.24 / 13.09 / 14.88 ms and CPU submission p50 was 1.7 ms. Edge gave 9.11 / 14.00 / 16.44 ms and 1.5 ms. These workloads differ.

### Which gaps coincided with rebuilds

The interval CSVs pair consecutive movement samples from the same route and held-key leg, using the leg's `heldMs` bounds in the session JSON. They list gaps over 50 ms and count manager callback start times in the half-open interval between the two movement timestamps. This omits time spent in question dialogs between key holds. The full measurement supplies the whole-window totals.

- **Chrome** saw 78 movement gaps over 250 ms across 12 Low walks, including 15 on the gate reversals and 14 on the first side street. The 507.3 ms maximum occurred at X = 142.00, Z = −30.42 entering the side street with no rebuild. Of the 78, only two contained a rebuild. The 502.0 ms working-shore gap contained 0.4 ms of work. The 474.5 ms theater gap contained 0.1 ms. The remaining three of the 81 whole-window events fall outside the held-movement correlation. Their locations and quality are unassigned.
- **Edge** showed 474.1 and 506.1 ms gaps on the Low dock walk. Neither contained a rebuild. The 0.1 s movement delta clamp held through all 80 long movement gaps in both browsers. The 78 Chrome gaps accounted for about 29.45 s of elapsed time beyond the clamped motion steps.
- The single observed Chrome long task lasted 70 ms during the normal main walk. Edge recorded none. An investigation on a visible desktop with compositor and operating-system traces could help distinguish browser scheduling, driver and other system delays. No change to the production scheduler follows from these observations.

## Rebuild cost and a bounded alternative

The [manager](../src/worlds/qingming-riverside/modular-building-assets.js) timestamps each cell migration and the complete callback work around it. The runner joins those clocks with keyboard holds. This separates movement from direct placement, camera return and other setup. Queue time runs from a changed cell being queued to start of commit. Network waits and later GPU uploads are separate.

| CPU measurement in ms | Chrome, 842 movement events | Edge, 54 movement events |
|---|---:|---:|
| Individual rebuild p50 / p95 / max | 0.9 / **2.8** / 4.4 | 1.3 / **4.0** / 4.4 |
| Total callback work p50 / p95 / max | 0.9 / 2.8 / 4.4 | 1.3 / 4.0 / 4.4 |
| Queue delay p50 / p95 / max | 0.0 / 0.1 / 40.5 | 0.0 / 0.1 / 0.1 |

Chrome met the strict p95 objective below 4 ms. **Edge reached 4.0 ms and missed that objective.** Every logged rebuild callback committed exactly one cell. Including stationary changes, Chrome recorded 914 migrations and Edge recorded 80. The three slowest Edge movements occurred during the commercial reversal in the city-market cell. In Chrome seven of the eight movement rebuilds at or above 4 ms concerned this cell and one concerned the eastern street.

The [offline replay](evidence/phase-12c2/endurance/msedge-replay.json) uses the actual 80 migration signatures, GLB accessors and production batching rules. Keeping one recently detached batch reproduced all observed hit/miss decisions and the 1,529,064-byte peak of detached arrays. With an aggregate 1.5 MiB cap, retaining one, two or three detached cell signatures gave 3, 4 or 5 hits respectively. **None avoided the three slow events.** The last target itself exceeded this cap.

| Observed Edge event | Changed member | Full cell, bytes | Changed subgroup only, bytes | Additional batches at this event |
|---|---|---:|---:|---:|
| 4.0 ms | Shop 153, proxy to LOD2 | 1,313,936 | 98,528 | 4 |
| 4.4 ms | Shop 174, LOD1 to LOD0 | 1,503,904 | 1,405,376 | 4 |
| 4.3 ms | Shop 155, LOD2 to LOD1 | 1,591,304 | 185,928 | 4 |

Separating 153 and 155 from the rest of the market and retaining the unchanged group would reduce array construction substantially in two events. The replay still peaked at 22 assembled batches across this Edge trace. Four extra batches at those moments can increase submission cost. Splitting also changes bounds and may affect the instancing threshold. These numbers estimate new merged arrays and instance buffers for each affected group, with unchanged geometry. They make no prediction of resulting milliseconds. Keep the current strategy pending an independent matched test of the subgroup option.

## Automatic detail and cache ownership

On cold Chrome entry, C2 submitted the accepted 217 draws and 309,798 triangles. No ordinary model key, image or texture had loaded. Neither the continuous walk nor a return to C2 forced a building level. Frame counts on return are affected by running actors and synthetic learning. The fixed-pose comparison is the relevant C2 control.

The working-shore visit completed automatic coverage of **102 unique model keys** across 34 hosts at three levels each. The ordinary cache then retained 18,733,620 bytes (17.87 MiB) of geometry arrays with six materials and six shared textures backed by six images. The image estimate is 2,097,152 bytes as RGBA8 with mipmaps. Source arrays remain resident up to the finite inventory bound. Active merged arrays, a recently detached batch and instance buffers have separate ownership. Peak values can occur at different moments. These are array lengths and renderer counters. Actual driver memory was unavailable.

Chrome requested all 102 ordinary GLBs and six images once each, 19,282,019 encoded bytes. The 33 landmark GLBs and three bridge GLBs were also requested once each. The document recorded 192 distinct resource paths. Median / p95 / maximum latency from an ordinary fetch slot opening to adoption was 6.5 / 12.0 / 19.3 ms. Observed decode and bake maxima were 2.0 and 1.4 ms. There were 708 cache hits on selection changes and 20 detached batch reuses. The peak recent detached batch used 1,565,236 bytes, within 1.5 MiB. Peak instance buffers used 3,952 bytes for 52 instances.

After full coverage the last twelve Chrome returns retained 102 keys and the same source-array total. Whole-scene renderer allocations fluctuated between 583 and 587 geometries with 20 or 21 textures. Browser-estimated JS heap rose from 62,258,646 to 104,375,033 bytes across the measurement. These two readings include cold-to-warm caches, measurement arrays and garbage collection effects. The run shows a bounded observed resource set, while the heap samples cannot rule out leaks.

The movement observer sampled the manager's proxy and active model flags 38,457 times in Chrome and 2,429 in Edge. No ownership overlap was reported. This tests logical exclusivity. It is separate from checking transformed geometry. Both browsers completed four actual painting changes after the navigation window. The outgoing document's pagehide observer saw zero ordinary geometry keys, source and merged bytes, images, textures, pending and busy jobs after disposal. Starry Night made no Qingming requests during the observed switches. On reentry the new session had no passed answers. No failed requests, console or page errors, WebGL context loss or stale requests were observed. This finite test cannot guarantee sustained FPS or absence of leaks.

## Method and scope

The [runner](../tests/phase-12c2-endurance.mjs) uses a nested local HTTP site. Each run starts in its own Playwright context with request and error listeners installed before navigation. Headless Windows 11 build 26300, Intel Core i7-12700, UHD Graphics 770, ANGLE D3D11 driver 30.0.101.1002, Three.js r187 and WebGL 2. Both browsers use 1920 × 1080, DPR 1, L2, medium batched population, automatic detail and the production quality scheduler. Review uses Water B, Low uses Water A. No parallel GPU benchmark or Blender work ran during the timed session. Some CPU and disk activity from npm checks and verification packaging overlapped Chrome. Driver and OS caches remain in their natural state.

- The [Phase 12B.2 protocol](phase-12b-long-session-performance.md) established the complete walks. Start each at its own endpoint via the grounded review API. Aim the first leg using a mouse drag, hold W at 3.8 m/s or Shift+W at 5.7 m/s and use the existing steering API toward successive authored points. The input system and walking solver resolve every step. The 0.29 m turn tolerance cuts corners slightly relative to the nominal 840.344 m centerline. Active time sums the solver's movement deltas. The traces record horizontal travel and support changes, with eye height checked at every movement sample.
- The continuous window starts before the main walks. As in the earlier protocol, the synthetic five-question demo is active and the environment starts at 6 s with motion off. During the normal walk the test intentionally misses Q02, retries correctly, then answers Q03 and Q05. It checks retention after Original Painting View and subsequent walks. The focused Edge run checks Q02. No external teaching or form requests are needed.
- Each detour starts at a selected grounded pose with motion on and returns via Original Painting View with motion paused. A second visit reverses the speed and quality assignment. The street detours repeatedly cross the city market's frontage and the approach to the city gate. Extra paths cover the west dock, opposite-bank cottage and shops, field and theater, eastern shore, island and palace. Pose changes, pauses and returns count toward the continuous clock but contribute no distance. Painting Selection is tested after that clock because switching replaces the document.
- The production timer reports browser callback and submitted-frame intervals separately. Low intentionally skips some callbacks. CPU submission uses the existing renderer instrumentation. GPU time uses asynchronous WebGL timer queries. Mixed navigation, quality changes, study instrumentation, assignment interaction and first loads affect the tails. See the [matched study](phase-12c2-performance-results.md) for comparisons at fixed poses. Neither browser timestamps nor GPU medians establish display presentation times.

## Commands and reproducibility

Run from the project root. The baseline smoke test uses the preserved Phase 12B.2 extraction and checks its archive plus all 149 file hashes. The first baseline attempt exited 1 before launch because eight scripts in the raw development build still used CRLF in place of LF. Comparing those bytes after line-ending normalization found no other difference. The retry used the exact accepted extraction and passed the original strict hash checks. The first full-run command selected a verification directory that was still pending and exited 1 before navigation. The runner then accepted explicit candidate selection and launched on the matching production site. Historical outputs were left in place.

```powershell
node tests/phase-12c2-endurance.mjs baseline
node tests/phase-12c2-endurance.mjs preflight candidate
node tests/phase-12c2-endurance.mjs chrome candidate
node tests/phase-12c2-endurance.mjs msedge
node tests/phase-12c2-endurance.mjs replay
```

The commands above exited 0. The offline replay reconstructs both long-interval CSVs from the retained walks. It uses the Edge signatures and production GLBs for the cache comparison, with no browser or GPU.

The `candidate` argument uses `.review-output/phase-12c2/production/static/`. Omit it for the verification extraction at `.review-output/phase-12c2/verification/static/`. Raw outputs stay under `.review-output/phase-12c2/benchmarks/endurance/`. The JSON field `runtimeSha256` identifies `src/worlds/qingming-riverside/visual-prototype.js` inside that site. Each walk CSV includes every movement frame in the document. Each manager report lists host state, loads, callback totals and individual cell migrations with the effective signature and queue time.

Chrome used the 262-file production build. Edge used the 262-file verification extraction. An independent per-file SHA-256 comparison found 251 exact matches and 11 JavaScript files differing only by CRLF versus LF. All non-JavaScript bytes matched. The verification ZIP SHA-256 was `abd5f88460029ea7a1f4fce4fa3e2144ff9324565175b2115ccfed9457a24a22`.
