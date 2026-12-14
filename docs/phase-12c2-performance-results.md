# Phase 12C.2 ordinary-building performance

2026-12-13 (Asia/Taipei) · [Headless measurements](evidence/phase-12c2/performance/headless.json) · [Headed measurements](evidence/phase-12c2/performance/headed.json) · [Walking and endurance](phase-12c2-long-session-performance.md)

**C2 kept its 217 draws and 309,798 triangles on entry and return.** Near the shops, Review GPU medians rose from about 6 ms to 12–13 ms. The riverside settlement also became costlier. The production strategy saves 25 draws over individual submission on the busy street, at a cost of 4,028 additional submitted triangles. The observations do not establish a GPU speedup from batching.

## Cold entry and Original Painting View

The control and production sites submitted exactly 132 draws / 196,892 triangles in the main Review pass and 85 / 112,906 in reflection. Low submitted 132 / 189,904 with no reflection. Gross ordinary submissions, displaced proxies and net changes were all zero in both passes. Active landmark and bridge LODs matched in each pair. Each site began with 126 renderer geometries and 14 textures. The production entry made zero ordinary-building requests. Resource Timing recorded 6,052,880 bytes on the control and 6,106,254 bytes on production through the initial C2 measurement.

The nearest row was 50.553 m away. The [distance policy](phase-12c2-building-manager.md) enters at 44 m and exits beyond 48 m. The row therefore retained its proxy before either frustum could submit a replacement. After the tour through the final outlook, the harness revisited the row at close range, verified active detail, then clicked Original Painting View. The previously downloaded LOD0 remained cached. The manager reported zero active buildings, the row proxy visible and the detailed row ineligible for reflection. The restored camera, main and reflected counters matched cold entry. The [full walks](phase-12c2-long-session-performance.md) cover returns with a larger cache and active learning.

The first production window had a GPU p99 of 61.06 ms across 43 resolved samples. Its longest submitted interval was 37.5 ms. The second window's GPU p99 was 12.33 ms. The sample does not identify the cause of the initial outlier.

## Headless Chrome

Each row below is one continuous 30-second Review window. Times are milliseconds. CPU measures render submission, and intervals measure elapsed time between submitted frames. No interval exceeded 50 ms in these eight windows.

| View | Site | Run | Intervals | GPU p50 / p95 / p99 | CPU p50 | Interval p50 / p95 |
|---|---|---:|---:|---:|---:|---:|
| Riverside | 12B.2 | 1 | 1,567 | 6.05 / 6.15 / 6.19 | 2.0 | 19.1 / 20.8 |
| Riverside | 12B.2 | 2 | 1,556 | 6.06 / 6.15 / 6.20 | 2.2 | 19.2 / 20.9 |
| Riverside | 12C.2 | 1 | 1,563 | 11.22 / 13.32 / 13.77 | 1.9 | 19.1 / 20.7 |
| Riverside | 12C.2 | 2 | 1,564 | 10.45 / 13.31 / 13.82 | 2.0 | 19.1 / 20.6 |
| Street | 12B.2 | 1 | 1,533 | 5.99 / 6.09 / 6.13 | 1.7 | 19.6 / 21.4 |
| Street | 12B.2 | 2 | 1,534 | 5.99 / 6.09 / 6.13 | 1.7 | 19.6 / 21.3 |
| Street | 12C.2 | 1 | 1,531 | 12.18 / 13.82 / 14.42 | 1.9 | 19.6 / 21.4 |
| Street | 12C.2 | 2 | 1,524 | 12.57 / 13.95 / 14.40 | 2.0 | 19.7 / 21.4 |

The tour below uses automatic LOD throughout. Each pass shows production draws / triangles. GPU columns show the arithmetic mean of two window medians in ms, from 12B.2 to 12C.2. Outside the eight long windows each repeat requested 850 ms. The [raw results](evidence/phase-12c2/performance/headless.json) retain each p50, p95, p99, sample count, submission interval distribution, allocation count, camera and active ID list. Low has no reflection submissions.

