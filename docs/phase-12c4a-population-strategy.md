# Crowd study · Phase 12C.4A

**Retain the 117 Medium actors.** The most useful first trial would put a small audience beside the theater loop. The measured stage view has no visible spectator. A nearby road view already shows 18 people on Review. Adding walkers uniformly would miss the focal point and increase CPU work.

## Audit of the accepted model

[Population implementation](../src/worlds/qingming-riverside/population-prototype.js) · [Regional tracks](../src/worlds/qingming-riverside/handscroll-layout.js) · [Renderer and counters](../src/worlds/qingming-riverside/visual-prototype.js)

| Region | Medium | Track or site assignment, metres (X, Z) |
| --- | ---: | --- |
| R1 | 8 | X −184…−154 about Z 26.4 along the lane |
| R2a | 16 | X −137…−93 about Z 18.6 along the quay |
| R2b | 40 | Six fixed vendors, 21 bank pedestrians, five porters and eight deck pedestrians. Four bank loops, one deck loop. C2 shifts porter index 10 half a lap |
| R3 | 28 | 15 on X 122…181 and 13 on X 184…248, both about Z −24.4 |
| R4 | 16 | Eight on X 326…342 about Z 24.3 and eight on X 281…313 about Z −19.5 |
| R5 | 9 | X 395…452 about Z 25.5 on the promenade |

The roster allocates 234 hierarchies for Dense capacity (80 core + twice the 77 regional slots). Medium selects 40 + 77. The regional tracks carry generic pedestrians. Neither the theater apron, commercial side lane, timber deck nor palace court has its own track. Actors beyond a region boundary can share a view.

Each active update checks eligibility, position and a frustum sphere of radius 1.16 m centred 0.86 m above ground. Review uses a 19 m near range, 76 m cutoff and 10 Hz far pose sampling. Low uses 13 m, 47 m and 6 Hz. Quantising limb poses leaves motion, deck foot correction and admitted instance matrix/colour writes in the update path. An unchanged time, projection and quality can skip work. The batched technique shares one Lambert material with 13 part buckets. Reported typed arrays use 31,248 bytes of geometry and 236,512 bytes of instance data. These omit scene objects and driver overhead. Actors are outside the Water B reflection layer.

## Measured baseline

Ran `node tests/phase-12c4a-population.mjs` on 2026-12-15 (Asia/Taipei), exit 0. The [probe](../tests/phase-12c4a-population.mjs) served the accepted `.review-output/phase-12c3a/verification/static` at a nested path. Optional first argument selects an equivalent extraction. Output is local `.review-output/phase-12c4a/population/probe.json` with individual pixel counts, poses, FOVs, supports and timings. All 28 observations completed without page errors, hidden callbacks or lost context.

Chrome 159.0.8154.58 headless, ANGLE D3D11 Intel UHD Graphics 770, CSS viewport 1920 × 1080, DPR 1, Review buffer 1920 × 1080 and Low 1382 × 777. One loaded tab, Review then Low. The same scene clock at 6 s was frozen separately at each pose.

- **People** lists admitted / depth-visible / at least 16 pixels. Admitted sums both runtime counters. An independent offscreen ID pass tags one head and one coat per admitted actor in roster order and counts their surviving pixels through depth testing. Other meshes are opaque two-sided occluders for this estimate. A visible hand alone will be missed, and transparency, displaced surfaces, antialiasing and screen overlays can affect the actual view. The 16-pixel column identifies tiny slivers and depends on resolution.
- **Work** lists calls / triangles in the real main pass for population meshes only, captured before the ID pass. Zero visible people can still incur submissions.
- **CPU** lists actor update p50 / p95 in milliseconds. Motion was re-enabled for a separate 1.1 s interval at each stationary pose (34–68 samples each, 1,414 total). Counts describe the initial snapshot. Timing includes movement and culling, excludes the ID pass, rendering, GPU execution and other systems. A rounded zero can be below timer precision.

