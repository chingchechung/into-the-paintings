# Phase 1 results

Phase 1 delivers a locally served A/B/C comparison on branch `prototype/phase-1-sky`, based on merged Phase 0 `main` at `ddc64fe5e84b2151999c5bb6bb3c63852177ff19`. The prototype uses one scene, camera, light rig and sky orientation. R187 WebGL 2 is the common baseline. C also runs in the bounded TSL experiment with an explicit backend label. The instructor's artistic acceptance, physical-device review and production selection are pending. [Decision log](decision-log.md) · [Instructor checklist](phase-1-instructor-review.md)

## Visual evidence and reproduction

The original texture and all captures come from the local implementation. The three JPEGs are 1250 × 1000. The side-by-side proof and direction mosaic show the same frozen simulation time of 8 seconds for each variant. The motion mosaic compares 0, 10 and 20 seconds with matched camera and exposure. The six raster files total 1,116,345 bytes. [Comparison and full images](sky-rendering-comparison.md) · [Asset provenance](phase-1-provenance.md)

To reproduce the evidence, install the exact dependencies, build the site and run the capture process against installed Chrome. The capture script serves the build at a nested loopback URL, hides the interface and freezes the scene. It takes the canonical, path, street, church side, outskirts, rear and zenith viewpoints and builds the mosaics from the corresponding browser frames. Use `--output .review-output/phase-1` to keep a new run separate from the committed evidence.

```powershell
npm.cmd ci
npm.cmd run build
npm.cmd run review:capture -- --output .review-output/phase-1
```

For manual comparison open `?frame=painting&motion=off`, select each approach and return to **Original Painting View**. Use **Settings → Freeze at first frame** to compare A/C at the identical base frame, then play the animation to see the local movement. The automated captures use `?review=1` to set exact time, camera and UI state.

## Functional and visual checks

| Check | Observed result |
| --- | --- |
| Local build and nested delivery | Installed Chrome and Edge loaded the actual nested HTTP path. The test aborted off-origin requests and verified every runtime request stayed on the local mount. The built Three.js files are exact r187 and are served with the MIT notice. |
| Comparison UI | Repeated A/B/C switching preserved camera pose and the frozen time. Seven presets, original view reset, keyboard and drag navigation, animation/speed, quality, fullscreen, resize and hide/restore passed in both browsers. The lens stays level during fixed review and restores its provisional field of view. |
| World orientation | With the ground hidden, the frozen canonical sky had a mean pixel delta of **0/255** for each A/B/C after camera translation. The test found no missed sky coverage in its yaw sweep or zenith samples and small image differences across nearby directions on opposite sides of the rear seam, about **0.42–0.43/255** mean. Eye review covered the near and far views in the mosaic. |
| Occlusion and readability | Enabling the 3D scene changed around **46%** of canonical pixels in the A/B/C tests. Cypress, steeple, mountain and roof outlines visibly cover the sky in the captures. Warm window panes remain visible from both hillside and street. |
| Motion | Between t=0 and t=20, A stayed static. Mean isolated-sky delta was **2.63/255** for B and **1.81/255** for C, with about **15.9%** and **9.4%** respectively above the test's five-level difference threshold. The sampled crescent and Venus core patches stayed unchanged. The samples test a fixed exposure and matching directions. |
| TSL visual parity | On each browser, C rendered through native WebGPU and forced WebGL 2 TSL. The isolated frozen sky differed from GLSL C by about **0.011/255** and **0.010/255** mean respectively on the tested view. The largest reported mean difference around the tested major anchors was under **0.06/255**. |
| Runtime errors | The final executed functional runs reported no unexpected JavaScript exceptions, shader console errors or WebGL context loss. During integration, the TSL sky initially inherited distance fog. The fix excluded the sky material from scene fog, and visual parity was checked after the fix. |

