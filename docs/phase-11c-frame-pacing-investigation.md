# Phase 11C frame pacing investigation

The repeated 62 ms Low-mode submission gaps on this desktop arose when the existing 30 frames/s policy intentionally skipped a callback on an approximately 32 Hz browser animation cadence. On the measured path, Review submitted on each callback. Low retained the 30 frames/s deadline and periodically waited through two callbacks. The production cadence policy stays in place. Skipping a callback to respect the cap explains the measured 62 ms pattern. It leaves the isolated 436.1 ms Phase 11A interval unresolved. [Phase 11B measurements](phase-11b-performance-results.md)

## What the loop measures

Both presets continue requesting browser animation callbacks. Review uses interval 0. Low advances `nextLowFrame` by 1000/30 ms after each submission, with a 1 ms early allowance. A missed interval can advance the deadline to `now` and avoids waiting through a backlog of render work. On an accepted callback, the navigation update uses elapsed callback time since the last submission, capped at `PLAYER.maxDelta`. Movement speed and collision substeps keep their accepted constants. A visibility change clears the render timers, and navigation independently clears held input on visibility changes and blur. Browser callback and application submission times describe scheduling and work submission. Independent compositor-present timestamps were unavailable. [Render loop](../src/worlds/qingming-riverside/visual-prototype.js) · [Quality policy](../src/render-viewport.js) · [Navigation](../src/navigation.js)

The existing review-only measurement API records animation and submitted intervals, intentional cap skips, clamped movement deltas, CPU submission, actor and walking costs, reflection geometry, optional GPU time queries, observable long tasks and page visibility changes. Opt-in raw arrays preserve callback, submission and movement timings. JS heap values, when available, are browser-reported estimates with instrumentation and GC effects. They provide observations within each measurement window. [Browser measurement runner](../tests/phase-11c-performance.mjs)

## Reproduction controls

