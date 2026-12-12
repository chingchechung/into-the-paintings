# Phase 11C spatial refinement

The instructor accepted the six-region Qingming world and all 14 Gate 11B checks on `2547199d6fb0a634bec7a13142d483d44f358ce7`. This refinement starts from verified merge `cab66cfba428698950a6d8e4f2d4c1c7aa39c354`. The 751 × 121 m playable bounds, 840.344 m route, major and minor crossings, 36 supports, 41 seams and five temporary questions carry forward. The 620 m and 1,100 m figures remain historical pacing estimates. [Acceptance](phase-11b-instructor-review.md#教師驗收紀錄) · [Accepted path and support geometry](evidence/phase-11b/road-network.json)

| Region | Phase 11C refinement |
| --- | --- |
| R1 Rural landscape | Staggered field rows and layered tree groups frame the irrigation crossing, western field path and theater forecourt. |
| R2a Riverside settlements and docks | Roof scales and setbacks vary. The workshop shifts toward the shore outside the actor lane. |
| R2b Rainbow Bridge market | Protected stalls, bridge span, aisle and boats. A review-only viewpoint moves one foreground porter along the same deterministic loop and adds background roofs and foliage behind the far bank. |
| R3 City gate and commercial streets | Offset frontages, varying eaves and awnings, a busier corner, and open side-street views. The gate and 121 m loop retain their dimensions. |
| R4 Working waterfront | A shop and tree move aside to expose the timber bridge approach. Existing waterways, dock and working route remain independent of proxy massing. |
| R5 Jinming Pool and gardens | Framing vegetation, palace roof massing and outward terrain backing reinforce the outlook and enclosure around the independent basin. |

Moved solid proxies share their visible placement with collision and envelope descriptions. Background backing lies beyond the playable support envelope, inside the existing cell architecture. The renderer keeps 20 cells and the visual, reflection and collision systems continue to own separate decisions. [Street and placement details](phase-11c-regional-streetscape.md) · [Boundary checks](phase-11c-garden-and-world-boundaries.md) · [Changed envelopes](evidence/phase-11c/spatial-changes.json)

The solver report regenerated the layout, road network and question anchors with the same bytes as the accepted data. It verified six main sections and seven optional roads in both directions. This constrains later asset replacement to preserve the approved routes, openings and height profiles. [Updated working envelopes](evidence/phase-11c/updated-asset-envelopes.json) · [Browser walk evidence](evidence/phase-11c/README.md)
