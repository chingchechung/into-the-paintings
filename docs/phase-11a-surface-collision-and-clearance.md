# Phase 11A surface collision and clearance

Qingming uses the existing 3.8 m/s walk and 5.7 m/s Shift speeds. Diagonal normalization and the 0.10 s elapsed-time cap remain in the shared input path. The Qingming solver divides each resulting motion into at most 0.10 m substeps and checks the middle and end of each substep for radius, clearance and grade. If a combined step hits a barrier, the solver tries the individual axes in a fixed order so the player can slide along the boundary. [Player constants](../src/player-config.js) · [Movement input](../src/world/walking.js) · [Solver](../src/worlds/qingming-riverside/walking-surfaces.js)

## Room to stand and cross

- A 0.32 m grounded radius must fit inside the sheet. It can extend into an adjacent sheet through an authored opening if the center has at least one radius of clearance from both aperture endpoints. At a junction of separate openings, each aperture keeps its own endpoint clearance. This keeps the radius off the adjacent quay or railing while crossing a ramp.
- A step that crosses a seam checks both sheets at the crossing point. A 0.0001 m seam tolerance covers numerical height agreement. The grade limit is 0.42 on each portion of the step. A gap, a mismatched height, an over-grade profile, or a disconnected edge can stop movement.
- Solid walls, counters, rails and similar geometry use circles or oriented boxes in X/Z. A planar overlap blocks the player when the two vertical intervals also overlap. The standing cylinder is 1.80 m high, leaving 0.14 m above the 1.66 m player eye. Low overhead pieces can block head clearance while a high canopy remains passable.
- Each sheet compiles nearby solid footprints into 8 m planar buckets at initialization. The bounds of each footprint include the player radius. Portal-adjacent local obstacles are included where they reach into the neighboring sheet. Movement searches the current bucket and explicitly connected seams, with no mesh scan or per-step array construction.

The cylinder samples the authored world profiles and static collision footprints. It represents locomotion for this proxy, with no moving platforms or physical contacts with decorative actors. The collision tests use clearances for solid scenery at normal player scale. [Bridge traversal and measured geometry](phase-11a-rainbow-bridge-traversal.md) · [Population and boat integration](phase-11a-boat-and-actor-integration.md)

## Deterministic stacked fixture

The fixture places a flat 2.4 m-high sheet above a flat lower sheet, covering the same rectangle in X/Z. Only the upper sheet connects to the 0.40 grade ramp and the ground landing. The lower sheet has a 1.72 m soffit and a 1.93 m canopy, so the test distinguishes body clearance from eye height. Separate geometry adds the upper rail, a wall, an unconnected island beyond a gap and a 0.55 grade branch. [Fixture](../tests/fixtures/phase-11a-stacked-surfaces.mjs)

```powershell
node --test tests/phase-11a-surfaces.test.mjs
```

All nine focused tests passed. Ten consecutive ramp round trips completed 40 support handoffs without a rejected step, at both movement speeds and with low-frame-rate time input. The measured fixture route used a maximum vertical-to-horizontal movement ratio of 0.40. Separate cases rejected the steep branch, a seam with a deliberate 0.02 m height mismatch, direct and diagonal rail crossings, water and the island gap. Coincident upper/lower marker positions and a solid wall blocked interaction. Traversing a clear portal for marker reachability left the player's actual support unchanged. An initial seam-obstacle test exposed a post protruding into the approach before the player's radius could overhang the seam. The solver now includes overlapping local obstacles from directly connected sheets, and the regression passes. [Focused tests](../tests/phase-11a-surfaces.test.mjs)
