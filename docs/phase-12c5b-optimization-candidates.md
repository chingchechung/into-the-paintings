# Gate 12C.5B · Optimization candidates for instructor consideration

Inventory prepared during 12C.5A. No optimization experiment or authorization to begin 5B. The reference is the [4G performance report](phase-12c4g-performance.md) from PR #26. Gather a paired baseline on the accepted 5A site before attributing any improvement. The [5A geometry delta](phase-12c5a-results.md) is an offline count.

## Where time and geometry went

Historical medians at 1920 × 1080, DPR 1, Chrome 159.0.8154.58, Intel UHD 770 via ANGLE D3D11. Values refer to the R5 candidate. Each cell of the first two numeric columns lists draws / triangles. The mirror is included in Review totals. Remainders subtract separate medians, so they approximate non-mirror work. Low uses Water A, without the mirror.

| Pose | Review total | Of which mirror | Approx. remaining triangles | Review GPU ms | Low draws / triangles | Low GPU ms |
|---|---:|---:|---:|---:|---:|---:|
| C2 Refined | 399 / 931,758 | 163 / 351,840 | 579,918 | 13.11 | 236 / 572,930 | 11.91 |
| R4 landing | 317 / 785,288 | 156 / 376,690 | 408,598 | 10.18 | 161 / 404,902 | 10.11 |
| R5 wide | 429 / 1,156,780 | 217 / 560,754 | 596,026 | 10.75 | 203 / 592,330 | 10.51 |
| R5 panorama | 201 / 600,750 | 100 / 300,374 | 300,376 | 9.83 | 101 / 300,376 | 7.97 |

The rear-shore **wide** view at X 465, Z 67 submitted the most triangles in this set. C2 took more GPU time. Water B accounts for about 38%, 48%, 48% and 50% of submitted triangles respectively. Those percentages describe exposure. The whole pass cannot be removed. Preset differences do not isolate mirror time. In particular the two landing GPU medians are close despite 156 mirror draws. Measure pass times and CPU submission separately.

At C2 the recorded graph, including hidden groups, had 706 geometries, 83 materials, 18 textures and 348 instanced meshes containing 3,500 instances. There were 20 cells, 9 initial builds and 0 subsequent rebuilds. The 700 people comprise 123 moving, 52 semi-static and 525 static figures. Both presets recorded 151 requests and 27,869,739 decoded bytes. First render / ready were 2,083.8 / 1,265.2 ms in Review and 521.4 / 375.2 ms in Low on separate clocks. Caches were retained. These are single observations. Neither decoded bytes nor ZIP size measures VRAM.

## Order for a future investigation

| Priority and target | Potential benefit and basis | Visual exposure and implementation risk | Required proof before adoption |
|---|---|---|---|
| 1 · R5 pool reflection | Split the accounting by court, water and rear shore. Identify groups wholly outside the reflected frustum or hidden from the finite pool. Up to 560,754 triangles are submitted to that pass at wide. Only proven invisible work is a candidate. | Medium to high. An object outside the main camera can be visible in water. Bad clipping cuts eaves or the high mast. | Compare paired main and reflected images at wide, panorama, island, pier and oblique shore angles. Sweep the camera through both ends of the pond. Check the two passes independently. |
| 2 · C2 arch and market | Attribute 163 reflected draws to bridge, people, boats and banks. Tighten conservative water bounds only for contributors proven outside. Potential GPU and submission relief at the most expensive GPU pose in this set. | High. Moving sails, people and underside beams can cross the reflection edge. Preserve the full arch and B market. | Freeze matching animation times, compare C2, approach, crown and lower bank, then traverse a complete boat turn and rapid pan. Retain existing pixel tolerances. |
| 3 · R4 landing | Group small static goods by bank, material and visibility where the same objects are always submitted together. Fewer state changes may help CPU submission in both presets. | Medium. An oversized batch may submit more geometry to both passes. Preserve transparency order, contact marks and individual collision. | Record draws, triangles, CPU p95 and GPU timers at landing, crest and reverse. Reject a draw reduction that increases frame cost or hides the ramp. |
| 4 · Repeated planting and costumes | Inventory duplicate vertex buffers for tree crowns, foliage, props and fixed figures. Share identical topology with per-instance tint in small groups. Saves buffer memory when duplicates exist. Instancing alone need not reduce triangles. | Medium. Large bounds reduce culling. Pose variation, tint, normal direction and mirrored faces must survive. Keep rigid batches where they already win. | Compare uploaded bytes, instances, bounds and both pass counts. Check close silhouettes and contact at the theatre, drill ground, deer lawn and court. Test disposal on world switches. |
| 5 · Cells and frustum tests | Inspect false-positive large bounds in existing static groups. Use conservative subgroups within current cells only if rejected triangles outweigh extra draws. | High. Missing bounds for animated deer, cavalry or boats cause popping on rotations. Never use distance substitutions for ordinary buildings. | Walk and Shift across all seven transitions in both directions. Log culling decisions for both cameras, p50/p95/p99, 20 cells and zero post-ready rebuilds. |
| 6 · Initial load and lifetime | Profile parse, decode, buffer uploads and shared textures against the 151 requests. Reuse identical resources and eliminate duplicate work where measured. | Medium. Deferring visible assets creates incomplete first frames. Incorrect ownership can leak or prematurely free resources. | Separate cold and warm trials, measure first complete frame, ready, decoded bytes and peak resident resources. Check fallback and repeated painting selection. |

Keep all proposals behind the next instructor decision. Any new browser automation requires separate approval of the purpose and method before running. Do not launch retries. For future measurements hold device, viewport, DPR, pose, water preset, cache policy and animation time fixed. Record skipped callbacks in Low and repeat equivalent routes. Keep full detail, resolution, mirror quality, learning state and the established camera. Reject changes with popping or measurable visual loss even if one counter improves.
