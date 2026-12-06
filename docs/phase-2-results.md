# Phase 2 results

This report records the original 1.9 m/s Phase 2 baseline. The linked world metrics now include the Phase 2.1 paces. [Phase 2.1 navigation, data and portability verification](phase-2.1-results.md)

Phase 2 extends the accepted sky study into a walkable hillside, road and village within the same local static application. Hybrid C is the default on direct WebGL 2. A and B, the controlled painting frame and the bounded C TSL comparison remain available. Sky rendering and movement share the same render loop. Gate 2 awaits the instructor's walk and layout review. [Review checklist](phase-2-instructor-review.md)

## Rendered evidence

![Comparison of viewpoints along the walkable route](evidence/phase-2/viewpoint-comparison.webp)

| Area | Rendered Chrome captures |
| --- | --- |
| Hillside | [Original Painting View](evidence/phase-2/original-painting-view.jpg) · [Downhill road](evidence/phase-2/downhill-road.jpg) · [Looking uphill](evidence/phase-2/looking-uphill.jpg) |
| Village approach and branches | [Village entry](evidence/phase-2/village-entry.jpg) · [Left branch](evidence/phase-2/left-branch.jpg) · [Right branch](evidence/phase-2/right-branch.jpg) |
| Cross streets | [First transverse street](evidence/phase-2/first-transverse-street.jpg) · [Second transverse street](evidence/phase-2/second-transverse-street.jpg) |
| Village and surroundings | [Church side](evidence/phase-2/church-side.jpg) · [Village outskirts](evidence/phase-2/village-outskirts.jpg) · [Sky from inside the village](evidence/phase-2/village-sky.jpg) |
| Maps and profiles | [Top-down world layout](evidence/phase-2/world-layout.svg) · [Geographic reference](evidence/phase-2/geography-reference.svg) · [Measured profiles](evidence/phase-2/geography-profiles.svg) · [Measured profile versus rendered ridge mesh](evidence/phase-2/geography-world-comparison.svg) |

Captures use C, the pinned Three.js r187 renderer, the 1250 × 1000 painting frame and deterministic sky time. The regular 16:9 desktop frame is covered by the browser checks and timings. [Capture definitions](../tests/browser-review.mjs) · [Viewpoints](../src/viewpoints.js)

## Functional checks

| Check | Result |
| --- | --- |
| Verified `main` baseline at `69e626981a56293c162d4da62ca2a75c3e37fc0a` | Four Phase 1 unit checks, static build and existing browser suite passed. |
| Phase 2 unit checks | 10 passed, including the 4 retained Phase 1 checks. Ground samples match render triangles, road crossings match ground plus lift, topology is connected, all five routes can be followed in both directions, building collision holds, and diagonal speed, boundaries and local grade are constrained. The viewpoint-derived test now checks all 13 grounded production presets. |
| Chrome and Edge regression | Both passed. Existing coverage includes A/B/C switching, world-fixed optics, seam and zenith, natural occlusion, motion, quality, painting frame, Clean View, fullscreen, nested static HTTP and TSL backend checks. Updated scene checks use the Phase 2 viewpoints and rigid building collider fixtures. No unexpected runtime requests, uncaught errors or observed GPU context loss. |
| Continuous route and grounding | The browser itinerary applied 3,698 increments over 688.76 m, including the 135.00 m descent in both directions, both 99.19 m branches and both 44.00 m cross streets. No intermediate pose reset occurred. The maximum horizontal step was 0.19 m, ground error was within 1.6 × 10⁻¹⁵ m, and the net descent was 16.26 m. The itinerary uses simulated input time, about 71.05 s per downhill or uphill pass. |
| Movement and collision | Browser checks used keyboard and mouse input and exercised standing, orientation, held-input clearing on return, and restoration from multiple village positions. Deterministic cases stopped at 0.321 m from a rotated house facade and 0.389 m from the church, respected the eastern boundary at X 149.68 m, and covered 0.76 m for both straight and diagonal input. |
| Sky and occlusion | A/B/C showed zero RGB translation difference for the isolated sky at equal rotation. The test classified 46.91–47.04% of canonical image samples as geometry occluding the sky. Across the rear seam, mean pixel differences were 0.424–0.434 per channel on a 0–255 scale. |
| Geographic inputs | The bounded IGN download matched the recorded SHA-256. The Python generator and ridge comparison passed their `--check` reruns. Source and artistic geometry share a plotted comparison with independent units. |

The nested browser suite served the built site over loopback HTTP. It validates capabilities on the installed browsers. The instructor's walk is pending. [Navigation details](phase-2-navigation.md) · [Geographic processing checks](phase-2-geographic-data.md)

## Measurement protocol

The automated measurements used C at review quality, 1920 × 1080 drawing buffer, DPR 1, hidden UI, frozen sky time of 8 s, 1.2 s warm-up and a full-turn yaw sweep with sinusoidal pitch. Each scenario opened a fresh browser context. OS and GPU driver caches were uncontrolled. Measure `requestAnimationFrame` intervals with nearest-rank percentiles, CPU submit over `renderer.render()` and WebGL 2 full-scene GPU duration when valid disjoint timer queries are available. 1% low FPS is 1,000 divided by the mean of the slowest 1% of frame intervals. The first-render clock begins at study module entry and ends at the first completed render submission. It excludes browser startup.

