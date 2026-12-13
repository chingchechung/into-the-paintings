# Phase 12A.1 performance feasibility

Chrome 159.0.8154.58 and Edge 159.0.4402.55 sampled the local static stage on Windows build 10.0.26300, an Intel Core i7-12700 and Intel UHD 770 (driver 30.0.101.1002), using Three.js r187 WebGL 2 through ANGLE. The headless viewport was 1920 × 1080, DPR 1, with a 1613 × 807 stage buffer. Each treatment used the same overview pose within its family, L2, Water B and the same six-second environment state. Data covers approximately 2.5 seconds of steady rendering per sample after load. First-load times include localhost fetch and GLTF decode with embedded image creation. They depend on order and browser cache state. GPU samples use the disjoint timer query. CPU submit is elapsed time on the rendering thread across reflection and the main pass. [Chrome receipts](evidence/phase-12a/samples/chrome-samples.json) · [Edge receipts](evidence/phase-12a/samples/msedge-samples.json)

| Sample | Submitted draws / triangles | Reflection draws | Load Chrome / Edge, ms | CPU submit p50 Chrome / Edge, ms | GPU p50 Chrome / Edge, ms |
| --- | ---: | ---: | ---: | ---: | ---: |
| M1 | 5 / 8,634 | 2 | 87.8 / 88.4 | 0.9 / 1.0 | 2.92 / 2.92 |
| M2 | 5 / 9,290 | 2 | 38.8 / 43.0 | 1.2 / 1.1 | 2.97 / 2.97 |
| P1 | 7 / 2,442 | 3 | 58.7 / 57.8 | 0.9 / 1.0 | 4.87 / 4.87 |
| P2 | 7 / 4,570 | 3 | 28.7 / 41.3 | 0.9 / 0.9 | 4.99 / 5.00 |
| R1 | 5 / 1,470 | 2 | 20.7 / 16.4 | 0.9 / 0.6 | 3.09 / 3.02 |
| R2 | 5 / 2,878 | 2 | 19.4 / 17.7 | 0.7 / 0.8 | 3.14 / 3.17 |
| Approach | 15 / 5,106 | 7 | 44.5 / 41.2 | 1.1 / 1.0 | 5.30 / 5.16 |

Stage draw counts include gallery context geometry and the Water B reflection. The CPU and GPU timings describe the whole stage, so compare each pair in its own family. The GPU samples cover 112–124 frames per stage run, without disjoint results. Switching to Low in both browsers selected Water A and removed the reflection submission.

## Full scene context

The 1920 × 1080 comparison held the C2 Refined eye, 50° lens, L2, Water B and 117 configured Medium Batched actors at six seconds. Each run lasted at least three seconds. The 1250 × 1000 viewport also has a matched canonical capture set. [Context screenshots and settings](evidence/phase-12a/samples/README.md)

| C2 Refined | Total draws / triangles | Reflection draws / triangles | CPU submit p50 Chrome / Edge, ms | GPU p50 Chrome / Edge, ms |
| --- | ---: | ---: | ---: | ---: |
| Accepted proxy | 197 / 275,810 | 75 / 95,912 | 2.8 / 2.9 | 10.22 / 10.57 |
| M1 centre strip | 209 / 290,922 | 81 / 103,468 | 2.6 / 2.8 | 10.95 / 10.56 |
| M2 centre strip | 209 / 291,578 | 81 / 103,796 | 3.7 / 2.9 | 10.55 / 10.52 |

The context review keeps the proxy wings using two clipping planes. The two clipped submissions still carry the original mesh vertices, in both main and reflection passes. The extra 12 draws and roughly 15,000 submitted triangles include this review overhead. A production asset should replace those proxy submissions with compact material batches. These short samples support pairwise inspection. They do not resolve the earlier long-frame intervals or establish a sustained frame rate. [Phase 11C accepted timing](evidence/phase-11c/refinement/README.md) · [Prior long-session study](phase-11c-long-session-performance.md)

## Full bridge estimate and next measurement

Straight repeats of M1/M2 over 42 m estimate 15.1k/16.3k masonry triangles. Repeating the 8 m paving aisle estimates 6.1k/11.7k. Repeating each railing along both 42 m sides estimates 9.9k/19.8k. Two landing studies add up to 5k before removing shared and overlapping pieces. The approximate 37.3k triangles for M2/P1/R1 and 52.8k for M2/P2/R2 are unoptimized component extrapolations. They'll vary with arch springing geometry, material boundaries and the final bank fit. [Encoded sizes and decoded texture estimates](phase-12a-sample-validation.md)

The 26,000 / 10,920 / 4,160 candidate limits for LOD0/1/2 require measurable reductions. At LOD0, a starting allocation is 12k for stone body and ring, 6k for paving, 6k for both rails and 2k for terminal and abutment details. Merge continuous hidden backing, lighten slab bevels outside the aisle, share terminal posts and use simplified repeated bays away from the stalls. Use original normal or atlas detail for small joints and bevels. Propose tightly batched stone and timber, with no more than two atlas sets of up to 2048 px. Check each level in the full camera, walking and reflection runs after approval before selecting any switching distances. [Phase 12A.2 proposal](phase-12a-sample-results.md)
