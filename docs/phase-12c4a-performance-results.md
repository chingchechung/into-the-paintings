# Handscroll overhead and canvas checks · Phase 12C.4A

**Scope.** Measurements on 2026-12-15 (Asia/Taipei), Windows 10.0.26300, i7-12700, Intel UHD Graphics 770 driver 30.0.101.1002, ANGLE Direct3D 11, Chrome 159.0.8154.58 and Edge 159.0.4402.55. Desktop foreground, 1920 × 1080 at DPR 1, local nested HTTP paths, one browser job at a time for timed windows. Review Water B and Low Water A use the preserved quality settings and cap. All 56 fixed-detail structures were ready. Use these short comparisons to review this machine. No hardware target, average classroom performance or real deployment time is inferred.

[Implementation](phase-12c4a-handscroll-overview.md) · [Navigation and tile calibration](phase-12c4a-world-artwork-mapping.md) · [Actor costs in the unchanged world](phase-12c4a-population-strategy.md) · [Complete validation](phase-12c4a-results.md)

## Startup and memory

The [timing harness](../tests/phase-12c4a-timing.mjs) loads each source in four new browser contexts, on/off/off/on. Off uses a test-only observer to click the real setting at insertion. The shipped default is on. New ports and contexts give fresh HTTP caches. OS files, browser process startup, driver and shader caches are uncontrolled. The first diagram-on run also pays initial process warm-up. Do not attribute the full startup difference to the strip.

Each row averages two loads. First is the first rendered-stage signal from navigation start. Ready includes building settlement, bridge readiness and no pending landmarks. Both are milliseconds. Transfer and encoded body totals are same-origin Resource Timing bytes through readiness including navigation. The measured developer entry exposes the existing counters. Ordinary-entry interaction was separately checked without review mode.

| Browser | Source | UI | First | Ready | Transfer B | Body B | Used JS heap MiB |
| --- | --- | --- | ---: | ---: | ---: | ---: | ---: |
| Chrome | diagram | on | 390.2 | 1216.9 | 27723345 | 27686145 | 23.7 |
| Chrome | diagram | off | 301.3 | 1024.9 | 27717927 | 27681027 | 24.9 |
| Chrome | photo | on | 301.4 | 963.6 | 27908491 | 27870991 | 26.9 |
| Chrome | photo | off | 317.0 | 935.3 | 27903073 | 27865873 | 25.4 |
| Edge | diagram | on | 403.9 | 1143.2 | 27723345 | 27686145 | 25.7 |
| Edge | diagram | off | 303.3 | 894.5 | 27717927 | 27681027 | 23.4 |
| Edge | photo | on | 395.5 | 1197.9 | 27908491 | 27870991 | 26.1 |
| Edge | photo | off | 390.5 | 1082.2 | 27903073 | 27865873 | 26.0 |

The diagram is a 5,118-byte CSS background. When hidden before first paint the browser can defer that request. The local copy loads its 185,023-byte JPEG even when initially hidden. Closing the strip in-session does not unload already acquired resources. At four bytes per sample the private 4096 × 127 image represents about 1.98 MiB of pixels before overhead. This is arithmetic, not measured GPU residency. CDP heap samples depend on garbage collection and omit native images, driver allocations and compositor memory. No forced GC was used.

## Stationary C2

After settlement with environment time fixed at 6 s, each quality runs on/off/off/on with 450 ms of settling and 2.4 seconds per window. Rows average each pair of per-window statistics. Task is mean CDP main-thread task duration per submitted frame, which can include instrumentation. CPU is the application's CPU render submission time. GPU timer queries measure the Three.js passes only. Interval is the gap between submitted frames including Low’s intentional skipping. Pairs are p50 / p95 in milliseconds. Calls and triangles include reflection. Heap is the post-window CDP used JS heap.

