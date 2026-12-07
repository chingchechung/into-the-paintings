# Phase 3 world layout and replacement anchors

The Phase 3 proposal keeps the 300 × 345 m player bounds, the existing elevation field, 30 houses and one church, and the eight-node, nine-edge road graph. The terrain crest remains at Z 116 m. The opening moves 34 m downhill to **(0, 82)** in plan coordinates. The local ground there is Y 12.669 m, and the grounded eye is Y 14.329 m. The two primary branches and two transverse streets retain their Phase 2 widths, lengths and junctions. [Phase 2.1 layout](phase-2-world-layout.md) · [Proposed camera](phase-3-camera-transition.md)

![Phase 3 overview with the relocated hillside start, existing village graph and paths](evidence/phase-3/world-layout.svg)

The first 32% of the descent includes a smooth right-side bend, using the added X offset `3.55 × 6.75 × p × (1 − p)²`, where `p = min(1, t / 0.32)` and `t` increases from the opening to the village fork. The existing road drift remains part of the centre line. The bend moves the nearest visible road toward the frame edge. The roadway is continuous and has the same 3.4 m width. Its plan length is **101.80 m**, its surface length **102.62 m**, and its net drop **12.74 m**. The signed mean grade from start to fork is −12.51% and the greatest absolute sampled grade is 13.92%. At 3.8 and 5.7 m/s, the plan-length estimates are **26.79 s** and **17.86 s**. [Road geometry](../src/world/roads.js) · [Measured graph and terrain](evidence/phase-3/world-metrics.json)

## Fixed composition adjustments

| Landmark | Phase 2.1 | Phase 3 proposed |
| --- | --- | --- |
| Foreground cypress | X −5.55, Z 101.8, height 12.10 m, breadth parameter 1.85 m | X −4.95, Z 68, height 12.25 m, breadth parameter 1.57 m |
| `approach-west-house` | X −18, Z −20, roof rise 2.0 m | X −18, Z −16.5, roof rise 2.5 m |
| `approach-east-house` | X 17, Z −22, roof rise 1.9 m | X 17, Z −18.5, roof rise 2.3 m |
| `east-back-1` | X 42.8, Z −49.1, roof rise 2.1 m | X 50, Z −40, roof rise 2.4 m |
| `east-back-2` | X 44, Z −65.5, roof rise 1.95 m | X 49.5, Z −56, roof rise 2.3 m |
| Church | Tower 13.1 m, spire 5.7 m, apex local Y 18.72 m | Tower 13.3 m, spire 7.0 m, apex local Y 20.22 m |

The cypress uses the same provisional foliage parts, with trunk collision derived from the configured breadth. Building colliders follow each building's authored placement and footprint. House footprint dimensions, yaw and wall heights are retained. The near authored ridge rises on the right and dips near centre. Its additive term is `front × (17 exp(−(sin(angle) − .55)² / .05) − 9 exp(−sin(angle)² / .065))`, with `front = .5 + .5 cos(angle)`. The middle ridge retains its authored shape. The far ridge still applies the exact approved transform to the same 81 IGN-derived samples. [Landscaping](../src/world/landscape.js) · [Ridge code](../src/world/ridges.js) · [IGN profile and licence](phase-2-geographic-data.md)

## Five replacement anchors

These are proposed Phase 3 placements for Gate 3. Coordinates are in local metres. The Y column is ground at the footprint centre. The footprint dimensions define the ground collision and bounding plan. The proxy foundation contacts its sampled corners, so its rendered slab top can differ from the centre ground Y. Future GLB assets use +Y up, local +Z toward the principal façade, rotation about +Y and a metric ground pivot. Dimensions and ground contact should be checked again when actual models are authorized.

| Stable ID | Centre X / Y / Z (m) | Yaw (rad) | Footprint (m) | Proxy height references (m) |
| --- | --- | ---: | --- | --- |
| `church` | 12 / −0.1847 / −64 | −0.0350 | 8.8 × 14.0 | wall 7.0, nave roof rise 2.6, tower 13.3, spire 7.0 |
| `west-branch-house` | −30 / −0.2944 / −41.1 | 1.4008 | 8.5 × 7.4 | wall 5.8, roof rise 2.0 |
| `east-branch-house` | 30.7 / −0.1662 / −40.6 | −1.4808 | 7.5 × 7.9 | wall 6.4, roof rise 2.15 |
| `first-cross-house` | −12.1 / −0.2303 / −58.2 | 0.1300 | 8.3 × 7.1 | wall 6.9, roof rise 2.05 |
| `second-cross-house` | −11.9 / 0.1646 / −90.8 | −0.1200 | 8.0 × 6.8 | wall 6.5, roof rise 2.35 |

The five centres, yaw values and footprints match the accepted Phase 2.1 placements. Unit checks validate both road shoulders with player clearance at intervals of at most 0.5 m, all 13 review locations, and two-way grounding over each route. [Layout source](../src/world/village.js) · [Unit checks](../tests/world.test.mjs)

Recreate this overview and measurements with `node scripts/world-layout.mjs docs/evidence/phase-3` from the repository root. The generator reads the active terrain, roads and building definitions.
