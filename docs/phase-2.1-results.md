# Phase 2.1 results

Phase 2.1 updates navigation speed, local research-data storage and path portability on `feature/phase-2-terrain` in [draft PR #3](https://github.com/chingchechung/into-the-paintings/pull/3). The verified pre-change revision was `de94653c0e7c72c5baef6c64ff50ac1e9bf9b0a5`. The next acceptance point remains Gate 2. [Instructor retest](phase-2-instructor-review.md)

## Movement and route timing

Ordinary horizontal movement increased from **1.9 to 3.8 m/s**. Holding either Shift selects **5.7 m/s** (1.5×). Diagonal input keeps the selected speed. With both Shift keys down, releasing one leaves acceleration active and releasing the last immediately restores ordinary pace. Shift alone leaves the player stationary. Viewpoint changes, Original Painting View, window or canvas blur and visibility changes clear held input. The in-game hint mentions Shift, and diagnostics show the currently selected pace.

| Descent centre line | Pace | Simulated downhill | Simulated uphill |
| --- | ---: | ---: | ---: |
| 134.996 m, ordinary | 3.8 m/s | 35.53 s | 35.53 s |
| 134.996 m, Shift held | 5.7 m/s | 23.68 s | 23.68 s |

The playback calls the production movement code with explicit time steps and steers along the existing centre line. Timing excludes human steering delays and pauses. Each browser traversed **688.76 m** per itinerary, in 1,926 movement updates at ordinary pace and 1,300 at accelerated pace. Both runs included the continuous descent, both full branches, both cross streets and the uphill return. Maximum travel per simulated frame was 0.38 and 0.57 m respectively. The collision solver keeps steps at or below **0.10 m**, using six substeps for a 0.57 m movement update. Grounding held at each step.

The accelerated browser cases stopped outside the rotated roadside house and church, respected the boundary at X 149.68 m, and travelled 2.28 m in both straight and diagonal cases over four 0.10 s updates. Additional unit tests exercised the stone wall, cypress trunk and steep-slope limit. [Navigation](phase-2-navigation.md) · [World measurements](evidence/phase-2/world-metrics.json)

## Verified geographic source

The original Phase 2 temporary raster was available. Both it and the copy measured **11,200,000 bytes** and matched SHA-256 `f328dd5657cd20fb4041887fcfc08c0bcc0e0afb35a547813a7c441077395be6`. The temporary original was retained. The acquisition recorded **2026-12-06 12:26:55 UTC**. The local copy retains the exact IGN RGE ALTI® 2,000 × 1,400 float32 BIL response, with 5 m output spacing in RGF93 / Lambert-93 (EPSG:2154) and NGF-IGN69 heights. The metadata records the extraction URL, extent, licence, attribution and derivation references. [Exact source and processing](phase-2-geographic-data.md)

```text
research-data/
    IGN/
        RGE_ALTI/
            original-dem.bil
            SHA256SUMS.txt
            SOURCE.md
            metadata.json
```

The entire directory is ignored by Git. A fresh clone will have the tracked source record, reproducible scripts and derived profile. The build copies the runtime inputs and locally pinned Three.js files. The raw raster and its sidecars stay outside `dist/` and future deployment packages. The browser uses `src/world/alpilles-profile.js`. This derived profile and the geographic evidence passed verification against the preserved bytes.

## Regression and portability checks

| Command or check | Observed result |
| --- | --- |
| Pre-change `npm.cmd test`, `npm.cmd run build`, `npm.cmd run test:browser` | Exit 0. Original 10 checks and both browser regressions passed. |
| Updated `npm.cmd test` | Exit 0, 13/13 checks including the retained Phase 1 and Phase 2 assertions. |
| Updated `npm.cmd run build` | Exit 0. Static output includes the tracked profile and excludes local research data. |
| Updated `npm.cmd run test:browser` | Exit 0 on Chrome 158.0.8127.108 and Edge 158.0.4370.61. Both Shift release orders, Shift-only input, diagnostics, blur/visibility resets, return from the village, both route paces, A/B/C optics, fullscreen, Clean View and TSL checks passed. No context loss was reported by the suite. |
| `npm.cmd run test:geography` | Exit 0, 4/4 checks. Verified the actual original hash and sidecars, default-path derivation, Git exclusion and static build contents. |
| `node scripts/world-layout.mjs` | Exit 0. Regenerated route timings at both paces. The layout SVG was byte-identical. |
| Fresh temporary copy and nested loopback smoke check | Exit 0. Build and serve located the moved project from a different working directory under a temporary parent with spaces and Unicode. Chrome rendered Hybrid C on WebGL 2 without raw data present. The derived profile returned HTTP 200 and the raster path returned 404. After copying the local archive into that fixture, Python default and explicit relative paths verified the same outputs, the ridge comparison passed, and the layout generator produced matching world metrics. |

Build, server and layout defaults follow their scripts. Browser assets resolve relative to the mounted site. The Python runner can use PATH or `PAINTINGS_PYTHON` for the geographic test. The relocation test used a different parent on the same Windows drive. A physical D: move and instructor-headed comfort remain untested. Phase 2.1 browser checks verify function and route timing. The earlier Phase 2 GPU timing remains the performance baseline. [Phase 2 performance](phase-2-results.md)

To reproduce the verification from the checkout root after installing the pinned dependencies, run the following. The geographic commands use the locally preserved original.

```powershell
npm.cmd test
npm.cmd run build
npm.cmd run test:browser
npm.cmd run test:geography
python scripts/geography/derive_alpilles.py --check
python scripts/geography/derive_alpilles.py research-data/IGN/RGE_ALTI/original-dem.bil --check
node scripts/geography/compare-ridges.mjs --check
```

## Decisions recorded for later phases

- **Camera strategy C.** When Phase 3 is separately authorized, start at a composed 3D Original Painting View and blend to a distinct Walking View on first deliberate movement. Movement responds immediately during the provisional 1–2 second blend. Both views share the same world, buildings, terrain scale and celestial directions. Returning restores the canonical position, orientation, FOV and painting-view state. Village proportions, church visibility and cypress placement are Phase 3 composition review items.
- **Buildings and materials.** The five approved detailed candidates are `church`, `west-branch-house`, `east-branch-house`, `first-cross-house` and `second-cross-house`. The other 26 houses retain simplified Three.js geometry. Later work emphasizes reusable stone and plaster, terracotta, wooden door and shutter, window and emissive textures, as well as compatible normal and roughness maps. Blender models and simplified houses should share a consistent material and lighting style.

The current runtime uses the Phase 2 camera, architecture and scenery. The instructor's retest covers pace, steering, foot clearance, collision and safe return. [Plan](../Plan.md) · [Decisions D14–D17](decision-log.md) · [Gate 2 checklist](phase-2-instructor-review.md)
