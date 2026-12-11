# Phase 10 Qingming visual prototypes

The instructor passed all 12 Gate 9 checks on `187ff440e285f53a9fad12c84023ac68bc8401bc`. Work began on `prototype/phase-10-qingming-visual` from fetched `main` at PR #10 merge `ee373b98c88232b1967aefdc3ee33ba984dcf7e7`. Gate 10 now reviews the bounded Rainbow Bridge prototype. [Decision log](decision-log.md)

| Work package | Delivered evidence |
| --- | --- |
| Rainbow Bridge and bank | One stone opening, stone bands and joints, curved stairless deck proxy, rail, market stalls, north-bank shops and south-bank walkable terrace. Three grounded camera positions and three lens angles. [Composition](phase-10-rainbow-bridge-composition.md) |
| Architecture and daylight | Eleven building groups, curved tiled eaves, timber-frame modules, a raised shop, short docks and props. L1 and L2 share geometry and compare under the same fixed time and camera. [Architecture](phase-10-architecture-and-materials.md) · [Daylight](phase-10-daylight-art-comparison.md) |
| Water and boats | Procedural ripples/shoreline/wakes, optional selective reflection, two original vessels, animated cargo route and calculated clearance at the single opening. [Water](phase-10-water-rendering-comparison.md) · [Boats](phase-10-boat-prototypes.md) |
| People and motion | Twenty, forty and eighty seeded decorative actors, individual or batched rendering, and restrained working loops. Boats, flags, and people share the environment clock. [Population](phase-10-character-and-population-prototypes.md) |
| Regression and measurements | Room for normal walking and interacting with the temporary arrows. Shared course/session behavior, network isolation, accepted Starry Night canvas and browser backends, separate static verification package. [Regression](phase-10-regression-results.md) · [Performance](phase-10-performance-results.md) |

The ordinary Qingming entry proposes **C2 / 50° / L1 / Water A / Medium Batched**. It opens with the vessel approaching at an environment time of six seconds, then animates according to Environment motion and the browser preference. The nested `?painting=qingming-riverside&review=1` entry exposes C1–C3, lenses, palettes, water, crowd technique and density, and a deterministic fixed-time/reset control alongside the shared settings. [Runtime images and settings](evidence/phase-10/visual/) · [Gate 10 checklist](phase-10-instructor-review.md)

The instructor can select or refine these candidates. A later Phase 11 package could prototype separately connected bank/deck support surfaces, walkable gradients, an arch-underpass and rail/boat clearance, then apply those proven routes to the six-region spatial plan. Whole-scroll dimensions, final water and daylight, final asset construction, crowd interactions, and formal education positions/ornament remain review work.
