# Phase 10 regression results

For the subsequent L2 / Water B refinement, see the separate browser receipts, test results and archive audit. The original regression results remain below. [Gate 10 refinement regression](evidence/phase-10/refinement/README.md#regression)

## Accepted baseline and local checks

On 2026-12-11 (Asia/Taipei) the GitHub connector confirmed PR #10 merged at `ee373b98c88232b1967aefdc3ee33ba984dcf7e7`. `git fetch origin main`, the remote and local ancestry checks, `git switch main`, `git merge --ff-only origin/main`, and `git switch -c prototype/phase-10-qingming-visual` established that exact base. The existing ignored research and release directories and independent coursework backup were preserved. [Gate 9 acceptance record](decision-log.md)

| Command or check | Result |
| --- | --- |
| `npm.cmd ci --cache .npm-cache --no-audit --no-fund` | Exit 0. Two pinned packages installed. |
| `npm.cmd run build -- --output .review-output/phase-10/verified-web` | Exit 0. 99 allowlisted files. |
| `npm.cmd test` | 86/86 baseline and 89/89 candidate, including the existing assignment parity suite and three new prototype geometry, clearance and timer checks. |
| `npm.cmd run test:geography` with `PAINTINGS_BUILD_OUTPUT=.review-output/phase-10/extracted-verification` | 4/4, geographic hashes, derived outputs, Git and build exclusions. |
| `python -B -X utf8 tools/validate_assignments.py .review-output/phase-10/verified-web/assignments/manifest.json` | Empty v1 bootstrap passed. |
| `npm.cmd run package` twice | Byte-identical 4,901,155-byte archives, 99 runtime files and 10,877,112 uncompressed bytes. SHA-256 `e9a97e91d4659f593f1282444835667b1da1ce4659b7e8a52595b4e9456f9d61`. |

The archive inventory, all 99 hashed payloads and the runtime directory used for screenshots and measurements agree. All 36 existing Starry Night assets and vendored files are byte-identical to the accepted Phase 9 ZIP. The v1.0.0 ZIP SHA-256 remains `151bce78fcc2524804dd12ff777f401b31f9fecf4d5aec2527e8178c68538499`. The Phase 9 verification ZIP SHA-256 remains `206ef8edf8854d4ac8648258002b2bae759e0a6752f4295fe504b219db880e42`. All 22 local research JPEG hashes still match the Phase 8.1 inventory. The prototype runtime is original procedural geometry. The package has one empty assignment manifest and excludes course exports, source images, Blender authoring data and test evidence. [Runtime inventory](evidence/phase-10/build-inventory.json)

## Qingming browser prototype

Chrome 158.0.8127.108 and Edge 158.0.4370.61 each passed `node tests/phase-10-functional.mjs --root .review-output/phase-10/functional-fixture --browser <chrome|msedge>` on Intel UHD 770. The isolated build matched all 99 hashes. Tests walked with the existing keyboard and mouse, returned to the selected camera/lens, checked the bridge railing and river boundary, compared L1/L2 canvas appearance, and exercised both water, all population and both update methods. They observed motion and paused rewind, reduced motion, Low reflection fallback and injected unavailable-target fallback with recovery. Both browsers recorded zero console/page errors or graphics context loss. The initial sandbox Edge launch stopped at Crashpad pipe registration. Native browser execution with approval passed. [Chrome receipt](evidence/phase-10/functional/chrome.json) · [Edge receipt](evidence/phase-10/functional/msedge.json)

## Shared files and test adjustments

Starry Night's scene, navigation, art settings, assets, review code and dependency pins remain on their accepted paths. The shared registry/shell supplies the new Qingming development label and review-only host. The existing Environment motion control is now also bound by Qingming. Only the Qingming branch renders the review fieldset. The GPU timer adds opt-in p95/p99 values with a unit check preserving the former default result. The Phase 9 visual runner can read a separately fingerprinted baseline and write under a new output path. The Phase 9 multi-world suite now expects the visual prototype label, visible Environment motion and hidden comparison fieldset on the ordinary Qingming route. Its history, assignment and Starry Night assertions remain intact.

## Painting switching, network and learning

`node tests/phase-9-multiworld.mjs --root .review-output/phase-10/extracted-verification --output .review-output/phase-10/regression/multiworld` exited 0 in Chrome and Edge. Each passed 11 URL/network cases, eight history scenarios and 20 repeated switches, with 16 actual BFCache restorations and zero CDP non-restoration events. Both paintings complete synthetic four and five question assignments, preserve progress for in-document actions and reset the attempt at switching or Back/Forward. Actual delayed fetch cancellation and Form eligibility were covered. No test submitted a Form.

Nested startups requested 80 unique HTTP paths for Starry Night and 29 for the Qingming prototype. No Rainbow Bridge, water or crowd modules were requested on the Starry Night route. The Qingming path used no Starry Night network resources and shared only neutral controls, movement, rendering and education dependencies, including the same assignment manifest. [Chrome multi-world receipt](evidence/phase-10/multiworld/chrome.json) · [Edge multi-world receipt](evidence/phase-10/multiworld/msedge.json)

## Matched Starry Night across phases

The browser runner rebuilt the Phase 10 candidate independently, verifying from the accepted Phase 9 website ZIP and the exact baseline SHA-256. Fourteen matched canvases per browser covered original view in both sizes, road and village positions, church in Review and Low, Q01 pending/passed, and Clean View. All 28 pairs passed the established tolerance of fewer than 0.1% of pixels differing by more than eight color levels. Chrome was pixel-identical in three comparisons, and Edge in all fourteen. The worst Chrome result was the right road, with 664 pixels above eight levels out of 2,073,600 (0.0320%). Chrome changed nine pixels at 1250 × 1000 and 15 at 1920 × 1080 in the original view. All matched state and draw-count assertions passed. [Starry Night comparison and command](evidence/phase-10/starry-night/README.md)

`node tests/browser-review.mjs --root .review-output/phase-10/extracted-verification --output .review-output/phase-10/regression/starry-browser` passed the accepted camera, walking routes, Shift, other sky review and actual native WebGPU and forced WebGL 2 TSL paths in Chrome and Edge.

## Static deployments

`node tests/phase-7-static.mjs --root .review-output/phase-10/extracted-verification --output .review-output/phase-10/regression/static.json` exited 0 in both channels. It checked root and two nested mounts, MIME, missing-file handling, empty manifest and both demos. Tests used local HTTP. The university TLS configuration and actual Google Forms submissions sit outside this evidence. [Recorded commands and exit codes](evidence/phase-10/regression-commands.json) · [Static deployment receipt](evidence/phase-10/static-deployment.json)
