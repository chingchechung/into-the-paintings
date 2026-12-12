# Phase 11B world scale and traversal

The authored route is 840.344 m in plan and 843.131 m measured along its sampled 3D centerline. Going east, the route gains a cumulative 11.034 m and descends 9.434 m. Its steepest sampled longitudinal grade is 39.2%, on the original bridge approach. The coordinate envelope is 751 × 121 m. Joining the main road from C2 adds about 2.6 m. From there the authored alignment reaches the rural start about 237 m from C2, the Jinming Pool causeway entrance about 571 m from C2 and the final outlook about 609 m from C2. [Dimensions and geometry](evidence/phase-11b/road-network.json)

| Plan distance | At 3.8 m/s | At 5.7 m/s | Evidence |
| --- | ---: | ---: | --- |
| 620 m | 2:43.2 | 1:48.8 | Ideal pace estimate |
| 840.344 m | 3:41.1 | 2:27.4 | Ideal pace estimate for the implemented alignment |
| 1,100 m | 4:49.5 | 3:13.0 | Ideal pace estimate |

Chrome and Edge used the real keyboard input path with W going east and Shift+W returning. The test placed the player at each starting endpoint through the review harness and aimed along successive legs. Ordinary walking and collision drove all intervening motion. A turn ends each leg shortly before the ideal centerline waypoint, accounting for the small distance difference. Active time sums input-update deltas. Wall time spans the first and last sampled movement frames. All four traces recorded 16 support changes with zero rejected substeps and no excessive elevation residual. Both browsers retained Q02, Q03 and Q05 through the route and the return to C2. [Route trace](evidence/phase-11b/route-map.svg) · [Traversal data](evidence/phase-11b/traversals.json)

| Browser and direction | Distance, m | Active time, s | Sampled wall time, s | Movement frames |
| --- | ---: | ---: | ---: | ---: |
| Chrome R1 to R5, W | 839.086 | 220.812 | 221.750 | 7,054 |
| Chrome R5 to R1, Shift+W | 839.145 | 147.219 | 147.188 | 4,709 |
| Edge R1 to R5, W | 839.090 | 220.813 | 221.749 | 7,059 |
| Edge R5 to R1, Shift+W | 838.971 | 147.188 | 147.156 | 4,703 |

| Region | Chrome W distance, m | Chrome W active time, s | Chrome Shift return active time, s |
| --- | ---: | ---: | ---: |
| R1 | 104.975 | 27.625 | 18.406 |
| R2a | 99.988 | 26.313 | 17.563 |
| R2b | 151.762 | 39.937 | 26.625 |
| R3 | 220.045 | 57.907 | 38.593 |
| R4 | 142.500 | 37.500 | 25.000 |
| R5 | 119.817 | 31.531 | 21.031 |

The production solver also reached the end of each of the six primary segments and seven optional branches in both directions. The rural field and theater loops measure 45 m and 59 m. The dock spurs measure 9.9 m and 13.3 m, and the garden causeway route measures 23 m from the main road to the island pavilion. The 121 m city side-street route adds about 32 m, or 8.4 s at normal pace, relative to the main road between its junctions. A full end-to-end visit that adds roughly 120–210 m of detours and 1–2 minutes to look around would take about 5–7 minutes at normal pace, excluding quizzes. This is a planning estimate pending unguided instructor walks. [Road and support graph](phase-11b-road-and-support-network.md) · [Road measurements](evidence/phase-11b/road-network.json)
