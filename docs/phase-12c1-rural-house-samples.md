# H1 rural dwellings and field store

Phase 12C.1 review sample · 2026-12-13 (Asia/Taipei) · Instructor review pending

The [H1 generator](../blender/worlds/qingming-riverside/scripts/modular_house.py) makes three closed exteriors. The farmhouse tests one of the five `rural-houses` placements. The two derivatives test whether the same construction fits a mixed riverside street. Those hosts retain their `riverside-shop-modules` inventory classification. The ordinary site keeps all its proxies.

## Reading the handscroll

The [Phase 8.1 artwork analysis](research/qingming-riverside/12-direct-artwork-image-analysis.md) identifies the 1736 Qing Court version. I checked the three originals against the local inventory in `research-data/qingming-riverside/npm-original/` and reviewed the corresponding overviews and crops under `image-analysis/`. These are local research references only.

| Original and crop | Visible cue | Design choice |
|---|---|---|
| `img3_1.jpg` · `rural/tile-01-fields-and-road.png` | A low and broad shelter roof over slender supports at the fields | Give the store a long, plain roof and two generous work bays. Keep its leaves shut for the existing exterior-only route. |
| `img3_2.jpg` · `vegetation/tile-02-orchard-and-planting.png` | Planting partly obscures the small light structure. Individual joints are difficult to read. | Use a shallow cottage with a short ridge that still reads at a distance among trees. |
| `img3_4.jpg` · `rural/tile-04-temple-stage.png` | Pale gable ends in the distance, a bowed roof with repeated dark courses nearby and a strong rhythm of timber uprights | Carry the tile rhythm and simple frame into the farmhouse. Leave the festive theater detailing on the theater. |

The bay counts, roof curves, threshold dimensions, shutters and hues are authored interpretations. [Songzhu Hall](phase-12b-production-palace-and-songzhu.md) supplies the precedent for natural wood, gray tile, framed lights and a low stone base. All color and surface detail comes from the project palette and [procedural mineral and timber maps](../blender/worlds/qingming-riverside/scripts/landmark_materials.py). No museum pixels enter any model or texture.

## Placement and variation

The [western layout](../src/worlds/qingming-riverside/handscroll-west.js) and [inventory](asset-specifications/qingming-riverside/asset-inventory.json) supply the metric ground centers and limits. Dimensions below are local X × Y × Z in metres, including eaves. Measured values use the maximum extents across the three generated levels. Width and depth are rounded to the nearest millimetre.

| Placement · pivot | Allowed envelope | Generated span | Frontage |
|---|---|---|---|
| R1 `stage-village-farmhouse` · (−190.3, 1.20, 45) | 9.70 × 4.57 × 7.74 | 9.680 × 4.570 × 7.721 | Three bays, centered door, one shuttered light, paired knees, swept gables with exposed bargeboards |
| R2a `west-river-dwelling` · (−86.4, 1.20, 36) | 9.50 × 4.5105 × 6.64 | 9.390 × 4.5105 × 6.482 | Three bays, end door, two adjacent lights, hipped returns with 55 mm corner lift |
| R2a `west-storage-wing` · (−137, 1.20, 35.4) | 9.90 × 4.689 × 7.54 | 9.880 × 4.689 × 7.518 | Two bays, broad paired leaves, small raised light, shallow gable and darker frame |

All three sit on the ground plane at local Y = 0. A half turn directs the modeled +Z front toward decreasing world Z, facing `theater-loop` in R1 and `settlement-road` in R2a. This leaves the original rectangular solids at yaw 0. Preflight checked every authored vertex up to 2.1 m against the existing body footprint, including the 230 mm high stone step. The full-precision cottage height is 4.5105 m. The projecting eaves and ties stay above that walking band. The closed door, dark window backing, barred side lights and rear vents give each side a finished exterior without implying a new route.

The [shared kit](../blender/worlds/qingming-riverside/scripts/modular_buildings.py) builds the door, window and threshold at their own dimensions. Door height stays at 2.03 m. The opening width changes from 1.48 m for the dwellings to 2.04 m for the store. Roof sections follow local span and rise. Gable tile rolls repeat at approximately 320 mm centers. The placement seed adjusts vertex tones within `timber_frame`, `lime_wall` and `roof_tile`. The skirt, post feet and sill step share `stone_threshold`.

## Geometry checks

Blender 4.5.17 LTS preflight checked bounds, four material roles, height and face area for all nine combinations. Reading the exported GLB index counts for every placed mesh node, including repeated screen stiles, gave the same triangle totals as the authoring pass.

| Triangles per placement | LOD0 | LOD1 | LOD2 |
|---|---:|---:|---:|
| Farmhouse | 2,780 | 752 | 284 |
| Compact cottage | 2,466 | 776 | 264 |
| Field store | 2,442 | 608 | 248 |
| Candidate ceiling | 3,500 | 1,470 | 560 |

At walking distance inspect the raised courses, rafter ends, door studs, stone feet and lattice shadows. LOD1 keeps the main frame, side openings and simplified window divisions while dropping tile rolls, shutter leaves, small braces and rear grille bars. LOD2 keeps the roof, ridge, principal posts, wall color, stone base and solid front openings. Check the gable width and hip transition from the road as well as the rear silhouette when comparing levels. Visual acceptance belongs to the instructor.
