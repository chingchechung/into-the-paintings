# Phase 12B.1 · Palace and Songzhu Hall candidate

Group D compares an R5 central hall and an R4 waterfront facade. The [generator](../blender/worlds/qingming-riverside/scripts/landmark_palace.py) uses the [shared kit](phase-12b-shared-architecture-kit.md) for posts, brackets, lattice screens, roof slopes, tile rolls and ridges. The central palace stands for one family member. Its wing and south gate remain the existing greyboxes. Both samples have closed exterior walls, solid stepped bases and no public interiors.

## Artwork and interpretation

On 2026-12-13 (Asia/Taipei) the authoring review used the indexed detail previews of the following local crops in `research-data/qingming-riverside/image-analysis/derived-images.json`. The owner-supplied collection depicts the 1736 Qing Court version. The [Phase 8.1 source record](research/qingming-riverside/12-direct-artwork-image-analysis.md) explains provenance and local use. No crop or sampled artwork pixels are in the material library.

| Indexed view | Observed | Sample decision |
| --- | --- | --- |
| `img3_20.jpg` · `tile-20-garden-roofs-terraces-and-rocks` | Green and ochre roof planes, thin warm posts, blue-green bands, screen panels and steps to a raised terrace. | Give the palace two roof lines, a green lower skirt and ochre upper hip. Keep the under-eave paint narrow, with repeated exposed rafter tails and stepped bracket seats. |
| `img3_21.jpg` · `tile-21-palace-quay-and-boats` | Pale panelled podiums, stairs, closely spaced uprights and layered eaves over the quay. | Use a four-riser recess, shallow stone relief, six front columns on drums and a framed return facing the pool. Leave the ridge caps plain. |
| `img3_14.jpg` · `tile-14-songzhu-approach-candidate` and `tile-14-shops-and-street` | Tree-screened compounds, grey roof slopes, long ridges, cream walls and dark framing beside a busy street. | Give the candidate a nearly full-width ridge and an understated five-bay timber screen front. |
| `img3_15.jpg` · `tile-15-bank-neighborhood-in-context` | Pitched waterfront roofs, propped shutters and low railings above the water, with the timber crossing in the foreground. | Use three propped shutters on each end, a divided rail and a low two-step plinth. Keep the existing street setback. |

The rear elevations, hidden framing, exact roof curves, number of bays, tones and panel proportions are authored interpretations. Neither the palace name nor the identity of the Songzhu Hall candidate is established here. The models carry no inscription. Review the palace first across the pool and then from its front steps. Compare the candidate's grey tile and unpainted timber with the more formal painted eaves from the same walking height.

## Fit and access

Both origins are ground pivots with yaw 0, unit scale and local +Z facing world +Z. The [inventory](asset-specifications/qingming-riverside/asset-inventory.json) and [R4/R5 collider builders](../src/worlds/qingming-riverside/handscroll-east.js) define the starting dimensions. Measurements below are metres in X, Y, Z order.

| Asset · sample | World pivot | Working envelope | Low sample extents in local X and Z | Existing solid footprint |
| --- | --- | --- | --- | --- |
| `palace-buildings` · `palace` | [476, 1.20, 49] | 18.30 × 8.90 × 11.32 | ±8.90 and −4.95 to +5.41 | 17.82 × 10.83 |
| `songzhu-hall-candidate` · `songzhu` | [288, 1.20, −37] | 15 × 6.474 × 9.94 | ±7.17 and ±4.56 | 14.36 × 9.16 |

The central and south-gate proxy footprints overlap by 0.38 m in Z. Holding the rear podium at world Z 44.05 leaves 0.065 m between it and the existing south-gate coping at Z 43.985. Only the high roof projects farther back. Its underside starts 4.80 m above grade. The candidate's long ridge has slightly inset hip rolls so the roof stays within 15 m. Even its front eave stops at Z −32.03, 5.83 m from the near edge of the [4.4 m street](../src/worlds/qingming-riverside/handscroll-layout.js) at Z −26.20. The exterior steps are visual components inside each blocker. No movement, support, visibility or Q05 definitions change.

Inline Blender 4.5.17 probes of the generated mesh arrays caught an initial over-wide podium panel, overlapping joint faces and the tight gable roll allowance. The repeated check found no co-directed coplanar overlap between axis-aligned faces of separate rectangular parts above a 0.5 mm overlap threshold. Each assembly formed one connected component under a surface-contact probe with a 0.01 mm broad-phase tolerance and a 1.00002 scale about each part's centre for numerical contact. These checks address sampled construction detail. The independent exported-geometry tests and browser results belong to the [sample evidence](evidence/phase-12b/samples/README.md). Production traversal remains a later gate.

## Materials and cost

The palace uses `stone_podium`, `warm_wall`, `colored_timber`, `roof_tile` and `corbel_trim`. Its two roofs share one material with different vertex tints. The candidate uses `timber_frame`, `tile_roof`, `wall_infill` and `stone_plinth`. Both reuse the neutral wood and mineral maps. The provisional one-atlas targets are 1024 px for the palace and 2048 px for the candidate. The review uses two small shared triplets. Production should test packing these before deciding whether another texture layout is useful.

| Scope | Editable parts | Sample triangles | Candidate LOD0 / LOD1 / LOD2 triangles per pass |
| --- | ---: | ---: | ---: |
| Central palace | 715 | 12,268 | 14,500 / 6,090 / 2,320 |
| Songzhu Hall candidate | 508 | 7,892 | 13,000 / 5,460 / 2,080 |
| Central, wing and south gate together at their caps | — | — | 43,500 / 18,270 / 6,960 |
| All four placements at their caps | — | — | 56,500 / 23,730 / 9,040 |

The local exports under `.review-output/phase-12b/review-assets/` pair `palace/palace.blend` with `palace/palace.glb` (1,693,920 bytes, five batched meshes) and `songzhu/songzhu.blend` with `songzhu/songzhu.glb` (1,178,788 bytes, four batched meshes). Each includes six images. The GLB hashes match their respective `authoring.json` records. The first Blender render showed a blank upper wall on the pool side. The revised model carries the fascia and timber frame around that return.

At those ceilings the three palace pieces could use 15 material draws in a single pass, with four more for the candidate. A fully visible reflection could submit those again. Prefer fewer bays and simpler upper screens for the smaller wing at [466.8, 1.20, 59.5] and south gate at [475, 1.20, 41.1]. Their working sizes are 11.30 × 7.115 × 8.32 and 10.80 × 5.806 × 6.22. Preserve the roof contours at distance and combine fine latticework, tile rolls and bracket faces before reducing columns or steps. These are proposals for instructor review.