The light setting targets about 30 displayed updates per second and uses 72% resolution in the ordinary viewport. The fixed proof keeps its 1250 × 1000 render size. Ground movement follows a proxy height function and has intentionally simple boundaries. The checks cover the prototype's seven positions and temporary navigation. Full collision, terrain and final camera composition belong to later review.

## Measurement protocol

Chrome 158.0.8127.108 and Edge 158.0.4370.61 were run headless on Windows 11 Education 26H2, build 26300.9974. Browser CDP and the running renderer identified the Intel UHD Graphics 770 hardware adapter with driver `30.0.101.1002` (ANGLE D3D11 for WebGL 2 and Intel Gen12 LP reported for WebGPU). The enumerated Basic Render Driver was separate from the selected adapter. These results describe the accelerated headless path, with no instructor sign-off for headed display smoothness or other hardware.

The default review-quality drawing buffer was 1920 × 1080 at DPR 1. The low preset used a smaller drawing buffer at the same CSS viewport. The site opened from a fresh browser context per case, with uncontrolled OS and driver caches. The site warmed for 1.2 seconds. Each browser and case used two nominal five-second sweeps with one 360° yaw rotation and a sinusoidal pitch around the canonical view, frozen sky time of 8 seconds and hidden controls. Browser reuse avoids charging a new process startup to the first-render interval. Raw JSON keeps both trials, cold-context startup, actual renderer information, texture sizes and samples. [Chrome data](evidence/phase-1/metrics-chrome.json) · [Edge data](evidence/phase-1/metrics-msedge.json)

Frame interval percentiles use nearest rank. The 1% low FPS is `1,000 / mean(duration of the slowest ceil(0.01 × N) frames in ms)`. CPU submit timing spans `renderer.render()` and excludes browser composition or display. First render is entry-module start to first completed CPU submit, with a separate first-submit duration. WebGL GPU timings use asynchronous `EXT_disjoint_timer_query_webgl2` on the full scene. A rough incremental sky estimate subtracts the solid-color Sky draw median under the same movement, with a consistent scene. The short runs and shared GPU load limit precision. Native WebGPU timestamp instrumentation was outside this bounded comparison.

## Measured comparison

Each timing cell below averages the two trial summaries from that browser. It does not pool individual frame intervals across trials. Metrics were captured at 11:52–11:56 UTC on 2026-12-06.

| Browser / WebGL 2 mode | Median / p95 / p99 (ms) | 1% low (FPS) | CPU submit median (ms) | Full-scene GPU median (ms) | Increment over solid (ms) |
| --- | ---: | ---: | ---: | ---: | ---: |
| Chrome · A | 31.30 / 31.70 / 31.85 | 31.40 | 0.60 | 5.90 | +0.84 |
| Chrome · B | 31.30 / 31.75 / 31.95 | 31.25 | 0.65 | 8.99 | +3.93 |
| Chrome · C | 31.25 / 31.70 / 32.10 | 26.21 | 0.70 | 7.10 | +2.04 |
| Chrome · solid control | 31.25 / 31.70 / 31.85 | 31.40 | 0.70 | 5.06 | — |
| Edge · A | 31.20 / 31.70 / 32.05 | 31.06 | 0.75 | 5.90 | +0.65 |
| Edge · B | 31.25 / 31.70 / 31.75 | 31.42 | 0.65 | 8.98 | +3.73 |
| Edge · C | 31.20 / 31.70 / 31.90 | 31.35 | 0.70 | 6.97 | +1.72 |
| Edge · solid control | 31.25 / 31.70 / 31.95 | 31.23 | 0.70 | 5.25 | — |

