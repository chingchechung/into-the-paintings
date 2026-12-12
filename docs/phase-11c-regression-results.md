# Phase 11C regression and verification archive

The immediate comparison artifact is `into-the-paintings-phase-11b-verification-web.zip`, 4,936,160 bytes, SHA-256 `ebb250b750b5084b3ce928c2caf90a3f3e8421f1c7ee35728fa261eb574b8d9a`. CRC and the original bootstrap file inventory were checked before extraction. This comparison site represents the accepted PR #13 head. The branch base is verified merge `cab66cfba428698950a6d8e4f2d4c1c7aa39c354`.

The first comparison harness assumed a C2 departure would stay on `near-bank`, while the accepted departure correctly crossed onto `near-west-quay`. A second attempt collected the ordinary page but asked that page for the review hook. The corrected comparison validates both supported departures, checks that the ordinary hook is absent, and returns to review mode before reading diagnostics. The Phase 10 test initially selected a lens by camera order and timed out for the fourth entry. It now assigns each exposed camera an explicit lens and retains the C1–C3 checks. A preliminary session was stopped when a terrain audit identified an omitted tree Z coordinate, then repeated on the corrected build. [Final 30 captures](evidence/phase-11c/screenshots/chrome-comparison.json)

## Automated and browser checks

Clean install retained Three.js r187 and `playwright-core` 1.65.2. The isolated build, 122 unit tests, four geography checks against the extracted package, and Python bootstrap manifest validator passed. Focused tests check the accepted road, support and landmark clearance data, local placement and collision, cell activation, water and marker behavior, the two grounded camera departures, asset inventory and synthetic GLB validation. Solver generation matched accepted roads, supports and questions exactly and completed all six main road segments and seven side routes in both directions. [Spatial proof](phase-11c-spatial-refinement.md) · [Asset validation](asset-specifications/qingming-riverside/asset-validation.md)

The final headed Chrome runtime recorded both complete keyboard routes, 21 side-route checkpoints, synthetic Q02/Q03/Q05 progress preservation and four subsequent Painting Selection switches. The reviewed C2 and candidate both departed under real W input. [Continuous checks and trace](phase-11c-long-session-performance.md) · [Matched composition](phase-11c-canonical-composition.md)

Against the verified Phase 11B ZIP, Starry Night's 14 matched views per browser were pixel-identical in both Chrome 159.0.8154.58 and Edge 159.0.4402.55. The comparison covered the painting window and full viewport, the approach and road branches, sky, church, quality and learning-marker states under the established tolerance. The protection check also found zero source differences in Starry Night, the entry registry, common rendering and navigation, shared education, assets and pinned dependencies.

| Browser coverage | Result |
| --- | --- |
| Phase 9 two-world and history suite | Each browser passed 11 URL and resource cases, eight history scenarios, 16 actual painting restorations and 20 repeated switches. The shared four- and five-question contract, retry, synthetic Form gating, safe museum tabs, and fresh attempts across paintings passed. |
| Phase 10 comparison controls | Both browsers passed camera/quality choices, L2/Water B, Low and unavailable-target fallback, motion, population and keyboard walking. |
| Existing Starry Night behavior | Both browsers passed the existing navigation and renderer checks against the final archive. |
| Phase 11A accepted runtime | The preserved accepted build passed four bridge traversals per browser. The current regional route and all approved support geometry were checked in the Phase 11C final build. |
| Extracted package | Chrome and Edge passed root and two nested static mounts, MIME, unavailable resources, built-in demos, and a separate extraction populated with synthetic v1/v2 units. The ordinary archive kept its empty bootstrap file. |
| Final full keyboard travel | Headed Chrome and headless Edge both passed normal eastbound and Shift westbound walks. All four traversals crossed 16 seams, with zero rejected substeps. |

Browser tests use loopback servers and synthetic assignment data. Actual Form submission and university TLS were outside the verification scope. [Command results](evidence/phase-11c/regression-results.json)

## Verification archive

The explicit build allowlist emitted 109 files. Two fresh stages produced identical archives, inventories and checksum files. The final archive matches the separate actual browser build file by file. All public assets and Three.js vendor files match the accepted package byte for byte. Three unchanged Qingming source entries have Windows newline differences against that earlier archive. Only six Qingming modules have content changes after normalization. [Build inventory](evidence/phase-11c/build-inventory.json) · [Archive verification](evidence/phase-11c/archive-verification.json)

| Property | Result |
| --- | --- |
| Archive | `.review-output/phase-11c/verification-zip/into-the-paintings-phase-11c-verification-web.zip` |
| Bytes | 4,938,713 |
| Uncompressed bytes | 10,993,081 |
| SHA-256 | `c1374a3084b2e515bac5d8f10bc20c90badfb054f5f67f52503aecee258c6aac` |
| Assignment payload | One bootstrap file, `assignments/manifest.json`, schemaVersion 1, `units: []` |

The prior verification and release artifacts covered by the archive audit retained their recorded hashes, including accepted Phase 11B, the published v1.0.0 package and RC2. The 22 local research originals still match the historical inventory. Source artwork, derivatives, private coursework, evidence and Blender authoring are excluded from the static artifact. [Historical checks](evidence/phase-11c/archive-verification.json)
