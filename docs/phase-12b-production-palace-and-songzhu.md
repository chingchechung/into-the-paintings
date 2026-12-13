# Phase 12B.2 · Palace court and Songzhu Hall candidate

The instructor accepted [Group D](phase-12b-palace-and-songzhu-samples.md) on 2026-12-13 (Asia/Taipei). The [production module](../blender/worlds/qingming-riverside/scripts/production_palace.py) calls the [approved generator](../blender/worlds/qingming-riverside/scripts/landmark_palace.py) directly for the near central palace and waterfront candidate. The wing and south gate draw on the same 1736 Qing Court roof, screen and podium study. Their exact joinery, opening rhythms, colours and proportions are project interpretations. Songzhu Hall remains an uncertain identification. The facades carry no inscriptions.

## Four independent exteriors

The [registry](../src/worlds/qingming-riverside/landmark-registry.js) places each local Y-up model once at unit scale with yaw zero. The facade marker remains +Z. The gate has closed leaves on both sides and a stair facing the garden approach at −Z. All steps and thresholds lie inside existing solid footprints. The passage through the separate ceremonial gateway remains open.

| ID | World pivot (m) | LOD0 X × Y × Z (m) | Construction |
| --- | --- | --- | --- |
| `palace` | [476, 1.20, 49] | 18.30 × 8.90 × 11.32 | Five bays, panelled stone apron, gallery on drums, green skirt, raised ochre crown and painted returns |
| `wing` | [466.8, 1.20, 59.5] | 11.30 × 7.115 × 8.32 | Three bays on a lower terrace with paired side windows, short clerestory and shallow upper hip |
| `south` | [475, 1.20, 41.1] | 10.80 × 5.806 × 5.86 | Wider paired central door, shorter side bays, one green swept roof and ochre ridge binding |
| `songzhu` | [288, 1.20, −37] | 14.983 × 6.474 × 9.94 | Five chestnut bays, framed screens, divided rails, propped shutters and a long grey ridge |

## Palace separation

The central and south gate collision footprints overlap by 0.38 m. Both remain unchanged. The central podium starts at world Z 44.05 m. The gate coping ends at 43.94 m, keeping the seam at 0.11 m with no apparent walkway. Shifting the gate roof locally by −0.43 m and shortening its rear projection keeps the gate and hall eave edges at 43.26 and 43.34 m respectively. The wing and central eaves have a 0.68 m separation in plan. The wing and central podium edges leave 1.19 m between them. The existing pool shore, pedestrian route and garden approach stay in place.

The original central proxy podium also crossed the gate footprint. Its rear wall would meet the old gate roof during fallback. The [proxy builder](../src/worlds/qingming-riverside/handscroll-east.js) now holds the central proxy podium and coping at the same 44.05 m rear line and insets its rear wall assembly by 0.45 m. The front line, pivot, upper roof and colliders are unchanged.

Run this from the repository root after generation.

```powershell
node scripts/architecture/verify-palace-adjacency.mjs .review-output/phase-12b/production/models
```

The [adjacency check](../scripts/architecture/verify-palace-adjacency.mjs) uses r187 to decode nine palace GLBs and expand the three actual instanced proxy groups in world coordinates. At each vertex height it evaluates every intersecting triangle edge, including horizontal edges. Between two consecutive vertex heights each active edge is linear in Y, so the minimum difference of two such Z values occurs at an endpoint. Comparing across all X gives a conservative separation test. A cut at 2.10 m above grade also checks the body footprint. New meshes stay at least 5 mm inside their footprints. The legacy coping has a 20 mm lip with 0.02 mm allowance for Float32 instance transforms.

The [receipt](evidence/phase-12b/production/adjacency.json) records 1,125 elevations, 27 production pairings and 21 combinations involving proxies. All 48 passed the 1 mm separation threshold. The smallest low-level gap was 0.110 m for production and 0.065 m with fallback. Comparing high parts at the same elevation gave at least 1.0969 m in production and 0.0749 m with fallback. These horizontal distances differ from the projected roof edges above because the overhangs are at different heights.

## Detail and cost

| Variant | Editable parts 0 / 1 / 2 | Triangles 0 / 1 / 2 | GLB bytes 0 / 1 / 2 |
| --- | ---: | ---: | ---: |
| Central | 715 / 143 / 55 | 12,268 / 2,156 / 804 | 1,693,932 / 483,604 / 322,700 |
| Wing | 388 / 90 / 49 | 7,160 / 1,392 / 700 | 1,101,464 / 397,024 / 311,316 |
| South gate | 329 / 73 / 43 | 5,686 / 1,096 / 604 | 900,856 / 358,076 / 298,104 |
| Songzhu candidate | 508 / 128 / 67 | 7,892 / 1,820 / 924 | 1,178,804 / 440,312 / 334,348 |
| **Total** | **1,940 / 434 / 214** | **33,006 / 6,464 / 3,032** | **4,875,056 / 1,679,016 / 1,266,468** |

The three palace placements together submit 25,114 / 4,644 / 2,108 triangles per full pass. Each retains the five roles `stone_podium`, `warm_wall`, `colored_timber`, `roof_tile` and `corbel_trim`. The candidate retains `stone_plinth`, `wall_infill`, `timber_frame` and `tile_roof`. The middle tier replaces fine lattice with recessed fields and larger rails. The far tier merges stone courses and removes small divisions. The tier count, major columns, eave heights and street setbacks persist.

An in-memory Blender 4.5.17 check found coplanar middle-distance mullion faces and detached simplified shutters during authoring. Shortening the mullion ends, insetting the rails, adjusting the bracket seat and extending the shutter supports resolved these findings. All twelve assemblies passed the repeated rectangular-face overlap and component contact checks. The twelve [editable sources](../blender/worlds/qingming-riverside/landmarks/) and twelve [GLBs](../assets/worlds/qingming-riverside/landmarks/) matched their generated files byte for byte. See [production validation](phase-12b-production-validation.md) for export and traversal evidence.