| Browser | Source | Quality | UI | Task | CPU | GPU | Interval | Calls | Triangles | Heap MiB |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Chrome | diagram | review | on | 2.39 | 1.55 / 3.40 | 14.16 / 24.57 | 16.70 / 33.40 | 233 | 311986 | 37.5 |
| Chrome | diagram | low | on | 3.08 | 1.75 / 3.70 | 10.54 / 13.14 | 33.30 / 33.60 | 144 | 206378 | 34.7 |
| Chrome | diagram | review | off | 2.37 | 1.50 / 3.30 | 14.50 / 20.40 | 16.70 / 33.30 | 233 | 311986 | 39.0 |
| Chrome | diagram | low | off | 3.12 | 1.75 / 3.65 | 9.84 / 11.65 | 33.30 / 33.55 | 144 | 206378 | 34.7 |
| Chrome | photo | review | on | 3.69 | 1.95 / 6.60 | 13.12 / 17.00 | 16.70 / 25.10 | 233 | 311986 | 38.5 |
| Chrome | photo | low | on | 3.29 | 1.85 / 3.90 | 11.60 / 14.66 | 33.30 / 33.50 | 144 | 206378 | 25.0 |
| Chrome | photo | review | off | 2.53 | 1.60 / 3.35 | 13.12 / 16.11 | 16.70 / 16.80 | 233 | 311986 | 27.8 |
| Chrome | photo | low | off | 3.31 | 1.95 / 3.75 | 10.73 / 12.29 | 33.30 / 33.55 | 144 | 206378 | 37.8 |
| Edge | diagram | review | on | 3.13 | 2.20 / 3.30 | 13.14 / 15.18 | 16.70 / 16.85 | 233 | 311986 | 34.5 |
| Edge | diagram | low | on | 8.30 | 3.60 / 14.90 | 8.55 / 11.55 | 33.30 / 33.70 | 144 | 206378 | 32.9 |
| Edge | diagram | review | off | 3.13 | 2.10 / 3.20 | 13.08 / 13.87 | 16.70 / 16.80 | 233 | 311986 | 21.7 |
| Edge | diagram | low | off | 8.32 | 3.65 / 15.20 | 8.55 / 9.87 | 33.30 / 33.70 | 144 | 206378 | 32.9 |
| Edge | photo | review | on | 3.85 | 2.20 / 6.75 | 12.69 / 13.18 | 16.70 / 16.85 | 233 | 311986 | 35.7 |
| Edge | photo | low | on | 8.81 | 3.90 / 15.30 | 9.03 / 11.16 | 33.30 / 33.65 | 144 | 206378 | 34.4 |
| Edge | photo | review | off | 5.30 | 3.05 / 10.50 | 12.69 / 13.25 | 16.70 / 16.80 | 233 | 311986 | 24.0 |
| Edge | photo | low | off | 7.70 | 3.75 / 12.85 | 9.21 / 11.03 | 33.30 / 33.60 | 144 | 206378 | 34.4 |

Across 3,393 stationary frame intervals and 3,360 GPU samples the median submitted interval stayed at 16.7 ms in Review and 33.3 ms in Low. Review stayed at 233 draws / 311,986 triangles and Low at 144 / 206,378 for both sources. Times vary. In particular, Chrome photo Review p95 averaged 25.10 ms on vs 16.80 off. Chrome diagram GPU p95 was also higher when shown. These short samples do not establish a zero cost or isolate a single cause. The five new public resources total 18,580 body bytes. On Chrome the first public page signaled its first render at 492 ms and the later on run at 289 ms.

## Moving across Rainbow Bridge

The [comparison harness](../tests/phase-12c4a-parity.mjs) uses the public diagram, starts at (0, 8), faces along −Z and holds W for each measurement. Same on/off/off/on order, 500 ms to settle. Style and layout is the mean combined CDP recalculation and layout cost per submitted frame. Unlike the fixed pose, real timed walks advance by frame delta. The sampled positions and visibility sets can differ slightly. Interpret the moving geometry counts alongside the exact stationary comparisons.