| View | LOD0/1/2 | Review main | Review reflection | Low main | Review GPU | Low GPU |
|---|---:|---:|---:|---:|---:|---:|
| C2 | 0/0/0 | 132 / 196,892 | 85 / 112,906 | 132 / 189,904 | 12.38 → 11.99 | 11.13 → 9.69 |
| Rural theater road | 2/0/1 | 29 / 16,610 | 27 / 16,530 | 29 / 16,610 | 2.31 → 6.89 | 1.53 → 5.50 |
| Riverside | 3/1/2 | 136 / 173,145 | 115 / 109,877 | 136 / 172,221 | 6.05 → 10.83 | 3.14 → 7.35 |
| Quay facade | 3/1/2 | 30 / 18,134 | 29 / 18,132 | 30 / 18,134 | 4.38 → 12.08 | 2.10 → 8.76 |
| Bridgeward shops | 1/1/1 | 75 / 77,520 | 62 / 76,750 | 75 / 77,520 | 4.27 → 12.09 | 1.98 → 9.97 |
| City gate | 0/1/1 | 88 / 80,380 | 60 / 32,690 | 88 / 73,912 | 9.47 → 10.53 | 11.16 → 12.71 |
| Street | 3/4/1 | 74 / 49,146 | 53 / 26,674 | 74 / 43,602 | 5.99 → 12.38 | 2.90 → 9.42 |
| Side street and inn | 2/5/3 | 89 / 45,140 | 51 / 24,828 | 89 / 40,520 | 5.39 → 10.56 | 2.79 → 8.37 |
| Street facing west | 4/5/2 | 131 / 183,061 | 135 / 128,931 | 131 / 178,441 | 7.73 → 12.10 | 3.93 → 12.10 |
| Timber bridge | 0/1/2 | 96 / 34,170 | 69 / 19,618 | 96 / 30,474 | 8.53 → 5.52 | 4.25 → 4.24 |
| Working waterfront | 0/1/1 | 84 / 39,700 | 60 / 29,892 | 84 / 37,852 | 5.27 → 6.71 | 2.66 → 3.43 |
| Garden gateway | 0/0/0 | 92 / 35,088 | 81 / 26,768 | 92 / 31,392 | 8.61 → 8.12 | 4.90 → 4.89 |
| Jinming Pool | 0/0/0 | 54 / 13,856 | 57 / 16,220 | 54 / 13,856 | 8.15 → 8.05 | 3.93 → 4.23 |
| Palace | 0/0/0 | 79 / 42,218 | 64 / 32,774 | 70 / 37,598 | 15.31 → 14.93 | 14.92 → 11.84 |
| Final outlook | 0/0/0 | 72 / 41,866 | 53 / 31,740 | 72 / 41,866 | 9.43 → 10.36 | 10.09 → 9.48 |
| C2 return | 0/0/0 | 132 / 196,892 | 85 / 112,906 | 132 / 189,904 | 13.19 → 13.55 | 12.66 → 13.47 |

The short Low windows included 12 submitted intervals above 250 ms in the control (maximum 488.1 ms) and six in production (maximum 469.9 ms at the street). These occurred even after the views settled. The [movement trace](phase-12c2-long-session-performance.md) also shows recurring Low gaps. The incidence difference in these brief observations is too uncertain to establish an improvement.

## Submission and culling tradeoff

Review audit values below are draws / triangles. “Each” indicates identical contributions to main and reflection, reported per pass. The wall and roof instances shared some proxy draws with surviving scenery. Removing those instances saved triangles while the same draw remained necessary.

