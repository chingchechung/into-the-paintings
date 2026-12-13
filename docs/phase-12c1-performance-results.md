# Phase 12C.1 · Street and waterfront measurements

**C retains the same visible result as A in the saved street views and submits fewer batches. GPU time still rises substantially over the original scenery.** Keep the prototype isolated. Use C as a batching candidate with A for individually culled exceptions. Compare fixed camera coverage, shallow facade depth and different batch extents before wider production. B's single repeated window section saves too little geometry to justify an extra draw per cell and pass here.

[Headless records](evidence/phase-12c1/benchmarks/headless.json) · [Headed records](evidence/phase-12c1/benchmarks/headed.json) · [Exact poses and test](../tests/phase-12c1-performance.mjs) · [Main/reflection submissions](phase-12c1-instancing-and-batching.md) · [Separate palace study](phase-12c1-palace-gpu-investigation.md)

## Method

Windows 11 build 26300, Intel Core i7-12700 and UHD Graphics 770, ANGLE D3D11 30.0.101.1002, Chrome 159.0.8154.58, Three.js r187 WebGL 2. The 1920 × 1080 viewport uses DPR 1. Review uses 1920 × 1080 plus Water B. Low uses 1382 × 777 and Water A. Fixed 50° FOV, daylight L2, time 6, motion off, medium batched population, automatic bridge, landmarks and samples. No rendering switches or modified frame pacing. The ordinary control uses the canonical 149-file build. Every strategy has a fresh page context on its own local HTTP port. Browser process, OS and shader caches were not forcibly purged.

Order was control → A → B → C, then C → B → A → control. Each pose waits for readiness and at least three callbacks plus 350 ms to settle before using the existing GPU queries and CPU/interval counters. The test asserts matching poses, frame size, visible and reflection cells, population, quality, landmark levels and total active sample triangles at identical LODs. Different frustum rejection remains part of the comparison. No other browser study ran concurrently. Desktop activity, CPU and GPU clock changes and thermal drift were not controlled.

## Headless · two runs

There were 160 windows and 20,297 GPU samples. The key Review poses each ran twice for 30 seconds per method. All remaining checks used 1.1 s each. The other eight historical poses are C2, gate, timber crossing, waterfront, gateway, pool, palace and outlook. Combined with the street and extra R2a view this makes ten positions in each quality mode. All times below are milliseconds, in first / second run order.

| Review · 30 s | Total draws | GPU p50 | GPU p95 | GPU p99 | CPU submit p50 | Pose to ready |
|---|---:|---:|---:|---:|---:|---:|
| Street · control | 109 | 6.05 / 6.02 | 6.09 / 6.34 | 6.11 / 7.38 | 4.00 / 3.10 | 91 / 124 |
| Street · A | 140 | 10.86 / 10.88 | 11.98 / 11.00 | 13.81 / 12.30 | 4.90 / 6.70 | 215 / 253 |
| Street · B | 119 | 11.51 / 12.67 | 14.26 / 12.95 | 16.44 / 14.24 | 4.20 / 7.10 | 304 / 225 |
| Street · C | 117 | 10.92 / 12.51 | 12.01 / 12.77 | 13.75 / 13.96 | 5.60 / 5.80 | 193 / 216 |
| Settlement · control | 229 | 6.15 / 6.11 | 6.21 / 6.19 | 8.55 / 6.39 | 9.00 / 6.40 | 101 / 106 |
| Settlement · A | 252 | 12.33 / 12.80 | 13.01 / 12.99 | 14.54 / 14.39 | 2.30 / 9.00 | 106 / 133 |
| Settlement · B | 243 | 12.29 / 12.28 | 14.68 / 13.22 | 15.91 / 13.92 | 8.00 / 10.00 | 109 / 150 |
| Settlement · C | 241 | 12.66 / 12.24 | 13.38 / 12.34 | 15.02 / 13.36 | 7.10 / 9.70 | 125 / 161 |

The submitted interval medians span 31.2–31.3 ms. The p95 range was 31.8–31.9 ms and p99 was 32.1–32.4 ms. Eight intervals exceeded 50 ms, maximum 63.0 ms. These are headless callback and submission observations. They cannot establish sustained 60 FPS. Readiness includes frame scheduling, other landmark work, transfer and sample assembly. The measurement excludes this cold interval.

