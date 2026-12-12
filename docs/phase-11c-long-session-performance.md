# Phase 11C sustained performance and workload

The sustained protocol uses a headed Chrome page at 1920 × 1080, DPR 1, with W for a complete R1-to-R5 walk and Shift+W for the return. The browser harness turns toward authored waypoints and uses the real keyboard and support solver for the intervening movement. After the complete walks it alternates between city side street, settlement dock, pool island and field loop, recovers C2 from distant cells, toggles Review and Low, and starts and pauses motion. The active synthetic practice persists throughout the Qingming document. Painting Selection navigation runs separately after the continuous window because it creates a new document. [Browser harness](../tests/phase-11b-browser.mjs) · [Measurement semantics](phase-11c-frame-pacing-investigation.md)

```powershell
node tests/phase-11b-browser.mjs --root .review-output/phase-11c/final-site --output .review-output/phase-11c/session-retest --mode session --seconds 900 --browser chrome --headed
```

The whole-session distributions mix fixed views, walking and quality changes. The controlled matrix holds quality, camera, population and environment time constant when comparing Water A with Water B at Review resolution. Its higher-load trials target 30 seconds and record actual time. The population comparison holds the water mode constant. GPU timer queries describe GPU execution where supported. App submission, allocation counts, browser-reported heap and callback time describe distinct observations. Reaching a stable allocation count within a finite session gives a bounded observation of this run.

## Headed Chrome continuous session

Chrome 159.0.8154.58 completed **926.219 s** in the unchanged Qingming document before four actual switches between paintings. The instrumented window covered **900.002 s**. The normal route measured 839.086 m in 220.812 s active and the Shift return measured 839.148 m in 147.219 s active. Both runs crossed 16 support transitions with zero rejected substeps and zero excess grade residual. Q02, Q03 and Q05 persisted through walking, review of short branches and 23 returns to C2. The session reached 21 side-route checkpoints, comparing Review and Low and enabling and pausing motion. It reported no page, HTTP or graphics context errors. [Complete session record](evidence/phase-11c/long-session.json) · [Trace map](evidence/phase-11c/route-trace.svg)

Edge 159.0.4402.55 independently walked both complete directions in the extracted final ZIP. The normal route measured 839.073 m in 220.809 s active and the Shift return measured 839.237 m in 147.235 s active, with 16 support transitions each way and zero rejected substeps. The traces follow actual keyboard movement and turn within a 0.29 m waypoint tolerance, so they are slightly shorter than the authored 840.344 m centerline. This headless Edge run adds traversal and learning coverage. [Edge traversal receipt](evidence/phase-11c/edge-traversal.json)

| Metric | p50, ms | p95, ms | p99, ms | Maximum, ms |
| --- | ---: | ---: | ---: | ---: |
| Animation callback interval | 31.0 | 31.6 | 31.9 | 489.5 |
| Submitted-frame interval | 31.2 | 40.0 | 62.3 | 508.0 |
| Clamped movement update step | 31.2 | 40.0 | 62.3 | 100.0 |
| GPU timer | 6.63 | 15.31 | 17.80 | — |
| CPU submission | 1.3 | 3.5 | 4.5 | 22.5 |
| Actor update | 0.1 | 0.7 | 1.1 | 2.6 |
| Moving navigation update | <0.1 | 0.1 | 0.2 | 1.8 |
| Support resolution | <0.1 | 0.1 | 0.1 | 0.8 |

Of 29,326 submitted intervals, 3,399 exceeded 33 ms, 414 exceeded 50 ms, 60 exceeded 100 ms and 59 exceeded 250 ms. The loop counted 3,359 intentional Low skips overall. It also recorded a 489.5 ms callback gap, zero hidden callbacks, no visibility changes and no Long Tasks API entries. The aggregate window establishes that callback gaps also occurred during the session. It leaves individual long-tail causes unresolved. None of the 29,326 GPU query samples reported a disjoint event. [Cap reproduction and display conditions](phase-11c-frame-pacing-investigation.md)

Median frame work was 120 draw calls and 104,540 triangles, with 19,768 reflection passes in the mixed-quality window. Across all 21 post-route checkpoints, Three.js reported 243 geometries and one texture in Low or two in Review. Browser-reported JavaScript heap grew from 28.3 MB to 39.4 MB across this instrumented session, which also holds measurement samples. Three.js allocations and JS heap estimates do not measure graphics-driver memory, and the finite test cannot resolve retention over longer runs.

## Controlled workload

The separately run headed Chrome and Edge matrix completed 30 windows totaling 548.337 s. Maximum submitted intervals were 44.4 ms in Chrome and 57.9 ms in Edge under that workload. The matrix used a different observed callback cadence from the long session. It complements the sustained test without resolving its long gaps.

At the same Review resolution and pose, Water B added 75 draw calls and 95,912 triangles at C2, and 31 draw calls and 9,734 triangles at Jinming Pool. At the pool, median GPU time rose from 3.45 to 4.12 ms in Chrome and 3.38 to 4.13 ms in Edge. At C2 the added draws did not increase the measured GPU median in either run. In the commercial street, Sparse reduced the visible population from 15 to 8, and the measured median GPU change was about 0.5 ms. Medium Batched remains the working configuration. [Raw fixed-view data](evidence/phase-11c/fixed-view-performance.json) · [Workload details and conditions](phase-11c-frame-pacing-investigation.md)
