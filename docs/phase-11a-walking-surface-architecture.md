# Phase 11A walking-surface architecture

Qingming attaches a support ID to its grounded player. The camera supplies X and Z while the active support supplies the foot height. The navigation adapter returns the resulting camera position with a 1.66 m eye offset. Normal movement preserves the current support until it crosses an authored seam. Overlapping supports can supply different heights at the same coordinates. [Qingming integration](../src/worlds/qingming-riverside/visual-prototype.js) · [Walking solver](../src/worlds/qingming-riverside/walking-surfaces.js)

## Support data and connectivity

| Data | Meaning |
| --- | --- |
| Support `id`, `minX`, `maxX`, `minZ`, `maxZ`, `heightAt(x, z)` | One rectangular sheet in metres with an authored height function and a stable identity. |
| Transition `from`, `to`, `axis`, `at`, `min`, `max` | One bidirectional opening on an exactly shared edge. The interval runs along the other axis. |
| Obstacle footprint and `minY` / `maxY` | Circular or oriented rectangular solid with vertical limits. Limits can be constants or world-coordinate samples of the authored profile. |

The layout binds each bank and quay to the land profile and the bridge approaches and deck to the same height function as the visible bridge. The two end landings connect the central crossing to the side quays and onward street. A dock adds its own sheet and opening. The stone abutments and river bound the lower quays beside the bridge. Stacked walking beneath elevated geometry is exercised by an independent original fixture using the same solver. [Riverside support layout](../src/worlds/qingming-riverside/walking-layout.js) · [Stacked fixture](../tests/fixtures/phase-11a-stacked-surfaces.mjs)

```mermaid
flowchart LR
    WN[Near quays and docks] --- N[Near bank]
    N --- NA[Near approach]
    NA --- D[Bridge deck]
    D --- FA[Far approach]
    FA --- F[Far bank]
    F --- WF[Far quays and docks]
```

## Navigation and reset

Qingming supplies its movement function to the existing navigation adapter. The adapter keeps its existing keyboard, mouse, diagonal normalization, focus clearing and modal suspension. The placed support provides the height during a normal move. A grounded canonical reset explicitly places the chosen camera on its authored support, clears movement through the shared pose operation and resets the painting lens and transition. C2 is on the near bank. The equivalent C1 and C3 support associations are world data. Deliberate review-only camera positions can leave the player ungrounded for captures. [Shared navigation](../src/navigation.js) · [Camera transition](../src/camera-view.js)

| Solver operation | Result |
| --- | --- |
| `place(x, z, supportId)` | Validate the chosen support and establish a new grounded state. An omitted ID requires one unambiguous candidate. Invalid placement returns `null` and preserves the previous valid state. |
| `move(x, z, dx, dz)` | Apply deterministic substeps from the live support and return camera X, Y and Z. |
| `sampleHeight(supportId, x, z)` | Sample one named sheet without changing player state. Out-of-bounds coordinates or unknown IDs return `null`. Future surface-conforming ornament can use this query. |
| `canStand(x, z, supportId)` | Check the named or active support, footprint and clearance. |
| `reaches(x, z, anchor)` | Trace a short collision-checked path from the active support to the anchor's support. The probe leaves the player and counters intact. |
| `state(x, z)` | Read active support, foot and eye heights, local grade, nearby traversable portals and movement rejection information. |

Starry Night continues using the existing single-surface solver and its established navigation and pose code. Qingming's sheets load through its own selected world. The shared education session stays independent of world placement. [Existing single-surface solver](../src/world/walking.js) · [Phase 9 world boundary](phase-9-multiworld-implementation.md) · [Marker reachability](phase-11a-marker-reachability.md)

For Phase 11B, regional layouts can add more sheets and openings within the same metric X/Z space. The development route should measure the 840 m first layout against the retained alternatives and verify region boundaries before proposing additional partitioning or support shapes. [Project plan](../Plan.md)
