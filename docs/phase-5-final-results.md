# Phase 5 final environment results

The instructor passed all eleven Phase 5.4 checks at `d6450752644a9892560c0a205adaf58f8512eb95`. The approval includes the Full cypress from front, side and rear, cypress clearance, the increased vegetation coverage, both kinds of paving and the established composition and browser navigation. No additional issues were reported. L2 Warm Village, the original accepted Hybrid C panorama, subtle wind and optional sound are the Gate 5 review proposal. [Acceptance and scope](decision-log.md) · [Teacher checklist](phase-5-instructor-review.md)

![Phase 5.4 and the proposed Phase 5 Original Painting View at two sizes](evidence/phase-5-final/painting-before-after.webp)

## World, lighting and motion

The same P3 eye position and yaw/pitch use the 49.5° opening lens and 62° walking lens. Switching lighting leaves the active lens, player pose and sky clock intact. The 1.5 s transition, 1.66 m eye height, 3.8 and 5.7 m/s paces, 0.10 m collision substep, 300 × 345 m world and five open areas carry over. The world retains all 26 simplified houses and the five detailed buildings, plus the original Phase 5.4 placements (807 Review, 418 Low) and 45 landscape colliders. [P3 geometry and framing](phase-3-composition-analysis.md) · [Phase 5.4 accepted reference](phase-5.4-results.md)

Seven wall lanterns reuse two instance batches. Five fixtures and one existing window add a bounded local warm contribution to adjacent surfaces. Exponential fog softens the cool distance and a subdued tint holds the ridge layers below the sky’s highlights. L1 retains global lighting only. L3 increases the cold-to-warm contrast and makes the wall pools more prominent. L2 retains more detail across the street and hill views. The separate sky study sharpens gold in the crescent and grades existing lines toward the rear and zenith. The projected directions, accepted panorama hash, A/B and existing C roll remain fixed. [Lighting designs and selections](phase-5.5-lighting-atmosphere.md)

The independent environment clock bends existing plants in GLSL and TSL, pauses in its current phase and respects the initial reduced-motion preference. Geometry positions, the Full cypress apex, collision and grass density follow the accepted data. Sound is silent until explicitly enabled. It uses one generated wind, foliage and insect bed plus surface-dependent footsteps driven by the measured movement after collision. Settings exposes motion, sound and a master volume slider. The Clean View restores its controls via **V** or **Show controls**. [Wind implementation](phase-5.6-environment-animation.md) · [Audio, generation and lifecycle](phase-5.6-audio.md)

## Reproducible visual evidence

The paired set uses 21 actual Chrome renders per build, with Hybrid C fixed at 8 s, motion set to 0 s for the comparison, matching camera, viewport, preset and unchanged exposure. Sixteen poses compare all three lighting candidates to the baseline. Focused motion comparisons sample independent times while the sky stays fixed. [Baseline camera data](evidence/phase-5-final/baseline-world.json) · [Final camera data](evidence/phase-5-final/final-world.json) · [Lighting candidate settings and measurements](evidence/phase-5-final/lighting-candidates.json)