- **Cadence and cost.** The headless `requestAnimationFrame` cadence was near 32 FPS for all WebGL modes and for the solid control. The test did not meet the trial 17/22 ms frame targets. The solid control and GPU timings show that this run cannot determine the physical 60 Hz display limit. C's incremental GPU time was around 1.7–2.0 ms in the final sweeps. B's fragment work cost around 3.7–3.9 ms over the control. An earlier full run on the same host returned smaller GPU medians, so these estimates should be checked on an instructor device before fixing thresholds.
- **Initialization.** Chrome first render A/B/C was 330.7/583.4/217.1 ms from study module entry. Edge was 352.3/593.6/215.9 ms. B requested no panorama and still had the largest measured first-submit duration (544.8 and 554.4 ms). First-submit can include shader creation, scene setup on the GPU and uploads. The measurements do not isolate shader compilation from the rest of the submission or control the driver cache.
- **Resources.** Each direct WebGL variant reports 33 draws and 46,664 triangles from the canonical view. A/C each load one 1,308,796-byte texture body (1,309,096 bytes transferred in these cold-context samples, including response overhead) with an estimated 42.7 MiB decoded/mip footprint. B's direct entry loads no sky image. Within a combined session, an already loaded panorama stays available for quick A/C switching.
- **Light preset.** C at 1382 × 777 reported 4.50 ms Chrome and 4.43 ms Edge full-frame GPU medians. The p95 intervals were 62.3 and 62.2 ms. The cap skipped an extra compositor tick in some headless frames, so headed 30 FPS pacing remains for review.
- **Bounded C/TSL comparison.** Native WebGPU reported 31.30 ms median elapsed frame interval in both browsers, with no native GPU timing collected. The explicitly forced WebGL 2 TSL backend reported full-scene GPU medians of 11.18 ms in Chrome and 10.12 ms in Edge. Both TSL backends report 34 draws and 46,665 triangles at the canonical view. They count an extra draw and triangle compared with the direct WebGL pipeline. These native and forced backends are enumerated separately in the raw data.

At Gate 1, keep the trial targets of approximately 60 FPS at 1920 × 1080 DPR 1, 17 ms median, 22 ms p95 and 3 ms incremental GPU sky cost for an agreed headed desktop test. Keep a separate approximately 30 FPS quality option. A/C fit the trial sky-only ceilings of 48 MiB decoded and 6 MiB transferred on the measured setup. Preserve these ceilings when adjusting the sky artwork. Establish whole-world budgets once the approved ground scope and additional hardware have been measured.

## Commands and handoff

| Command | Scope and outcome |
| --- | --- |
| `git fetch --no-tags origin main`, `git merge --ff-only origin/main`, `git switch -c prototype/phase-1-sky` | Verified instructor merge of PR #1 and created the Phase 1 branch. The new work is isolated from `main`. |
| `npm.cmd install --ignore-scripts --no-audit --no-fund --registry https://registry.npmjs.org --cache .npm-cache` | Initial lockfile creation succeeded with the exact two npm packages and no downloaded browser. |
| `npm.cmd ci --ignore-scripts --no-audit --no-fund --offline --cache .npm-cache` | Reinstalled both pinned packages from the project cache, exit 0. Unit checks and the static build passed after reinstall. |
| `node scripts/generate-sky.mjs` | Original WebP baked twice with identical SHA-256 on the installed Chrome version. |
| `npm.cmd run build` and `npm.cmd run serve -- 8173` | Static build succeeded and app browser reached the running local site for manual A/B/C checks. The generated `dist/` remains outside Git. |
| `npm.cmd test` | Four unit checks passed for direction projection and seam conventions, scene/viewpoint consistency and timing definitions. |
| `node.exe tests/browser-review.mjs` and `node.exe tests/browser-review.mjs --capture` | Browser regression and evidence capture succeeded on the local build. Both target desktop browsers were exercised. Committed proof images were captured using Chrome. |
| `node.exe tests/browser-review.mjs --measure --duration 5000 --runs 2` | Records the comparable renderer runs and scope described above. See the two raw metrics files. |
| Inline UTF-8, relative-link, package-pin, asset SHA-256 and metrics verification | Exit 0 for nine documents, 35 local links, the exact panorama and dependency pin, and 28 final trial records. |

Review the [source comparison](sky-rendering-comparison.md) and [instructor checklist](phase-1-instructor-review.md) before selecting a candidate. Gate 1 approval and the next implementation phase are separate decisions.
