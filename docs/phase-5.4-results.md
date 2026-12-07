# Phase 5.3 corrections and Phase 5.4 results

The instructor reviewed `e2cb9ce2956a01103fcd7ead8fb5b72b04874004` and passed eleven of twelve checks. The foreground cypress remained pending because its visible trunk was too long. The instructor also asked for more plant coverage and permitted texture-based coverage. This pass retains all accepted architecture, general plant assets, camera, roads, ground elevations, sky and night lighting. [Teacher decisions D27–D28](decision-log.md) · [Baseline report](phase-5.3-results.md)

## What changes in the environment

The approved variety of 26 simplified houses remains alongside the five detailed Blender buildings. A regional grass-and-soil layer supplies broad continuous cover at both quality levels. Selected verge, clearing and orchard patches add geometry only at pedestrian viewing distances. The descent uses compacted soil and gravel. Village routes use weathered limestone paving, with the atlas continuing under road-edge blends. Field masks define cultivated areas with irregular earth and furrow variation. Ridge materials add muted limestone variation to the existing mesh profiles. [Ground surfaces and regeneration](phase-5.4-ground-materials.md)

The original 639 plant and ornament positions replay from their archived SHA-256. The correction adds 168 instances without introducing a new plant model: 127 grass tufts, 20 pale flower groups, seven poppy groups, nine rosemary-like shrubs and five wheat groups. Zone additions A through G are 8, 52, 20, 20, 9, 11 and 48. Review enables 807 placements and Low enables 418. Both protect doorway approaches, five outdoor clear areas, the existing road graph and the accepted player speeds. The added placements' conservative render envelopes stay at least 0.425 m off the pavement. [Coverage and collision map](evidence/phase-5.4/surface-coverage.svg) · [Placement inventory](evidence/phase-5.4/placement-inventory.json)

## Matched scene and model evidence

![Phase 5.3 versus Phase 5.4 in two Original Painting View proportions](evidence/phase-5.4/painting-before-after.webp)

The full lower crown is the selected repair after comparing the P3 proxy, two authored candidates and the submitted model. In a frozen in-world browser comparison the full tree's silhouette has 97.35% intersection over union with the proxy at both sizes. Visible bark falls from 5,253 to 234 pixels at 1250 × 1000 and from 6,132 to 285 at 1920 × 1080. The apex stays fixed. The tree does not overlap the church or the four sampled celestial regions. The 347,980 byte GLB has 9,314 triangles, two opaque primitives and the same original two embedded maps. It passed Khronos validation with no diagnostics. [Cypress decision, masks and commands](phase-5.3-refinement.md)

| Review view | Actual evidence |
| --- | --- |
| Two painting frames and all lower-crown candidates | [Original Painting View](evidence/phase-5.4/painting-before-after.webp) · [Candidates](evidence/phase-5.4/cypress-candidates-painting.webp) |
| Walking, uphill, downhill, sides and close tree | [Candidate walking views](evidence/phase-5.4/cypress-candidates-walking.webp) · [Selected views](evidence/phase-5.4/selected-cypress-before-after.webp) |
| Descent, village entry, branches and both cross streets | [Matched roads](evidence/phase-5.4/roads-before-after.webp) |
| Grass and gravel shoulders, paving, thresholds and wall bases | [Ground close-ups](evidence/phase-5.4/ground-closeups-before-after.webp) |
| Church clearing, olive grove, agricultural areas and distant ridges | [Matched landscape](evidence/phase-5.4/landscape-before-after.webp) |
| Quality comparison and regional material diagram | [Review and Low](evidence/phase-5.4/review-low.webp) · [Material and planting coverage](evidence/phase-5.4/surface-coverage.svg) |

## Walking clearance, regression and portability

