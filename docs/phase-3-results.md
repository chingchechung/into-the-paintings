# Phase 3 results

Phase 3 proposes a closer view of the village and a camera transition from looking at the opening composition to exploring the same world. The branch `feature/phase-3-composition` starts from verified `main` at `8837b8c74a46511ca316a332877567641bc99697`, the merge of PR #3. The instructor accepted all nine Phase 2 and Phase 2.1 checks. The new proposal awaits visual acceptance and a personal walk at Gate 3. [Decisions D18–D20](decision-log.md) · [Instructor review](phase-3-instructor-review.md)

## Before and after

![Matched 5:4 Phase 2.1 baseline and Phase 3 P3 proposal](evidence/phase-3/before-after.webp)

P3 combines a 34 m closer grounded start, a 49.5° painting lens, a clearer church spire, a wider roof band and a left cypress that reaches the bottom edge. The nearest road curves toward the lower right. In the same 5:4 frame, the visible village bounding region grows from **50.0% × 16.0%** to **62.2% × 22.25%** of the frame dimensions. The church's spire rises from 3.5% to 5.5% of frame height and the visible road geometry falls from 4.29% to 1.96% of frame area. The sample-based far ridge and existing Hybrid C sky stay fixed in world space. [All candidates and screen coordinates](phase-3-composition-analysis.md) · [Layout, clearance and five replacement transforms](phase-3-world-layout.md)

| Evidence | Project renders |
| --- | --- |
| Phase 2.1 baseline | [1250 × 1000](evidence/phase-3/baseline-painting-1250.jpg) · [1920 × 1080](evidence/phase-3/baseline-painting-1920.jpg) · [Downhill](evidence/phase-3/baseline-hillside.jpg) · [Village sky](evidence/phase-3/baseline-street.jpg) |
| Candidate studies | [P1](evidence/phase-3/candidate-p1.jpg) · [P2](evidence/phase-3/candidate-p2.jpg) · [P3](evidence/phase-3/candidate-p3.jpg) |
| Selected opening | [1250 × 1000](evidence/phase-3/final-painting-1250.jpg) · [1280 × 720](evidence/phase-3/final-painting-1280.jpg) · [1920 × 1080](evidence/phase-3/final-painting-1920.jpg) · [Walking lens at same location](evidence/phase-3/final-walking-same-position.jpg) |
| Exploration and return | [Downhill after transition](evidence/phase-3/final-downhill.jpg) · [Village street](evidence/phase-3/final-street.jpg) · [Church side](evidence/phase-3/final-church.jpg) · [Sky inside village](evidence/phase-3/final-village-sky.jpg) · [Returned to Original Painting View](evidence/phase-3/final-returned.jpg) |
| Measurements | [Camera baseline](evidence/phase-3/baseline-camera.json) · [Final camera and motion](evidence/phase-3/final-camera.json) · [Anchor diagram](evidence/phase-3/composition-anchors.svg) |

![Five rendered frames of the camera transition while the grounded player walks](evidence/phase-3/transition-sequence.webp)

On the first nonzero movement command, the player moves and the camera starts the 1.5 s change from 49.5° to 62° vertical FOV. Only FOV interpolates. The direction remains immediately mouse-controlled at the grounded 1.66 m eye height. The lens reaches Walking View even if input is released. The system reduced-motion preference selects the walking lens immediately, and Original Painting View restores the canonical pose and lens from either mode. The clean returned 5:4 image at sky time 8 s matches the opening JPEG byte for byte. [State, input and aspect policy](phase-3-camera-transition.md)

The five panels show 0%, 25%, 50%, 75% and 100% lens progress with sky time fixed at 8 s. Their vertical FOVs are **49.50°, 51.45°, 55.75°, 60.05° and 62.00°**. The initial 25 ms movement update already advances the player 0.095 m before the lens has changed. At the subsequent panels, the cumulative horizontal displacement is **1.52, 2.95, 4.37 and 5.80 m**. These frames use the production movement and camera logic with explicit elapsed time for reproducible capture. [Raw transition poses](evidence/phase-3/final-camera.json)

## Verification

The immutable Phase 2.1 baseline build returned exit 0 for the 13 original unit tests, four geographic tests and both browsers' full regressions. The selected world passes 19 unit tests. The five new camera tests cover elapsed-time interpolation, projection-only movement, reset and reduced motion. An additional world check validates replacement IDs and unobstructed road shoulders. The route timing assertion now checks **26.8 s at ordinary pace and 17.9 s with Shift** due to the shorter downhill centre line. [World tests](../tests/world.test.mjs) · [Camera tests](../tests/camera-view.test.mjs)

The Chrome and Edge production-input checks passed in the selected build. They covered Shift-only and opposing keys, first-frame movement, releasing movement while interpolation continues, mouse drag, unchanged world transforms, sky clock preservation, repeated returns from different viewpoints, resize and fullscreen during the blend, and the browser reduced-motion setting. The existing traversal, speed, grounding, collisions, A/B/C motion and occlusion, seams and zenith, Clean View, and native WebGPU and forced WebGL 2 TSL checks still ran. For the same-ray sky comparison across different lenses, the wider screenshot is centre-cropped by the ratio of vertical lens tangents, with world geometry and UI hidden. The decoded mean difference was about 1.02 RGB units on the 0–255 scale, and the Moon and Venus core patches averaged less than one. [Browser suite](../tests/browser-review.mjs)

