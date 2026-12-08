# Phase 7 performance baseline

The frozen source is the merged Phase 6 commit `64eaf585e0d5ad5baf97590a851a8cb657c799af`. The development build and browser benchmarks use the empty public bootstrap. Performance fixtures use the built-in practice demos. [Benchmark source](../tests/phase-7-performance.mjs) · [Approved product baseline](../Plan.md)

## Measurement method

- Use WebGL 2 with Hybrid C at a fixed 8 seconds, Windows desktop Chrome and Edge, and nested loopback HTTP. DPR is one. The desktop viewport is 1920 × 1080 CSS pixels. The separate fixed painting case uses 1250 × 1000. The built-in painting frame fixes its own render resolution, including when Low is selected.
- Startup uses three separate browser contexts with one cold first navigation and one warm revisit per context. The disposable benchmark HTTP server advertises a ten-minute cache lifetime so that the warm case can actually reuse resources. Chromium reports transfer sizes and cache hits. Cold refers to browser HTTP-cache state within an already launched browser, so driver, OS and persistent browser process effects can persist between runs. Browser paint timestamps may reflect the interface. The first canvas submission uses the existing review hook, and a mutation watcher records the ready mark and following animation callback as a presentation proxy. Actual display scanout is unmeasured. Navigation readiness is tested by pressing W after the first ready mark and waiting for a change in camera state and position. The input delay includes the automation round trip and polling.
- The moving workload uses five real, collision-sampled road sections. It starts at Original Painting View, moves ordinarily into the descent and traverses the village entry/right branch, the first transverse street, the left branch and the second transverse street using Shift pace. Pose resets occur between sections to fit both speeds and all roads in one 30-second trial. Each section records its grounded end and actual horizontal displacement. The combined timing includes the resets. A separate functional suite verifies continuous road connectivity.
- Short diagnoses include the two painting frames, downhill, entrance, both branches, both transverse streets, the church, the olive grove, a full sky rotation, four and five active questions, one open dialog, and a completed five-question exercise. The church cases isolate Review versus Low and use the existing L1 and L2 presets to examine localized light cost. Olive grove cases isolate environmental motion and active ambience. Short windows describe these scenes and do not stand in for the moving workload.
- Frame intervals are measured on rendered frames rather than every animation callback. Derived FPS is `1000 / interval median`. GPU duration comes from asynchronous WebGL timer queries when available. CPU submission measures the renderer call. It excludes other page work and does not measure GPU completion. Draws and triangles are sampled at the case boundary and moving section endpoints.
- A separate instrumented visit samples JS heap, live WebGL texture and buffer objects, estimated buffer storage and known immutable 2D texture allocations. The latter is a lower bound because it excludes unpacked paths, multisample targets and driver metadata or copies. Native shader-API call wall time and CDP sampled self time provide startup diagnostics. Neither reports an independent total driver compilation cost or guaranteed peak memory. The wrappers are disabled in the startup and rendering benchmarks.

```powershell
node tests/phase-7-performance.mjs --root .review-output/phase-7/baseline/dist --stage baseline --revision 64eaf585e0d5ad5baf97590a851a8cb657c799af --output docs/evidence/phase-7
```

The harness defaults to three 30-second movement trials per preset, two 2.3-second runs per diagnostic case and three pairs of startup visits. `--headed` selects visible browser windows. `--cases` accepts comma-separated workload names for controlled follow-ups.

## Build and test environment

The clean baseline contains **85 files and 10,780,304 uncompressed bytes**. The runtime inventory covers each asset and module, with its byte length and SHA-256. The measurement host used Windows 11 Education build `10.0.26300`, a 12th-generation Intel Core i7-12700, and Intel UHD Graphics 770 with hardware-accelerated ANGLE Direct3D 11 driver `30.0.101.1002`. The performance sessions were headless Chrome `158.0.8127.108` and Edge `158.0.4370.61` with actual WebGL 2. Node was `24.14.0`, npm `11.21.1`, Three.js `0.187.0` and Playwright Core `1.65.2`. The windowed stability work is recorded separately. [Runtime inventory](evidence/phase-7/performance-baseline-inventory.json) · [Stability report](phase-7-stability-results.md)

## Cold and warm startup

Values in milliseconds are the median and observed range in parentheses across three visits. Module-relative values originate in the app's main module. The presentation proxy and observed W movement use the page navigation clock.

| Browser / cache | First render submission completed | Presentation proxy | Observed movement | Architecture ready | Environment ready |
| --- | ---: | ---: | ---: | ---: | ---: |
| Chrome cold | 360 (341–723) | 495 (493–841) | 668 (651–1,264) | 579 (523–1,155) | 523 (515–986) |
| Chrome warm | 369 (284–373) | 459 (424–528) | 719 (565–737) | 533 (382–546) | 534 (383–547) |
| Edge cold | 404 (378–726) | 563 (504–845) | 827 (641–1,485) | 605 (564–1,000) | 607 (565–1,001) |
| Edge warm | 390 (288–586) | 555 (353–684) | 775 (561–888) | 550 (383–716) | 551 (384–717) |

Both browsers reported 73 same-origin HTTP timing entries per visit. Every cold transfer totaled 8,310,005 bytes. Each warm visit reused 71 entries and transferred 10,963 bytes. Embedded GLB image blobs and browser paint work are outside the HTTP-byte aggregate. The first renderer submission alone ranged from 242–586 ms cold in Chrome and 280–590 ms cold in Edge. The previously reported startup above two seconds did not recur across these visits. A warm cache reduced network transfers, while first-frame submission still varied. [Chrome timing evidence](evidence/phase-7/performance-baseline-chrome.json) · [Edge timing evidence](evidence/phase-7/performance-baseline-msedge.json)

