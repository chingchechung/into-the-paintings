# Gate 12C.5B · Performance and resource comparison

[Verification record](phase-12c5b-results.md) · [Adoption decisions and geometric proof](phase-12c5b-resource-optimization.md) · [人工量測](phase-12c5b-instructor-review.md)

The largest reduction in the sampled reflection geometry is at **panorama**. On the R4 landing the difference is small. Actual frame time and visual acceptance remain open. No browser was launched for 5B.

## 1 · Historical browser evidence only

The [4G performance record](phase-12c4g-performance.md) predates the three integrated 5A edits. These are the R5 readings associated with **PR #26**. They inform priorities only. Windows 11 Education, Intel UHD 770, Chrome 159.0.8154.58, 1920 × 1080, DPR 1, Review Water B, retained caches. Whole-frame medians include the reflection.

| Historical probe | Draws | Total triangles | Mirror triangles | GPU median ms | CPU p50 / p95 ms | Submitted intervals p50 / p95 / p99 ms |
|---|---:|---:|---:|---:|---|---|
| C2 | 399 | 931,758 | 351,840 | 13.11 | 2.7 / 2.9 | 18.0 / 18.7 / 36.2 |
| Landing | 317 | 785,288 | 376,690 | 10.18 | 2.9 / 4.4 | 18.6 / 19.9 / 20.4 |
| Wide | 429 | 1,156,780 | 560,754 | 10.75 | 3.5 / 4.4 | 18.5 / 19.5 / 20.2 |
| Panorama | 201 | 600,750 | 300,374 | 9.83 | 3.0 / 4.2 | 18.7 / 19.9 / 20.3 |

## 2 · Matched offline evidence from the two verification ZIPs

The [Node audit](../scripts/handscroll/geometry-audit.mjs) uses the extracted PR #27 site and 5B, Three.js r187, a 16∶9 perspective, time 6 s, daylight L2 and the diagram build. Both follow the same view order and load real local GLB geometry. PNG headers provide dimensions only. The active scene uses the production camera and regional builders, without DOM, teaching overlays, driver, rasterization or GPU queries. C2 uses its original 50° lens. Walking views use 62° at support plus 1.66 m. Poses are in the [market](../tests/market-probes.mjs), [city](../tests/city-probes.mjs), [waterfront](../tests/waterfront-probes.mjs) and [garden](../tests/garden-probes.mjs) lists.

Each entry reads **eligible meshes / indexed triangles**, PR #27 → 5B. Counts apply visibility, layer membership and Three sphere tests plus 5B's extra static checks, then expand active instances. They represent candidate geometry before rasterization. A mesh can generate multiple draws or none. No draw-call, FPS or GPU-time improvement is inferred. Low Water A has zero mirror passes throughout.

| View | Review main | Review mirror | Low main |
|---|---|---|---|
| C2 | 236 / 579,918 → 230 / 537,934 | 163 / 351,840 → 155 / 340,792 | 236 / 572,930 → 230 / 530,946 |
| near | 132 / 335,152 → 132 / 335,152 | 80 / 138,654 → 75 / 130,526 | 132 / 335,152 → 132 / 335,152 |
| far | 296 / 494,392 → 296 / 494,392 | 238 / 378,946 → 233 / 364,262 | 296 / 485,556 → 296 / 485,556 |
| crown | 114 / 299,970 → 112 / 298,010 | 83 / 207,762 → 69 / 161,214 | 114 / 299,970 → 112 / 298,010 |
| gate | 125 / 290,612 → 125 / 290,612 | 74 / 99,888 → 54 / 73,000 | 125 / 284,144 → 125 / 284,144 |
| shops | 153 / 467,556 → 152 / 455,732 | 60 / 79,190 → 43 / 46,660 | 153 / 462,936 → 152 / 451,112 |
| riders | 99 / 286,222 → 99 / 286,222 | 44 / 48,486 → 36 / 36,008 | 99 / 286,222 → 99 / 286,222 |
| crest | 180 / 485,788 → 177 / 481,510 | 159 / 475,710 → 153 / 463,556 | 180 / 485,788 → 177 / 481,510 |
| landing | 161 / 410,826 → 161 / 410,826 | 156 / 378,918 → 155 / 378,558 | 161 / 407,130 → 161 / 407,130 |
| deer | 149 / 396,552 → 148 / 396,416 | 141 / 243,392 → 129 / 174,854 | 140 / 389,160 → 139 / 389,024 |
| wide | 212 / 595,102 → 212 / 595,102 | 217 / 560,754 → 198 / 425,908 | 203 / 592,330 → 203 / 592,330 |
| panorama | 101 / 300,376 → 100 / 300,352 | 100 / 300,374 → 72 / 138,940 | 101 / 300,376 → 100 / 300,352 |
| shore | 123 / 267,580 → 121 / 260,540 | 113 / 262,958 → 97 / 215,746 | 123 / 265,732 → 121 / 258,692 |
| colonnade | 51 / 165,876 → 50 / 153,708 | 47 / 164,664 → 37 / 80,772 | 51 / 165,876 → 50 / 153,708 |

