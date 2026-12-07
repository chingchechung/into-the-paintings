# Phase 2 world layout

This report records the accepted Phase 2.1 layout and measurements before the composition changes. [Phase 3 layout and replacement anchors](phase-3-world-layout.md)

The world shares a single metre-scale scene. +Y is up, +X is right when looking toward the village, and the provisional painting view faces −Z. Player bounds are **300 × 345 m**, from X −150 to +150 and Z −175 to +170. The 340 × 385 m visible ground grid extends beyond that boundary. Its 2.5 m spacing produces a local ground range of **−1.49 to 22.04 m** on the grid, with low village terrain and higher hillsides around the route. The prototype elevation datum is local. [World configuration](../src/world/config.js) · [Terrain source](../src/world/terrain.js)

![Top-down world overview showing the hillside descent, four village streets, building footprints, bounds and a village detail](evidence/phase-2/world-layout.svg)

## Terrain and landmarks

| Point | X (m) | Z (m) | Local ground (m) |
| --- | ---: | ---: | ---: |
| Original Painting View | 0 | 116 | 16.20 |
| Village entry and fork | 0 | −18 | −0.07 |
| West branch end | −22 | −108 | 0.18 |
| East branch end | 22 | −108 | −0.34 |
| Church anchor | 12 | −64 | −0.18 |

The canonical eye is at **17.86 m** with yaw 0, pitch 0.18 rad and a 50° vertical field of view. The nearby cypress, downhill road, church and distant mountains serve as composition and navigation landmarks. The authored layers cover the immediate hillside, low village, drystone walls, cypresses, olives, grassland and the two nearer ridge bands. The far ridge integrates the measured Alpilles profile into an authored form. [Viewpoint definitions](../src/viewpoints.js) · [Geographic method and comparison](phase-2-geographic-data.md)

## Road graph

The descent ends at the village fork. Each branch runs through both intersections and reaches Z −108. The transverse streets connect the branches at Z −49 and −82, between X −22 and +22. The five named routes form a connected graph with eight nodes and nine edges. The gravel surface follows the triangles of the ground mesh at crossings, curves and shoulders.

| Name and measurement direction | Paved width (m) | Horizontal / surface length (m) | Net change (m) | Mean / steepest absolute grade |
| --- | ---: | ---: | ---: | ---: |
| Descent, start to entry | 3.4 | 135.00 / 136.04 | −16.26 | −12.05% / 14.05% |
| Left branch, entry to end | 3.4 | 99.19 / 99.20 | +0.24 | +0.24% / 2.34% |
| Right branch, entry to end | 3.4 | 99.19 / 99.20 | −0.28 | −0.28% / 2.24% |
| First cross street, west to east | 3.2 | 44.00 / 44.00 | +0.16 | +0.35% / 1.86% |
| Second cross street, west to east | 3.2 | 44.00 / 44.00 | −0.14 | −0.31% / 1.17% |

Measurements use the unrounded centre lines and sample the shared ground over intervals of at most 0.25 m. Descent centre-line samples were all level or downhill. The 135 m descent takes about **35.5 seconds** at 3.8 m/s or **23.7 seconds** at 5.7 m/s, excluding steering delays and pauses. Grade, accessible extent, street width and walking feel remain Gate 2 review items. [Road geometry and graph](../src/world/roads.js) · [Machine-readable measurements](evidence/phase-2/world-metrics.json)

## Village and replaceable anchors

The village has 30 houses and one church. Eighteen houses sit along the streets and twelve smaller proxies give the blocks depth. Gables, hips, lean-tos, changing roof heights and orientations, varied facades and warm windows provide silhouette and night-time cues. The church occupies the east side of the central block. Its footprint is 8.8 × 14 m and its spire reaches local Y 18.72 m. The centre retains a clearing around X −7 to +7 and Z −68 to −54. The hillside, approach, clearing and street setbacks leave space for future outdoor educational interaction.

| Candidate | X, Z (m) | Footprint (m) | Yaw (rad) |
| --- | --- | --- | ---: |
| `church` | 12, −64 | 8.8 × 14.0 | −0.035 |
| `west-branch-house` | −30, −41.10 | 8.5 × 7.4 | 1.400 |
| `east-branch-house` | 30.70, −40.60 | 7.5 × 7.9 | −1.480 |
| `first-cross-house` | −12.10, −58.20 | 8.3 × 7.1 | 0.130 |
| `second-cross-house` | −11.90, −90.80 | 8.0 × 6.8 | −0.120 |

Each anchor is a ground-centred metric placement with yaw about +Y, local +Z facing the front and dimensions stored independently of the mesh. The instructor approved these five detailed-building candidates during Phase 2.1. Their current coordinates are part of the provisional layout. After the modeling phase is authorized, a replacement GLB can use the same transform, with its ground pivot and collision footprint checked against the site. The other 26 houses will retain simplified Three.js geometry and receive reusable surface materials in a later phase. [Village definitions and placement](../src/world/village.js) · [Approved architecture direction](../Plan.md#51-selective-blender-modeling)

Recreate the map and metrics with `node scripts/world-layout.mjs` after installing dependencies. The generator reads the same terrain grid, roads and footprint data as the prototype. [Generator](../scripts/world-layout.mjs)