## Moving workloads

Each row summarizes three 30-second trials. Intervals and submission times are in milliseconds. The p95 and p99 columns are the ranges across trials, as are the GPU and CPU medians.

| Browser / preset | Render buffer | Median / derived FPS | p95 | p99 | GPU median | CPU submit median |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Chrome Review | 1920 × 1080 | 16.70 / 59.9 | 16.80 | 16.90–17.10 | 8.64–9.02 | 1.50–2.50 |
| Chrome Low | 1382 × 777 | 33.30 / 30.0 | 33.50–48.50 | 33.70–50.00 | 8.48–8.68 | 1.90–2.40 |
| Edge Review | 1920 × 1080 | 16.70 / 59.9 | 16.80–16.90 | 16.90–17.00 | 7.93–8.42 | 2.20–2.80 |
| Edge Low | 1382 × 777 | 33.30 / 30.0 | 33.50–49.60 | 33.60–50.00 | 8.50–8.84 | 1.60–2.30 |

The 30-second tour included roughly 22 m of downhill walking followed by about 33–34 m of accelerated walking in each village segment. The first movement opened the camera to Walking View. Grounding and a minimum observed displacement were checked on every segment. Section endpoints used 40–138 draws in Review or 40–136 draws in Low. At the final transverse-road endpoint, the submitted triangles were 90,041 in Review and 80,920 in Low. Review samples had 1,800–1,801 GPU queries per trial and Low had 900–901. Low limits submissions to about 30 FPS, and some trials had isolated intervals near 50 ms. Those tails and the overlapping GPU medians show why frame interval alone gives a misleading quality comparison.

## Stationary diagnoses

These are selected medians of the two trial GPU medians in milliseconds. The complete matrix with timing, p95, p99, submission cost and workloads is in the browser logs.

| Scene / preset | Draws / triangles | Chrome GPU | Edge GPU |
| --- | ---: | ---: | ---: |
| Painting 1250 × 1000 | 144 / 219,125 | 7.63 | 7.56 |
| Painting 1920 × 1080 | 146 / 224,809 | 9.90 | 10.32 |
| Downhill | 138 / 203,893 | 8.35 | 7.60 |
| Village entrance | 99 / 156,606 | 8.09 | 7.46 |
| Left primary road | 57 / 109,107 | 8.98 | 7.60 |
| Right primary road | 60 / 117,832 | 11.03 | 11.08 |
| First transverse street | 72 / 136,842 | 9.48 | 9.51 |
| Second transverse street | 81 / 126,852 | 8.52 | 8.32 |
| Church L2 Review | 64 / 121,790 | 14.07 | 15.63 |
| Church L2 Low | 64 / 108,305 | 13.30 | 12.07 |
| Church L1 Review | 62 / 118,738 | 11.09 | 11.41 |
| Olive grove still | 71 / 131,285 | 8.16 | 6.75 |
| Olive grove with environmental motion | 71 / 131,285 | 7.80 | 6.84 |
| Olive grove with environmental motion and sound | 71 / 131,285 | 9.03 | 6.47 |
| 360° village sweep | 72 / 136,842 at the end | 8.57 | 8.65 |
| Four active questions | 147 / 219,859 | 9.40 | 8.89 |
| Five active questions | 147 / 220,049 | 8.85 | 8.72 |
| Open question dialog | 147 / 220,049 | 8.82 | 8.93 |
| Five passed questions | 147 / 220,049 | 8.68 | 8.73 |

The heavier L2 church case used six local lights. Edge measured one trial at 33.4 ms p99 there, and one 360° sweep also reached 33.4 ms p99. The median remained 16.70 ms in both cases. Opt-in sound initialized in 90.5 ms in Chrome and 84.8 ms in Edge. It used the existing generated 1,536,000-byte PCM loop. The short figures inform specific rendering and animation diagnoses. They do not imply universal frame rates on other scenes, browsers or hardware.

## Resource and shader observations

In the separate instrumented Review visit, each browser had 83 live WebGL texture objects and 528 buffer objects after architecture and environment readiness. The estimated storage was 53,564,656 bytes across 78 tracked immutable textures and 5,885,356 bytes of buffer allocations. After completing five questions and visiting their sites, each held 85 textures and 541 buffers, with estimates of 54,094,296 and 5,912,660 bytes. Buffer counts include geometry, index, instance and uniform storage. The page does not expose an exact browser-independent geometry-object count through its review hook. The scene visits can cause new resources to be uploaded. These observations do not isolate the marker delta.

Chrome JavaScript heap usage was about 17.75 MB when ready and 16.64 MB after completion. Edge measured about 12.61 MB and 17.11 MB respectively, without forced collection. The instrumented WebGL call totals by readiness were 162 ms Chrome and 267 ms Edge for `getProgramInfoLog`, and 139 ms Chrome and 133 ms Edge for `texSubImage2D`. This locates CPU-side driver and texture preparation work but does not isolate shader compilation or GPU memory in the driver. [Bottleneck decision](phase-7-optimization.md)

The benchmark command exited successfully after 21 cases and six startup visits in each browser, with 26,382 GPU timer query samples across the timed cases. No timer disjoint, context loss or unexpected console error appeared. All seven existing browser regression suites also exited successfully on the frozen baseline. The benchmark figures describe one physical desktop GPU in headless mode. The stability and packaging evidence are separate. [Chrome results](evidence/phase-7/performance-baseline-chrome.json) · [Edge results](evidence/phase-7/performance-baseline-msedge.json)
