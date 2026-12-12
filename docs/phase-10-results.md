# Phase 10 Qingming visual prototypes

The instructor passed all 12 Gate 9 checks on `187ff440e285f53a9fad12c84023ac68bc8401bc`. Work began on `prototype/phase-10-qingming-visual` from fetched `main` at PR #10 merge `ee373b98c88232b1967aefdc3ee33ba984dcf7e7`. The bounded Rainbow Bridge prototype is in [draft PR #11](https://github.com/chingchechung/into-the-paintings/pull/11) for independent final review. [Decision log](decision-log.md)

| Work package | Delivered evidence |
| --- | --- |
| Rainbow Bridge and bank | One stone opening, stone bands and joints, curved stairless deck proxy, rail, market stalls, north-bank shops and south-bank walkable terrace. Three grounded camera positions and three lens angles. [Composition](phase-10-rainbow-bridge-composition.md) |
| Architecture and daylight | Eleven building groups, curved tiled eaves, timber-frame modules, a raised shop, short docks and props. L1 and L2 share geometry and compare under the same fixed time and camera. [Architecture](phase-10-architecture-and-materials.md) · [Daylight](phase-10-daylight-art-comparison.md) |
| Water and boats | Procedural ripples/shoreline/wakes, optional selective reflection, two original vessels, animated cargo route and calculated clearance at the single opening. [Water](phase-10-water-rendering-comparison.md) · [Boats](phase-10-boat-prototypes.md) |
| People and motion | Twenty, forty and eighty seeded decorative actors, individual or batched rendering, and restrained working loops. Boats, flags, and people share the environment clock. [Population](phase-10-character-and-population-prototypes.md) |
| Regression and measurements | Room for normal walking and interacting with the temporary arrows. Shared course/session behavior, network isolation, accepted Starry Night canvas and browser backends, separate static verification package. [Regression](phase-10-regression-results.md) · [Performance](phase-10-performance-results.md) |

The initial comparison recommended **C2 / 50° / L1 / Water A / Medium Batched**. Its measured visual and performance results describe that initial review submission. [Original runtime images and settings](evidence/phase-10/visual/)

## Gate 10 instructor decision · 2026-12-12 (Asia/Taipei)

The instructor personally viewed L2 and Water B in the browser, selected L2 Natural Daylight Stylized 3D and Water B Selective Scene Reflection, confirmed general operation of the other functions, and authorized the default update. The feedback applies to the artistic direction and general operation. The independent verification below provides the individual test results. [Instructor feedback and checklist](phase-10-instructor-review.md)

Both Qingming entry modes open with the selected daylight and request Water B. Review draws one selective reflection pass. Low and an unavailable target render Water A, and Low releases the reflection target. C2 at 50°, Medium 40 actors, Batched and the initial six-second environment time remain working defaults. Only the review URL exposes the existing comparison controls. Reset restores the full configuration and pauses environment motion at six seconds. [Refinement captures and regression](evidence/phase-10/refinement/README.md)

Walking remains bounded to the tested near-bank surfaces. The canonical production composition, final density, scroll geometry, assets and education placements remain open. Phase 11 proposes layered walking supports before the six-region greybox and end-to-end traversal review. Implementation requires separate instructor authorization. [Phase 11 proposal](../Plan.md#proposed-phase-11--continuous-handscroll-world-and-multi-level-walking-surfaces)
