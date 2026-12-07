# Phase 4.0 and 4.1 results

The instructor accepted all ten Gate 3 manual checks and merged PR #4 at `0c85eb7b366d35c921d0821890cf61261e30c082`. Phase 4.0 and 4.1 use `feature/phase-4-architecture-samples` from that revision. Two original Blender models are integrated on the existing anchors. Sample approval remains with the instructor. The remaining three detailed houses are pending that approval and separate authorization. [Decisions D21–D22](decision-log.md) · [Instructor review](phase-4.1-instructor-review.md)

## Built models and validation

The local background pipeline used official portable **Blender 4.5.17 LTS**, bundled Python **3.11.15** and its Khronos GLB exporter. The metric smoke test saved an editable source and exported a GLB that r187 loaded and rendered. Both detailed sources were reopened in Blender and inspected under neutral light. Separate repeat exports matched the tracked GLB bytes and independently compared geometry data. [Toolchain, verification and regeneration commands](phase-4-toolchain.md)

| Asset | Fixed collision footprint | Measured GLB bounds W × H × D | Triangles / draw primitives | Materials / PNGs | GLB / editable source bytes |
| --- | --- | --- | --- | --- | --- |
| [Church](phase-4-church.md) | 8.8 × 14.0 m | 9.140 × 20.707 × 14.354 m | 14,658 / 8 | 8 / 10 | 1,130,712 / 421,208 |
| [West branch house](phase-4-house-sample.md) | 8.5 × 7.4 m | 8.840 × 8.481 × 7.740 m | 5,808 / 9 | 9 / 12 | 502,784 / 387,488 |

The church has arched stonework, a recessed timber portal, arched glazing, louvred bell openings, a tiled nave and a pointed slate spire. The sample house has lime render, an inset wooden door, shuttered glazing, stone sills, terracotta courses, a chimney and an integrated threshold. The GLB bounds include the roof and trim above the footprints. Both GLBs embed all material resources. The 22 PNGs at 128 × 128 add an estimated **1.83 MiB** of mipmapped RGBA8 texture storage. Khronos glTF Validator found **zero errors**. The five church and six house warnings concern runtime-generated tangent space. Three.js rendered the normal-mapped materials using its derived tangent basis. Each file also has three informational unused UV findings on untextured primitives. [Material library](phase-4-material-library.md) · [Asset provenance](phase-4-provenance.md) · [Hashes, geometry and full validator findings](evidence/phase-4/model-metrics.json)

## Rendering and placement evidence

![Accepted P3 framing, showing proxies and detailed samples at both review aspects](evidence/phase-4/painting-before-after.webp)

The measured steeple tip projects to normalized **(0.5630, 0.6508)** at 5:4 and **(0.5443, 0.6508)** at 16:9, matching the Phase 3 proxy to the reported precision. The mesh tip in world coordinates is approximately **(11.80614, 20.21828, −58.46339) m**. Roof material, bell openings and amber panes change the small village's reading. The fixed camera, landscape, cypress and sky retain the accepted P3 alignment. The close views show the transition from current sample materials to the surrounding simpler proxies. [World fit and camera method](phase-4-modeling-guidelines.md) · [Phase 3 reference values](evidence/phase-3/composition-metrics.json)

| View | Actual rendered proof |
| --- | --- |
| Original Painting View at sky time 8 s | [Baseline 1250](evidence/phase-4/baseline-painting-1250.jpg) · [Detailed 1250](evidence/phase-4/final-painting-1250.jpg) · [Baseline 1920](evidence/phase-4/baseline-painting-1920.jpg) · [Detailed 1920](evidence/phase-4/final-painting-1920.jpg) |
| Downhill, church side, normal eye-height roadside house, mixed detailed and simplified street | [Matched proxy and model views](evidence/phase-4/village-before-after.webp) · [Downhill](evidence/phase-4/final-downhill.jpg) · [Church side](evidence/phase-4/final-church-side.jpg) · [Roadside house](evidence/phase-4/final-roadside-house.jpg) · [Mixed street](evidence/phase-4/final-village-street.jpg) |
| Church model | [Four façades](evidence/phase-4/church-facades.webp) · [Elevated, portal, windows, roof and steeple](evidence/phase-4/church-details.webp) · [Neutral and nighttime](evidence/phase-4/church-lighting.webp) |
| House model | [Four façades](evidence/phase-4/house-facades.webp) · [Elevated, eave, tile, door, sill and shutter](evidence/phase-4/house-details.webp) · [Neutral and nighttime](evidence/phase-4/house-lighting.webp) |

## Integration and regression