On 2026-12-06 at 12:35–12:40 UTC, Chrome 158.0.8127.108 and Edge 158.0.4370.61 ran headless on Windows 11 Education 26H2 build 26300.9974, with Intel UHD Graphics 770 hardware acceleration through ANGLE D3D11 and driver 30.0.101.1002. The separately enumerated Microsoft Basic Render Driver was unused. The timing build and final capture use identical hillside and street camera setups. A church-side viewpoint adjustment and fuller attribution label were applied before the final capture and regressions. [Chrome metrics](evidence/phase-2/metrics-chrome.json) · [Edge metrics](evidence/phase-2/metrics-msedge.json)

## Measured performance

Timing cells are averages of per-trial summaries. Measurements are stationary yaw and pitch sweeps from each position. The movement and safety checks above exercise traversal independently.

| Browser and WebGL 2 C test | Repeats | Median / p95 / p99 (ms) | 1% low (FPS) | CPU submit median (ms) | Full-scene GPU median (ms) |
| --- | --- | ---: | ---: | ---: | ---: |
| Chrome · Phase 1 hillside | 2 × 5 s | 31.25 / 31.70 / 32.10 | 26.21 | 0.70 | 7.10 |
| Chrome · Phase 2 hillside | 2 × 5 s | 31.25 / 31.80 / 32.10 | 31.08 | 0.60 | 7.47 |
| Chrome · Phase 2 hillside | 3 × 30 s | 31.23 / 31.73 / 32.00 | 31.17 | 0.63 | 7.43 |
| Chrome · Phase 2 village street | 2 × 5 s | 31.25 / 31.80 / 32.05 | 30.98 | 0.90 | 5.52 |
| Edge · Phase 1 hillside | 2 × 5 s | 31.20 / 31.70 / 31.90 | 31.35 | 0.70 | 6.97 |
| Edge · Phase 2 hillside | 2 × 5 s | 31.25 / 31.70 / 31.95 | 31.25 | 0.55 | 7.21 |
| Edge · Phase 2 hillside | 3 × 30 s | 31.27 / 31.70 / 31.93 | 30.27 | 0.63 | 7.40 |
| Edge · Phase 2 village street | 2 × 5 s | 31.30 / 31.70 / 31.90 | 31.32 | 0.95 | 5.61 |

The comparable five-second hillside runs added 0.37 ms of median GPU time in Chrome and 0.24 ms in Edge on this host. Fixed-protocol Phase 2 hillside readings were 37 draws and 86,275 triangles versus 33 and 46,664 in Phase 1. The measured Phase 2 street view used 19 draws and 81,009 triangles. The 14 Phase 2 timing trials recorded zero context losses and no disjoint timer results. Native WebGPU and forced TSL WebGL 2 were exercised in the functional cross-check. Their TSL paths retain their Phase 1 scope. [Phase 1 method and data](phase-1-results.md)

A first C render from a new browser context took 466.3 ms Chrome and 436.1 ms Edge in the first hillside scenario. Subsequent fresh contexts in the same browser process took 232.9–235.9 ms Chrome and 238.2–249.6 ms Edge. Phase 1 C's comparable study-module-to-submit measurements were 217.1 and 215.9 ms. First-render variation includes scene setup, pipeline creation and uploads. C still requests a 1,308,796-byte panorama with 1,309,096 bytes transferred including response overhead, and a 42.67 MiB estimated mipmapped footprint. The generated gravel adds 87,380 bytes of estimated mipmapped RGBA8 storage with no separate transfer.

The playable ground geometry has 41,888 triangles and 1,015,788 bytes of position, color and index attributes. Road geometry has 9,627 triangles and 1,270,764 bytes of vertex attributes. The six village geometry batches use 3,894 bytes of base attributes, plus instance matrices and colors. They render 8,854 triangles when all batches are drawn. Terrain and model geometry are generated in memory from source modules. The static build contains 26 files totaling 5,952,249 bytes (5.68 MiB), including the panorama and local Three.js modules for direct WebGL 2 and the TSL experiment. The 12 raster evidence files total 1,144,019 bytes and stay outside the static build. [Geometry counts and attribute sizes](evidence/phase-2/world-metrics.json)

Headless frame intervals correspond to about 32 FPS and do not reach the Phase 1 trial median/p95 limits of 17/22 ms. Displayed cadence and comfort on an instructor-selected headed device remain open. The GPU measurements apply to the identified adapter and driver.

## Commands and handoff

```powershell
npm.cmd test
npm.cmd run build
npm.cmd run test:browser
npm.cmd run review:capture -- --output .review-output/phase-2
npm.cmd run review:measure -- --profile terrain --duration 30000 --runs 3 --output .review-output/phase-2
node scripts/world-layout.mjs
node scripts/geography/compare-ridges.mjs --check
```

The recorded benchmark used `node.exe tests/browser-review.mjs --measure --duration 30000 --runs 3` with the default terrain profile and tracked evidence directory, exit 0. The final build, `node.exe tests/browser-review.mjs --capture` and `node.exe tests/browser-review.mjs` exited 0. `npm.cmd run dev` built and started the server; it was stopped after startup. An initial sandboxed Chrome connection to the root path was blocked by loopback restrictions. A repeat with local network access reported HTTP 200, C on WebGL 2, the canonical grounded pose and a 1920 × 1080 drawing buffer. [Local startup](../README.md) · [Asset and licence ledger](phase-2-provenance.md) · [Decision log](decision-log.md)

The review branch starts at verified `main` after PR #2. The work covers playable ground, routes, provisional architecture and collision, geographic reference, evidence and verification. The instructor controls advancement at Gate 2. [Gate 2 checklist](phase-2-instructor-review.md)
