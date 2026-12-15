# R2a · Shared people, freight and moorings

All new shapes are original procedural Three.js geometry in [the Qingming world](../src/worlds/qingming-riverside/). The [source windows](phase-12c4c-artwork.md) inform the silhouettes. No new models were downloaded, no museum pixels were mapped onto meshes and no GLB, texture, font or dependency was added. Metric, Y up, increasing X toward Rainbow Bridge. Facilities and dress are interpretive.

## Authored groups

The [ledger](../src/worlds/qingming-riverside/riverside-layout.js) specifies actor identities, facing, pose, width, colors and deck levels. Roles below describe the story. Spatial batches follow the positions, so a role may appear in another batch.

| Activity | Semi-static | Static | Prop placements | Player cue |
| --- | ---: | ---: | ---: | --- |
| Stores | 2 | 3 | 17 | Light shade, waiting load, wheel and round tie |
| Landing | 2 | 8 | 11 | Paired handoff, rope and covered seat |
| Towpath | 0 | 8 | 3 | Six figures bending toward the line, observer and crew |
| Raft and water edge | 2 | 6 | 6 | Two seats and a third figure on logs, jar group and shore exchange |
| Work and rest | 2 | 3 | 9 | Tool bench, paired table, drying and pen |
| Twin masts | 0 | 6 | 5 | Three crew, porter, carrier and pusher |
| Shop ends | 2 | 4 | 7 | Trader, customer, displayed goods and spaced bearers |
| **Total** | **10** | **38** | **58** | 16 actor looks and 23 prop keys |

- `village-actors.js` uses the R1 instance recipe. Poses include staggered footing, a pitched torso for hauling or pushing, hands on a carried load, a hanging pair and seated variants. Positions and body matrices stay fixed. Only the ten moving heads have a 7 Hz staggered yaw and pitch schedule while their cell is visible. No pathfinding, billboard rotation, actor-level LOD or per-person movement solver. The debug ID range follows R1, with a shared body and head identity for the depth test.
- `village-craft.js` adds rigid subassembly transforms before normal generation. `village-props.js` exposes the existing basket and vessel recipes. `quay-goods.js` supplies a short library of used combinations. The skewed stacks use different orientations, heights, scales and tints. Items without their own width sit on a skid, an old crate or a boat. The item total excludes subparts such as table contents and fittings assembled directly onto a vessel.
- `river-moorings.js` fits the three retained hulls at (−124, 8.1), (−138, −8.8) and (−92, 0). It adds fittings for a fourth stationary hull at (−82, 8.6). A separate lashed raft centers at (−102.53, 9.34). Fixed plank tops at Y 0.64 support the visual crew on the hulls. The raft has its own log and board elevations. A line from the bow to the timber frame carries a suspended basket over the water. The long opposite-bank line reaches the smaller craft. The existing moving boats retain their full turn.

## Batching, cost and ownership

`handscroll-west.js` creates a single village library. R1 still owns disposal, including shared geometries, instance buffers and both materials. R1 records its own totals before R2a is attached. `riverside-scene.js` uses five local groups within the two existing settlement cells. It partitions the two banks separately, combines unique details in local static meshes and instances repeated items and clothing. Mooring fittings, lines and raft have separate bounds. The actor batches have tested bounding sphere radii below 22 m. There is no large all-region instance group.

R2a adds 33 cached geometries, 84 instanced meshes with 143 instances, and 17 other batches, including contact shading. The cache delta is 1,496,732 bytes of typed arrays, with 122,080 triangles if all added batches are drawn once. The original R1 and R2a library together accounts for 80 geometries, 158 batches, 268 instances, 3,405,372 bytes and 241,470 triangles. The [whole-scene counts](phase-12c4c-performance.md) also include the hull from the existing vessel builder. Meshes share the vertex-colored material and transparent contact wash. The dressing needs no additional texture or material slot.

For the Water B mirror, the ray to an object intersects the water plane between the reflected eye and the object. Water ends at |Z| = 13. A new local mesh wholly beyond |Z| = 14.5 and the eye beyond 15 on that same bank cannot reflect onto the channel. The extra margin accommodates small sampling disturbances. Only those meshes receive an opt-in bank tag. The cell manager changes reflection layer 2 when the bank or ordinary reflection range changes. Mixed groups, nearby decks and offshore fittings remain eligible. Layer 0, the Low render and all old meshes keep their usual policies. No assets reload on crossing these thresholds.

## Contact and inspection

The road, its two shoulders, actor track, dock rails, shore and navigation surface are retained. The 36 figures at ground/deck Y 1.2 carry simple fixed bodies. Porters use elongated oriented boxes. Other ground figures use circles. The remaining figures are covered by the shelter or confined to non-walkable water. The 48 independent prop footprints cover solid work areas. Small details, low foliage, ropes, table stock and upper loads inherit protection or remain decorative. No new water support, ramp or navigable land was added.

[Tests](../tests/phase-12c4c.test.mjs) check authored solids, both directions across the lane and dock, registration, the moving boat envelope, shared material and geometry, static matrices, disposal and mirror eligibility. These checks bound the physical footprints. Fabrics, thin handles, animated heads and contact with the existing walking population still need inspection in motion.
