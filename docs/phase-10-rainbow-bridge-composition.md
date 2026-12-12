# Rainbow Bridge geometry and composition

The Phase 10 scene interprets the single-opening stone Rainbow Bridge in the 1736 Qing Court handscroll. The local tile 8 and tile 9 crops show a single curved stone opening with several concentric bands, a rising deck, crossed rails, rows of stalls and a cargo boat close to the arch. Low quay steps and far-bank roofs remain visible through and around the opening. The city gate tile 11 supported the architectural palette and eaves study. The later wooden bridge in tile 15 serves as a distinct visual reference with a level timber center. [Local analysis and provenance](research/qingming-riverside/12-direct-artwork-image-analysis.md)

## Geometry and supported walking

The 220 × 110 m prototype uses X along the river and Z across it. Y is elevation in metres, with river level 0 and banks approximately 1.2 m. The river is 26 m across at the bridge. The stone opening is 20 m wide, with 5.3 m clear height at its center waterline. The deck reaches 6.45 m at the crown and connects visually to both banks over 42 m. The intended 3.6 m aisle runs between 18 mock stalls, two rows with offsets. Three raised bands, etched masonry courses and spaced rails define the ring and deck without relying on image textures. These measured values describe the proxy. Historical dimensions and full-world distances remain study questions.

The supported route is the near-bank terrace and market, with a visible rail across the closed bridge approach. The existing single-surface movement solver uses the same ground height as the rendered bank mesh, within tessellation tolerance. It keeps the player above the water and beyond the obstacle envelopes. Bridge deck and far bank are visible from this route. The main learning path passes behind the approach rail to continue along the bank. Future layered crossing work should resolve deck vs quay support, grade and bridge access together. [Ground and collision source](../src/worlds/qingming-riverside/landscape-prototype.js) · [Bridge source](../src/worlds/qingming-riverside/bridge-prototype.js) · [Boat clearance](phase-10-boat-prototypes.md)

## Three grounded candidates

The comparison uses 50° vertical FOV, a 1250 × 1000 frame and a common six-second environment time. All three cameras stand at 1.66 m above the same walkable ground. Angle values are radians in the Three.js Y-up camera convention.

| Candidate | Position (X, Y, Z) m | Yaw / pitch | Actual capture and departure |
| --- | --- | --- | --- |
| C1 · Low quay | −19.20, 3.30, 16.20 | −0.9423 / +0.0145 | A strongly legible arch and dressed stalls. The large boat clips the left edge at six seconds in the fixed frame. The quay is close ahead. The player can follow the near-bank route. |
| C2 · Raised walkable bank | −23.00, 4.81, 21.40 | −0.8855 / −0.0340 | Bridge, full working boat, near-bank carriers, and far roofs through the opening are legible together. A carrier at the right can obscure an approach stall. The terrace slopes naturally onto the market approach and bank. |
| C3 · Opposite near-bank angle | 22.00, 2.86, 22.60 | +0.7832 / +0.0263 | The near ramp, quay and raised building are prominent. The stone structure partly hides the boat at the fixed time. The approach path stays visible with open space on the near bank. |

[C1](evidence/phase-10/visual/composition-c1.jpg) · [C2](evidence/phase-10/visual/composition-c2.jpg) · [C3](evidence/phase-10/visual/composition-c3.jpg)

The initial comparison recommended C2. At 44° the frame clips part of the foreground boat. At 56° it admits more flank buildings and street, with a smaller arch and more surrounding sky. At 50° the integrated opening keeps the strongest relation between the parts. C2's near ramp appears on the opposite side from the local reference's painted diagonal. C3 offers the other angle as a comparison. The horizontal view from the raised bank retains the painted stack of boat, arch and market without replicating the higher painted viewpoint. [44°](evidence/phase-10/visual/composition-c2-44-degrees.jpg) · [56°](evidence/phase-10/visual/composition-c2-56-degrees.jpg) · [1920 × 1080](evidence/phase-10/visual/canonical-desktop.jpg)

The Gate 10 refinement retains C2 at 50° as a working default with the selected L2 / Water B direction. Revisit foreground crowd overlap, the background and the final lens once walkable terrain, bridge, architecture and vegetation have been placed in the broader scene. [Updated C2 frame](evidence/phase-10/refinement/canonical-l2-water-b-1250.jpg)
