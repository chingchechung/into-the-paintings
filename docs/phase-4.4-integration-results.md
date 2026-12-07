# Phase 4.4 integration and comparison

The comparison baseline is the accepted two-building revision `a48146810f2526253749bff0410e28094143df1d` of [draft PR #5](https://github.com/chingchechung/into-the-paintings/pull/5). The integrated world has the five detailed placements and 26 simplified houses. The accepted church and west house retain their Phase 4.1 source bytes, GLB bytes and geometry signatures. [Phase 4.1 acceptance](decision-log.md) · [All five file hashes and Khronos results](evidence/phase-4-final/model-metrics.json)

| Anchor | GLB bytes | Meshes / primitives / materials | Triangles | Embedded 128² maps |
| --- | ---: | ---: | ---: | ---: |
| `church` | 1,130,712 | 8 / 8 / 8 | 14,658 | 10 |
| `west-branch-house` | 502,784 | 9 / 9 / 9 | 5,808 | 12 |
| `east-branch-house` | 573,608 | 8 / 8 / 8 | 7,046 | 10 |
| `first-cross-house` | 478,804 | 9 / 9 / 9 | 5,274 | 12 |
| `second-cross-house` | 443,180 | 9 / 9 / 9 | 4,759 | 12 |
| Total | 3,129,088 | 43 / 43 / 43 | 37,545 | 56 |

## Independent loading and site clearance

The first frame uses the 31 proxies. The world derives detailed IDs from the existing replacement candidates. A model passes checks for identity, ground pivot, façade, metric envelope and decoded painted, normal and emissive surfaces before replacing its own proxy. Missing, corrupt and wrong-anchor payloads leave their proxies and are reported in diagnostics. Successful peers replace their own proxies and the world remains navigable while loading. [Runtime](../src/architecture.js) · [Interaction and fault checks](../tests/architecture-review.mjs)

The existing rectangular gameplay collision and 0.10 m substep are retained. The geometry audit clips actual GLB triangles at the plinth plus 1.98 m, covering the eye-height band with reserve. It bounds below-band render geometry with an expanded rectangle and measures the distance to the existing swept player centre. This guards visual contact with protrusions such as the threshold and window drip sills while leaving the accepted footprint as the gameplay collision. The conservative road figure subtracts the road half-width, the 0.32 m radius, and half the 0.05 m sampling interval. The footing contact check samples a 21 × 21 plan grid per anchor.

| Anchor | Low extension X / Z | Minimum player-centre to low geometry | Closest road and clearance lower bound |
| --- | --- | ---: | --- |
| Church | 0.048 / 0.125 m | 0.186 m | East branch, 3.260 m |
| West branch | 0.136 / 0.136 m | 0.128 m | West branch, 1.432 m |
| East branch | 0.136 / 0.136 m | 0.128 m | East branch, 2.236 m |
| First cross | 0.000 / 0.136 m | 0.184 m | First cross, 3.062 m |
| Second cross | 0.136 / 0.136 m | 0.128 m | Second cross, 2.849 m |

The sampled footing bottom sits at least 0.203 m below the ground and each wall base has at least 0.119 m of plinth above the highest sample. Straight and diagonal approaches to each house and the church stopped outside the collider at 3.8 and 5.7 m/s. The complete roads were traversed at both speeds in both tested browsers. [Clearance method and data](../scripts/architecture/building-clearance.mjs) · [Collision tests](../tests/architecture.test.mjs)

## Original Painting View and visual evidence

![Phase 4.1 and Phase 4.4 Original Painting View at 5:4 and 16:9](evidence/phase-4-final/painting-before-after.webp)

The projected church spire tip remains at (703.748, 650.782) px at 1250 × 1000 and (1045.048, 702.845) px at 1920 × 1080. Each new terracotta cap peaks 0.054 m above its proxy ridge. Using a max-channel image difference threshold above 16 in the matched JPEGs, changes stay within the distant village footprint. The sampled upper 58% registers zero changes at both resolutions. The camera, mountain and cypress alignment, original 49.5° and walking 62° lenses, and 1.5 s transition are retained. [Two-model camera data](evidence/phase-4-final/baseline-world.json) · [Five-model camera and silhouette data](evidence/phase-4-final/final-world.json)

| Actual rendered views | Evidence |
| --- | --- |
| Street and model comparisons | [Village before and after](evidence/phase-4-final/village-before-after.webp) · [Three new houses at their street anchors](evidence/phase-4-final/houses-in-world-before-after.webp) · [Four houses](evidence/phase-4-final/four-houses.webp) · [All five buildings](evidence/phase-4-final/five-buildings.webp) |
| East branch | [Four façades](evidence/phase-4-final/east-branch-house-facades.webp) · [Elevated and close details](evidence/phase-4-final/east-branch-house-details.webp) · [Neutral and village night](evidence/phase-4-final/east-branch-house-lighting.webp) · [Inspector](evidence/phase-4-final/inspector-east-branch-house.jpg) |
| First cross | [Four façades](evidence/phase-4-final/first-cross-house-facades.webp) · [Elevated and close details](evidence/phase-4-final/first-cross-house-details.webp) · [Neutral and village night](evidence/phase-4-final/first-cross-house-lighting.webp) · [Inspector](evidence/phase-4-final/inspector-first-cross-house.jpg) |
| Second cross | [Four façades](evidence/phase-4-final/second-cross-house-facades.webp) · [Elevated and close details](evidence/phase-4-final/second-cross-house-details.webp) · [Neutral and village night](evidence/phase-4-final/second-cross-house-lighting.webp) · [Inspector](evidence/phase-4-final/inspector-second-cross-house.jpg) |

## Functional and geographic verification

- `npm.cmd test` passed 30/30, covering sky directions, terrain, road graph, speed, input-sensitive camera states, asset identity and dimensions, individual proxy removal and clearance at both paces. The same baseline passed its 22 unit checks.
- `npm.cmd run build` produced 41 files with the pinned local Three.js r187 and addons. Both browser suites passed on Chrome 158.0.8127.108 and Edge 158.0.4370.61. The full regression exercised both paces, camera restoration, all A/B/C sky modes, fullscreen, Clean View, native WebGPU and the forced WebGL 2 TSL path. The focused suite used actual GLBs and local requests under a nested URL and exercised inspector controls, loading races and failure recovery. No unexpected JavaScript errors or graphics context loss were observed by these suites.
- `npm.cmd run test:geography` passed 4/4. The original IGN snapshot remains 11,200,000 bytes, SHA-256 `f328dd5657cd20fb4041887fcfc08c0bcc0e0afb35a547813a7c441077395be6`. The file is excluded from Git and static output. [Geographic source and verification](phase-2-geographic-data.md)
- A copy in a path with spaces and Unicode was built from a different working directory. Its file list and all 41 runtime hashes matched the primary build. All five `.blend` sources reopened there with matching content digests and packed relative paths. Physical cross-drive copying remains untested.

## Matched performance

The 64 five-second trials compare the same eight 1920 × 1080 poses at DPR 1 in Chrome 158.0.8127.108 and Edge 158.0.4370.61. Each browser ran two trials per pose and build. Both builds used hardware-accelerated headless Windows 11 Education with Intel UHD Graphics 770, ANGLE D3D11 and driver 30.0.101.1002. WebGL 2 Review used Hybrid C frozen at 8 s. Each pose used a new browser context with HTTP cache disabled, then waited for models and warmed for 1.2 s before sampling. The GPU columns average the two trial medians per pose.

| View | Draw calls / triangles, Phase 4.1 → 4.4 | Chrome GPU median ms | Edge GPU median ms |
| --- | --- | ---: | ---: |
| Original Painting View | 51 / 104,894 → 77 / 120,905 | 10.42 → 11.55 | 9.84 → 11.23 |
| Downhill approach | 42 / 102,050 → 68 / 118,061 | 11.78 → 11.54 | 11.71 → 9.12 |
| Church side | 31 / 98,266 → 49 / 107,231 | 11.64 → 10.92 | 10.00 → 12.56 |
| West branch | 27 / 85,016 → 27 / 83,948 | 10.82 → 11.84 | 12.17 → 10.65 |
| East branch | 14 / 77,800 → 22 / 83,778 | 8.99 → 12.20 | 9.11 → 12.10 |
| First transverse street | 26 / 93,810 → 44 / 102,775 | 11.40 → 11.98 | 12.32 → 12.19 |
| Second transverse street | 14 / 77,800 → 23 / 81,491 | 10.10 → 12.17 | 10.27 → 11.30 |
| Mixed village street | 36 / 99,702 → 54 / 108,667 | 11.96 → 12.01 | 11.64 → 12.76 |

| Measurement | Phase 4.1 | Phase 4.4 |
| --- | ---: | ---: |
| Trial frame-interval median range | 18.0–20.3 ms | 18.6–20.4 ms |
| Trial frame-interval p95 range | 19.7–22.3 ms | 21.2–22.0 ms |
| Trial frame-interval p99 range | 21.2–23.4 ms | 21.7–23.1 ms |
| Module entry to first frame | 230.7–510.6 ms | 226.9–461.8 ms |
| Module entry to all detailed models placed | 287.8–568.4 ms | 308.0–578.1 ms |
| Total GLB body bytes | 1,633,496 | 3,129,088 |
| Loopback GLB transfer bytes with HTTP overhead | 1,634,096 | 3,130,588 |
| Building textures, estimated RGBA8 with mips | 1.83 MiB | 4.67 MiB |
| Complete static build bytes / files | 7,823,918 / 38 | 9,321,024 / 41 |

Per-model final loader time, including local transfer, decoding and placement, was 71.5–78.3 ms for the church, 71.1–122.2 ms for west, 73.7–124.5 ms for east, 71.8–149.6 ms for first cross and 73.4–150.3 ms for second cross. Both benchmarks recorded valid GPU timing without disjoint observations. The church-side GPU change differed by browser. At the mixed street it increased by approximately 0.05 ms in Chrome and 1.12 ms in Edge. The east branch increased by about 3 ms on both. These are headless measurements. First-visit behaviour and interactive display smoothness are pending instructor review in a normal window.

Material batching is already in use at 8–9 primitives per model. For future simplified buildings, measure instancing with shared textures before considering changes to the five self-contained GLBs. The east roof geometry and the existing accepted assets remain intact for Gate 4 review. [Baseline Chrome](evidence/phase-4-final/baseline-metrics-chrome.json) · [Baseline Edge](evidence/phase-4-final/baseline-metrics-msedge.json) · [Final Chrome](evidence/phase-4-final/final-metrics-chrome.json) · [Final Edge](evidence/phase-4-final/final-metrics-msedge.json)

## Local reproduction

Use `npm.cmd ci` and `npm.cmd run dev` for the [world](http://localhost:8080/) and [architecture inspector](http://localhost:8080/architecture-review.html). The test and capture commands run from the repository root. Build the accepted Phase 4.1 commit separately for baseline captures and measures, and pass its static output with `--root`.

To reproduce the historical Phase 4.1 comparison against the Phase 3 proxy world, run the harness at `a48146810f2526253749bff0410e28094143df1d`. Its evidence stays under `docs/evidence/phase-4/`.

```powershell
npm.cmd test
npm.cmd run build
npm.cmd run test:geography
npm.cmd run test:browser
node tests/architecture-review.mjs
node tests/architecture-review.mjs --stage baseline --capture --root .review-output/phase-4.4-baseline-dist --output .review-output/phase-4.4-evidence
node tests/architecture-review.mjs --stage final --capture --baseline .review-output/phase-4.4-evidence --output .review-output/phase-4.4-evidence
node tests/architecture-review.mjs --stage baseline --measure --root .review-output/phase-4.4-baseline-dist --output .review-output/phase-4.4-evidence
node tests/architecture-review.mjs --stage final --measure --output .review-output/phase-4.4-evidence
```

[Blender and GLB verification commands](phase-4.2-results.md) · [Gate 4 instructor checklist](phase-4-instructor-review.md)
