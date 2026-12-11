# Phase 10 working boat prototypes

The local t8 rainbow bridge and crew details show a long, curved planked hull with raised ends, two covered areas, packages, diagonal spars and people beside long oars and ropes. The larger t5 silhouette supplies evidence for the tall sailing pose away from the bridge. The t6 painted craft supplies a compact covered profile. The phase models use the visible low rig and the smaller covered silhouette. Their dimensions, underwater form and movement are prototype decisions. [Direct image analysis](research/qingming-riverside/12-direct-artwork-image-analysis.md) · [Water and boat research](research/qingming-riverside/06-water-and-boat-rendering.md)

## Original geometry and motion

| Boat | Geometry | Motion |
| --- | --- | --- |
| Working cargo boat | 13.8 × 3.85 m nominal hull. Seventeen longitudinal stations create the curved sheer and flared section. Separate darker courses suggest timber planking. Two curved fabric roofs, a low angled mast and spar, rigging, packages, railings, three working figures and moving oars make the silhouette readable. | Starts at X −14.6 m and moves at 0.96 m/s. Straight outgoing/return lanes sit at Z ±3.15 m. Bounded oval turns are centered around X ±64 m. Subtle independent bob, stern pitch, roll and oar movement use the chosen scene time. |
| Far-bank covered skiff | 6.3 × 2.12 m nominal hull. Lower freeboard and one canopy, fabric panels, a small package, one crew silhouette and oar distinguish it from the cargo boat. | Holds its moored position at X 27 m and Z −9 m. Light movement keeps the scale readable. Its local contact strokes are small. |

Roof, rope, oar, cargo and people geometry is attached to the hull transform. The onboard crew hold simplified working poses while their oars move. Their hands and shoulders do not use a coupled skeletal stroke. The water shader draws contact and wake marks in the periodic scene time. Freeze, reduced motion and visibility handling use the Qingming clock. No boat acts as a player support surface. The prototype uses no GLBs or external textures. [River and asset source](../src/worlds/qingming-riverside/river-prototype.js)

## Swept envelope and checks

The bridge and boat audit read the same soffit function. The low cargo rig and all modeled attachments fit inside the nominal local envelope of half-length 7.48 m, half-width 2.61 m and top 3.03 m above the reference waterline. Include the bounded bob and tilt in the clearance check. The two straight under-arch legs cover a maximum absolute Z of 6.154 m and maximum top Y of 3.461 m. The conservative arch margin is **0.611 m**. The centerline reaches X ≈ 0 at 15.2 seconds. The skiff stays away from the arch and occupies a separate outer lane.

| Check | Conservative bound | Sampled model bounds |
| --- | ---: | ---: |
| Cargo versus arch soffit | 0.611 m | 1.318 m minimum |
| Cargo versus ±13 m banks | 1.534 m | 4.377 m minimum |
| Cargo versus prototype docks | | 3.582 m minimum |
| Separation from the skiff in the overlapping reach | 0.323 m | 1.586 m minimum |

The diagnostic script evaluated conservative world-space mesh boxes at 2,881 times from 0 through 288 seconds, covering a complete oval. It tested arch clearance whenever the cargo box overlapped the bridge's X range, and included the docks at X 17.4 and −18.9 m where their deck or piles project toward the river. The conservative bound covers roll, pitch and route position continuously in the bridge reach. The sampled figures are additional checks on the particular meshes and animation phases. This remains a geometric test of the prototype. Water depth, historical hull dimensions and the wider world's channel graph remain unresolved. [Bridge geometry](../src/worlds/qingming-riverside/bridge-prototype.js) · [Runtime verification](phase-10-regression-results.md)

At Gate 10, compare the boat near the opening at frozen times 6 and 15.2 seconds. Look for the low canopy outline, an unobstructed arch, visible clearance around the rig and breaking wake strokes on the bank side. Future work can improve oar and figure coupling, contact shadowing and mooring detail after route and scale decisions. [Review evidence](evidence/phase-10/) · [Instructor checklist](phase-10-instructor-review.md)