| Views | Actual renders |
| --- | --- |
| Both painting frames | [Phase 5.4 and final](evidence/phase-5-final/painting-before-after.webp) · [Lighting candidates](evidence/phase-5-final/lighting-candidates-composition.webp) |
| Downhill, village approach, both branches and transverse streets | [Street pairs](evidence/phase-5-final/roads-before-after.webp) · [Street lighting candidates](evidence/phase-5-final/lighting-candidates-roads.webp) |
| Church entrance and clearing, detailed and simplified houses, windows and paving | [Village pairs](evidence/phase-5-final/village-before-after.webp) · [Architectural lighting candidates](evidence/phase-5-final/lighting-candidates-architecture.webp) · [East-lane window spill](evidence/phase-5-final/window-spill.webp) |
| Fixture against wall and isolated design | [Lantern scenes](evidence/phase-5-final/lantern-inspection.webp) · [Model inspector](evidence/phase-5-final/lantern-model-inspector.webp) |
| Wildflowers, grove, countryside and ridges | [Landscape pairs](evidence/phase-5-final/landscape-before-after.webp) · [Landscape lighting candidates](evidence/phase-5-final/lighting-candidates-landscape.webp) |
| Rear sky and zenith | [Matched final and Phase 5.4](evidence/phase-5-final/sky-before-after.webp) · [Accepted and proposed sky study](evidence/phase-5-final/sky-variant-comparison.webp) |
| Quality and different environment times | [Review and Low](evidence/phase-5-final/review-low.webp) · [Motion times](evidence/phase-5-final/animation-times.webp) · [Three-second wind clip](evidence/phase-5-final/wildflower-motion.webm) · [Pixel comparisons](evidence/phase-5-final/art-detail-comparison.json) |

## Regression and preservation

The Phase 5.4 reference passed 48 unit checks, four geography checks and the world, architecture, environment and surface/cypress browser suites on Chrome and Edge. The final unit run passed **60/60**, including the original 48, plus audio, canopy/plant motion, lighting, clearance and hash checks. The final geography run passed **4/4**. The original IGN DEM remains 11,200,000 bytes with SHA-256 `f328dd5657cd20fb4041887fcfc08c0bcc0e0afb35a547813a7c441077395be6`. The derived IGN ridge module, terrain/road/ridge definitions, sky directions, landscape layout, camera and player code are byte-identical to the accepted revision. The 12 assayed editable and runtime building/tree files, four ground PNGs and original panorama are byte-identical. [Phase 4 fingerprints](evidence/phase-4-final/model-metrics.json) · [Phase 5.4 cypress hashes](evidence/phase-5.4/cypress-source-audit.json) · [Geometry, clearance and hash tests](../tests/night-lighting.test.mjs)

Chrome 158.0.8127.108 and Edge 158.0.4370.61 passed the four existing browser suites and the new Phase 5 suite. The new suite exercises the actual scene and controls on a nested mount, checks a blocked player gives neither movement nor footsteps, and inspects frames with the wind playing, paused and resumed. It tests reduced motion, normal and Shift progress, gravel, stone and grass steps, sound failure, master volume, Clean View, fullscreen, simulated page visibility changes and return. No unexpected JavaScript errors or context losses were observed in the passing runs. On WebGL 2, native WebGPU and forced WebGL 2 TSL, the near flowers changed roughly 1% of pixels over the fixed sequence and the isolated sky showed zero pixel changes under camera translation with fixed orientation. The first isolated lantern capture found a missing inspector triangle readout. The readout was corrected and the full four-angle capture reran successfully. [Chrome results](evidence/phase-5-final/functional-chrome.json) · [Edge results](evidence/phase-5-final/functional-msedge.json)

The relocated build from a space and Unicode folder was invoked from a different working directory. All **76** files and SHA-256 values matched the main build. The relocated Chrome run passed the full Phase 5 browser suite, including real sound interaction and both TSL routes. The static files contain the local Three.js r187 vendor modules and the required runtime resources. Raw IGN, Blender sources, generators, tests and evidence remain outside the runtime. Physical cross-drive relocation remains untested. [Relocated Chrome results](evidence/phase-5-final/relocated-functional-chrome.json)

## Rendering resources

