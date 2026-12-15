# R1 · Cost and visibility against PR #20

Measured 2026-12-15 (Asia/Taipei). Baseline main `5b7eb875dcd3e1762a2421eaa947cb5fdefa0beb`, implementation `23d087d66b3facf98d2ef4cc1f3abfc8c897a221`. Both sites ran from checked ZIP extractions over nested loopback HTTP. [Reproduction commands](phase-12c4b-results.md) · [Manual checks](phase-12c4b-instructor-review.md)

## Observations

The principal change is visible attention around the stage. The conventional 50° probe previously saw nobody. It now sees 18 spectators and four people on stage. Moving back 1.8 m with the actual 62° walking lens reveals all 26 spectators and all four performers. An audience seen down the entire lane contributes to the 01 counts. Looking back along the same road or into the farmyard gives a much smaller group.

The frame interval p95 stayed within 0.1 ms of control on both walks. Rendering work increased, particularly the long look from 01. Low's CPU frame p95 reached 14.9 ms and there was one interval over 50 ms at 03. The measured cadence leaves room on this machine. A single run cannot guarantee smoothness under every load or establish manual acceptance. Keep the approved building policy. If slower hardware exhibits hitches, first profile costs of long-view batches and the silhouettes in the reflection pass.

## Setup and interpretation

- Windows NT 10.0.26300.0, i7-12700, Intel UHD Graphics 770, driver 30.0.101.1002, ANGLE D3D11, Chrome 159.0.8154.58. Desktop viewport 1920 × 1080, DPR 1, normal frame, preset render scaling. Review uses actual Water B and Low actual A. All measured runs had L2, the Medium batched roster and Fixed LOD0.
- Foreground headed timing runs with motion on and fresh browser contexts. Review ran first within each build. Resources used HTTP no-cache. System, driver and shader caches were not flushed. One 4 s sample per stationary pose and 8 s per held W or Shift+W on Z 24, facing increasing X, from −191 and −207 respectively. Approximate travel 30.5 and 45.8 m. Different starts keep both walks in R1 and finish near the same view. No competing browser test in these windows.
- CPU frame measures elapsed JavaScript time across a rendered animation callback including update, reflection, submission and any driver blocking. A clear inside the callback distinguishes rendered frames from intentional skips. CPU submit covers reflection and scene render only. These wall times include stalls. The actor timer includes the existing population and the new low-rate updates. Total draws and triangles include reflection. GPU diagnostics use the existing timer. Median and p95 pairs below are milliseconds. The submitted interval is measured between rendered frames.
- Separate untimed headless visibility runs freeze time at six seconds. The [ID pass](../tests/visible-actors.mjs) renders the scene into a separate depth-tested target at the preset resolution. It counts visible head/coat pixels for the dynamic system and the two instanced figure parts for each addition. All other geometry occludes in black. This measures geometric exposure, including distant fragments in haze. The second threshold requires at least 16 covered pixels. Neither measure identifies recognizability.
- Dynamic 117 → 117 globally, including 8 moving in R1. Semi-static 0 → 17 and static 0 → 31, all in R1. Total 117 → 165. The new figures are separate from the unchanged moving roster. The [asset ledger](phase-12c4b-assets.md) describes allocation and culling.

## Frame cost

In each preset A is PR #20 and B is R1. The last column counts building batch rebuilds **after** readiness. All sessions completed nine initial batch builds and retained 56/56 active LOD0s. No hidden callback was recorded.

| Preset | View | Build | Draws | Triangles | CPU frame p50/95 | CPU submit p50/95 | Interval p50/95 | Actors p50/95 | GPU p50 | Rebuilds |
|---|---|---|---:|---:|---|---|---|---|---:|---:|
| review | 01 | A | 174 | 109668 | 2.9/5.0 | 2.3/4.1 | 16.7/16.9 | 0.1/0.3 | 5.51 | 0 |
| review | 01 | B | 287 | 347668 | 3.7/5.2 | 3.3/4.7 | 16.7/16.8 | 0.1/0.3 | 7.25 | 0 |
| review | 03 | A | 170 | 219398 | 2.7/4.9 | 2.1/4.3 | 16.7/16.8 | 0.1/0.3 | 5.49 | 0 |
| review | 03 | B | 247 | 387038 | 2.2/4.6 | 1.9/4.1 | 16.7/16.8 | 0.1/0.2 | 6.74 | 0 |
| review | 04 | A | 72 | 43106 | 2.2/3.7 | 1.7/2.9 | 16.7/16.8 | 0.1/0.2 | 6.99 | 0 |
| review | 04 | B | 125 | 186562 | 2.9/4.3 | 2.4/3.5 | 16.7/16.8 | 0.1/0.2 | 9.0 | 0 |
| review | normal | A | 278 | 313300 | 3.1/4.9 | 2.3/3.6 | 16.7/16.8 | 0.3/0.9 | 7.1 | 0 |
| review | normal | B | 309 | 441756 | 2.8/4.8 | 2.2/3.6 | 16.7/16.8 | 0.2/0.8 | 6.87 | 0 |
| review | shift | A | 271 | 302912 | 3.4/5.0 | 2.5/3.8 | 16.7/16.8 | 0.3/0.9 | 5.75 | 0 |
| review | shift | B | 331 | 427392 | 2.2/4.7 | 1.8/4.0 | 16.7/16.8 | 0.2/0.5 | 6.47 | 0 |
| low | 01 | A | 84 | 59724 | 3.3/7.8 | 2.5/6.3 | 33.3/33.6 | 0.1/0.3 | 2.83 | 0 |
| low | 01 | B | 141 | 179114 | 5.6/14.8 | 4.8/12.9 | 33.3/33.6 | 0.1/0.4 | 5.11 | 0 |
| low | 03 | A | 97 | 153760 | 4.7/9.2 | 3.2/7.1 | 33.3/33.6 | 0.3/0.7 | 3.54 | 0 |
| low | 03 | B | 136 | 238036 | 6.0/14.9 | 4.8/13.7 | 33.3/33.7 | 0.3/0.6 | 5.75 | 0 |
| low | 04 | A | 37 | 22034 | 3.2/6.2 | 1.8/4.4 | 33.3/33.6 | 0.1/0.4 | 5.62 | 0 |
| low | 04 | B | 65 | 94922 | 3.0/9.3 | 2.2/7.7 | 33.3/33.6 | 0.1/0.4 | 7.63 | 0 |
| low | normal | A | 137 | 177343 | 5.3/11.4 | 3.6/8.5 | 33.3/33.7 | 0.6/1.2 | 4.93 | 0 |
| low | normal | B | 153 | 239827 | 5.3/13.2 | 3.8/10.5 | 33.3/33.6 | 0.5/1.2 | 5.75 | 0 |
| low | shift | A | 133 | 175547 | 5.2/11.5 | 3.4/9.0 | 33.3/33.7 | 0.6/1.4 | 4.76 | 0 |
| low | shift | B | 159 | 250579 | 4.7/14.9 | 3.5/11.9 | 33.3/33.6 | 0.4/1.7 | 5.64 | 0 |