On Windows build 26300, the display query reported Intel UHD Graphics 770 at 3840 × 2160 and 60 Hz, and Microsoft Remote Display Adapter at 1620 × 1080 and 32 Hz. Headed Chrome and Edge each ran a 1920 × 1080 Playwright viewport separately at DPR 1 through ANGLE Direct3D 11 on Intel UHD 770 driver 30.0.101.1002. Both yielded approximately 31.2–31.3 ms browser callbacks on the measured path. The controlled runs use C2, 50° FOV, L2, the medium batched population and paused time 6 s. Review uses Water B and Low disables reflection as designed. [Phase 11B archive verification](phase-11b-regression-results.md#verification-archive)

The accepted archive uses its original measurement API plus an independent `requestAnimationFrame` observer. The instrumentation snapshot measures callbacks directly in its world loop. Its trials ran with GPU timer queries enabled and disabled to check their impact. Both kinds of trials measured approximately 31 ms callbacks under Review and Low. All twelve 5 s measurement windows stayed visible and focused. The snapshot preceded the final streetscape build. The final fixed-view study used the completed runtime. [Diagnostic data](evidence/phase-11c/frame-pacing-diagnostic.json)

| Browser and control | Callback p50, ms | Review submission p95, ms | Low submission p95, ms | Review / Low intentional skips |
| --- | ---: | ---: | ---: | ---: |
| Chrome 159.0.8154.58, accepted archive | 31.2 | 31.7 | 62.5 | Accepted API unavailable |
| Chrome, instrumentation with GPU queries | 31.2 | 31.8 | 61.9 | 0 / 10 |
| Chrome, instrumentation without GPU queries | 31.2–31.3 | 31.7 | 62.4 | 0 / 10 |
| Edge 159.0.4402.55, accepted archive | 31.2 | 31.8 | 62.5 | Accepted API unavailable |
| Edge, instrumentation with GPU queries | 31.2 | 31.7 | 62.6 | 0 / 10 |
| Edge, instrumentation without GPU queries | 31.2 | 31.7 | 62.3 | 0 / 10 |

The number of Low intervals above 50 ms exactly matched the intentional skip count in all four instrumented Low runs. As a separate event, one Chrome Review window without queries had an interval above 50 ms with no skips. The diagnostics separate cap quantization from other callback delays.

```powershell
Get-CimInstance Win32_VideoController | Select-Object Name,DriverVersion,CurrentRefreshRate,CurrentHorizontalResolution,CurrentVerticalResolution
npm.cmd run build -- --output .review-output/phase-11c/timing-investigation-site
node tests/phase-11c-timing-fixture.mjs
node tests/phase-11c-performance.mjs --root .review-output/phase-11c/timing-investigation-site --baseline .review-output/phase-11b/verification-extracted --output .review-output/phase-11c/timing-investigation --mode diagnose --browser chrome --short 5
node tests/phase-11c-performance.mjs --root .review-output/phase-11c/timing-investigation-site --baseline .review-output/phase-11b/verification-extracted --output .review-output/phase-11c/timing-investigation --mode diagnose --browser msedge --short 5
```

The independent fixture replays a 16.67 ms cadence, 31.25 ms cadence, 33.33 ms cadence, an alternating cadence, and a 437 ms interruption. At 31.25 ms Low skips 15 of 241 callbacks and produces exactly 62.50 ms intervals at p95. Skipping approximately two of every 32 callbacks keeps the application cap near 30 submissions per second. At 16.67 and 33.33 ms all its submission intervals stay below 50 ms. Review skips zero callbacks in each model. A 437 ms interruption in callbacks still yields a long submitted interval, with clamping limiting the movement increment. This demonstrates a separate mechanism for long gaps already present in the input cadence. The original Edge incident remains unreplicated on this hardware. [Deterministic traces](evidence/phase-11c/timing-fixture.json)

Maintaining the 30 frames/s application cap with 32 browser callbacks per second requires periodically skipping callbacks. Rendering every observed callback would exceed the cap. A local deadline tolerance change could shift which callbacks are skipped, without creating an intermediate callback between any two supplied by the browser. Comparison on a separately controlled physical 60 Hz display path remains future evidence. [Long-session and workload measurements](phase-11c-long-session-performance.md)

## Spatial-cell checks

The focused Node checks assemble the actual 20 visual cell groups and sample the reachable X range every 0.5 m. Their aggregate geometry bounds stay in the landscape envelope. A cell with geometry within 120 m along X stays active. Reflection eligibility stays within the visible set, disables and re-enables the mesh layer when required, and returns to the canonical set after visiting distant regions. Walking support at both C2 and the garden outlook stays available regardless of which cells are active. The city-market cell's farthest geometry is the decorative side-street strip. Its nearest possible X separation at the east activation boundary is 127 m, inside the far end of the accepted 36–143 m fog band. [Cell tests](../tests/phase-11c-cells.test.mjs)

## Fixed-view workload controls

Both headed browsers measure nine final candidate viewpoints. Review Water B runs for 30 s at C2, the crown, the commercial street and the pool, and 8 s at the rural opening, settlement dock, gate, timber bridge and garden outlook. C2 and the pool are each measured in Water A at the same Review resolution, pose, population and time. Chrome measures B then A, and Edge uses the opposite order. The remaining trials measure C2 Low for 30 s, Medium versus Sparse population at C2 and the commercial street, and an 8 s held-W walk through the commercial street. Environment motion is paused at 6 s throughout. [Fixed-view timing data](evidence/phase-11c/fixed-view-performance.json) · [Continuous route and sessions](phase-11c-long-session-performance.md)

```powershell
node tests/phase-11c-performance.mjs --root .review-output/phase-11c/final-site --output .review-output/phase-11c/fixed-view --mode matrix --browser chrome
node tests/phase-11c-performance.mjs --root .review-output/phase-11c/final-site --output .review-output/phase-11c/fixed-view --mode matrix --browser msedge
```

### Observed fixed-view results

The final matrix recorded 15 visible, focused windows per browser, totaling 274.171 s in Chrome and 274.166 s in Edge. The observed callback cadence for these windows was faster than the 31 ms cadence in the baseline diagnosis and continuous Chrome session. The table reports submitted-frame p50 / p95 / p99 in ms at each fixed Review Water B viewpoint.

| View | Nominal duration, s | Chrome | Edge |
| --- | ---: | ---: | ---: |
| Rural scenery | 8 | 19.4 / 21.2 / 21.9 | 19.4 / 20.8 / 21.7 |
| Settlement dock | 8 | 19.7 / 21.2 / 22.1 | 19.8 / 21.6 / 22.4 |
| C2 canonical | 30 | 19.2 / 21.0 / 22.1 | 18.5 / 20.3 / 21.1 |
| Rainbow Bridge crown | 30 | 19.7 / 21.1 / 22.1 | 20.0 / 21.4 / 22.5 |
| City gate | 8 | 19.5 / 21.1 / 22.2 | 19.9 / 21.3 / 21.8 |
| Commercial street | 30 | 19.8 / 21.3 / 22.1 | 19.7 / 21.4 / 22.4 |
| Timber bridge | 8 | 19.2 / 21.0 / 22.4 | 19.7 / 21.2 / 22.0 |
| Jinming Pool | 30 | 20.0 / 21.7 / 22.4 | 19.9 / 21.6 / 22.6 |
| Garden outlook | 8 | 19.6 / 21.1 / 21.8 | 19.6 / 21.1 / 21.9 |

C2 Low recorded 37.8 / 41.6 / 42.6 ms in Chrome and 38.4 / 41.8 / 42.8 ms in Edge with 624 and 599 intentional skips. Across all matrix windows, Chrome recorded 624 intervals above 33 ms, all during Low, and a maximum interval of 44.4 ms. Edge recorded 601 intervals above 33 ms and two above 50 ms, both in the Review crown window, with a maximum of 57.9 ms. Both browsers recorded zero intervals above 100 ms in the fixed matrix. No context loss, GPU timer disjoint event, page error, failed HTTP response or observable Long Tasks API entry occurred. The longer mixed Chrome session did record longer callback gaps. [Fixed-view timing data](evidence/phase-11c/fixed-view-performance.json) · [Continuous session tails](phase-11c-long-session-performance.md)

### Reflection at matched Review resolution

Both comparisons held the Review drawing buffer, pose, environment time and actors constant. The target allocation estimate in B was 1,843,200 bytes for one 640 × 360 color and depth target. Water A released it. For these two views, the actual B reflection draws and triangles equal the additional submissions shown below. Reflection eligibility includes whichever cell geometry is within range, and Three.js frustum culling determines the actual draws. [Render and target code](../src/worlds/qingming-riverside/river-prototype.js)

| View | Visible / reflection-eligible cells | Reflection draws / triangles | Chrome GPU p50 A → B, ms | Edge GPU p50 A → B, ms |
| --- | ---: | ---: | ---: | ---: |
| C2 canonical | 9 / 5 | 75 / 95,912 | 12.72 → 12.41 | 12.71 → 12.40 |
| Jinming Pool | 8 / 6 | 31 / 9,734 | 3.45 → 4.12 | 3.38 → 4.13 |

The added GPU work at Jinming Pool measured about 0.7 ms at the median on this path. At C2, the measured GPU median varied by about 0.3 ms in the opposite direction even though B submitted more geometry. These 30 s pairs demonstrate the actual draw workload and the scene-dependent GPU timing. The observed GPU p95/p99 and CPU time in each window are in the data. Comparing both water modes in Review controls for resolution and actor quality. [Per-window counters](evidence/phase-11c/fixed-view-performance.json)

### Population and movement costs

The Medium and Sparse controls configured 117 and 60 batched actors. At C2 the visible actor count changed from 30 to 15 and submitted triangles changed from 274,586 to 259,686. The commercial street's regional visible count changed from 15 to 8 and submitted triangles from 58,420 to 51,952. Draw counts stayed constant at the matched viewpoints, consistent with changing instance counts in existing batches. Medium-to-Sparse city GPU p50 changed from 5.55 to 5.03 ms in Chrome and 5.56 to 5.07 ms in Edge. At C2, differences were below 0.25 ms in each browser. Actor-update medians for the fixed controls were below timer resolution. These controls support retaining Medium for the accepted appearance.

Across the separate 8 s commercial walks, moving-update p95 was 0.3 ms in Chrome and 0.1 ms in Edge, while support-resolution p95 was 0.2 ms and 0.1 ms. Held-W actor-update medians were 0.4 ms and 0.3 ms. The raw data include browser heap observations, geometry and texture counts, drawing workload and reflection target use. These values describe bounded samples on this GPU and do not establish sustained 60 FPS. [Per-window raw and summary data](evidence/phase-11c/fixed-view-performance.json)
