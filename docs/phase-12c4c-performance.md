# R2a · Direct and cumulative cost

**Finding.** The through-walk kept Review p95 at 16.8 ms and Low Shift p95 at 50.0 ms. A near-raft angle (06) reached 33.4 ms p95 in Review, up from 16.8 on PR #21. The close shop view already had a 33.3 ms p95. At the raft the GPU median reached 17.6 ms. Low's CPU p95 also increased materially. Inspect these stops in person, especially while turning. One pass on this workstation cannot establish a performance budget or instructor acceptance.

## Method

PR #20 is 12C.4A, PR #21 is 12C.4B and C is this [verification ZIP](phase-12c4c-results.md). All three are extracted builds. Tests ran on 2026-12-15 (Asia/Taipei), Windows NT 10.0.26300.0, i7-12700, Intel UHD Graphics 770, driver 30.0.101.1002, ANGLE D3D11, Chrome 159.0.8154.58. Viewport 1920 × 1080, DPR 1. Review uses a 1920 × 1080 buffer and Water B, Low 1382 × 777 and A. No changes to the quality presets. The B mirror is sampled from a 640 × 360 target.

- [Harness](../tests/phase-12c4b-browser.mjs) with motion on, separate foreground timing sessions on loopback, fresh contexts, Review then Low. No competing browser test during timing. OS, driver and shader caches remained warm where available. The local server revalidates resources. Each pose was held once for 4 s. The W and Shift+W samples start at (−164, 24) facing +X on the main route and run for 30.7 and 20.5 s respectively. Each crossed both boundaries without teleporting, ending near X −47. No hidden callbacks. Timing runs are separate from screenshots and ID readbacks.
- CPU frame is elapsed JavaScript time in a rendered animation callback, including any driver stalls. A WebGL clear identifies rendered callbacks. Submit covers render submission including the mirror. Actor update covers all population updates including low-rate head motion. GPU is the existing asynchronous timer median. Interval measures successive submitted frames and includes the Low preset's intentional skips.
- In both qualities on all three sites every measurement retained 56/56 ready at Fixed LOD0, nine initial cell builds and zero additional rebuilds. All 20 landscape cells and the independent landmark policy remain. The final two Review walks had 33 and 23 intervals above 33 ms, none above 50. Low Shift had 12 above 50, also 12 on PR #21, none above 100. On the Low walk, CPU p95 rose from 3.2 to 13.5 ms even while the interval p95 changed by only 0.1 ms. Timer resolution and rounding can report 0.0 for an update below 0.05 ms.

## Rendering cost

Each row shows medians. Total calls and triangles include reflection. Mirror calls and triangles are shown separately to expose the Water B cost. Timing pairs are p50 / p95 in ms. Samples count submitted intervals. Pose 05 is the spur, 06 looks over the log ends, 07 faces along the near bank. The atlas also includes wider raft and berth views.

### Review · B

