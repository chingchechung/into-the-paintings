# Production detail and distance selection

The [registry](../src/worlds/qingming-riverside/landmark-registry.js) ties 11 placements to 7 families. Every placement has its own LOD0, LOD1 and LOD2 mesh and editable source. This keeps the two wall lengths, separate pavilion column grids and three distinct palace footprints explicit. The [inventory](asset-specifications/qingming-riverside/asset-inventory.json) records production costs separately from the working ceilings. Each file uses one render batch per material role.

| Level | Models | Editable components | Batches | Triangles | GLB bytes |
| --- | ---: | ---: | ---: | ---: | ---: |
| 0 | 11 | 6,319 | 47 | 79,914 | 12,063,576 |
| 1 | 11 | 2,061 | 47 | 25,680 | 5,374,364 |
| 2 | 11 | 798 | 47 | 10,020 | 3,497,908 |

The [common kit](../blender/worlds/qingming-riverside/scripts/landmark_kit.py) now accepts roof subdivision and ridge roll settings. The historical default still builds the same eight GLBs. The [production entry point](../blender/worlds/qingming-riverside/scripts/landmark_production.py) reduces roof steps/edge intervals from 4/8 to 2/4 to 1/2, drops rolls beyond the near level, and reduces post facets, brackets and lattice. The four production modules retain the critical decks, openings, posts and roof lines by construction. No mesh decimator is involved.

## Horizontal distance from the placement pivot in metres

| Placement | Enter 0 | Leave 0 | Return from 2 below | Enter 2 |
| --- | ---: | ---: | ---: | ---: |
| timber | 36 | 44 | 80 | 94 |
| gate | 32 | 40 | 74 | 86 |
| wall | 20 | 25 | 47 | 56 |
| north | 27 | 33 | 63 | 75 |
| gateway | 26 | 32 | 58 | 68 |
| island | 17 | 22 | 40 | 48 |
| outlook | 23 | 29 | 54 | 63 |
| palace | 30 | 37 | 67 | 79 |
| wing, south | 20 | 26 | 49 | 58 |
| songzhu | 26 | 33 | 60 | 70 |

A new placement starts at 1 in the ambiguous bands. On departure it stays at 0 through the leave distance, and on return stays at 2 down to the middle threshold. The 42 m deck and both landings fit inside the near level. Wider roof groups and the long wall keep their middle shape longer than the small pavilions and short flank. Both passes use the same model, including in reflections. The policy leaves Rainbow Bridge independent.

At C2 the 16.8 m gate is about 142 m away. At 50° vertical FOV and 1080 px the height projects to roughly 137 px before off-axis effects and fog. LOD2 keeps the portal, merlons and three roof lines. All three distant city pieces together use 2,960 triangles per complete pass versus 21,324 at LOD0. The [captures](evidence/phase-12b/production/README.md) show forced levels at identical close poses, plus the automatic approach and retreat at world X 87, 64, 19, 48 and 85. The thresholds are working choices. Review popping at walking height and compare the [actual full-world draws](phase-12b-production-performance.md).