| Browser | Quality | UI | Task | CPU | GPU | Interval | Calls | Triangles | Style and layout |
| --- | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Chrome | review | on | 2.07 | 1.00 / 1.50 | 15.72 / 18.29 | 16.70 / 33.35 | 124 | 243536 | 0.053 |
| Chrome | low | on | 3.29 | 1.30 / 2.55 | 9.95 / 12.57 | 33.30 / 33.55 | 79 | 155102 | 0.092 |
| Chrome | review | off | 1.93 | 1.00 / 1.50 | 15.38 / 16.85 | 16.70 / 33.25 | 125 | 243642 | 0.002 |
| Chrome | low | off | 2.56 | 0.95 / 2.30 | 9.62 / 12.76 | 33.30 / 33.50 | 79 | 155176 | 0.005 |
| Edge | review | on | 3.59 | 1.45 / 5.70 | 15.83 / 19.30 | 16.70 / 33.35 | 124 | 243536 | 0.071 |
| Edge | low | on | 2.59 | 0.80 / 2.60 | 10.45 / 12.76 | 33.30 / 33.50 | 79 | 155102 | 0.066 |
| Edge | review | off | 6.12 | 2.55 / 12.15 | 16.34 / 18.86 | 16.70 / 33.35 | 125 | 243642 | 0.004 |
| Edge | low | off | 2.05 | 0.75 / 1.95 | 11.23 / 14.14 | 33.30 / 33.50 | 79 | 155102 | 0.004 |

Chrome logged 821 walking intervals, Edge 800. The shown track used 0.053–0.092 ms of style and layout work per submitted frame across these four conditions. The measured Review p95 interval was 33.35 ms shown in each browser, compared with 33.25 and 33.35 ms hidden. The Low p95 difference was at most 0.05 ms. Review occasionally missed a refresh in both states. Evaluate walking feel on the instructor’s machine before acceptance.

### Why the cursor translates

The first prototype updated CSS left and width during travel. Its repeated Review p95 interval was 50.05 ms shown vs 33.75 hidden in Chrome and 45.85 vs 33.40 in Edge. The repeat used four 2.4 s windows per state and reversed the opening order. A separate exploratory Chrome comparison (three intervals per case, local `before-compositing/layers.json`) measured about 129 submitted intervals in 2.4 s when moving left, 137 with a promoted layer, 138 with a translated layer and 140 hidden. It used page-side style overrides and an observer. It motivated a real CSS change, not a performance guarantee. The final track uses percentage translation, a compositor hint and conditional width updates. No GPU pass, model, actor, resolution, route or scheduler change was used to obtain this result.

## Pixel comparisons and failures

- [Handscroll tests](../tests/phase-12c4a-browser.mjs) isolate the WebGL canvas from the interface and compare the frozen C2 image before and after the real Settings switch. Chrome and Edge each produced byte-identical on/off PNGs. Production UI screenshots were tested independently.
- Rehash all 289 files from the preserved PR #19 site. Compare its frozen canvas with the new extraction at 1250 × 1000 and 1920 × 1080 in Review and Low. All eight final pairs were byte-identical, four per browser, exit 0. All four startup/steady and moving comparison jobs exited 0, as did the aggregation script.
- During development, the pre-compositing build initially matched in all eight pairs. Two additional Chrome repeat runs differed at 1250 × 1000 Review by 4 pixels (max 1 channel level) and 26 pixels (max 9). The old site’s own PNG hash also varied across runs. The next comparisons matched in all eight pairs. Exact cause unresolved. Strict PNG checks and all pre-existing thresholds were retained. Initial timing/education failures and their retests are recorded in the [results](phase-12c4a-results.md).
- The separate Starry Night visual suite checked 14 rendered pairs per browser. Browser regressions and headless probes are functional evidence only. The measurements above use the foreground sessions.

## Reproduce

Use the local extraction, local-review copy and old #19 site described in [results](phase-12c4a-results.md). Avoid simultaneous browser runs for timing. Each harness creates a new evidence directory and refuses to replace an existing run. The optional second argument to the timing and parity commands selects another run name. The summary reads the default directories.

```powershell
node tests/phase-12c4a-parity.mjs chrome
node tests/phase-12c4a-parity.mjs msedge
node tests/phase-12c4a-timing.mjs chrome
node tests/phase-12c4a-timing.mjs msedge
node scripts/handscroll/measurements.mjs
```

Raw results under `.review-output/phase-12c4a/` are `parity-{chrome,msedge}/results.json`, `timing-{chrome,msedge}/samples.json` and `measurement-tables.md`. Prior implementation runs remain under `before-compositing/`, including `repeat-3-chrome` and `repeat-2-msedge`.