| Pose | Build | n | Calls | Triangles | Mirror | CPU | Submit | Interval | Actors | GPU |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 05 | #20 | 240 | 134 | 102218 | 65 / 47052 | 1.5 / 2.3 | 1.1 / 1.7 | 16.7 / 16.8 | 0.0 / 0.2 | 9.22 |
| 05 | #21 | 240 | 134 | 102218 | 65 / 47052 | 1.6 / 2.2 | 1.2 / 1.7 | 16.7 / 16.8 | 0.1 / 0.2 | 9.31 |
| 05 | C | 239 | 198 | 178140 | 94 / 83536 | 1.8 / 2.9 | 1.4 / 2.4 | 16.7 / 16.8 | 0.0 / 0.1 | 10.66 |
| 06 | #20 | 241 | 161 | 248332 | 73 / 99743 | 1.4 / 1.8 | 1.1 / 1.4 | 16.7 / 16.8 | 0.0 / 0.1 | 10.29 |
| 06 | #21 | 241 | 161 | 248332 | 73 / 99743 | 1.6 / 2.1 | 1.2 / 1.7 | 16.7 / 16.8 | 0.0 / 0.1 | 10.6 |
| 06 | C | 204 | 211 | 329536 | 98 / 140171 | 1.7 / 2.5 | 1.4 / 2.1 | 16.7 / 33.4 | 0.0 / 0.1 | 17.6 |
| 07 | #20 | 240 | 207 | 241074 | 83 / 90353 | 1.6 / 1.9 | 1.2 / 1.5 | 16.7 / 16.8 | 0.1 / 0.2 | 11.18 |
| 07 | #21 | 241 | 207 | 241074 | 83 / 90353 | 1.7 / 2.1 | 1.4 / 1.7 | 16.7 / 16.8 | 0.1 / 0.2 | 11.58 |
| 07 | C | 232 | 224 | 276316 | 89 / 104719 | 2.0 / 2.6 | 1.7 / 2.2 | 16.7 / 16.8 | 0.1 / 0.2 | 10.8 |
| shop | #20 | 215 | 73 | 156650 | 34 / 58840 | 1.4 / 2.2 | 1.1 / 1.7 | 16.7 / 33.4 | 0.0 / 0.1 | 15.53 |
| shop | #21 | 217 | 73 | 156650 | 34 / 58840 | 1.7 / 2.7 | 1.3 / 2.1 | 16.7 / 33.3 | 0.1 / 0.1 | 13.73 |
| shop | C | 225 | 93 | 188142 | 38 / 68698 | 1.8 / 2.8 | 1.4 / 2.1 | 16.7 / 33.3 | 0.1 / 0.1 | 12.0 |
| normal | #20 | 1784 | 240 | 273754 | 106 / 107999 | 1.8 / 2.4 | 1.4 / 1.9 | 16.7 / 16.8 | 0.2 / 0.3 | 11.73 |
| normal | #21 | 1800 | 240 | 273754 | 106 / 107999 | 1.9 / 2.5 | 1.5 / 2.0 | 16.7 / 16.8 | 0.2 / 0.3 | 11.62 |
| normal | C | 1810 | 294 | 345864 | 121 / 131839 | 2.3 / 3.4 | 1.8 / 2.8 | 16.7 / 16.8 | 0.2 / 0.3 | 11.39 |
| shift | #20 | 1200 | 238 | 273554 | 106 / 107999 | 1.8 / 2.3 | 1.3 / 1.8 | 16.7 / 16.8 | 0.2 / 0.3 | 12.79 |
| shift | #21 | 1184 | 238 | 273350 | 106 / 107999 | 1.9 / 2.4 | 1.5 / 1.9 | 16.7 / 16.8 | 0.2 / 0.3 | 12.26 |
| shift | C | 1207 | 291 | 343604 | 121 / 131839 | 2.3 / 3.3 | 1.9 / 2.8 | 16.7 / 16.8 | 0.2 / 0.3 | 10.23 |

### Low · A

| Pose | Build | n | Calls | Triangles | Mirror | CPU | Submit | Interval | Actors | GPU |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 05 | #20 | 120 | 69 | 55166 | 0 / 0 | 1.0 / 2.0 | 0.7 / 1.5 | 33.3 / 33.5 | 0.0 / 0.1 | 3.41 |
| 05 | #21 | 121 | 69 | 55166 | 0 / 0 | 0.9 / 2.0 | 0.6 / 1.3 | 33.3 / 33.5 | 0.0 / 0.1 | 3.4 |
| 05 | C | 120 | 104 | 94604 | 0 / 0 | 3.0 / 10.2 | 2.0 / 8.2 | 33.3 / 33.5 | 0.1 / 0.4 | 6.4 |
| 06 | #20 | 120 | 88 | 148589 | 0 / 0 | 1.3 / 2.5 | 1.0 / 1.8 | 33.3 / 33.5 | 0.0 / 0.1 | 3.79 |
| 06 | #21 | 120 | 88 | 148589 | 0 / 0 | 1.0 / 2.5 | 0.8 / 1.8 | 33.3 / 33.4 | 0.0 / 0.1 | 3.78 |
| 06 | C | 120 | 113 | 189365 | 0 / 0 | 4.9 / 10.1 | 3.7 / 8.2 | 33.3 / 33.6 | 0.1 / 0.4 | 8.87 |
| 07 | #20 | 121 | 111 | 145581 | 0 / 0 | 1.2 / 2.3 | 0.9 / 1.6 | 33.3 / 33.5 | 0.0 / 0.1 | 4.46 |
| 07 | #21 | 121 | 111 | 145581 | 0 / 0 | 1.0 / 2.1 | 0.8 / 1.5 | 33.3 / 33.4 | 0.0 / 0.1 | 4.39 |
| 07 | C | 120 | 122 | 166457 | 0 / 0 | 4.0 / 10.1 | 3.3 / 8.4 | 33.3 / 33.6 | 0.1 / 0.3 | 6.98 |
| shop | #20 | 120 | 39 | 97810 | 0 / 0 | 1.1 / 2.6 | 0.8 / 1.7 | 33.3 / 33.5 | 0.0 / 0.1 | 9.69 |
| shop | #21 | 120 | 39 | 97810 | 0 / 0 | 1.0 / 2.3 | 0.7 / 1.6 | 33.3 / 33.5 | 0.1 / 0.2 | 10.91 |
| shop | C | 121 | 55 | 119444 | 0 / 0 | 4.1 / 7.6 | 3.0 / 6.0 | 33.3 / 33.6 | 0.2 / 0.4 | 10.75 |
| normal | #20 | 922 | 136 | 159701 | 0 / 0 | 1.7 / 3.1 | 1.2 / 2.2 | 33.3 / 33.5 | 0.1 / 0.4 | 6.54 |
| normal | #21 | 922 | 136 | 159701 | 0 / 0 | 1.8 / 3.2 | 1.3 / 2.4 | 33.3 / 33.5 | 0.1 / 0.4 | 6.51 |
| normal | C | 922 | 170 | 211869 | 0 / 0 | 5.5 / 13.5 | 4.0 / 10.8 | 33.3 / 33.6 | 0.3 / 1.3 | 6.89 |
| shift | #20 | 615 | 133 | 159125 | 0 / 0 | 1.7 / 3.2 | 1.2 / 2.3 | 33.3 / 50.0 | 0.1 / 0.4 | 6.6 |
| shift | #21 | 615 | 133 | 159125 | 0 / 0 | 1.9 / 3.5 | 1.4 / 2.5 | 33.3 / 50.0 | 0.1 / 0.4 | 6.51 |
| shift | C | 615 | 170 | 211765 | 0 / 0 | 5.0 / 13.0 | 3.8 / 10.7 | 33.3 / 50.0 | 0.3 / 1.2 | 6.46 |

