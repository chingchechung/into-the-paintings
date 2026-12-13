# Phase 12B.1 · City gate, tower and detachable wall

Group B studies the R3 passage at player height and the stacked tower silhouette above it. The [gate and wall generator](../blender/worlds/qingming-riverside/scripts/landmark_city.py) produces two separately editable assemblies. Both use the [common building kit](phase-12b-shared-architecture-kit.md). The [ordinary city](../src/worlds/qingming-riverside/handscroll-city.js) retains its own crossing, gate, colliders and flank geometry.

## Artwork and reconstruction limits

The source is the National Palace Museum's [1736 Qing Court handscroll](https://digitalarchive.npm.gov.tw/Collection/Detail/3782?dep=P). The project owner's local `derived-images.json` identifies the following crops, inspected on 2026-12-13 (Asia/Taipei). [Image collection and rights](research/qingming-riverside/12-direct-artwork-image-analysis.md) · [Urban architecture study](research/qingming-riverside/05-architecture-and-materials.md)

| Image or indexed detail | Visible cue | Interpretation in the study |
| --- | --- | --- |
| `img3_11.jpg` · `tile-11-wall-tower-and-through-route`, `tile-11-portal-masonry-and-stonework` | Pale courses at street level, shallow horizontal joints above, repeated battlements, concentric arched stonework and a recessed studded leaf. | Three footing courses, 24 thinner wall courses, three rings, two stationary open leaves with octagonal studs and a pale lining at the base of the tunnel. |
| `tile-11-tower-eaves-and-columns`, `tile-11-roof-timber-and-city-stone` | Buff walls, warm framing, blue-green horizontal beams, an upper balcony, three eave lines and a warm triangular cheek under the high ridge. | Two timber storeys, three tiers of swept roof edges, a framed cheek without inscriptions, lattice screens and short projecting corbels. |
| `img3_12.jpg` · `tile-12-street-compound-and-shopfronts`, `img3_13.jpg` · preview of `tile-13-courtyard-and-upper-roofs` | Individual shop frames, courtyard roofs, decorated entrances and a domed silhouette distinguish neighboring buildings. | Restrict the tower's strongest painted colors to beams and modest rail details. Keep formal gateway decoration and the dome separate. |

The hidden vault, two-sided symmetry, screen patterns, joint spacing, bracket construction, cap shapes and precise colors are authored. The city geometry supplies all metric distances. The picture provides no surveyed plan of this tunnel. All overlays and maps come from the project's geometric and seeded material functions. No source-image pixels enter the assets.

## Placement and clearance

| Sample · stable asset | World pivot (m) | Yaw | Local X × Y × Z (m) | Editable meshes | Triangles |
| --- | --- | --- | --- | ---: | ---: |
| `gate` · `city-gate-and-tower` | [111, 1.20, −24] | π/2 | 14.50 × 16.80 × 10.36 | 1,428 | 17,484 |
| `wall` · `city-wall-modules` | [111, 1.20, −14.875] | 0 | 7.20 × 8.22 × 3.75 | 281 | 1,452 |

The [engineering brief](asset-specifications/qingming-riverside/city-gate-production-brief.md) allows a 13.10 m tower depth. The sample uses a 10.36 m lower roof to limit cantilever length. The street still runs along world X beneath a 7.20 m barrel. Local +Z faces world +X. The opening follows the [existing 21 stations](../src/worlds/qingming-riverside/handscroll-city.js) with local X = −2.80 cos θ and Y = 2.80 + 2.10 sin θ for θ = 0 … π in steps of π/20. Straight segments connect these points. Spring and crown are 2.80 and 4.90 m above the street.

The 5.60 m masonry opening narrows at the two leaves. Each plank assembly stays at |X| = 2.61–2.79 m, Z = −3.47 to −1.19 m, Y = 0–2.80 m. The stud tips leave 5.22 m between opposing leaves. The radius-aware overhead collider, leaf colliders and side-wall volumes remain independent. The sample supplies no walking surface, upper-level access or movable doors. The existing drainage crossing ends at world X = 99 m, 8.40 m short of the tunnel entrance. [City and crossing engineering](phase-11b-city-gate-and-crossings.md)

The separate wall's −Z face meets the gate at world Z = −16.75 m. A removable footing return and eight headers close the +Z end at −13 m. The 38 m inventory extent includes the gate. Its 14.50 m central zone leaves runs of 3.75 and 19.75 m. The latter is reserved for future production. The gate's plain side joins are intended to abut the flanks.

## Authoring checks and cost

An in-memory Blender 4.5.17 LTS check sampled 201 transverse positions over 121 tunnel sections at 0.1 mm inside the boundaries. The 24,321 upward surface rays agreed with the interpolated profile to within 0.0011 mm. Another 24,442 lateral rays covered both sides at 101 heights. An initial test used a swept radius in Blender's BVH and reported a spurious submillimetre difference. The repeated test used zero-radius rays to measure the actual surfaces. The leaf envelope stayed within the existing collision strips. Small offsets separate the exposed footing return and corner beam faces. The exported mesh checks and gallery views are separate evidence. Production walking and approach tests remain for Gate 12B.2.

- The gate uses `wall_masonry`, `stone_trim`, `tile_roof`, `timber_frame`, `painted_fascia` and `door_timber`. The two 256 px map sets cover mineral and timber surfaces. The tower's three roof assemblies and bargeboards account for 4,252 triangles. Preserve the eave profile while reducing individual rolls and lattice bars at distance.
- The wall uses `wall_masonry`, `stone_footing` and `stone_coping` with a single mineral set. For the long flank, keep the end caps at exposed ends and use continuous coursed surfaces with fine seams in a shared map. Copying every sample brick across the longer run would exceed the flank budget.
- The [inventory](asset-specifications/qingming-riverside/asset-inventory.json) proposes 21,000 / 8,820 / 3,360 triangles for one gate and 3,400 / 1,428 / 544 per flank. The full three placements would therefore have ceilings of 27,800 / 11,676 / 4,448 per pass. The two current samples total 18,936 triangles in nine material batches before any Water B resubmission. These are sample costs and projected limits. No production LODs were created.
