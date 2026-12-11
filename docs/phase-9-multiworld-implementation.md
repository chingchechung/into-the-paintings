# Phase 9 multi-world implementation

Phase 9 starts at PR #9 merge `836b9baa85b8be370b43c5195ed3ca3e43475c28`. Architecture A uses one static application entry, an allowlisted query, one selected world per document, and full document navigation. Early lifecycle listeners are registered before loading world code. The accepted Starry Night reference is the official v1.0.0 ZIP from `8028a21f16c9c969ad2eb94b15c33175ce3d9b8a`. [Phase 8 design](phase-8-multiworld-architecture.md) · [Decisions](decision-log.md)

## Implemented boundaries

| Entry or module | Responsibility |
| --- | --- |
| `index.html`, `src/main.js` | Common document and import map. Resolve the registry, bind artwork metadata, open the native selection dialog, navigate, and report startup errors. |
| `src/painting-registry.js` | Exact ID allowlist, display metadata and literal lazy loader. Switch URLs retain the current deployment origin and pathname. |
| `src/starry-night.js` | The established initializer moved one filename at its existing depth, retaining relative imports, asset locations, scene order and review hooks. It selects WebGL 2 or the existing TSL backends. |
| `src/worlds/qingming-riverside/placeholder-world.js` | WebGL 2 daylight test scene with original primitives, paths, obstacle footprints, five anchors and an independent canonical pose. The open scene is a development placeholder for testing traversal and learning. |
| Shared controls, navigation, camera and viewport | Each world mounts one renderer and one animation frame loop. Navigation reuses the same metre-scale movement settings and flat-surface collision API. The viewport implements the fixed frame, ordinary resize and quality scaling. The controls attach Original Painting View, Clean View, Fullscreen and diagnostics once per document. |
| `src/education/` | Shared learning DOM, contract, assignment loader, session, demos and reusable floating arrow display. Each world supplies anchors, ground/collision, and its marker appearance. Starry Night continues supplying its terrain-conforming six-petal circles. Qingming uses the test arrows and labels. |
| `src/document-lifecycle.js` | One document lifetime, pagehide suspension and a guarded reload upon BFCache resurrection. |

## Startup requests

`index.html` loads the common CSS and `main.js`, which loads the registry and lifecycle module. The selected literal loader chooses one of two graphs.

- Starry Night imports its scene, architecture, panorama and sky algorithms, terrain, lighting, ambience and world data at the existing relative paths. Building geometry, surface maps and the cypress remain deferred until first render. TSL dependencies load only along the existing Starry Night experimental path.
- Qingming imports its procedural world, camera, input, WebGL renderer, controls, education and the shared `src/world/walking.js` helper. That helper uses the neutral player configuration. Starry Night terrain, sky, ambience, foliage, architecture and GLB files are outside the Qingming startup graph.
- The reviewed arrow geometry, proximity check and label atlas are shared. Starry Night provides the swirl-inspired circle renderer through the existing `markers.js` world binding. Qingming imports the shared display directly. Both learning controllers resolve `assignments/` from the same loader module URL. [Network evidence](evidence/phase-9/functional/) · [Learning session](phase-9-learning-session-isolation.md)

## Static build and scope

`scripts/build.mjs` retains an explicit inventory for the shared modules, both world graphs, review pages and assets. The selected world requests only its own graph at runtime. Both worlds use a single vendor copy of r187 and one empty bootstrap manifest. Packaging sorts and verifies every listed runtime path and writes a separate Phase 9 verification ZIP under ignored `.review-output/`. [Verification inventory](evidence/phase-9/build-inventory.json)

The placeholder uses level ground, one flat collision surface, static daylight, shared desktop controls and temporary anchors. It includes Review and Low, the fixed frame and diagnostics. The accepted Starry Night scene, camera, sky, artwork and audio continue on their existing paths. The full handscroll, Rainbow Bridge framing and geometry, daylight art, water, motion, sound, stacked walking surfaces, final question anchors and Auspicious Clouds and Ruyi ground markers remain separate phase work. [Direct image research](research/qingming-riverside/12-direct-artwork-image-analysis.md) · [Instructor review](phase-9-instructor-review.md)