## Depth-visible actors

Configured totals are 117 moving, 0 semi-static and 0 static on #20, then 117 / 17 / 31 on #21, then 117 / 27 / 69 on C. Totals are 117, 165 and 213. The R2a home roster changes from 16 moving actors to 16 / 10 / 38, or 64. Existing movers retain their original tracks.

The [ID pass](../tests/visible-actors.mjs) uses the actual camera and opaque scene occlusion at frozen time six seconds. A head and costume count once when either covers at least one pixel. The ≥16 column removes tiny fragments. A visible person can come from across a regional boundary. “New” isolates the local 48 additions. D / S / F shows moving, semi-static and fixed visible across the frame. “—” marks a supplemental camera recorded only for #21 and C. Timings have no ID pass.

### Review visibility

| Camera | #20 | #21 | C | C ≥16 | New | C D / S / F |
| --- | --- | --- | --- | --- | --- | --- |
| 05 | 0 | 0 | 14 | 14 | 14 | 0 / 1 / 13 |
| 06 | 0 | 0 | 11 | 10 | 11 | 0 / 1 / 10 |
| 07 | 4 | 4 | 6 | 6 | 2 | 4 / 0 / 2 |
| transfer | — | 0 | 9 | 9 | 9 | 0 / 1 / 8 |
| raft | — | 1 | 15 | 14 | 14 | 1 / 2 / 12 |
| berth | — | 0 | 15 | 15 | 15 | 0 / 0 / 15 |
| alongside | — | 1 | 6 | 6 | 5 | 0 / 0 / 6 |
| wheel | — | 53 | 53 | 44 | 5 | 8 / 16 / 29 |
| crossbank | — | 53 | 65 | 47 | 18 | 7 / 17 / 41 |
| entry | 15 | 15 | 50 | 39 | 35 | 15 / 8 / 27 |
| forward | 15 | 15 | 41 | 33 | 26 | 15 / 8 / 18 |
| reverse | 18 | 42 | 55 | 39 | 20 | 18 / 10 / 27 |
| dock | 0 | 1 | 6 | 6 | 6 | 0 / 0 / 6 |
| cargo | 2 | 2 | 20 | 20 | 18 | 2 / 3 / 15 |
| store | 0 | 0 | 3 | 3 | 3 | 0 / 1 / 2 |
| workshop | 14 | 27 | 29 | 26 | 2 | 14 / 5 / 10 |
| inn | 0 | 0 | 3 | 3 | 3 | 0 / 1 / 2 |
| shop | 0 | 0 | 3 | 3 | 3 | 0 / 1 / 2 |
| tow | 0 | 0 | 10 | 10 | 10 | 0 / 0 / 10 |
| lane | 4 | 4 | 13 | 12 | 9 | 4 / 2 / 7 |
| market | 17 | 17 | 17 | 14 | 0 | 17 / 0 / 0 |
| C2 | 21 | 21 | 21 | 21 | 0 | 21 / 0 / 0 |
| stage-control | 0 | 30 | 30 | 30 | 0 | 0 / 10 / 20 |
| farm-control | 0 | 2 | 2 | 2 | 0 | 0 / 1 / 1 |
| gate | 11 | 11 | 11 | 5 | 0 | 11 / 0 / 0 |
| garden | 9 | 9 | 9 | 7 | 0 | 9 / 0 / 0 |

### Low visibility

