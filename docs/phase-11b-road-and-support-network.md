# Phase 11B road and support network

The runtime layout uses the Phase 11A sheet solver with 36 labelled patches and 41 bidirectional seams. Rectangular land patches meet on X or Z edges. The main route at Z ±24 m uses unobstructed approaches around the accepted market and explicit portals at the crossings. Shared edge detection only produces portals for overlapping apertures between appropriately linked surfaces. The reinforced bridge ramps, decks, docks, pool causeway and terrace have explicit allowed neighbors. A side contact with an abutment or raised platform does not open a route. [Graph and routes](evidence/phase-11b/road-network.json) · [Layout source](../src/worlds/qingming-riverside/handscroll-layout.js)

| Site | Supported connection |
| --- | --- |
| R1 irrigation ditch | Rural bank → 6 m timber crossing → near bank |
| R2b Rainbow Bridge | Near bank → near ramp → stone deck → far ramp → far bank |
| R3 pre-gate ditch and city gate | Far bank → short crossing → city bank. The wall collider has an actual clear opening and an overhead span. |
| R4 timber bridge | City bank → far timber ramp → flat timber deck → near timber ramp → near bank |
| R4 later crossing | Near bank → stone foot crossing → garden bank |
| R5 outlook and pool | Garden bank → 9 m east ramp → terrace. Separate garden bank → causeway → pool island. |

At T-junctions each aperture uses its own player-radius inset. The rule keeps the player on the chosen landing and produces small conservative pockets around the meeting points. The Phase 11A radius 0.32 m, eye 1.66 m, standing clearance 1.80 m, 0.42 maximum grade and substeps of at most 0.10 m still apply. Ground is never selected by comparing heights of overlapping surfaces. The global obstacle inputs are bucketed in the original local collision grids.

The primary route is traversable in both directions through the actual colliders. The city side loop is 121 m, compared with 89 m along the main street between its junctions. The western fields, theater loop, short docks and pool island also have measured branches. The river and pool have no walking surface away from named crossings and docks. The outer playable edges at X −261/490 and Z −51/+51 or +70 near the garden are prototype boundaries. [Traversal rings and collision checks](phase-11b-world-scale-and-traversal.md)

Q01 stays on the near Rainbow Bridge quay. Q02 moves to the rural lane, Q03 to the city street, Q04 to the wooden bridge's near-bank approach area and Q05 to Jinming Pool's raised outlook. Q05 appears in five-question units. Whether four-question practice should also lead students to the final garden remains a Phase 14 placement decision. [Question coordinates](evidence/phase-11b/temporary-question-anchors.json)
