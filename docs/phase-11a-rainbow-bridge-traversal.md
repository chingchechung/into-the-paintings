# Phase 11A Rainbow Bridge traversal

The local `img3_8.jpg` crops show a stone opening edged by concentric bands, railings following the grade, and a clear lane between the covered stalls. The `img3_9.jpg` outer landing shows the bridge route opening into a wider market. Those relationships guide the prototype. Its engineering dimensions and hidden foundation geometry are authored working values. The reference files and crops remain local under `research-data/`. [Direct artwork study](research/qingming-riverside/12-direct-artwork-image-analysis.md)

## Working geometry

| Element | Phase 10 proxy | Phase 11A implementation |
| --- | --- | --- |
| Stone bridge | 42 m long, 8.60 m across, 6.45 m crown and 20 m single opening. The arch soffit peaks at 5.30 m above water. | Same extent, crown and arch. Exterior approach segments are subdivided at intervals up to 0.50 m. The largest measured change in the old top shell is 0.11144 m near the ends at Z = ±19 m. The arch retains its original angular stations. |
| Deck and approaches | Rendered shell and decoration sampled an analytic cosine independently. | The shell and all surface users share an interpolated station profile. Support seams are at Z = ±21 m and ±13 m, with heights 1.20 m and 2.866 m. The crown remains at 6.45 m. |
| Landings and railings | A transverse temporary barrier closed the near entrance. The sides had rails ending 1 m before the landings. | The transverse barrier is removed. Side rails extend to both landings. The paving ends where stone begins, with its central strip tapering down to the shared landing height. |
| Bridge market | Two offset rows of 18 stalls with a nominal 3.60 m aisle. Some uphill posts could penetrate the grade as downhill posts lifted clear of it. | Retains the rows and central aisle. Stall geometry and footprint heights use the same deck profile across each stall depth. Counter bodies, shelves, posts, cargo crates and canopy strips have collision intervals at their physical heights. |
| Short docks | Two decorative timber decks at the quays. | The existing boards are raised 0.035 m to land flush at Y = 1.20 m. The 2.45 m-wide surfaces connect at Z = ±13 m and extend toward water to Z = ±9.32 m. Posts and edges are protected. |

The measured maximum walking grade is **0.392333**, below the existing 0.42 limit. A downward ray at 4,201 positions on the visible centerline agreed with the walking profile to within **0.000001 m**. The measurement exercises the actual mesh triangles, including both landings and the crown. The small rounding error comes from the geometry's Float32 vertex storage. The shell contains 640 triangles, up from 352. [Bridge source](../src/worlds/qingming-riverside/bridge-prototype.js) · [Integrated geometry tests](../tests/phase-11a-geometry.test.mjs)

## Walking route

From C2, follow the raised near bank toward the start of the bridge and turn into the open lane between the stalls. The route crosses near bank → near approach → deck → far approach → far bank. The return uses the same seams in reverse. The lower quay wings join their bank landings, and the two existing docks open off their respective quays. The abutments occupy solid stone from the bridge shoulders to the 26 m channel. The visible opening is entirely over water in this prototype. A separate stacked fixture tests a true upper/lower crossing. [Walking architecture](phase-11a-walking-surface-architecture.md)

The geometry tests drove the centerline from Z = +26 m to −26 m and back, checked side-rail and stall collisions, and moved onto each dock before stopping at its open edge. Browser travel and the route trace are recorded separately. [Phase 11A evidence](evidence/phase-11a/README.md)

## Matched browser comparison

Chrome 159.0.8154.58 opened both the SHA-256-verified Phase 10 ZIP and the isolated Phase 11A build. The frames match pose, resolution, lens, six-second environment time, L2, Review Water B and Medium Batched population. The close approach shows the now-open entry between the extended side rails, along with the grounded stall roofs and posts. The C2 frame retains the composition of the arch, boats and village. [Capture settings and hashes](evidence/phase-11a/bridge-geometry.json)

| View | Accepted Phase 10 | Phase 11A |
| --- | --- | --- |
| Approach, 1920 × 1080 | [Before](evidence/phase-11a/bridge-before-approach.jpg) | [After](evidence/phase-11a/bridge-after-approach.jpg) |
| C2 canonical, 1250 × 1000 | [Before](evidence/phase-11a/bridge-before-canonical.jpg) | [After](evidence/phase-11a/bridge-after-canonical.jpg) |
