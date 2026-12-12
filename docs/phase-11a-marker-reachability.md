# Phase 11A marker reachability

Qingming practice sites store a support ID and horizontal position in world code. Site creation takes the floor elevation from that support and checks that the player can stand there with body and edge clearance. The floating arrow and question label use that floor elevation. A future ground ornament can sample the same identified support at each vertex of its footprint. [World-owned sites](../src/worlds/qingming-riverside/walking-markers.js)

| Question | Support | X, Z (m) |
| --- | --- | --- |
| Q01 | Near west quay | −19.4, 18.5 |
| Q02 | Near approach ramp | 0, 17 |
| Q03 | Bridge crown | 0, 0 |
| Q04 | Far-bank street | 0, −24 |
| Q05 | Far-bank street | 0, −29 |

The two far-bank sites are 5 m apart. In the initial 4 m layout the two-metre approach point for Q05 also lay two metres from Q04, so the nearest-ID rule correctly returned Q04. The revised spacing gives both sites a distinct approach.

The shared display ranks available anchors by horizontal distance within the existing 2.65 m range. Exact ties use the ascending question ID. In Qingming the layered solver probes a straight path from the current player support to the anchor using the movement collision and transition checks. The path must reach the anchor's specific support. A disconnected layer fails even at the same X/Z coordinates. A nearby connected anchor can qualify across a clear seam. A rail, wall, gap or low obstruction can block the direct path. The probe leaves the player's active support and position intact. A blocked anchor can still be approached by walking around the obstruction. [Support architecture](phase-11a-walking-surface-architecture.md) · [Shared display](../src/education/marker-display.js)

Practice supplies the active question IDs to the world display. A four-question unit leaves Q05 inactive. The existing painting-view, learning-mode and Clean View rules control visibility and interaction. The shared display uses its existing single-surface reachability in Starry Night, alongside the six-petal ground ornament. The public assignment schemas, answer flow and Form eligibility continue through the shared learning controller. The Qingming positions and arrow style are temporary. The Auspicious Clouds and Ruyi ground ornament remains a later visual review. [Learning contract](phase-6-assignment-compatibility.md) · [Qingming marker research](research/qingming-riverside/09-education-and-marker-design.md)

The stacked-support fixture checks coincident arrows on either level, a reachable anchor across the ramp seam, and a wall that blocks an otherwise nearby anchor. Integrated tests sample each practice site's floor and approach it within the unchanged interaction range. Browser regression uses synthetic learning units to exercise the deck and far bank. [Marker tests](../tests/phase-11a-markers.test.mjs) · [Regression evidence](phase-11a-regression-results.md)