All four geographic checks verify the preserved 11,200,000-byte raw DEM, its recorded SHA-256 `f328dd5657cd20fb4041887fcfc08c0bcc0e0afb35a547813a7c441077395be6`, derived samples and Git/build exclusion. The original Phase 1 panorama remains `7e858c2366d08235c81c6808c468a73aa66a5ad4fd3cea394820111a411e3920` (SHA-256). The new layout diagram and mask evidence describe project geometry. The portability audit found no machine-specific paths in the runtime, tests or scripts. [Geographic provenance](phase-2-geographic-data.md) · [Sky provenance](phase-1-provenance.md)

The built site responded to HTTP checks at the root and from a copied build with spaces and Unicode in its directory name, mounted at `/review/moved/`. The camera module, derived profile, pinned Three.js and panorama were available, while requests for the raw DEM returned 404. The browser suites exercised the app over a nested local HTTP path.

## Performance protocol

The same local Intel UHD Graphics 770 hardware and ANGLE D3D11 driver 30.0.101.1002 rendered both builds on Windows 11 Education, build 26300. Chrome 158.0.8127.108 and Edge 158.0.4370.61 ran headless. Each case used a fresh browser context, 1920 × 1080, DPR 1, Review quality, Hybrid C and fixed sky time 8 s. The page warmed for 1.2 s. Each browser performed two 5 s trials at the start, two walking downhill with the W key held, and two from the village street. The still-position trials used the same yaw/pitch sweep; the walking trials used the opening heading. First render measures entry-module to first completed render submit with OS and driver caches uncontrolled.

The frame interval uses the browser's animation frame cadence. The WebGL GPU timestamp covers the full frame when the disjoint query returns valid samples. Draw and triangle readings are sampled and vary by viewpoint and culling. The revised route, world positions and walking lens mean the visible workload differs during the matched input run. [Baseline Chrome](evidence/phase-3/baseline-metrics-chrome.json) · [Baseline Edge](evidence/phase-3/baseline-metrics-msedge.json) · [Selected Chrome](evidence/phase-3/final-metrics-chrome.json) · [Selected Edge](evidence/phase-3/final-metrics-msedge.json)

## Measured performance

Each timing entry averages two trial summaries. All figures are in milliseconds. Arrows trace the change from Phase 2.1 to the Phase 3 proposal.

| Browser and case | Median frame | p95 frame | Median GPU | First render |
| --- | ---: | ---: | ---: | ---: |
| Chrome hillside | 31.25 → 31.20 | 31.75 → 31.65 | 7.09 → 6.12 | 388.0 → 432.1 |
| Chrome walking downhill | 31.25 → 31.30 | 31.75 → 31.60 | 12.09 → 13.18 | 308.9 → 224.2 |
| Chrome village street | 31.25 → 31.25 | 31.75 → 31.55 | 5.69 → 7.95 | 253.1 → 240.6 |
| Edge hillside | 31.20 → 31.25 | 31.75 → 31.50 | 7.37 → 6.00 | 446.9 → 495.7 |
| Edge walking downhill | 31.25 → 31.30 | 31.75 → 31.70 | 13.79 → 13.38 | 241.1 → 257.7 |
| Edge village street | 31.25 → 31.20 | 31.70 → 31.75 | 5.63 → 8.39 | 222.0 → 247.2 |

The selected hillside's settled 16:9 count went from **37 draws / 86,275 triangles** to **36 / 85,442**. By the end of the downhill trial the counts were **32 / 84,839** and **27 / 82,598** for the baseline and proposal respectively. The street counts moved from **19 / 81,009** to **21 / 80,250**. The actual W-key trials moved about 19.1–19.2 m in 5 s on both builds. The 24 timed trials returned valid GPU timestamps with zero observed context losses and no disjoint records.

The street GPU median increased by 2.26 ms in Chrome and 2.76 ms in Edge. The wider 62° exploration lens supplies additional peripheral visibility at street level and changes both scene culling and sky coverage. These trials measure the combined change in projection and scene. The frame p95 stayed near 32 ms in the same headless setting. The initial hillside submit interval also rose by about 44–49 ms in the first scenario on these fresh contexts. Headed frame cadence, transition feel and the higher street GPU cost on other hardware remain review items. The instructor has accepted no numerical FPS target.

The build increased from **5,953,937 bytes / 26 files** to **5,957,139 bytes / 27 files** in these checkouts. The C sky remained at an estimated 42.67 MiB mipmapped, with the same panorama download. Camera interpolation updates the existing projection and adds no second scene pass or render buffer.

## Reproduce locally

Use Node.js 22+, installed Chrome and Edge, and the project dependencies from `npm.cmd ci`. Run `npm.cmd run dev` and open the local site for walking and visual review. The commands below keep regenerated evidence under the ignored scratch directory. For the Phase 2.1 baseline, supply a static build made from the PR #3 merge revision. Build it in a separate working directory or copy the Phase 2.1 `dist/` before switching builds.

```powershell
npm.cmd test
npm.cmd run build
npm.cmd run test:geography
npm.cmd run test:browser
node tests/composition-review.mjs --stage baseline --root .review-output/phase-3-baseline-dist --capture --output .review-output/phase-3
node tests/composition-review.mjs --stage final --capture --baseline-image .review-output/phase-3/baseline-painting-1250.jpg --output .review-output/phase-3
node tests/composition-review.mjs --stage baseline --root .review-output/phase-3-baseline-dist --measure --output .review-output/phase-3
node tests/composition-review.mjs --stage final --measure --output .review-output/phase-3
node scripts/composition-candidates.mjs --baseline .review-output/phase-3-baseline-dist --output .review-output/phase-3-candidates
node scripts/composition-analysis.mjs --baseline-root .review-output/phase-3-baseline-dist --output .review-output/phase-3
node scripts/world-layout.mjs .review-output/phase-3
```

[Local site](http://localhost:8080/) · [Complete Gate 3 checklist](phase-3-instructor-review.md)
