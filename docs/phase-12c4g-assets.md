# R5 · Garden and palace assets

The six existing formal models remain in place. The new buildings use original procedural geometry, defined in metres in [garden-architecture.js](../src/worlds/qingming-riverside/garden-architecture.js). Their proportions follow the [painted relationships](phase-12c4g-artwork.md). Names describe shapes or scene roles. No identification of a historic palace or a person's status is implied. Source and placement tables are the editable masters. No external model, image, texture, recorded sound or new dependency was added.

## Architecture

There are **nine roofed structures** counting each freestanding gate, pavilion or hall once, plus **four open gallery runs**. The high tower and its projecting wing count together. Six of the nine are gate or pavilion placements including the wicket, two walk-through portals, the distant finishing portal and two dam pavilions.

| Plate | Count | Geometry and viewing direction |
|---|---:|---|
| 18 | 1 + 1 | Roofed wicket with vertical pales by the last boat and a second, larger garden entrance. Green roof, gold edging, red posts and two screened returns frame the path. |
| 19 | 2 | Paired pavilions at X 413 and 419.7. Open longitudinal axis, paired red railings, tapered roof edges and ridge finials above the new stone walk. |
| 20 | 1 + 1 | The court portal frames a seven-bay lower hall with a narrower five-bay upper level. A 2.31 m platform carries a stone rail and a central flight. Dark screens break the long wall into bays. |
| 20–21 | 4 runs | Two open arcades across the approach flank the first court. Two more run along the lake. Each has five pairs of posts. The gap between posts forms the cross-route. |
| 21 | 1 | Two roofs and a finial over the 6.84 × 5.43 m water plinth. Diamond panels, dark recesses, stone stair and small landing face a masted vessel. |
| 22 | 1 + 1 | A pierced-looking 9.81 m high base under a railed tower and lower wing. A separate portal is raised above stairs beyond the final overlook. |

Additional work includes five entrance wall sections, eight rear boundary sections and two end returns, rail and stair assemblies, lawn, paving joints and a stone quay. Upper balconies, stairs to closed doors and the landing below the walkway are scenery. The public [plan](research/qingming-riverside/phase-12c4g-garden.svg) shows primary masses and tested walking lines. It omits eaves and off-map backgrounds.

## Life and planting

[Layout](../src/worlds/qingming-riverside/garden-layout.js) · [Landscaping](../src/worlds/qingming-riverside/garden-landscape.js) · [Deer](../src/worlds/qingming-riverside/garden-deer.js)

* **91 people** in eleven groups. Transfer 13, entry 13, deer lawn 6, paired pavilions 2, boats and quay 13, original causeway 7, outer court 11, inner hall 7, connecting gallery 6, high court 6, eastern hall and outlook 7. Scale, age cues, pose and tints vary. Porters and families thin out at the arch. Seated observers and small pairs occupy the galleries. The seven semi-static visitors use the existing staggered head motion. The other 84 have fixed poses. The nine existing local walkers remain dynamic.
* **Ten deer and six distant birds.** Seven fixed deer include a fawn and pale stag. Two deer move their necks to graze and look around. One follows a 2.41 m radius loop over 34 s and rests for 6 s. The distance curve has zero speed at both ends. Alternating hoof contacts, two leg sections and neck angle use five instanced parts for the three moving deer. No animal solver, new AI or avatar collision queries. The rail bounds the entire enclosure. The birds form a fixed group above the trees.
* **Three stationary boats** supplement the existing craft. A covered passenger boat, a parasol skiff and a rigged vessel relate to different shores. Two additional shade parasols, two rope coils, one basket and a hoop group distinguish waiting and handling work from leisure.
* **62 landscape placements** include 15 flowering trees, 12 pines, six willows, 15 low shrubs, 12 clusters of angled stone and two patches of reeds. Lawn detail includes 55 tufts. One former generic tree beyond the end rail shifts from (497,26) to (498,39) to clear the new sightline. The backdrop behind the two courts moves out to Z 106 in the last two terrain strips.

## Resource ownership

[Garden assembly](../src/worlds/qingming-riverside/garden-scene.js) uses the existing village library, vertex colours, shared lit and contact materials. The first three groups attach to the existing threshold cell. The others attach to the garden cell. Compact fixed geometry stays separate by sector. Repeating crowns, trees and rails share instances within each sector. The same asset can have multiple independently culled instance sets. Actor IDs 492–582 follow the 492 earlier regional figures, including the six riders. The separate moving roster contributes the other 117 people.

The garden adds 73 batches including 51 instanced meshes with 123 instance slots, 366,350 expanded triangles before visibility and mirror passes, and 5,779,392 bytes in the library geometry and instance buffers. Instance slots include body parts and props. The full world reuses geometry for earlier poses. An isolated library in the unit test therefore has a different geometry count. [Measured graph counts](phase-12c4g-performance.md) include the four new ground patches. No new material or texture is needed for the models.

Only heads and five deer batches can update. The shared environment time stops on pause. Culling uses existing visibility cells, frusta and a conservative deer motion sphere. Pool reflections must see the same bank from both sides, so the new walk does not apply a blanket far-bank exclusion. The original renderer still limits reflection to Water B. Temporary stamps are disposed after assembly. Final geometry, material and instance buffers are released by the shared library on world teardown.
