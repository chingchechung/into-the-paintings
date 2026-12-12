# Phase 11A boat and actor integration

## Decorative population

The batched 20/40/80-actor variants, fixed-time controls and position loops carry forward. Bridge pedestrians sample the same profile as the mesh and player. Their feet gain a local height adjustment inside the coat on deck only. The correction keeps a foot planted on the curved surface while the other swings. The body anchor, route, clothing, stance timing and actor counts continue to use the existing animation. Vendors remain on the bank stalls, and porters with shoulder poles remain on the bank loops. Decorative people are non-solid during walking.

The geometry test evaluated 2,400 rendered deck pedestrian poses and 4,800 shoe soles at 0.25 s intervals over 40 s with Dense enabled. The planted shoe held approximately 3 mm clearance, and the repeated six-second timestamp reproduced the same world transforms. Existing ground-level vendors and porters continue to sample the bank terrain. This contact adjustment targets the simple prototype gait. Detailed foot and limb articulation and pedestrian yielding remain work for later phases. [Population code](../src/worlds/qingming-riverside/population-prototype.js) · [Geometry test](../tests/phase-11a-geometry.test.mjs)

## Hull, rig and dock clearances

The cargo and skiff geometry, positions, wake shader and shared environment clock are the accepted Phase 10 assets. The passing space under the arch retains the same 37 angular stations. Moving boats are decorative and the river has no walking support. The raised dock boards use the original X/Z rectangles. Their posts remain at the same height. [Phase 10 boat geometry](phase-10-boat-prototypes.md) · [Boat source](../src/worlds/qingming-riverside/river-prototype.js)

| Comparison | Conservative bound | Actual animated mesh-bound sampling |
| --- | ---: | ---: |
| Cargo to arch soffit | 0.611 m analytic and 0.605 m using the existing triangulated soffit | 1.316 m minimum |
| Cargo to shoreline | 1.264 m using the outermost shore geometry at Z = ±12.73 m | Positive throughout the sampled loop |
| Skiff to shoreline | 1.206 m using the same shoreline bound | Positive throughout the sampled loop |
| Cargo to dock decks, posts and exposed joists | 3.061 m in the straight-lane dock reach | 3.497 m minimum |
| Skiff to dock decks, posts and exposed joists | The dock on the skiff side lies on the opposite side of the bridge from the mooring | 16.504 m minimum across both docks |
| Cargo to skiff | 0.323 m | 1.583 m minimum |

The conservative boat extents include a margin for bob, pitch and roll. The sample measures world-space bounds from the actual animated root, including covers, spars, ropes, oars and attached figures, at 2,881 timestamps through 288 seconds. That covers a complete cargo loop. The dock envelopes come from the built mesh vertices and include joist ends 0.105 m beyond the playable board edge. The sample's broader geometry bounds intentionally count space between objects as occupied. The 0.0067 m difference between the analytic and triangulated arch bounds measures the existing chord geometry. The Phase 11A top-deck adjustments leave those soffit triangles in the same positions. [Test and measurements](../tests/phase-11a-geometry.test.mjs) · [Geometry receipt](evidence/phase-11a/bridge-geometry.json)

The runtime walkthrough captures the cargo approaching, entering, passing below and leaving the bridge, and a view down from the deck. Review retains the single selective reflection pass. Low, reduced motion and target-unavailable checks remain in the functional browser regression. [Phase 11A runtime evidence](evidence/phase-11a/README.md)
