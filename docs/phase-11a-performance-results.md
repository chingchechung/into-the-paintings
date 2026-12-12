# Phase 11A movement and rendering measurements

Chrome 159.0.8154.58 (headed) and Edge 159.0.4402.55 (headless) used WebGL 2, ANGLE Direct3D 11, Intel UHD Graphics 770 driver 30.0.101.1002, an i7-12700 and Windows build 26300. The viewport was 1920 × 1080 at DPR 1. Chrome's Review buffer was 1919 × 1079, Edge's Review buffer 1920 × 1080, and both Low buffers 1382 × 777. Each configuration used L2, 40 configured Batched actors and fixed environment time 6 s. [All measurements and environment](evidence/phase-11a/performance.json)

The extracted verification ZIP ran one browser at a time. Seven cases sampled the canonical view, near-bank walking, ascent, standing at the crown, descent, far-bank walking and Shift return from the far bank. Each quality and browser ran three two-second windows per case, after a 350 ms settle. The case starts are controlled poses. Movement during each window uses actual held keys. The timing harness measures the full rendering submission including reflection, the shared input/movement invocation, and the nested support solver. Browser CPU timing resolves to about 0.1 ms, so reported zeros indicate costs below measurement resolution.

## Representative results

Times in milliseconds are medians of the three corresponding within-window statistics. The detailed data retains all 84 selected trials and the initial lateral far-bank trials. The initial lateral movement encountered a building boundary after about 3.5 m. The repeated measurement walks straight along the far-bank street and retains the raw readings from that rerun.

| Browser and case | Preset | Frame p50 / p95 / p99 | GPU p50 / p95 / p99 | CPU submit p50 | Draws / triangles |
| --- | --- | ---: | ---: | ---: | ---: |
| Chrome C2 | Review B | 33.10 / 34.00 / 34.60 | 13.23 / 16.37 / 16.79 | 2.20 | 151 / 263,522 |
| Chrome C2 | Low A | 33.20 / 34.10 / 35.30 | 11.94 / 12.00 / 12.03 | 1.50 | 87 / 166,494 |
| Chrome ascent | Review B | 33.00 / 33.90 / 34.30 | 13.10 / 16.61 / 17.36 | 1.90 | 150 / 254,274 |
| Chrome Shift return | Review B | 33.10 / 34.00 / 34.50 | 12.19 / 15.34 / 15.97 | 1.60 | 72 / 219,270 |
| Edge C2 | Review B | 33.00 / 33.90 / 34.20 | 12.92 / 14.66 / 16.18 | 2.30 | 151 / 263,522 |
| Edge C2 | Low A | 33.20 / 34.00 / 36.40 | 11.99 / 12.96 / 13.26 | 1.40 | 87 / 166,494 |
| Edge ascent | Review B | 32.90 / 33.70 / 34.20 | 11.58 / 15.06 / 16.30 | 1.70 | 150 / 254,274 |
| Edge Shift return | Review B | 32.90 / 33.80 / 34.50 | 14.74 / 16.24 / 17.28 | 1.70 | 71 / 218,718 |

The typical across-trial support p95 was 0.1 ms for every measured walking location and preset. One short Chrome trial reported 0.3 ms support p95. The complete walking update usually measured 0.1–0.2 ms p95, with a maximum individual-window p95 of 0.3 ms. Review drew one reflection pass and retained a 640 × 360 target, while Low released it and drew zero passes. Observable Three.js counts were 87–88 geometries and one Review texture or zero Low textures. Both browsers recorded zero page or console errors, zero context losses and zero disjoint timer windows.

The prior Phase 10 Chrome C2 Review measured 151 draws and 262,970 triangles at roughly 31.2 ms median frame spacing. Phase 11A kept the same draw count and added 552 submitted triangles at that view. Current median frame spacing was about 33 ms across the sampled conditions. The recorded Chrome Low tail reached 66.1 ms in an individual return trial. One Edge Low far-bank window had a 436.1 ms interval and covered 6.45 m. The other two Edge Low windows on that street covered 7.81 and 7.83 m. The cause of the long interval was undetermined. Short runs, different render buffers and adaptive device/browser scheduling limit direct timing comparisons. Whole-scroll performance and sustained frame pacing remain open for later phases. [Accepted Phase 10 reference](evidence/phase-10/refinement/README.md#performance)
