# Gate 10 refinement evidence

On 2026-12-12 (Asia/Taipei) the instructor selected **L2 Natural Daylight Stylized 3D** and **Water B Selective Scene Reflection** after viewing both in the browser and reported that the other functions operated normally. The working configuration is C2, 50° vertical FOV, Medium (40 configured actors), Batched and six seconds at startup. The canonical production viewpoint, density, scroll geometry and lighting refinements remain open. [Instructor feedback and final review](../../../phase-10-instructor-review.md)

## Runtime captures

Chrome 159.0.8154.58 rendered these frames on Intel UHD Graphics 770 with the actual WebGL 2 prototype. The Review and Low frames share C2, the 50° lens, viewport and fixed time. The two cargo frames hold C1 and the 50° lens across six and 15.2 seconds. The near-bank frame uses Walking View after the lens transition, with a grounded test pose. [Capture settings, reflection state and image hashes](capture-settings.json)

| View | Runtime capture |
| --- | --- |
| Original Painting View | [1250 × 1000, L2 / B](canonical-l2-water-b-1250.jpg) · [1920 × 1080, L2 / B](canonical-l2-water-b-1920.jpg) |
| Near bank and market | [Near-bank Walking View](near-bank-l2-water-b.jpg) · [Market at eye height](market-l2-water-b.jpg) |
| Cargo boat | [Approaching the bridge at 6 s](cargo-approaching-l2-water-b.jpg) · [Passing through the arch at 15.2 s](cargo-at-arch-l2-water-b.jpg) |
| Matched quality settings | [Review / Water B](review-l2-water-b.jpg) · [Low / Water A](low-l2-water-a.jpg) · [Side by side](review-low-comparison.jpg) |
| Clean View | [L2 / B with Show controls](clean-view.jpg) |

## Defaults and fallback

Chrome and Edge compared the ordinary entry against explicit L1 and L2 canvases and checked the production diagnostics. The pixel comparisons used a reduced-motion context to hold the opening frame at six seconds. The ordinary URL and the review URL both selected L2 and requested B. Review submitted one pass with a 640 × 400 target in the 1280 × 800 test, while Low submitted zero and released it. Returning to Review reallocated the target. The unavailable-target injection used A with zero passes and recovered B when re-enabled. The ordinary Settings panel hid the engineering comparisons. In review the test changed all seven working values before reset. Reset restored the values and paused motion at six seconds. [Browser receipts](default-configuration.json)

## Performance

Both browsers sampled the 1920 × 1080 viewport at DPR 1 with frozen C2, 50°, time 6 s, L2 and Medium Batched. The existing harness ran three samples per configuration, alternating the order for the second repetition, after a 750 ms settle. Headed Chrome 159.0.8154.58 sampled 12 s per run and headless Edge 159.0.4402.55 sampled 6 s. The adapter was Intel UHD Graphics 770 (driver 30.0.101.1002, ANGLE Direct3D 11) with an i7-12700 on Windows build 26300. [Environment and 12 trials](performance-results.json)

| Browser and quality | Frame interval p50 / p95 / p99 (ms) | GPU p50 / p95 / p99 (ms) | CPU submit p50 (ms) | Draws / triangles | Reflection |
| --- | ---: | ---: | ---: | ---: | --- |
| Chrome Review B | 31.20 / 31.80 / 32.00 | 16.48 / 20.54 / 20.63 | 2.30 | 151 / 262,970 | 1 pass, 640 × 360 |
| Chrome Low A | 31.30 / 62.10 / 62.90 | 11.54 / 11.65 / 12.52 | 1.60 | 87 / 166,218 | 0 passes, released |
| Edge Review B | 31.20 / 31.80 / 32.00 | 14.71 / 16.48 / 19.28 | 3.20 | 151 / 262,970 | 1 pass, 640 × 360 |
| Edge Low A | 31.30 / 62.20 / 62.90 | 11.53 / 11.78 / 12.25 | 3.60 | 87 / 166,218 | 0 passes, released |

Each timing is the median across the three corresponding trial statistics. Review has the larger render buffer and Low also reduces scene work, so these are integrated preset comparisons. Low spent less time on the GPU and sometimes spanned two browser intervals. Both runs reported zero page or console errors, context loss and disjoint GPU timers. The bounded scene and short trials leave full-scroll performance and sustained frame pacing for later measurement.

## Regression

The isolated static build, 89 unit tests and four geographic checks passed. Chrome and Edge passed the Phase 10 functional suite. Phase 9 multi-world checks passed 11 URL/network cases, eight history cases, 16 real BFCache restorations and 20 stress switches per browser. The suite used synthetic examples for the v1/v2 assignment contract and Form gating. Original Painting View preserved an active attempt. Painting switches, Back/Forward and BFCache restores started fresh attempts.

All 28 Starry Night pairs passed the existing visual tolerance against the reviewed Phase 10 archive. Twenty-six pairs were pixel-identical, including both canonical sizes in each browser. Four of 2,073,600 pixels exceeded eight levels in each first-cross-street comparison. Both browsers passed the extracted archive's three local HTTP mounts, MIME and 404 checks, empty manifest and four- and five-question demos. [Recorded commands, browser results and archive audit](regression-results.json)

The deterministic verification archive is locally available at `.review-output/phase-10/refinement/zip/into-the-paintings-phase-10-refinement-verification-web.zip`, alongside `SHA256SUMS.txt` and `runtime-inventory.json`. Two independent builds produced identical ZIP bytes, 4,901,156 bytes with SHA-256 `c148412138991423e0781b90440198f7a0d22eb39cbbe80902d98c85c9da5ee7`. The allowed 99 files total 10,877,112 uncompressed bytes. The only changed payload compared with the previously reviewed Phase 10 ZIP is `src/worlds/qingming-riverside/visual-prototype.js`. The archive contains only the empty bootstrap assignment manifest in `assignments/`. The reviewed Phase 10, accepted Phase 9 and official v1.0.0 ZIPs passed checks against their recorded hashes.

Reruns can use a new ignored directory under `.review-output/phase-10/refinement/`. Use `--refinement` for the capture suite and add `--measure` to run the two integrated cases. The original comparison suite is available without that flag. [Historical evidence](../) · [Phase 11 proposal](../../../../Plan.md#proposed-phase-11--continuous-handscroll-world-and-multi-level-walking-surfaces)