- The immutable baseline passed 19 unit checks, 4 geography checks and both browser regressions. The integrated unit suite passes **22/22**. New checks cover real binary glTF dimensions, origin/front axis, ground clearance and per-anchor replacement across the instanced proxies. Existing traversal, collisions, input clearing, two movement speeds and camera tests remain in place.
- The two local models load after the first frame. Each validated GLB replaces its corresponding proxy independently and leaves 29 other building proxies. Chrome and Edge passed the focused nested-HTTP model suite. Among its checks are a held request that shows the first-frame proxy, a missing church, a corrupt house, the other building continuing to load, and actual drag/wheel, preset and lighting controls in the inspector. The error reason is available in world diagnostics.
- The original Chrome and Edge browser suites passed again, including full road traversal, grounding and collision at existing speeds, reset and camera transition, fullscreen, Clean View and world-fixed A/B/C sky behavior. Both native WebGPU and forced WebGL 2 TSL previews rendered the architecture in the tested view. Browsers reported no unexpected JavaScript errors or observed context loss in the executed suites.
- The original geographic validation passed **4/4** after build. The source remains 11,200,000 bytes, SHA-256 `f328dd5657cd20fb4041887fcfc08c0bcc0e0afb35a547813a7c441077395be6`, and is excluded from Git and static output. [Geographic source and attribution](phase-2-geographic-data.md)
- The portability check copied the required sources, editable models and pinned dependency to a temporary parent with spaces and Unicode. A build launched from a different working directory succeeded. Blender reopened both sources with 14 packed images each and relative image paths. Chrome loaded both detailed samples in WebGL 2 and Native WebGPU on a relocated nested HTTP mount. Requests for the original DEM returned 404. The physical cross-drive move remains untested.

## Comparable performance

Chrome 158.0.8127.108 and Edge 158.0.4370.61 ran headless with hardware acceleration on the same Windows 11 Education host, Intel UHD Graphics 770, ANGLE D3D11 driver 30.0.101.1002. Each case used WebGL 2, Review, 1920 × 1080 at DPR 1, Hybrid C at frozen time 8 s, a fresh context, disabled HTTP cache and a 1.2 s warm-up after settling. At each fixed pose each browser performed two 3 s trials per build. Frame and GPU statistics refer to actual sampled frames.

| View | Draw calls / triangles, proxy → detailed | Chrome median GPU ms | Edge median GPU ms |
| --- | --- | ---: | ---: |
| Original Painting View | 36 / 85,442 → 51 / 104,894 | 12.51 → 11.38 | 14.67 → 12.22 |
| Downhill approach | 27 / 82,598 → 42 / 102,050 | 13.63 → 14.63 | 13.91 → 14.00 |
| Church side | 16 / 78,814 → 31 / 98,266 | 10.00 → 14.52 | 9.98 → 15.38 |
| Roadside house | 18 / 80,196 → 27 / 85,016 | 8.98 → 12.46 | 9.44 → 12.07 |
| Mixed village street | 21 / 80,250 → 36 / 99,702 | 11.27 → 12.39 | 11.47 → 13.02 |

GPU values average the two per-trial medians. The medians of animation-frame intervals remained **31.2–31.3 ms** across both builds. The detailed trials' p95 values spanned 31.7–31.9 ms and p99 31.8–32.3 ms. The 40 trials recorded valid GPU samples with no observed context loss. Church-side GPU time rose by 4.52–5.40 ms and the mixed street by 1.12–1.55 ms. The timed work includes visibility and materials with the ordinary scene. With this short headless sample, the canonical GPU decrease is observed variation, not a production speed claim. [Proxy Chrome](evidence/phase-4/baseline-metrics-chrome.json) · [Proxy Edge](evidence/phase-4/baseline-metrics-msedge.json) · [Detailed Chrome](evidence/phase-4/final-metrics-chrome.json) · [Detailed Edge](evidence/phase-4/final-metrics-msedge.json)

The detailed run's entry-to-first-render intervals were 211.1–439.5 ms. Both models were placed by 278.8–500.6 ms from module entry. Per-asset loader time including decoding and placement was 53.8–109.7 ms for the church and 48.8–101.6 ms for the house on loopback. Response transfers including overhead were 1,131,012 and 503,084 bytes respectively. The static build grew from **5,957,186 bytes / 27 files** to **7,823,918 bytes / 38 files**, including pinned loader dependencies and the inspector.

For the remaining three houses, propose an initial per-house target of **about 6,000 triangles, 8–9 draw primitives, about 0.5–0.6 MB GLB and at most about 1 MiB of decoded mipped maps**. Reuse the measured house geometry vocabulary and material scales, then reassess cost across the intended sightlines. The church-side cost and first-load behavior merit a headed instructor check before expanding production. These are starting budgets derived from the sample and are pending review.

## Reproduce

Start the immersive site with `npm.cmd ci` and `npm.cmd run dev`. Open the [immersive world](http://localhost:8080/) and the [architecture inspector](http://localhost:8080/architecture-review.html). The following commands regenerate tests and browser evidence. For the proxy stage, supply a separate build at the exact PR #4 merge revision.

```powershell
npm.cmd test
npm.cmd run build
npm.cmd run test:geography
npm.cmd run test:browser
node tests/architecture-review.mjs
node tests/architecture-review.mjs --stage baseline --capture --root .review-output/phase-4-baseline-dist --output .review-output/phase-4
node tests/architecture-review.mjs --stage final --capture --baseline .review-output/phase-4 --output .review-output/phase-4
node tests/architecture-review.mjs --stage baseline --measure --root .review-output/phase-4-baseline-dist --output .review-output/phase-4
node tests/architecture-review.mjs --stage final --measure --output .review-output/phase-4
```

[Native Blender generation and verification](phase-4-toolchain.md) · [Manual acceptance checklist](phase-4.1-instructor-review.md)
