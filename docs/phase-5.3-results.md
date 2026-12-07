# Phase 5.1–5.3 results

The instructor passed all eleven final Phase 4 checks and merged PR #5 at `6148c128a5a958ba78b14d851c4dbb3f7ee7c66c`. The merged build was frozen before implementation. Phase 5.1–5.3 applies the shared catalogue to the 26 simplified houses, refines the cypress and adds regional plantings under the existing night lighting. The five accepted `.blend` and GLB hashes match the Phase 4 records. The camera, roads, sky directions, panorama, IGN ridge, playable terrain and walking settings use the accepted source. [Decision D25–D26](decision-log.md) · [Accepted building hashes](evidence/phase-4-final/model-metrics.json)

## Geometry, materials and placement

The 26 simplified houses use 14 shared materials in 16 instanced batches and 15 unique 128² maps. The copied catalogue and maps add 179,544 bytes. The 15 shared maps contribute an estimated 1.25 MiB with mipmaps. The 301,800 byte foreground cypress uses two opaque primitives, 7,802 triangles and two additional maps. Procedural vegetation uses two shared vertex-colour materials and zero maps. [Material architecture](phase-5.1-building-materials.md) · [Cypress and procedural mesh statistics](phase-5.2-vegetation-assets.md)

| Placement group | Count |
| --- | ---: |
| Foreground cypress, general cypresses, olives | 1 + 6 + 32 |
| Grass, poppies, pale flowers | 263 + 58 + 61 |
| Rosemary-like shrubs, lavender-like stems, wheat | 84 + 28 + 39 |
| Terracotta pots, low stones, stone bench | 9 + 57 + 1 |
| Total vegetation and new ornaments | **639** |

Zone A–G totals are 40, 132, 38, 78, 55, 30 and 266. Review enables 639 placements and 107,804 vegetation and ornament triangles before frustum culling. Low enables 346 and 76,885, keeping the same trees, pots, bench, collision and landmark. At a 1920 × 1080 viewport, Low uses a 1382 × 777 render buffer in the captured browser. The two retained field walls are separate from those placement totals. Phase 4 used four cypresses, 24 olives and 204 field-brush instances, accounting for 18,080 vegetation triangles plus 912 wall triangles. [Phase 4 inventory](evidence/phase-5/baseline-placement-inventory.json) · [Phase 5 placement proof](evidence/phase-5/placement-inventory.json)

## Original Painting View and matched visuals

![Matched Phase 4 and Phase 5.3 Original Painting View at both review proportions](evidence/phase-5/painting-before-after.webp)

The cypress keeps its world anchor and exact model apex at both proportions. On actual matched JPEGs, the cypress masks intersect over 97.81% at 1250 × 1000 and 97.86% at 1920 × 1080 in the upper 55% of the frame. The thresholded tip moves one raster row. The sampled upper-right sky region has zero changed pixels above a max-channel difference of 16. The narrower lower crown exposes the trunk, and new houses acquire texture and colour without changing their volume. Church, mountain and sky alignment are preserved. Full projected geometry masks over the whole tree also capture the intentional lower-crown difference. [Geometry projection](evidence/phase-5/cypress-projection-metrics.json) · [Actual browser frame data](evidence/phase-5/final-world.json)