| Camera | #20 | #21 | C | C ≥16 | New | C D / S / F |
| --- | --- | --- | --- | --- | --- | --- |
| 05 | 0 | 0 | 14 | 14 | 14 | 0 / 1 / 13 |
| 06 | 0 | 0 | 11 | 10 | 11 | 0 / 1 / 10 |
| 07 | 0 | 0 | 2 | 2 | 2 | 0 / 0 / 2 |
| transfer | — | 0 | 9 | 8 | 9 | 0 / 1 / 8 |
| raft | — | 1 | 15 | 14 | 14 | 1 / 2 / 12 |
| berth | — | 0 | 15 | 15 | 15 | 0 / 0 / 15 |
| alongside | — | 1 | 6 | 5 | 5 | 0 / 0 / 6 |
| wheel | — | 48 | 48 | 37 | 5 | 3 / 16 / 29 |
| crossbank | — | 49 | 62 | 37 | 18 | 4 / 17 / 41 |
| entry | 11 | 11 | 45 | 35 | 34 | 11 / 8 / 26 |
| forward | 14 | 14 | 39 | 33 | 25 | 14 / 8 / 17 |
| reverse | 14 | 38 | 53 | 37 | 20 | 14 / 12 / 27 |
| dock | 0 | 1 | 6 | 6 | 6 | 0 / 0 / 6 |
| cargo | 2 | 2 | 20 | 19 | 18 | 2 / 3 / 15 |
| store | 0 | 0 | 3 | 3 | 3 | 0 / 1 / 2 |
| workshop | 10 | 23 | 25 | 22 | 2 | 10 / 5 / 10 |
| inn | 0 | 0 | 3 | 3 | 3 | 0 / 1 / 2 |
| shop | 0 | 0 | 3 | 3 | 3 | 0 / 1 / 2 |
| tow | 0 | 0 | 10 | 10 | 10 | 0 / 0 / 10 |
| lane | 0 | 0 | 9 | 9 | 9 | 0 / 2 / 7 |
| market | 5 | 5 | 5 | 3 | 0 | 5 / 0 / 0 |
| C2 | 16 | 16 | 16 | 16 | 0 | 16 / 0 / 0 |
| stage-control | 0 | 30 | 30 | 30 | 0 | 0 / 10 / 20 |
| farm-control | 0 | 2 | 2 | 2 | 0 | 0 / 1 / 1 |
| gate | 3 | 3 | 3 | 2 | 0 | 3 / 0 / 0 |
| garden | 7 | 7 | 7 | 7 | 0 | 7 / 0 / 0 |

## Resource and load samples

Unique resources count meshes throughout the scene at 05. Texture counts cover direct material slots. Renderer allocations are separate and can grow as the player walks. The ZIP includes every bundled asset. Resource Timing counts the initial requests and decoded response bodies through the settled sample. The two application clocks (first render and reported asset readiness) and navigation-relative last response measure different events. These are local startup observations in ms. No remote download speed is implied.

| Build | Geometry | Material | Texture | Instance meshes | Instances | Files | Runtime bytes | ZIP bytes |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| #20 | 438 | 81 | 18 | 117 | 2521 | 294 | 64807535 | 20100232 |
| #21 | 485 | 83 | 18 | 169 | 2646 | 299 | 64835821 | 20112963 |
| C | 519 | 83 | 18 | 253 | 2789 | 303 | 64865524 | 20125974 |

| Build | Quality | First | Assets | Last response | Requests | Body bytes | GL geometries 05 → Shift start | GL textures |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| #20 | review | 650.4 | 466.1 | 1667.5 | 124 | 27686145 | 241 → 274 | 20 |
| #20 | low | 188.1 | 90.3 | 1284 | 124 | 27686145 | 241 → 274 | 19 |
| #21 | review | 675.3 | 489.7 | 1660.2 | 129 | 27714431 | 241 → 278 | 20 |
| #21 | low | 168.5 | 108.3 | 1264.1 | 129 | 27714431 | 241 → 278 | 19 |
| C | review | 684.9 | 502.1 | 1680.4 | 133 | 27744134 | 269 → 328 | 20 |
| C | low | 236.6 | 134.4 | 1466.9 | 133 | 27744134 | 269 → 328 | 19 |

## Implications for subsequent reviews

The ZIP grows 13,011 bytes over #21 and 25,742 over #20. Procedural construction trades a small download for new draw work and resident arrays. Review walking now submits 294 median calls, including 121 mirror calls, compared with 240 and 106 on #21. The same route before the opt-in same-bank mirror exclusion used 318 and 146. The earlier pilot also preceded a five-centimetre collision correction. Timings can vary between runs. Low has no mirror. Its CPU cost still rose, mostly during submission. Static content saves simulation work but still requires rasterization.

Retain the [bank and frontage partitions](phase-12c4c-assets.md) and keep the prior gates as cumulative controls. Review the 06 silhouette overlap, working-set growth and Low driver stalls before growing the scene further. No automatic building LOD or reduced R1 detail was used.
