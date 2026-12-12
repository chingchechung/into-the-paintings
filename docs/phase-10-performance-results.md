# Phase 10 rendering and performance measurement

The original L1 comparison and recommendation follow. The instructor later selected L2 with Water B in Review quality. [Focused L2 Review/Low measurements](evidence/phase-10/refinement/README.md#performance)

The primary run used headed Chrome 158.0.8127.108, WebGL 2 / ANGLE Direct3D 11, Intel UHD Graphics 770 driver 30.0.101.1002, Intel i7-12700 and Windows 11 build 26300. Browser viewport was 1920 × 1080 at DPR 1. The settled Review buffer was 1920 × 1079, and Low was 1383 × 777. The loopback test used a fresh browser context and matched C2, 50° vertical FOV, L1 and time 6 s, except the explicitly running motion case. The headed run had one measured browser tab and no deliberately concurrent WebGL workload. The OS compositor, adaptive clocks and normal background applications were outside the harness. [Environment and startup](evidence/phase-10/performance/chrome-environment.json) · [27 raw samples](evidence/phase-10/performance/chrome-measurements.json)

```powershell
node tests/phase-10-visual.mjs --root .review-output/phase-10/verified-web --output .review-output/phase-10/headed-performance --browser chrome --headed --measure
```

Each case ran three times with a 750 ms settle before sampling. The two medium Water A/B cases ran about 30 seconds per repetition and the other seven about 8 seconds. Every sample used the full submitted render sequence, including the optional reflection pass. Columns show medians across three samples of each stated within-run statistic. FPS varied with the approximately 31 ms browser interval of this environment. The measurements do not establish 60 FPS operation on a 60 Hz path.

| Case | Frame ms p50 / p95 / p99 | GPU ms p50 / p95 / p99 | Median CPU submit / actor update ms | Draws / triangles |
| --- | --- | --- | --- | --- |
| Sparse A | 31.30 / 31.70 / 31.90 | 16.35 / 21.69 / 22.28 | 1.20 / <0.1 | 87 / 157,382 |
| Sparse B | 31.20 / 31.70 / 31.90 | 16.81 / 20.77 / 22.52 | 2.00 / <0.1 | 151 / 248,070 |
| Medium A · Review reference | 31.30 / 31.70 / 31.90 | 17.66 / 21.58 / 22.24 | 1.30 / <0.1 | 87 / 172,282 |
| Medium B | 31.20 / 31.70 / 31.90 | 16.55 / 21.09 / 22.40 | 2.30 / <0.1 | 151 / 262,970 |
| Dense A | 31.30 / 31.70 / 31.90 | 16.09 / 21.66 / 22.31 | 1.10 / <0.1 | 87 / 205,334 |
| Dense B | 31.20 / 31.70 / 31.90 | 15.39 / 20.53 / 21.80 | 1.50 / <0.1 | 151 / 296,022 |
| Integrated Low | 31.30 / 62.40 / 62.90 | 13.71 / 15.26 / 16.12 | 1.40 / <0.1 | 87 / 166,218 |
| Integrated in motion | 31.20 / 31.80 / 31.90 | 16.40 / 20.03 / 21.82 | 1.00 / 0.90 | 87 / 171,762 |
| Medium Individual | 31.20 / 31.70 / 31.90 | 15.24 / 19.95 / 20.62 | 3.80 / <0.1 | 492 / 172,282 |

About 15, 30 and 63 of the 20, 40 and 80 configured actors were inside the camera frustum in this benchmark. The same medium pose rendered 172,282 triangles with both actor methods. Individual objects added 405 calls and 2.5 ms to the sampled median CPU submission relative to batched Medium A. Fixed-time poses are reusable. The running Medium case spent a median 0.90 ms updating actors, at the timer resolution of the browser. Choose batched Medium as the prototype default. [Population design](phase-10-character-and-population-prototypes.md)

Water B added **64 draws and 90,688 triangles** at the matching camera. It issued one extra pass per submitted frame and increased Medium CPU submission from 1.30 to 2.30 ms. The tab's observed B-minus-A changes in Medium GPU medians and p95 were −1.11 and −0.49 ms, within the proposed +2/+4 ms comparison guardrail. GPU medians varied among repetitions and across population cases. The ordered matrix and adaptive device clocks limit a causal cost estimate. The visible B benefit was strongest at the low bank. The initial submission recommended A for the quieter surface and lower structural cost, and retained B for instructor choice. [Water comparison](phase-10-water-rendering-comparison.md)

The Edge 158.0.4370.61 secondary run used one three-second headless sample per case on the same Intel adapter. It reproduced the matching Medium A/B draw calls and triangles. Medium GPU medians were 24.76 ms for A and 28.32 ms for B, a +3.56 ms change, with p95 values 34.72 and 32.88 ms. The short Edge median change exceeds the provisional +2 ms allowance. The two browser observations differed and informed the initial Water A recommendation. [Edge environment](evidence/phase-10/performance/edge-environment.json) · [Nine Edge samples](evidence/phase-10/performance/edge-measurements.json)

The startup recorded 29 same-site HTTP entries with 2,338,737 encoded bytes and 2,347,437 transfer bytes. Procedural assembly reached asset-ready at 516.8 ms from the start of the world module. Its first render completed at 625.9 ms, including 94.8 ms synchronous render submission. Cold timing is one observation. At the measured pose Water A used zero renderer textures before entering practice. Water B allocated one 640 × 360 color/depth target estimated at 1,843,200 bytes (640 × 512 and 2,621,440 bytes in the fixed frame). CPU-side geometry and instance arrays for the procedural scene and batched actors total approximately 6.53 MiB, with 31,248 bytes of actor geometry and 84,360 bytes of actor instance data. Actual GPU memory residency depends on the driver and browser. [Runtime inventory](evidence/phase-10/build-inventory.json)

The bounded prototype stayed within the suggested 180 stress draws and 400,000 stress triangles on the batched paths. Water B at 151 draws nearly meets the provisional 150 typical target. The integrated Low path reduces resolution and work, and sometimes spans two browser refresh intervals in this run. The complete walkable world and long-session GPU memory remain later measurements.
