# Phase 12B.2 · Jinming Pool garden landmarks

The instructor accepted [Group C](phase-12b-garden-landmark-samples.md) on 2026-12-13 (Asia/Taipei). The 1736 Qing Court handscroll informs the vermilion gateway, blue-green beams, pale stone and green and ochre roof surfaces. Exact dimensions, joinery and colour values are authored. The [production module](../blender/worlds/qingming-riverside/scripts/production_garden.py) calls the [accepted generator](../blender/worlds/qingming-riverside/scripts/landmark_garden.py) with the shared detail kit for the near and middle levels. Separate distant assemblies retain all four post centres per structure.

## Placement and access

| Variant | World pivot | Yaw | Local width × height × depth (m) | Main width × headroom (m) |
| --- | --- | ---: | --- | --- |
| `gateway` | [386, 1.20, 24] | π/2 | 14 × 6.72 × 4 | 5.26 × 4.44 |
| `island` | [439, 1.20, 47.1] | 0 | 6.84 × 4.22 × 6.05 | 4.356 × 2.855 |
| `outlook` | [480, 2.80, 24.7] | 0 | 11.24 × 7.10 × 9.25 | 7.788 × 3.655 |

The gateway keeps four vermilion posts, eight raking braces and five grey roof volumes. The principal and wing ridges receive short end sleeves at LOD0. The inscription panel stays blank. The island shelter keeps its single green canopy and capped ochre crest. The larger outlook retains a green upper hip, an ochre lower skirt and its own drum and finial. Its 5.736 m clear side bay admits the approach to Q05 at world (483, 24). The island side bay is 3.368 m wide. The [existing scene](../src/worlds/qingming-riverside/handscroll-east.js) retains the platform, causeway, terrace parapets and their collisions independently of the roof assemblies.

## Detail and export cost

| Variant | Editable parts 0 / 1 / 2 | Triangles 0 / 1 / 2 | GLB bytes 0 / 1 / 2 |
| --- | ---: | ---: | ---: |
| Gateway | 293 / 150 / 83 | 7,684 / 2,516 / 1,148 | 1,212,388 / 536,784 / 367,052 |
| Island | 143 / 79 / 27 | 3,200 / 1,264 / 396 | 617,652 / 374,292 / 273,400 |
| Outlook | 267 / 127 / 37 | 6,060 / 1,964 / 540 | 977,856 / 459,556 / 291,496 |

The gateway uses `vermilion_timber`, `painted_fascia`, `stone_plinth` and `tile_roof`. The pavilions use `painted_timber`, `stone_plinth`, `roof_tile_green` and `roof_tile_gold`. Each GLB batches by its four roles. The middle level simplifies the swept slopes, rolls, post sections and bracket blocks. The distant level also merges plinth courses and removes fine rafters and secondary mullions. The three structures together cost 16,944 / 5,744 / 2,084 triangles per fully visible pass before reflections.

An in-memory Blender 4.5.17 authoring check used a 101 × 101 vertical ray grid in each main bay at all three levels. No overhead surface occupied the reserved clearance and the lowest centreline member matched the protected datum within 0.01 mm. The [asset checker](../scripts/architecture/verify-qingming-asset.mjs) also decoded all nine exports against the inventory. See [production validation](phase-12b-production-validation.md) for full GLB clearance and traversal checks.