Across the 14 equally weighted stills, Review candidate counts fell from 3,807 meshes and 9,067,458 triangles to 3,621 and 8,327,304. Low went from 2,114 and 5,333,302 to 2,097 and 5,253,888. This sum gives no extra weight to time spent at a location. No sampled pass gained meshes or triangles. The wide view keeps all main geometry. At landing only one reflected mesh with 360 triangles drops out, so a special consolidation of dock goods lacks evidence.

The 28 pairs have matching geometry and transform fingerprints after restoring masks. The independent boundary check covered 50,916 homogeneous clip exclusions and 1,490 additional receiver exclusions including turn and route checks. These include objects already rejected by the existing sphere test. They count verification events, not draw savings.

## 3 · Resources and CPU work

| Measurement | PR #27 | 5B | Meaning |
|---|---:|---:|---|
| C2 geometry / material / texture objects | 706 / 84 / 18 | 706 / 84 / 18 | Scene graph including hidden groups |
| C2 instanced meshes / instances | 348 / 3,500 | 348 / 3,500 | Includes allocated groups, count follows active pose |
| C2 reachable geometry and instance buffer bytes | 53,243,862 | 53,243,862 | Unique ArrayBuffers in attached graph. Excludes detached source stock |
| Building source / merged bytes | 21,668,848 / 19,287,188 | 21,668,848 / 19,287,188 | Logical views, overlap below |
| Vertex bytes shared between joined batches and stock | 0 | 18,346,160 | Checked by ArrayBuffer identity. About 17.50 MiB of duplicate storage avoided |
| Fixed building map textures / active leases | 6 / 56 | 6 / 56 | Same materials and six maps |
| C2 local model and map reads / bytes | 66 / 24,971,291 | 66 / 24,971,291 | Node file input only |
| Reads / bytes through all four walks | 97 / 46,278,651 | 97 / 46,278,651 | Cumulative across warmed landmark levels |
| End graph geometries / materials / textures | 839 / 209 / 18 | 839 / 209 / 18 | Independent landmark variants remain cached during visit |
| End graph buffer bytes | 67,893,322 | 67,893,322 | Attached buffers only, including cached variants |
| Visibility cells / fixed placements | 20 / 56 | 20 / 56 | Same graph |
| Initial building batch commits / later rebuilds | 9 / 0 | 9 / 0 | Through the view sequence, updates and walks |
| Dynamic matrix ranges marked dirty, bytes | 240,245,248 | 12,007,296 | 1,680 synthetic pose updates |
| Dynamic colour ranges marked dirty, bytes | 45,045,984 | 6,022,776 | Same active slot values |
| Extracted site bytes | 64,995,399 | 65,001,169 | +5,770 bytes of code |
| ZIP bytes | 20,182,418 | 20,184,799 | +2,381 bytes |

The two dynamic rows count requested attribute ranges. The audit simulates consumption after each update. It uses 120 samples per pose with a rotating second half in Review. The active matrix and colour SHA-256 matches in both builds. Initial full allocation, driver scheduling and actual upload bytes are outside that calculation. The source overlap is a CPU storage result. Do not subtract it from attached buffers or claim a measured process or VRAM reduction.

One local Node 24.14.0 microbenchmark called only the settled building manager, 2,000 position samples per round, one warm-up and ten timed rounds per build. Median round mean per call was **15.877 µs → 0.060 µs**. This isolates the queue skip. It omits cell traversal, extra box checks, scene rendering, GPU waits and browser overhead. Very short timings are sensitive to JIT effects. The result cannot predict total frame time.

## 4 · New browser measurements pending

| Metric for matched Review and Low runs | PR #27 | 5B |
|---|---|---|
| Actual main and reflection draws and submitted triangles | Unmeasured | Unmeasured |
| CPU update and submission, GPU median and tail times | Unmeasured | Unmeasured |
| Submitted frame intervals p50 / p95 / p99 and Low skips | Unmeasured | Unmeasured |
| First render, world ready, browser request and decode timings | Unmeasured | Unmeasured |
| JS heap, GPU resident memory, repeated live switching and soak | Unmeasured | Unmeasured |

The proposed [manual protocol](phase-12c5b-instructor-review.md) pairs settings, views and cache conditions in an existing browser. The principal open trade-off is the CPU cost of the additional box and water tests versus fewer candidate meshes. No quality setting, actor count, mirror resolution, timing rate or LOD policy was reduced to compensate.