| Short screen · GPU p50 | Control | A | B | C |
|---|---:|---:|---:|---:|
| Review C2 | 12.12 / 13.87 | 12.77 / 13.16 | 13.58 / 13.98 | 14.37 / 15.42 |
| Review palace | 13.83 / 13.87 | 14.60 / 14.68 | 15.45 / 15.11 | 14.20 / 15.68 |
| Low street | 3.14 / 3.14 | 5.98 / 5.72 | 6.85 / 6.53 | 6.04 / 6.83 |
| Low settlement | 3.12 / 3.16 | 6.73 / 6.66 | 6.59 / 6.63 | 6.95 / 6.63 |

The tested C2 objective held exactly for all strategies. It had 132 main and 85 reflection draws, 196,892 main and 112,906 reflection triangles. No sampled host falls within 62 m there. The palace stayed at 143 draws and 74,992 triangles. The samples also stayed inactive at the other six non-cluster poses. The C2 and palace numbers show timing drift even at fixed geometry. The longer separate study provides the palace ablations. The historical 180 / 300,000 provisional budgets remain exceeded at C2.

## Loading and migration

On initial C2 entry, first render was 214–357 ms after ordinary entry and 224–255 ms with the harness. CPU time for the first submission was 105–154 ms for control and 96–116 ms for the candidates. Cold shader setup and initial upload are included together. No driver-level shader-only time was available. No sample GLB was needed for C2. Resource Timing reported 6,052,880 vs 6,082,851 transferred bytes at this point, excluding the document. At the end of the first full circuit there were 32 vs 41 GLB transfers. All-resource totals were 23,891,044 vs 27,720,879 bytes. See [resource ownership](phase-12c1-resource-management.md) for retained arrays, six unique maps and the separate 29-file gallery tour.

| Headless across two circuits | Sample jobs | File ready median / max | Rebuilt cells | Rebuild median / p95 / max |
|---|---:|---:|---:|---:|
| A | 18 | 43.55 / 73.60 | 27 | 2.10 / 10.20 / 11.00 |
| B | 18 | 38.20 / 184.80 | 27 | 2.80 / 12.20 / 29.80 |
| C | 18 | 40.75 / 69.80 | 28 | 3.20 / 10.50 / 11.40 |

The per-file clock starts when a fetch slot opens and ends after decoding, identity validation and adoption. Rebuild timings count every signature change including first population, partial arrivals, removal and switching detail. Several can occur together. They measure synchronous CPU work and exclude subsequent GPU uploads. Counts can differ with asynchronous arrival order. The [keyboard round trips](phase-12c1-instancing-and-batching.md) independently verify actual level migration and return. Avoid rebuilding unchanged members on a busy street before scaling up.

## Headed · short reproducibility checks

Chrome with a window, same device, viewport and settings, Review only. Two 2 s checks per cluster and two 1.2 s checks at C2 and palace, 32 trials and 1,649 GPU samples. These are short sanity checks and are kept separate from the longer headless measurements.

| GPU p50 ms | Control | A | B | C |
|---|---:|---:|---:|---:|
| Street | 5.84 / 4.88 | 8.55 / 8.60 | 10.50 / 9.03 | 8.09 / 9.91 |
| Settlement | 4.55 / 4.58 | 9.78 / 8.81 | 9.21 / 7.81 | 8.72 / 8.72 |
| C2 | 13.38 / 13.66 | 12.01 / 13.18 | 12.33 / 12.00 | 13.63 / 13.78 |
| Palace | 14.70 / 14.79 | 14.63 / 14.68 | 17.21 / 14.30 | 14.56 / 13.09 |

Headed street and settlement interval medians were 31.2–31.3 ms. The p95 range was 31.6–32.3 ms and p99 reached 63.4 ms. Four intervals exceeded 50 ms. The two full datasets report no disjoint timers, hidden callbacks, context loss, console errors or failed placement loads. These tests do not resolve the historical long-frame observation.

**Decision for review.** C has the smallest draw list. A's per-building culling yielded consistently lower headless street medians in this pair of runs. On the settlement measurements the ordering changes with the trial. Keep dimensions and material quality constant in future comparisons, cap working-set size and measure fragment-heavy close views again. The [world estimate](phase-12c1-world-scaling-estimate.md) extrapolates counts and bytes only.