Three simple circles protect the dense lower crown, for 45 landscape colliders in both presets. Across samples in the ground-relative 0.22–1.96 m band, the fitted circles and 0.32 m actor radius leave about 0.221 m minimum camera-centre separation from lower branches. The closest circle leaves 4.717 m to the downhill pavement, or **4.397 m** after the player radius. Existing road shoulders and junctions were checked, along with straight and diagonal tree approaches at both approved speeds. [Cypress clearance](phase-5.3-refinement.md#asset-and-walking-clearance)

Unit tests passed 40/40 on the baseline and 48/48 on the updated branch. Tests verify byte-identical terrain, road and three ridge mesh position/index buffers, matching ground heights and road topology, planting and doorway clearance, and the five accepted editable model and GLB hashes. All four geography tests pass. The original IGN DEM remains 11,200,000 bytes with SHA-256 `f328dd5657cd20fb4041887fcfc08c0bcc0e0afb35a547813a7c441077395be6`, and the approved far-ridge data and transformation are retained. [Geometry and material unit tests](../tests/ground-materials.test.mjs) · [Landscape and asset checks](../tests/landscape-layout.test.mjs)

Chrome 158.0.8127.108 and Edge 158.0.4370.61 passed the existing world, architecture and environment suites and the Phase 5.4 suite. The latter verifies nested HTTP, four unique texture requests reused on the surfaces, individual missing-map fallback, missing cypress fallback, stable tree collision in Low and Review, both walking speeds and the actual surface effect on native WebGPU and forced WebGL 2 TSL. The executed suites observed no graphics context loss or unexpected JavaScript errors. [Chrome functional results](evidence/phase-5.4/functional-chrome.json) · [Edge functional results](evidence/phase-5.4/functional-msedge.json)

The Unicode and space path replay produced byte-identical hashes for all 71 runtime files and regenerated the same four PNGs from a different working directory. Blender reopened the relocated editable cypress with 75 meshes and two packed images. The static output has no Blender authoring files or raw DEM. Physical cross-drive relocation remains untested.

## Matched performance

The runs used hardware-accelerated headless Chrome 158.0.8127.108 and Edge 158.0.4370.61 on Windows 11 Education, Intel UHD 770, ANGLE Direct3D 11, driver 30.0.101.1002. Both builds used nested loopback HTTP, fresh browser contexts with cache disabled, WebGL 2, a fixed Hybrid C sky at 8 seconds and a 1920 × 1080 viewport at device pixel ratio 1. Review drew at 1920 × 1080. Low drew at 1382 × 777 with the existing 30 Hz cap. Each view and preset had two 1.5-second trials per browser after a 700 ms warm-up, for 80 trials per build and 160 total. The timings cover stationary views on this host. Headed play and other hardware remain for instructor retest.

| View | Review draws · triangles, 5.3 → 5.4 | Low draws · triangles, 5.3 → 5.4 |
| --- | ---: | ---: |
| Original Painting View | 141 · 208,347 → 144 · 221,757 | 139 · 178,352 → 142 · 185,706 |
| Downhill | 134 · 190,461 → 136 · 200,841 | 132 · 162,833 → 134 · 168,051 |
| Village entry | 97 · 148,521 → 97 · 153,554 | 97 · 130,409 → 97 · 133,579 |
| Left primary road | 53 · 97,924 → 55 · 106,055 | 53 · 87,728 → 55 · 91,633 |
| Right primary road | 58 · 112,108 → 58 · 114,780 | 58 · 101,215 → 58 · 102,561 |
| First transverse street | 68 · 128,103 → 70 · 133,790 | 67 · 114,721 → 69 · 118,291 |
| Second transverse street | 78 · 119,721 → 79 · 123,800 | 77 · 105,762 → 78 · 108,113 |
| Church clearing | 84 · 132,508 → 85 · 137,973 | 84 · 118,137 → 85 · 121,442 |
| Olive grove | 67 · 121,332 → 69 · 128,233 | 66 · 106,092 → 68 · 109,303 |
| Outskirts | 108 · 162,571 → 110 · 168,791 | 107 · 143,092 → 109 · 146,979 |

All ranges below span the trials for both browsers and all ten views. GPU time is the trial median of asynchronous WebGL timer queries. Initial timings measure fresh nested HTTP page loads and include application startup and rendering. CPU submit covers issuing the render calls.

| Metric (ms) | Review 5.3 → 5.4 | Low 5.3 → 5.4 |
| --- | ---: | ---: |
| Median frame interval | 16.70 → 16.70 | 33.30 → 33.30–33.40 |
| p95 frame interval | 16.80–16.90 → 16.70–17.00 | 33.40–33.60 → 33.40–33.70 |
| p99 frame interval | 16.80–18.70 → 16.80–18.90 | 33.40–50.00 → 33.40–34.20 |
| Median GPU time | 6.52–10.83 → 5.33–10.00 | 6.27–12.34 → 3.96–11.29 |
| Median CPU submit | 0.50–4.10 → 0.50–4.60 | 0.40–2.60 → 0.50–3.10 |
| First render | 307.9–522.6 → 256.8–513.1 | 291.3–478.9 → 247.6–450.2 |
| Environment ready | 440.4–793.3 → 372.5–698.9 | 371.5–615.3 → 348.0–618.3 |
| Ground maps ready in 5.4, measured from ground load start | 12.0–46.3 | 12.7–46.1 |

The Original Painting View Review GPU means of the two trial medians were 10.65 → 9.76 ms in Chrome and 10.72 → 9.92 ms in Edge. The left road rose from 6.98 to 8.48 ms in Chrome Review and the right road from 9.81 to 10.45 ms in Edge Low. The final runs recorded 3,593 valid Review and 1,811 valid Low GPU samples with zero query disjoints, unexpected errors or context losses observed. The measured poses and timings are available by browser and preset. [Baseline Chrome](evidence/phase-5.4/baseline-metrics-chrome.json) · [Baseline Edge](evidence/phase-5.4/baseline-metrics-msedge.json) · [Final Chrome](evidence/phase-5.4/final-metrics-chrome.json) · [Final Edge](evidence/phase-5.4/final-metrics-msedge.json)

| Resource | Phase 5.3 | Phase 5.4 |
| --- | ---: | ---: |
| Vegetation and ornament placements, Review / Low | 639 / 346 | 807 / 418 |
| Unique landscape and building texture requests | 15 | 19 |
| Ground PNG response bodies | 0 B | 776,421 B |
| Ground texture RGBA8 mip-chain estimate | 0 B | 2,446,672 B (2.33 MiB) |
| Cold `/assets/` requests and response body total | 23 · 4,919,228 B | 27 · 5,741,829 B |
| Total static runtime files and bytes | 64 · 9,844,921 B (9.39 MiB) | 71 · 10,686,382 B (10.19 MiB) |

Four shared maps supply ground detail in both presets. Roads and ridges use their existing draw surfaces. The package grows by 841,461 bytes, including the four maps and the revised cypress. [Ground map inventory and sizes](phase-5.4-ground-materials.md)

## Reproduce

Use Node.js 22 or later from the project root. Build the reviewed `e2cb9ce` revision separately for matched baseline captures. The current coverage diagram can be regenerated without starting the browser.

```powershell
npm.cmd ci
npm.cmd run build
npm.cmd test
npm.cmd run test:geography
npm.cmd run test:browser
node tests/architecture-review.mjs
node tests/environment-review.mjs --output .review-output/phase-5.4-regression
node tests/phase-5.4-review.mjs --output .review-output/phase-5.4-regression
node tests/phase-5.4-review.mjs --stage baseline --capture --output .review-output/phase-5.4-capture
node tests/phase-5.4-review.mjs --capture --output .review-output/phase-5.4-capture
node tests/phase-5.4-review.mjs --stage baseline --measure --output .review-output/phase-5.4-capture
node tests/phase-5.4-review.mjs --measure --output .review-output/phase-5.4-capture
node scripts/environment-layout.mjs .review-output/phase-5.4-coverage
```

For headed exploration, run `npm.cmd run dev` and open the [world](http://localhost:8080/) and [vegetation inspector](http://localhost:8080/environment-review.html). [Teacher checklist](phase-5.4-instructor-review.md)
