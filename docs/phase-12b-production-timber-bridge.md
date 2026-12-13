# Phase 12B.2 · Working waterfront timber bridge

The instructor accepted [Group A](phase-12b-timber-bridge-samples.md) on 2026-12-13 (Asia/Taipei). Tile 15 of the 1736 Qing Court handscroll provides the level middle, sloped landings, rail lines and braced supports. Joint details and concealed footings are project interpretations. The [production generator](../blender/worlds/qingming-riverside/scripts/production_timber.py) extends the approved [timber study](../blender/worlds/qingming-riverside/scripts/landmark_timber.py) to both banks. Original museum images remain local research material.

## Model and placement

The `timber` variant of `large-wooden-bridge` uses one placement at [320, 1.20, 0], yaw 0, with local +Z toward the near bank. The [walking profile](../src/worlds/qingming-riverside/handscroll-layout.js) supplies both ends and both changes of grade. The 9 m × 42 m bridge has two 8 m ramps at grade 0.3375 and a 26 m central run at world Y 3.90 m. The 0.26 m assembly places the soffit at Y 3.64 m through the unobstructed central 14 m bay.

Each bank has bents at |Z| 9.8, 15 and 18.3 m. Header blocks, foot collars, transverse knees and rail ties now continue on the far side. Three horizontal rail lines and the 17 post stations per side remain at every level. Their inward extent is |local X| 4.275 m at the caps, matching the accepted rail strip. The 0.32 m player radius and 0.10 m maximum movement substep remain unchanged. The brief records a measured right stop of X 323.90 m. With a rail at 324.275 m, valid last steps fall between 323.855 and 323.955 m. Chrome stopped at 323.91970 m and Edge at 323.92008 m, both rejecting the next movement. The [control comparison](evidence/phase-12b/production/geometry.json) confirms the footprint did not move. The wider river and dock clearances are independent of loaded detail. The bridge begins at world X 315.5, at least 13.5 m from the dock's eastern edge at X 302. Both moored craft remain farther west. No new moving boat route is defined.

## Construction and cost

The darker chestnut frame and rails, light decking and stone shoes use the four established roles `frame_timber`, `rail_timber`, `deck_planks` and `stone_footing`. All variants use the original metric grain and mineral maps.

| Level | Geometry | Editable parts | Triangles / ceiling | GLB bytes |
| --- | --- | ---: | ---: | ---: |
| 0 | 126 planks, flush dark joints 8 mm wide, coursed revetments, collars and braces | 720 | 8,640 / 19,000 | 1,254,636 |
| 1 | Plank colour variation, continuous rail lengths between breaks and single facing panels | 389 | 4,668 / 7,980 | 778,200 |
| 2 | Three deck runs following the exact pitch changes, simplified piles, caps and shoes | 162 | 1,944 / 3,040 | 456,276 |

A Blender 4.5.17 authoring probe sampled 91 transverse lanes × 2,101 stations per level. The largest downward ray difference was under 0.0015 mm with exact triangle intersections. A trial using nonzero BVH epsilon produced spurious misses on narrow seams. The final physical walking surface is unchanged. The [asset checker](../scripts/architecture/verify-qingming-asset.mjs) independently decoded all three exports and checked the nine inventory stations. See [production validation](phase-12b-production-validation.md) for full GLB and passage measurements.