| Pose and strategy | Pass | Gross replacement | Proxy displaced | Net added |
|---|---|---:|---:|---:|
| C2 entry and return | Each | 0 / 0 | 0 / 0 | 0 / 0 |
| Riverside | Each | 11 / 6,708 | 0 / 1,368 | 11 / 5,340 |
| Quay facade | Each | 4 / 8,490 | 0 / 1,140 | 4 / 7,350 |
| Street, automatic | Each | 9 / 14,702 | 0 / 1,968 | 9 / 12,734 |
| Street, individual | Main | 22 / 12,748 | 0 / 1,968 | 22 / 10,780 |
| Street, individual | Reflection | 21 / 12,628 | 0 / 1,968 | 21 / 10,660 |
| Street facing west | Main | 10 / 15,952 | 0 / 2,004 | 10 / 13,948 |
| Street facing west | Reflection | 12 / 18,552 | 0 / 2,760 | 12 / 15,792 |

On the street, eight active hosts assembled 15,670 triangles. Each pass submitted nine of 13 automatic batches. Individual culling submitted 22 of 33 in the main pass and 21 of 33 in reflection. Whole-frame totals went from 109 / 50,352 for the control to 127 / 75,820 automatic and 152 / 71,792 individual. Looking west, each pass included a single 40-instance stile draw of 480 triangles. The audit accounts for every net draw and triangle change in all 34 headless and seven headed comparisons.

The street's two short individual GPU medians were 12.49 and 12.96 ms, close to the longer automatic readings. The windows differ in duration. Near the quay, just four new draws per pass coincided with a substantial GPU increase. Screen coverage and shading warrant attention alongside geometric culling. The experiment cannot separate these contributors. A [bounded split of the market cell](phase-12c2-long-session-performance.md) could reduce some rebuilds at the cost of additional submissions. Retain the measured strategy pending a matched comparison.

## Headed Chrome

One separate 1.5-second Review window per pose gave the following GPU medians in ms. C2 went from 11.91 to 11.94, riverside 4.08 to 7.62, bridgeward shops 4.25 to 11.69, street 5.92 to 13.06, palace 14.78 to 14.42 and C2 return 11.92 to 11.97. Individual street submission measured 11.70 ms. These short windows corroborate the local cost increase and leave the relative GPU cost of the two batching strategies uncertain.

## Resource use during the headless tour

Resource Timing reported 26,190,436 bytes for the control and 34,407,281 for production, including the warm Low visits. Production fetched 41 unique GLBs (7,929,460 encoded bytes) and six PNGs (219,911 bytes) once each. Their combined transfer including HTTP overhead was 8,163,471 bytes. Two simultaneous model jobs peaked in flight. The manager recorded 51 cache hits and two detached cell reuses. At the final return its 325 source geometries held 7,805,004 bytes, with six materials and six textures backed by six unique images. Whole-scene renderer counters ended at 439 geometries / 19 textures against 363 / 13 in the control. Active merged arrays and instance buffers reached 1,943,472 and 3,040 bytes respectively among the held views.

| Production observation | Count | p50 ms | p95 ms | Maximum ms |
|---|---:|---:|---:|---:|
| Geometry decode | 41 | 0.6 | 1.5 | 2.1 |
| Transform and bake | 41 | 0.3 | 1.1 | 1.6 |
| Fetch slot to adoption | 41 | 9.2 | 36.6 | 99.9 |
| Cell work | 89 | 0.3 | 2.2 | 4.4 |
| Combined work per callback | 89 | 0.3 | 2.2 | 4.4 |
| Queue delay | 89 | 17.6 | 179.9 | 482.5 |

Pose jumps and explicit strategy changes can invalidate several cells at once. Each callback committed one cell. The slowest production view to settle was the quay at 533.3 ms, including readiness polls and animation frames. These CPU timings exclude subsequent GPU uploads. The instrumentation cannot isolate upload stalls. For the movement objective, Chrome p95 was 2.8 ms and Edge **4.0 ms**, missing the strict under-4 target on Edge. See [movement events and subgroup replay](phase-12c2-long-session-performance.md).

## Comparison method

