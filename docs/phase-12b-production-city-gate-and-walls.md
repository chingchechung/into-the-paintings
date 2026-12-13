# Phase 12B.2 · City gate, tower and both flanks

The [production module](../blender/worlds/qingming-riverside/scripts/production_city.py) retains the [approved Group B reading of tiles 11–13](phase-12b-city-gate-and-wall-samples.md), the layered dark grey-green roofs, warm timber and cool painted bands. The physical dimensions come from the [R3 construction and collision data](../src/worlds/qingming-riverside/handscroll-city.js) and [portal brief](asset-specifications/qingming-riverside/city-gate-production-brief.md). The tower framing, hidden vault, ceramic ridge terminals, door fixings and course spacing remain authored interpretations. All textures use original procedural maps.

## Placement and cost

The [registry](../src/worlds/qingming-riverside/landmark-registry.js) applies one placement at unit scale. The gate has yaw π/2 and local +Z toward world +X. Both flanks use yaw zero. Each row represents three self-contained GLBs named `<id>-lod0.glb` through `<id>-lod2.glb`.

| ID | Pivot (m) | Local X × Y × Z (m) | World Z range (m) | LOD0 / 1 / 2 triangles | Slots |
| --- | --- | --- | --- | ---: | ---: |
| `north` | [111, 1.2, −41.125] | 7.2 × 8.22 × 19.75 | −51 to −31.25 | 2,972 / 868 / 302 | 3 |
| `gate` | [111, 1.2, −24] | 14.5 × 16.8 × 10.36 | −31.25 to −16.75 | 17,508 / 7,452 / 2,548 | 6 |
| `wall` | [111, 1.2, −14.875] | 7.2 × 8.22 × 3.75 | −16.75 to −13 | 844 / 484 / 110 | 3 |
| **Combined** | | | **38 m** | **21,324 / 8,804 / 2,960** | **12** |

These are geometry totals for one complete pass. Frustum visibility, independent LODs and reflection eligibility determine actual submissions. The all-distant combination saves 18,364 triangles per full pass relative to the three near variants.

## Geometry decisions

- The gate uses the [approved near construction](../blender/worlds/qingming-riverside/scripts/landmark_city.py) with two small ridge end plates. The middle level preserves three arch rings, the studded doors and repeated masonry courses. The far level keeps one relief ring, continuous wood leaves, simplified stud tips, a reduced balcony railing, two framed storeys, three swept roof lines and battlements. The first distant trial omitted the balcony posts. Ten supports now connect the rails and sills.
- The flanks share the same runner with opposite free ends. Exposed footing and header courses wrap around the ends. Continuous members omit their buried end face at the gate joint. A dark backing supports each elevation, with three footing rows and 24 shallow courses aligned with the piers. The near faces use staggered 0.95 m brick and 1.65 m footing pitches, one bevel per course and metric mineral UVs. The middle level retains the horizontal joints. The far level retains the pale footing, coping, parapet and ten or two capped merlons on each face. This avoids multiplying the short study's solid block construction along the 19.75 m flank.
- The existing street floor, opened-leaf strips, vault, side walls and drainage crossing stay independent of render readiness. The entrance starts at world X 107.40 m, 8.40 m beyond the crossing. There is no tower or wall-top access.

## Authoring and exported geometry checks

On 2026-12-13 (Asia/Taipei), Blender 4.5.17 and a separate Three.js r187 export probe checked the gate in all three levels. At each of 61 equally spaced depths from 0.1 mm inside one end of the 7.2 m barrel to 0.1 mm inside the other, ten midpoint samples per linear segment checked all 20 segments. The 12,200 upward GLB rays per level differed by less than 0.001 mm from the interpolated arch with 2.8 m spring and 4.9 m crown. The independent authoring probe measured under 0.002 mm. At the same stations, 81 height samples on both sides gave 9,882 lateral rays per level. The masonry gap is 5.60 m. A further 48 rays aimed at the actual stud centres found both rows of tips at |X| = 2.61 m within 0.01 mm, preserving the 5.22 m minimum gap.

All nine GLBs decoded in r187 and passed Khronos with zero errors and warnings. The transformed gate and flanks shared both end stations within 0.001 mm across all pairwise level combinations. This checks model placement independently of actual controller traversal. [Production validation](phase-12b-production-validation.md)
