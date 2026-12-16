# R4 asset and placement register

[Artwork interpretation](phase-12c4f-artwork.md) · [Measured plan](research/qingming-riverside/phase-12c4f-waterfront.svg) · [Verification](phase-12c4f-results.md)

## Construction and sightlines

The source models are original, editable Three.js mesh recipes in [waterfront-buildings.js](../src/worlds/qingming-riverside/waterfront-buildings.js) and [waterfront-craft.js](../src/worlds/qingming-riverside/waterfront-craft.js). Each uses metres, +Y up, +Z local front and a ground or water origin. The [layout](../src/worlds/qingming-riverside/waterfront-layout.js) supplies absolute XZ, orientation and support overrides. No external imagery, imported models, new texture files, dependencies or changes to earlier GLBs. The hanging landscapes, branch motifs and red seals are drawn in geometry.

| Tile | New design · placements | Center X,Z in m | Form and player view |
|---|---|---|---|
| 15 | Picture gable ×1 | 302.64, −35 | 5.36 × 4.20 m body, exposed ridge at 5.14 m. Five mounted works step down toward screened returns. Rolled sheets lie at the viewers' feet. |
| 15 | Curio display ×1 | 308.56, −35.104 | 4.98 × 4.37 m, high gable, star grille across a real opening, slatted awning, stacks and turned vessels. See both fronts from the street. |
| 16 | Round window room ×1 | 332.113, 15.274 | 4.72 × 3.43 m, 2.36 m clear diameter. From the bridge see through a plaster reveal to a seated figure, side table and inner screens. Lattice on the return faces the approach. |
| 16–17 | Waterside galleries ×2 | 338.851, 14.826 and 342.458, −15.035 | Six front posts, five bays, crossed rails, paired sunshades, screens and a long tiled roof. Opposing views from the span and landing use different occupants. |
| 17 | Dining shelter ×1 | 351.149, 15.113 | 5.07 × 3.24 m, steep mat gable with lighter ribs, open sides, propped front blind and two occupied tables. From the street the open end frames the river. |

Five designs give six fixed buildings outside the existing building selector. No distance variants. Seven earlier ordinary buildings and the Songzhu candidate retain their original identities and materials. None of these historical uses is established by the new geometry. Neither the hall nor the bridge has been replaced.

## Full inventory

The runtime register counts **67 placements across 27 keys**, including the six buildings above. Components attached to a model (paintings, merchandise on a table, baskets on a camel, pots on deck) belong to that model.

* 3 descended stairs, 4 masonry apron runs. Dry land ends at Z ±13. These occupied steps lead below that edge for viewing only. The existing dock remains accessible at X 300.
* 1 passenger boat at (331.66, 8.124) and 1 freight boat at (357.027, 8.499). Both share a 9.68 m raised-end planked hull. One has red railings and five occupants. The other has a covered load with containers, parcels, a coil and three occupants. Both remain moored.
* 2 loaded two-humped camels, 1 suspended lift net, 15 broadleaf trees and 9 bamboo clumps.
* 25 shared goods and fittings from [quay-goods.js](../src/worlds/qingming-riverside/quay-goods.js) and its dependencies. Three tables, two baskets, three coils, two hooped sets, one produce load, three carts, two workbenches, one bound load, three bundles of reeds, one jar, one drying frame, one trader's counter, one barrel cluster and one set of rolls.

## Population and cost

| Area | Figures | Scene batches |
|---|---:|---:|
| Caravan / pictures / gathering | 8 / 8 / 18 | 5 / 6 / 5 |
| Net / deck / dock | 6 / 18 / 8 | 4 / 4 / 5 |
| Window / passenger boat / shutters | 8 / 5 / 6 | 5 / 2 / 5 |
| Opposite bank / dining / freight / yard | 9 / 11 / 3 / 6 | 5 / 5 / 2 / 5 |
| Added | 114 | 58 |

The 16 original R4 walkers keep their two tracks. A fixed porter and cart silhouette reads from each end of the crossing. The crowd is concentrated at the gables and small gathering, with room for the player to pass between bridge groups. Only six observers and customers turn their heads. Their existing staggered 7 Hz instance updates stop with the cell hidden. The accepted environment clock controls motion. No per-person path queries or fixed-batch rebuilds.

[Assembly](../src/worlds/qingming-riverside/waterfront-scene.js) uses 13 groups in the existing working waterfront cell. Pose templates are stamped into packed, vertex-coloured sector meshes and released. Repeated trees, bamboo, camels and selected heads use 32 instances in 22 instanced meshes. The working scene adds 39 unique geometries, 4,193,016 buffer bytes and 240,094 instance-weighted triangles before culling. The isolated test library needs one additional geometry already shared in the full scene. Two existing materials serve solids and contacts. Neither the triangle total nor the 58 batches equal a full frame with reflections. See [pass costs](phase-12c4f-performance.md).

Collision uses dry oriented footprints for bodies, loads, posts and enclosed spaces. Explicit water, tread and interior placements sit beyond walkable support or within an existing blocker. Outer dimensions in the drawing describe blocking footprints, with vegetation and figures shown symbolically. `node scripts/handscroll/waterfront-plan.mjs` regenerates the drawing.