Windows build 26300, Core i7-12700, Intel UHD Graphics 770, driver 30.0.101.1002, ANGLE D3D11, Chrome 159.0.8154.58, WebGL 2 and Three.js r187. The following commands exited 0. The smoke output stays under ignored `.review-output/phase-12c2/benchmarks/performance/`. The two recorded studies completed 132 headless and 13 headed windows with no page or console errors, hidden callbacks or disjoint queries.

```sh
node --check tests/phase-12c2-performance.mjs
node tests/phase-12c2-performance.mjs smoke
node tests/phase-12c2-performance.mjs headless docs/evidence/phase-12c2/performance
node tests/phase-12c2-performance.mjs headed docs/evidence/phase-12c2/performance
```

The [browser harness](../tests/phase-12c2-performance.mjs) checks all input hashes against the [accepted 12B.2 inventory](evidence/phase-12b/production/runtime-inventory.json) and the [production verification inventory](evidence/phase-12c2/verification/runtime-inventory.json). It serves both static folders read-only under a nested path, each in a fresh Chrome context. The control runs first. Within each site the tour reuses its loaded geometry and textures. Review precedes Low. Initial C2 and a return from an active bridgeward shop row test both sides of the distance policy.

The nine historical poses are C2 Refined, the city gate, commercial street, timber bridge, working waterfront, garden gateway, pool, palace and outlook. Added views cover the theater road, riverside settlement, quay facade, bridgeward row, inn side street and the opposite commercial direction. The harness matches pose, 50° FOV, drawing buffer, L2, fixed time 6, medium batched population, cell visibility, reflection eligibility, bridge level and landmark levels within each pair. Review uses Water B and Low uses Water A. Each viewport is 1920 × 1080 at DPR 1.

The existing asynchronous WebGL 2 timer covers both passes. CPU submission covers the two render calls. Submitted intervals also include browser scheduling and the Low frame cap. Short windows provide coverage of the other locations. Their tail percentiles are sensitive to small sample counts. Adjacent repeats share warmed resources. The held-view measurements start after requested models and batches settle. The evidence records readiness and rebuild delays separately.

After the timed windows, one extra frame records changes to Three.js renderer counters around each direct submission. Temporary hooks are removed immediately after that frame. The application files, camera, masks, draw order and timer are unchanged. In the evidence each audit pair is [draw calls, triangles]. For each pass the gross cost is the sum of ordinary meshes and instances actually submitted. Displaced cost is the baseline's direct cell geometry less the corresponding surviving geometry. This captures proxy rows removed from existing instanced submissions even when their draw count stays constant. Net cost is the difference between whole-pass totals. The `other` field exposes any difference unexplained by that accounting. A settled batch can be active in memory and still miss the pass frustum.

## Route and memory budgets

The [route calculation](evidence/phase-12c2/inventory/route.json) uses the actual manager, all 102 levels preloaded, at 1,686 settled samples spaced at most one metre apart in both directions. It exercises 89 distinct placement-level keys. The calculated peak is 13 active placements, below the earlier planning estimate of 17. These counts precede frustum rejection. Walking tests cover asynchronous movement separately.

| Manager metric | p95 | Maximum | Peak X, m |
|---|---:|---:|---:|
| Active placements | 11 | 13 | 215 |
| Batches | 18 | 22 | 159 |
| Assembled triangles | 20,458 | 23,762 | 185 |
| Instanced stiles | 36 | 44 | 168 |
| Active merged bytes | 2,048,416 | 2,457,136 | 179 |
| Instance buffer bytes | 2,736 | 3,344 | 168 |
| Recently detached bytes | 1,126,888 | 1,559,088 | 218 |

These peaks occur at different stations on the city street. The calculated batch, triangle and merged-buffer maxima fit the 24, 26,000 and 4 MiB objectives. The full source cache holds 18,733,620 bytes (17.87 MiB) including the retained 1,416-byte stile template. The [static delivery and decoded arrays](phase-12c2-production-validation.md) measure different stages. Neither source nor merged array accounting is a GPU memory reading.