| What to inspect | Actual rendered proof |
| --- | --- |
| 5:4 and 16:9 painting frames, and walking lens from the same pose | [Painting comparison](evidence/phase-5/painting-before-after.webp) · [Same spot at walking FOV](evidence/phase-5/final-painting-walking.jpg) |
| Cypress from front, side, rear and elevated viewpoints | [Cypress before and after](evidence/phase-5/cypress-before-after.webp) · [Neutral and night trees](evidence/phase-5/trees-neutral-night.webp) |
| Downhill verge, entrance, west and east branches, both transverse streets and church | [Matched village scenes](evidence/phase-5/village-before-after.webp) · [Downhill](evidence/phase-5/final-downhill.jpg) · [Church surroundings](evidence/phase-5/final-church.jpg) |
| Textured simplified houses beside detailed buildings | [Mixed houses](evidence/phase-5/final-mixed-houses.jpg) · [Pots at house entrances](evidence/phase-5/final-potted-plants.jpg) |
| Olive grove, seasonal flowers, grasses and shrubs | [Matched garden and countryside](evidence/phase-5/garden-before-after.webp) · [Olive grove](evidence/phase-5/final-olive-grove.jpg) · [Roadside vegetation](evidence/phase-5/final-roadside-plants.jpg) |
| Plant inspection under neutral and night lighting | [Plant comparison sheet](evidence/phase-5/plants-neutral-night.webp) · [Inspector page](evidence/phase-5/vegetation-inspector.jpg) |

## Clearance, asset failures and regression

The minimum new-placement margin from the road edge to a plant or ornament envelope is approximately 0.406 m. This includes space for the 0.32 m player radius. Terrain height, building exclusions and access to doors were checked along with retained open outdoor areas. The two field walls, larger trees and bench use lightweight collision. The foreground tree's occupied lower band stays inside its approved trunk radius. Small plants and ornamental pots remain decorative. The original five routes were traversed at both speeds, with uphill and downhill movement and 0.10 m maximum collision substeps. [Layout diagram](evidence/phase-5/landscape-placement.svg) · [Clearance rules and test scope](phase-5.3-landscape-layout.md)

Unit tests passed 30/30 at the merged baseline and 40/40 after integration. The final full world, architecture and environment browser suites passed in desktop Chrome 158.0.8127.108 and Edge 158.0.4370.61. Dedicated checks rendered all 26 textured houses with native WebGPU and forced WebGL 2 TSL, checked shared resource requests and mode switching, held the cypress response while walking, and removed the GLB or one limestone map. The missing tree keeps its original proxy. The missing map leaves 22 fully textured houses and four limestone houses usable with fallback colour. The world stayed navigable. No unexpected JavaScript errors or graphics context loss were observed in the executed suites. [Chrome environment trace](evidence/phase-5/functional-chrome.json) · [Edge environment trace](evidence/phase-5/functional-msedge.json)

All four geographic tests passed. The local IGN DEM is 11,200,000 bytes with SHA-256 `f328dd5657cd20fb4041887fcfc08c0bcc0e0afb35a547813a7c441077395be6`. Git and the static build exclude it. A build from a folder with spaces and Unicode, invoked from a different working directory, produced 64 byte-matching runtime files. The copied cypress `.blend` reopened with 69 meshes and two packed relative images. The nested HTTP browser runs used local-only requests. Physical cross-drive copying remains untested. [Geographic record](phase-2-geographic-data.md)

## Matched performance

The 80 three-second trials cover ten fixed poses, two repeats, two builds and two browsers. They used WebGL 2 in hardware-accelerated headless mode on Windows 11 Education with Intel UHD Graphics 770, ANGLE D3D11 driver 30.0.101.1002, 1920 × 1080 at DPR 1, Review quality and Hybrid C frozen at 8 s. The same test method waits for the relevant scene resources and warms each pose before sampling. The table reports the mean of two per-trial GPU medians in each case.

| View | Visible draws / triangles, Phase 4 → Phase 5.3 | Chrome GPU ms | Edge GPU ms |
| --- | ---: | ---: | ---: |
| Original Painting View | 77 / 120,905 → 141 / 208,347 | 9.37 → 10.70 | 9.48 → 10.75 |
| Downhill road | 68 / 118,061 → 134 / 190,461 | 7.76 → 10.15 | 8.41 → 9.85 |
| Entrance | 61 / 115,653 → 97 / 148,521 | 6.99 → 9.85 | 7.45 → 8.84 |
| Left branch | 25 / 83,063 → 53 / 97,924 | 5.81 → 9.92 | 5.70 → 7.90 |
| Right branch | 34 / 97,399 → 58 / 112,108 | 8.48 → 9.72 | 8.77 → 10.23 |
| First cross street | 41 / 104,978 → 68 / 128,103 | 8.33 → 9.29 | 8.12 → 9.28 |
| Second cross street | 41 / 92,573 → 78 / 119,721 | 6.33 → 8.14 | 7.39 → 8.08 |
| Church side | 49 / 107,231 → 84 / 132,508 | 8.74 → 9.51 | 8.76 → 9.89 |
| Outskirts | 67 / 117,149 → 108 / 162,571 | 7.17 → 9.83 | 7.10 → 9.14 |
| Olive grove | 29 / 84,888 → 67 / 121,332 | 6.26 → 9.35 | 5.99 → 7.97 |

