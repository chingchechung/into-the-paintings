# World layout and implementation proposal

One hillside-to-village scene preserves the opening composition while supporting a walkable ground plane and uninterrupted sky. Use the painting to place major visual masses, source evidence to inform material and landscape details, and design the road graph for navigation. The plan below is conceptual. Distances, markers, exact camera settings and module APIs are for later review. [Plan §§2–3, 6–9](../../Plan.md)

## Scene layout and traversal

```text
                   Alpilles-inspired far silhouettes
                     visible slopes and olive fields

                      Left branch      Right branch
                           │                │
                           ├─── cross 2 ────┤
                           │  church edge   │
                           ├─── cross 1 ────┤
                           │ roadside homes │
                            ╲              ╱
                             village entry
                                    │
                         continuous downhill road
                                    │
              cypress      hillside start / return anchor
```

Place the cypress offset left of the downhill road at the canonical viewpoint. Preserve the view toward the village during descent and allow the player to look back uphill. Let only the church steeple break the low roofline near the reference anchor. Keep representative detailed façades alongside the approach and a branch, then use simpler masses behind them. Preserve reachable open slopes and a distant ridge layer. Bound the walks with legible elevation, walls or vegetation and grounded safe return from any allowed position. Whole-world streaming, stage transitions and progression gates add no benefit to the first route.

Test a downhill approach that takes roughly 45–90 seconds at a proposed walking speed of 1.5 m/s, about 68–135 m along the route. This is a review bracket for pace, not a terrain dimension. Initially study a 2.5–3.5 m visual road band and a sustained grade of approximately 5–10%, with gentler junctions. Use surveyed data only for chosen regional cues and choose the actual geometry after measuring sightline retention and grade tolerances in the proxy. Include uphill traversal, cross slope, wall clearance, building collision, road-edge footing and a pass through both branches and cross streets in Gate 2. [Geography and terrain](02-geography-and-history.md)

## View, scale and data pipeline

Proposed local frame is meters, X east, Y up, −Z north before optional documented art rotation. One world configuration should carry local origin, transform between any documented source CRS and local coordinates, directional sky frame, terrain/road references, building anchors and ground-bound question IDs. The road and visual/collision ground should use the same sampled surface or a checked derivation. Keep regional references, an optional DEM-derived horizon and authored playable geometry traceable. [Geography](02-geography-and-history.md)

Keep a canonical player-ground anchor and eye height, yaw/pitch or quaternion, projection/FOV, aspect strategy and initial sky heading in that configuration. Use 1250 × 1000 for the first controlled image review, with 16:9 and a narrower approved viewport for usability checks. Keep a level roll, maintain proportional framing through aspect adaptation and protect the composition-critical anchors identified in the artwork report. Startup and return apply the same safe camera/anchor, clear velocity and stale input, and leave the active learning session untouched. [Composition worksheet](01-artwork-and-composition.md)

Prepare one original composite church and one house sample after asset-phase approval. Establish units, a ground pivot and consistent export settings. Export GLB and compare installed Blender against the selected glTF loader using known meter dimensions, forward axes, materials, normals, UVs, transparency and accessible-side screenshots. Separate render geometry from simple collision hulls. Use reusable façades/openings and inexpensive far silhouettes after samples are accepted. [Architecture workflow](03-architecture-and-assets.md)

## Responsibilities and data flow

| Module | Responsibility |
| --- | --- |
| Core | Build render context and a single update/render loop. Handle delta bounds, focus and input mode. Switch to UI focus while a question dialog is open. |
| World and assets | Resolve local configuration, load relative assets, manage terrain/road and buildings with collision, publish reachable marker ground anchors. |
| Player and camera | Handle grounding, walk, safe bounds, free look and canonical return. Expose player position for markers. |
| Sky | Resolve world direction and render one outdoor sky, palette and controlled motion. Keep renderer implementation behind the sky boundary. |
| Education | Fetch/validate a listed unit, commit replacements transactionally and track passed question IDs, optional explanation and Form availability. Publish the active 4/5-marker view to UI. |
| UI and markers | Accessible dialogs and progress; floating, non-colliding arrows keyed by Q01–Q05. Activity is gated by session availability and accessible range. Decide labels, contrast, interaction key and occlusion policy after trial. Test that an arrow behind a wall cannot be used from the other side. |

UI triggers movement/return commands without resetting education. The session reads IDs and receives explicit answers independent of mesh and camera updates. Loader failure, cancellation and stale async results preserve the active session. Use explicit external links, optional explanation viewing and a Form link after all required questions pass. Plan an empty static manifest and a nested HTTP(S) smoke with only intentional course links pointing outside the distribution. [Education](06-education-compatibility.md)

## Acceptance sequence after explicit phase approvals

| Gate | Evidence to review |
| --- | --- |
| 0 · research | Approve candidate experiment, desktop devices, linked artwork and geodata use, site interpretation and scope. Review separate education rights. |
| 1 · sky | Fixed view suite and recorded motion clips for feasible A/B/C, on-device metrics, frozen time translation/occlusion/seam checks, renderer and quality choice. [Experiment](05-sky-and-rendering.md) |
| 2 · playable geography | Actual hillside-to-town traverse and walk back, two branches/two cross streets, slopes/grounds/bounds, one scene and sky; compare terrain reference alternatives. |
| 3 · canonical frame | Agreed artwork anchor tolerances and controlled-size screenshots, repeatable return from hillside and street, aspect adjustment and legible ground. |
| 4 · detailed models | Inspect representative church and house near/far, export metadata and physical scale, compare details and costs before approving additional assets. |
| 5 · atmosphere | Review authored vegetation, color, material and lighting from the canonical, street and boundary views. Verify unchanged route, legibility, sky and quality budgets after dressing. |
| 6 · learning | Test verified v1/v2 and 4/5 variants, retries and accepted-set semantics, Q05 visibility, stale/failed/canceled replacement, focus, explanation and Form gating, camera return with a live session. Check teacher GUI parity with synthetic or instructor-approved private examples. |
| 7 · package | Verify nested Apache HTTPS paths, relative dependencies, MIME and missing-file behavior, clean runtime contents and notices, agreed real-device budgets, reproducible ZIP and checksum. Publication is a separate decision. |