| View and setting | Draws · triangles, Phase 5.4 → Phase 5 final |
| --- | ---: |
| Original Painting View, 5:4 Review | 142 · 216,073 → 144 · 219,125 |
| Original Painting View, 16:9 Review | 144 · 221,757 → 146 · 224,809 |
| Original Painting View, 16:9 Low | 142 · 185,706 → 144 · 188,758 |
| Downhill Review | 136 · 200,841 → 138 · 203,893 |
| Village entrance Review | 97 · 153,554 → 99 · 156,606 |
| West branch Review | 55 · 106,055 → 57 · 109,107 |
| East branch Review | 58 · 114,780 → 60 · 117,832 |
| First transverse Review | 70 · 133,790 → 72 · 136,842 |
| Second transverse Review | 79 · 123,800 → 81 · 126,852 |
| Church entry Review | 62 · 118,738 → 64 · 121,790 |
| Olive grove Review | 69 · 128,233 → 71 · 131,285 |

L2 has three global lights and six local sources in both quality settings, with zero shadow passes. No texture is added. Applied textures include the 42.67 MiB estimated RGBA8 panorama, 1.25 MiB of shared house maps, 2.33 MiB of shared ground maps, approximately 4.67 MiB for the detailed buildings and 0.17 MiB for the Full cypress, all including mipmaps. The aggregate estimate is about 51.08 MiB for these same resources in both builds. Actual driver memory can differ. Terrain, roof, ridge and approved landscape geometry are the same. Padding wind bounds can retain an edge batch at a particular viewpoint. [Detailed architecture resource breakdown](phase-4.4-integration-results.md#matched-performance)

The runtime changes from 71 files / 10,686,382 bytes to **76 files / 10,726,500 bytes** (10.23 MiB). The asset requests remain 27 local `/assets/` responses totalling 5,741,829 body bytes. GLSL wind uses 220,584 bytes of additional attributes in the observed world and TSL uses 227,032 bytes. Audio generates 1,754,880 bytes of reusable PCM after opt-in, and has zero separately shipped audio asset bytes, downloads or requests. [Resource layout](phase-5.5-lighting-atmosphere.md#wall-lantern-design-placement-and-light) · [Memory and sound generation](phase-5.6-audio.md#original-synthesis)

## Matched timing

Runs used hardware-accelerated headless Chrome 158.0.8127.108 and Edge 158.0.4370.61, Windows 11 Education and Intel UHD 770 with ANGLE Direct3D 11 driver `30.0.101.1002`. Each case starts in a fresh HTTP context with Playwright cache disabled on nested loopback. WebGL 2 uses frozen Hybrid C at 8 seconds, a 1920 × 1080 viewport, DPR 1 and the existing Review or 30 Hz capped Low preset. Each case warms for one second after the assets settle, then captures two 2.5-second trials. Moving trials use real keyboard input on the downhill and first transverse roads. The final build adds isolated lighting, motion and audio trials. GPU figures use WebGL asynchronous timer queries. CPU submit figures are the render-call submission medians.

Across both channels, the 56 baseline and 80 final trials include 56 matched trials per build and 24 additional trials on the final build. The ranges below cover the matched trials only, including continuous movement.

| Metric (ms) | Review 5.4 → 5 final | Low 5.4 → 5 final |
| --- | ---: | ---: |
| Median frame interval | 16.70 → 16.70 | 33.30 → 33.30–33.40 |
| p95 frame interval | 16.80–16.90 → 16.80–32.80 | 33.40–33.60 → 33.40–33.70 |
| p99 frame interval | 16.80–18.20 → 16.80–33.50 | 33.50–49.20 → 33.40–50.10 |
| Median GPU time | 6.30–11.16 → 5.63–13.82 | 6.04–12.56 → 3.34–15.67 |
| Median CPU submit | 0.60–4.90 → 0.90–5.20 | 0.60–3.00 → 0.60–3.60 |
| First render | 260.6–534.8 → 275.7–742.5 | 256.6–464.5 → 273.4–497.5 |
| Environment ready | 370.5–716.5 → 384.3–1,057.7 | 363.7–655.0 → 381.5–760.0 |
| All detailed architecture placed | 376.9–721.0 → 389.2–1,056.4 | 363.2–667.6 → 384.4–767.3 |

The 16:9 Original Painting View Review GPU means were 10.40 → 10.17 ms in Chrome and 10.28 → 10.16 ms in Edge. At the church entrance, one final Edge Review trial reached 32.80 ms p95 with L2 and wind enabled. The canonical cold first frame in Chrome rose from 534.8 to 742.5 ms. The paired builds cover the same walking segments. Final travel per measured trace was 9.62–9.69 m downhill at ordinary speed, and 14.44–14.63 m on the first transverse street with Shift. Each build returned valid asynchronous timings. The final build recorded 6,287 samples in the matched runs and 3,576 in the isolated runs, with zero GPU query disjoints observed.

| Isolated comparison in final Review | Chrome GPU mean, ms | Edge GPU mean, ms |
| --- | ---: | ---: |
| Church entry, Phase 5.4 / L1 / L2 / L3, wind fixed at 0 | 10.75 / 10.53 / 13.82 / 14.23 | 10.60 / 11.16 / 13.98 / 13.70 |
| Olive grove, wind at 0 → live wind | 5.53 → 5.64 | 8.72 → 6.14 |
| Downhill continuous walking, sound off → on | 7.70 → 7.42 | 8.05 → 7.76 |

Values in the isolated table average each pair of GPU medians. The lighting comparison shows a local-light cost at the church. The wind and audio differences are small or inconsistent across these short repeated trials. Each audio-on pair played 12 footsteps while keeping its 16.70 ms median frame interval. The CPU submit means with sound off → on were 1.15 → 2.65 ms in Chrome and 1.20 → 3.25 ms in Edge. The first opt-in initialized the original PCM bank in 92 ms in the Chrome benchmark and 82 ms in Edge, after startup. Headed first-visit experience, longer sessions and other hardware remain for instructor review. [Baseline Chrome](evidence/phase-5-final/baseline-metrics-chrome.json) · [Baseline Edge](evidence/phase-5-final/baseline-metrics-msedge.json) · [Final Chrome](evidence/phase-5-final/final-metrics-chrome.json) · [Final Edge](evidence/phase-5-final/final-metrics-msedge.json)

## Reproduction

Use Node.js 22 or later, desktop Chrome or Edge and the included pinned dependencies. Build the accepted Phase 5.4 commit separately and supply its static root to the harness. Keep historical evidence in place by writing new runs below `.review-output/`.

```powershell
npm.cmd ci
npm.cmd run build
npm.cmd test
npm.cmd run test:geography
npm.cmd run test:browser
node tests/architecture-review.mjs --output .review-output/phase-5-architecture
node tests/environment-review.mjs --output .review-output/phase-5-environment
node tests/phase-5.4-review.mjs --output .review-output/phase-5-surface
node tests/phase-5-final-review.mjs --output .review-output/phase-5-final
node tests/phase-5-final-review.mjs --stage baseline --capture --root .review-output/phase-5-final-baseline-dist --output .review-output/phase-5-final
node tests/phase-5-final-review.mjs --stage baseline --measure --root .review-output/phase-5-final-baseline-dist --output .review-output/phase-5-final
node tests/phase-5-final-review.mjs --capture --output .review-output/phase-5-final
node tests/phase-5-final-review.mjs --candidates --output .review-output/phase-5-final
node tests/phase-5-final-review.mjs --measure --output .review-output/phase-5-final
npm.cmd run dev
```

Use `node tests/phase-5-final-review.mjs --clip --output .review-output/phase-5-final` with FFmpeg on PATH to encode the optional 38,146-byte clip from 45 actual frames. The camera and sky stay fixed while the renderer advances the environment clock at 15 fps. [Clip timing and view](evidence/phase-5-final/wildflower-motion.json)

Gate 5 remains pending a personal review of desktop play, lighting balance and audible comfort. The confirmed Phase 5 world and stable clear areas carry forward to Phase 6 once the instructor authorizes the separate education integration. [Instructor review](phase-5-instructor-review.md)