## Loading and size

First render and synchronous asset setup are relative to world start. Last response is the maximum browser resource response end from navigation at the initial settled snapshot. Body bytes include the document and loaded resources. The remainder of the archive can load during exploration.

| Preset | Build | Setup ms | First render ms | Last response ms | Requests | Decoded bytes |
|---|---|---:|---:|---:|---:|---:|
| review | A | 460.2 | 647.3 | 1598.7 | 124 | 27686145 |
| review | B | 489.9 | 670.6 | 1636.3 | 129 | 27714431 |
| low | A | 90.5 | 181.4 | 1428.1 | 124 | 27686145 |
| low | B | 111 | 205.6 | 1479.7 | 129 | 27714431 |

The site grew from 294 to 299 files and 64,807,535 to 64,835,821 bytes (+28,286). ZIP size grew from 20,100,232 to 20,112,963 bytes (+12,731). No new model, texture or external request. The five extra requests are local JavaScript modules.

## Fixed-time visibility

D / M / S are visible dynamic, semi-static and static figures in B. The first A and B totals include any nonzero pixel. Last column is spectators alone above the 16-pixel threshold. Stage is the historical probe at (−168,32). 04 is the walking view at (−168,30.2). Aisle looks past much of the crowd.

| Preset | View | A | B | B D / M / S | A ≥16 px | B ≥16 px | B audience ≥16 px |
|---|---|---:|---:|---|---:|---:|---:|
| review | 01 | 2 | 42 | 2 / 15 / 25 | 2 | 29 | 8 |
| review | 02 | 0 | 10 | 0 / 5 / 5 | 0 | 9 | 0 |
| review | 03 | 1 | 42 | 1 / 13 / 28 | 1 | 40 | 24 |
| review | 04 | 0 | 30 | 0 / 10 / 20 | 0 | 30 | 26 |
| review | forward | 2 | 40 | 2 / 15 / 23 | 2 | 26 | 7 |
| review | reverse | 0 | 4 | 0 / 3 / 1 | 0 | 4 | 0 |
| review | bank | 4 | 5 | 4 / 0 / 1 | 4 | 5 | 0 |
| review | yard | 0 | 2 | 0 / 1 / 1 | 0 | 2 | 0 |
| review | approach | 15 | 42 | 15 / 11 / 16 | 14 | 38 | 19 |
| review | side | 9 | 38 | 9 / 10 / 19 | 9 | 37 | 24 |
| review | aisle | 0 | 14 | 0 / 6 / 8 | 0 | 14 | 10 |
| review | departure | 16 | 16 | 16 / 0 / 0 | 16 | 16 | 0 |
| low | 01 | 0 | 40 | 0 / 16 / 24 | 0 | 24 | 7 |
| low | 02 | 0 | 10 | 0 / 5 / 5 | 0 | 9 | 0 |
| low | 03 | 1 | 42 | 1 / 13 / 28 | 1 | 37 | 22 |
| low | 04 | 0 | 30 | 0 / 10 / 20 | 0 | 30 | 26 |
| low | forward | 0 | 37 | 0 / 15 / 22 | 0 | 19 | 4 |
| low | reverse | 0 | 4 | 0 / 3 / 1 | 0 | 4 | 0 |
| low | bank | 0 | 1 | 0 / 0 / 1 | 0 | 1 | 0 |
| low | yard | 0 | 2 | 0 / 1 / 1 | 0 | 2 | 0 |
| low | approach | 6 | 32 | 6 / 11 / 15 | 6 | 30 | 19 |
| low | side | 0 | 29 | 0 / 10 / 19 | 0 | 28 | 24 |
| low | aisle | 0 | 14 | 0 / 6 / 8 | 0 | 14 | 10 |
| low | departure | 9 | 9 | 9 / 0 / 0 | 9 | 9 | 0 |
| review | stage | 0 | 22 | 0 / 8 / 14 | 0 | 22 | 18 |
| low | stage | 0 | 22 | 0 / 8 / 14 | 0 | 22 | 18 |

Local raw results remain in `.review-output/phase-12c4b/{timing-pr20,timing-r1,pr20,r1,front-pr20,front-r1}/report.json`. The historical camera comparison uses the earlier lens and pitch. 01–04, reverse, bank, yard, approach, side, aisle and departure all use grounded walking poses. The earlier pilot without the CPU callback probe and the preliminary 50° image set are excluded.