| Pose (X, Z) | Review people | Work | CPU | Low people | Work | CPU |
| --- | --- | --- | --- | --- | --- | --- |
| C2 (-22.6, 23.4) | 30 / 21 / 21 | 13 / 29,800 | 0.7 / 2.0 | 23 / 16 / 16 | 13 / 22,812 | 0.7 / 1.2 |
| stage (-168, 32) | 0 / 0 / 0 | 0 / 0 | 0.1 / 0.3 | 0 / 0 / 0 | 0 / 0 | 0.1 / 0.2 |
| theater-road (-182, 24) | 18 / 18 / 17 | 9 / 16,632 | 0.2 / 0.6 | 8 / 8 / 8 | 9 / 7,392 | 0.4 / 0.7 |
| landing (-134, 20) | 15 / 15 / 14 | 9 / 13,860 | 0.2 / 0.5 | 15 / 15 / 14 | 9 / 13,860 | 0.4 / 0.6 |
| near-market (-14, 23.4) | 23 / 14 / 14 | 13 / 21,772 | 0.3 / 0.6 | 18 / 14 / 14 | 9 / 16,632 | 0.5 / 0.9 |
| deck (0, 0) | 11 / 6 / 6 | 13 / 10,684 | 0.2 / 0.5 | 11 / 6 / 6 | 13 / 10,684 | 0.4 / 0.6 |
| far-market (0, -22) | 5 / 5 / 5 | 13 / 5,140 | 0.1 / 0.4 | 5 / 5 / 5 | 13 / 5,140 | 0.2 / 0.4 |
| gate (85, -24) | 11 / 11 / 10 | 9 / 10,164 | 0.2 / 0.6 | 3 / 3 / 2 | 9 / 2,772 | 0.1 / 0.2 |
| street (151, -24) | 16 / 16 / 16 | 9 / 14,784 | 0.4 / 0.9 | 10 / 10 / 10 | 9 / 9,240 | 0.4 / 0.6 |
| side-lane (151, -40) | 12 / 0 / 0 | 9 / 11,088 | 0.2 / 0.7 | 6 / 0 / 0 | 9 / 5,544 | 0.2 / 0.4 |
| timber (320, 0) | 8 / 6 / 5 | 9 / 7,392 | 0.1 / 0.3 | 8 / 6 / 5 | 9 / 7,392 | 0.2 / 0.5 |
| waterfront (337, 24) | 1 / 1 / 1 | 9 / 924 | 0.2 / 0.4 | 1 / 1 / 1 | 9 / 924 | 0.1 / 0.3 |
| garden (386, 24) | 9 / 9 / 8 | 9 / 8,316 | 0.2 / 0.6 | 7 / 7 / 7 | 9 / 6,468 | 0.2 / 0.4 |
| pool (439, 42) | 0 / 0 / 0 | 0 / 0 | 0.1 / 0.2 | 0 / 0 / 0 | 0 / 0 | 0.0 / 0.2 |

The sampled peak was C2 with 21 depth-visible people in Review and 16 in Low. Other directions or animation times could show more. In the side lane 12 Review submissions at the actor level produced 11,088 triangles yet no head or coat pixels survived. A future static group behind walls should have its own visibility bounds. Avoid creating an expensive real-time occlusion pass from this offline diagnostic. Timing distributions are short observations on one machine. They give no performance guarantee for new profiles.

## Three future layers

1. **Dynamic actors.** Keep current paths, porters, vendors and deck grounding. Reserve full animation for crossing pedestrians, workers carrying loads or future boat crews who move relative to a vessel. Any crew needs vessel-local attachment and deck checks. No new dynamic actors are included in the estimates below.
2. **Semi-static actors.** Use fixed feet or seated pivots. Vary a few upper-body gestures such as turning, talking, reaching and folding cloth on staggered 3–6 Hz updates. Test a shared lower pose plus one movable upper instance. Skip inactive groups and update dirty slots only. Keep gesture arcs clear of trays, neighbours and players.
3. **Static background crowds.** Bake several whole-body poses per family with shared geometry and material, small palette differences, uneven spacing and deliberate gaze directions. Instance by pose and site with fixed transforms. Use compact bounds behind spectators, counters and railings. No per-person walk solver, tick or collision. Compare pose diversity against extra calls at eye height. Avoid billboard turns and density changes during camera rotation.

| Site and intent | B semi / static | C semi / static |
| --- | ---: | ---: |
| Theater, forward-facing knots with paired conversations at the margins | 6 / 24 | 12 / 48 |
| Rainbow market, customers turned toward goods, clear deck and Q01 | 6 / 14 | 12 / 28 |
| Shops and inns, seated pairs and threshold groups | 6 / 14 | 12 / 28 |
| Drill ground, regular ranks separated by open space and spectators along the edge | 4 / 46 | 8 / 92 |
| Docks, handlers in pairs and waiting groups off the landing path | 6 / 12 | 12 / 24 |
| Palace gardens, sparse groups beside galleries, open outlook | 2 / 10 | 4 / 20 |
| **Additional figures** | **30 / 120** | **60 / 240** |

**Profile A** is today's 117. **B** totals 267 and **C** totals 417. These are future stress cases with hypothetical placement, including sites currently missing. C's theater cluster needs more floor area or overflow flanks beyond the small front strip. Never place the whole row quota on the current loop. See the [space study](phase-12c4a-spatial-expansion-options.md).

For sizing only, a Float32 matrix and RGB cost 76 bytes per instance. One static instance or two semi-static instances per person imply 13,680 extra bytes for B and 27,360 for C before mesh data, metadata or capacity padding. At a trial ceiling of 600 triangles per added figure, all added figures submitted together would add 90,000 or 180,000 triangles. Four pose meshes and two gesture parts using one material could cost six calls per fully populated visible group. Splitting across sites multiplies calls. These arithmetic scenarios have no measured FPS.

After separate approval compare A, B and C with the same paths, seeds, stationary turns, rapid reversals and cache states on both browsers and qualities. Measure CPU actor p50/p95, total submit, GPU and frame intervals, updates and upload bytes, visible counts, calls and triangles, memory and startup. Recheck C2, route clearance, all marker interactions, switching and cleanup. Keep existing actor counts, architectural detail and water settings fixed. Evaluate the [prop library](phase-12c4a-prop-library-plan.md) separately before a combined stress run.