| Measurement | Phase 4 | Phase 5.3 |
| --- | ---: | ---: |
| Frame interval median across trials | 16.70 ms | 16.70 ms |
| Frame interval p95 range | 16.70–16.90 ms | 16.70–16.80 ms |
| Frame interval p99 range | 16.80–17.10 ms | 16.80–17.20 ms |
| First render | 224.3–494.5 ms | 322.4–529.6 ms |
| Five detailed buildings ready | 303.8–585.6 ms | 478.5–681.5 ms |
| Plant and shared material resources ready | — | 465.4–675.7 ms |
| Local asset body bytes | 4,437,884 | 4,919,228 |
| Static build bytes / files | 9,321,525 / 41 | 9,844,921 / 64 |

Final material loading took 56.1–133.7 ms and the foreground cypress 85.5–171.3 ms, including local download and preparation. GPU timers reported 7,210 baseline and 7,196 final valid samples, without observed disjoints. At the final painting pose, Low lowers submitted triangles from 208,347 to 178,352 and draw calls from 141 to 139. Several spatial groups still contain retained plants, so the principal Low savings come from instance count, triangles and render resolution. Review raises GPU work and first-render time on this host. Interactive experience in a headed browser remains a teacher check. In later profiling, consider further material grouping and simplified distant canopies when a measured hotspot warrants them. [Baseline Chrome](evidence/phase-5/baseline-metrics-chrome.json) · [Baseline Edge](evidence/phase-5/baseline-metrics-msedge.json) · [Final Chrome](evidence/phase-5/final-metrics-chrome.json) · [Final Edge](evidence/phase-5/final-metrics-msedge.json)

## Reproduce

Build from the repository root with Node.js 22 or later. Build the exact accepted Phase 4 commit separately and supply its `dist/` for baseline captures and benchmarks. Keep scratch captures under `.review-output` if retaining the Phase 5 review record.

```powershell
npm.cmd ci
npm.cmd run build
npm.cmd test
npm.cmd run test:geography
npm.cmd run test:browser
node tests/architecture-review.mjs
node tests/environment-review.mjs --output .review-output/phase-5-capture
node tests/environment-review.mjs --stage baseline --capture --root .review-output/phase-5-baseline-dist --output .review-output/phase-5-capture
node tests/environment-review.mjs --stage final --capture --output .review-output/phase-5-capture
node tests/environment-review.mjs --stage baseline --measure --root .review-output/phase-5-baseline-dist --output .review-output/phase-5-capture
node tests/environment-review.mjs --stage final --measure --output .review-output/phase-5-capture
```

For interactive use, run `npm.cmd run dev` and open the [world](http://localhost:8080/), [landscape inspector](http://localhost:8080/environment-review.html) or [architecture inspector](http://localhost:8080/architecture-review.html). [Teacher review checklist](phase-5.3-instructor-review.md)

## Later phases

Phase 5.4 covers road surfaces and distant ground materials. Phase 5.5 covers lighting and atmosphere, with the current night scene available for comparison. Phase 5.6 covers optional animation, wind and sound. Their scope and acceptance require separate authorizations. Phase 6 can evaluate the five preserved outdoor area categories for question placement. [Authorized scope](../Plan.md)
