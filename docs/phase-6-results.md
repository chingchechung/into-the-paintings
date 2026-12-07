# Phase 6 Digital Electronics baseline results

This report and its captures describe the instructor-reviewed revision `4297c5aa083a9dd6e873bfa072e5faa58467b06d`. For current behavior, performance and the new instructor review, see the [Phase 6 refinement report](phase-6-refinement.md).

The Phase 6 branch starts from the instructor's Gate 5 merge `ef5c6ec04bd1e936fdc341ae192ac7e1438ebf63`, which includes the final ambience-only revision. This build adds practice to the same Starry Night world. The public manifest is empty by default. The review material consists of synthetic examples. [Decisions D34–D35](decision-log.md) · [Instructor checklist](phase-6-instructor-review.md)

## Contract and teacher workflow

Engineering Maze Lab was inspected at `70cc35d9ce828bcd5357f16fe85f303aa2d30cd9` and Engineering City Lab `main` at `27d620cd7e8d9a6b56f4428ee5f2cc2eca2aee3f`. The browser and offline validators were independently implemented. The 92 synthetic vectors agree with the original pinned Maze JavaScript and Python validators. All 22 accepted vectors normalize identically and all 70 rejected vectors fail. The original Maze authoring model exported v1/4 and v2/5 units in a path with spaces and Unicode, and the new browser rules and CLI accepted the exact exports without conversion. Native Tk operation, Python 3.12 execution on this host and any actual course export remain for the instructor's private review. [Contract and actual parity](phase-6-assignment-compatibility.md) · [Inspected components and reuse boundaries](phase-6-component-provenance.md) · [Publishing and rollback](phase-6-teacher-publishing.md)

Local URL resolution uses the current validated manifest. Refresh clears stale selection eligibility and keeps a running practice attempt. Network and validation failures, cancellation and out-of-order responses preserve the active unit and progress. A confirmed and validated replacement starts a fresh attempt. The public files are readable by clients and their answers are exposed. The Form is the external submission system. [Current student workflow](phase-6-learning-workflow.md)

## Actual rendered review

| Review point | Captures |
| --- | --- |
| Empty manifest, art, original view and walking | [Empty manifest](evidence/phase-6/empty-manifest.jpg) · [Pure art](evidence/phase-6/pure-art.jpg) · [Painting with assigned unit](evidence/phase-6/painting-no-markers.jpg) · [Walking and prompt](evidence/phase-6/walking-five-markers.jpg) |
| Five reserved areas and completed appearance | [Q01 passed](evidence/phase-6/completed-marker.jpg) · [Q02](evidence/phase-6/q02-marker.jpg) · [Q03](evidence/phase-6/q03-marker.jpg) · [Q04](evidence/phase-6/q04-marker.jpg) · [Q05](evidence/phase-6/q05-marker.jpg) · [Top-down plan](evidence/phase-6/marker-layout.svg) |
| Question, retry and explanations | [v1 four choices](evidence/phase-6/v1-question.jpg) · [v2 three choices](evidence/phase-6/v2-question.jpg) · [Incorrect](evidence/phase-6/incorrect-retry.jpg) · [Correct and explanation](evidence/phase-6/correct-explanation.jpg) |
| Assignment and progress | [Selection](evidence/phase-6/assignment-selector.jpg) · [Title mismatch](evidence/phase-6/assignment-error.jpg) · [Partial progress](evidence/phase-6/partial-progress.jpg) · [4/4 and Form](evidence/phase-6/completion-four.jpg) · [5/5 and Form](evidence/phase-6/completion-five.jpg) · [Video-only preview](evidence/phase-6/video-only.jpg) |

All five anchors use the established terrain sampler and clear areas. Q01 moves 1.74 m forward from the player's opening position so the first deliberate movement exposes its nearby prompt without changing the art camera. Q04 keeps 0.84 m between the player envelope and the nearest solid footprint at the anchor. Four/five questions use two draws and 216/270 triangles. A single 640 × 104 atlas supplies all labels and checks. The arrow uses the same depth buffer as the world and the interaction uses a 2.65 m walkable sightline test. [Coordinates, clearance, batches and routes](phase-6-marker-layout.md)

The paired Painting View test hides controls, fixes both animation clocks and compares the Gate 5 canvas with an active five-question demo. The camera position, rotation, lens, aspect and resolution matched exactly at both sizes. Chrome matched every image pixel at 1250 × 1000 and 1920 × 1080, as did the Edge 1250 × 1000 run. The Edge 1920 × 1080 run differed at 13 of 2,073,600 pixels, with a maximum channel difference of 7 on the 8-bit scale. The renderer submitted no markers in these frames. [Chrome canvas comparison](evidence/phase-6/functional-chrome.json) · [Edge canvas comparison](evidence/phase-6/functional-msedge.json)

## Regression, limitations and preservation

The frozen merge passed 59 unit checks, four geographic checks and the five existing Chrome/Edge browser suites. The Phase 6 unit run passed **81/81**, including 22 additional checks. Its geography run passed **4/4**. Both browsers passed the five existing suites and the new Phase 6 suite with native WebGPU and forced WebGL 2 TSL checks. The five accepted detailed architecture source/GLB pairs, the Full cypress source and GLB, four ground maps, Hybrid C panorama, terrain, road, mountain, environmental motion and ambience modules match the merged revision. The preserved 11,200,000-byte IGN DEM has SHA-256 `f328dd5657cd20fb4041887fcfc08c0bcc0e0afb35a547813a7c441077395be6`. [Architecture fingerprints](evidence/phase-4-final/model-metrics.json) · [Cypress and ground fingerprints](phase-5.4-results.md) · [Panorama provenance](phase-1-provenance.md)

The Phase 6 harness drives the real learning controls and three render paths. It checks both answer gates, safe UTF-8 text rendering, modal and held-key input, five reachable markers, progress after camera return, cancellation/failure/refresh and valid replacement, both quality settings, Clean View and fullscreen. The final browser runs assert the actual validated link attributes and open matching local fixture destinations with browser DNS blocked except loopback. This proves separate tabs, no opener/referrer and preservation of the world and attempt. It does not verify real provider playback or submission. An early attempt to intercept the first external short-link navigation reported a redirect in Chrome before interception. The final harness replaces the destination in the test click path before the browser follows it. No real course material or Form submissions were used. The ambient suspend/restore check uses the real visibility listener and reports whether the automation supplied a controlled visibility change. [Chrome functional evidence](evidence/phase-6/functional-chrome.json) · [Edge functional evidence](evidence/phase-6/functional-msedge.json)

The copy in a path with spaces and Unicode rebuilt all 84 runtime files with matching SHA-256 values and validated its manifest from another working directory. The copy passed the full Chrome Phase 6 workflow at the same nested HTTP mount, including native WebGPU and forced WebGL 2 TSL. The runtime includes the public bootstrap manifest and excludes real exports, development tests, raw geography and Blender source. Physical relocation across drives and the school's actual static hosting remain outside this verification. [Relocated Chrome evidence](evidence/phase-6/relocated-functional-chrome.json)

## Matched performance

The 28 cases use hardware-accelerated headless Chrome 158.0.8127.108 and Edge 158.0.4370.61 on Windows, Intel i7-12700 and Intel UHD 770, ANGLE Direct3D 11 driver `30.0.101.1002`. Each case uses WebGL 2, a fresh nested loopback context with cache disabled, 1920 × 1080 at DPR 1, Hybrid C at 8 s and the same grounded stationary Walking View. The harness waits for assets, settles for 450 ms and measures for 2 seconds. Baseline Review uses 146 draws and 224,809 triangles; Low uses 144 and 188,758. The new none-active cases match those counts.

| Review case | Draws / triangles | Chrome median / p95 / GPU median, ms | Edge median / p95 / GPU median, ms |
| --- | ---: | ---: | ---: |
| Gate 5 baseline | 146 / 224,809 | 19.0 / 20.5 / 9.02 | 19.3 / 20.7 / 9.85 |
| Phase 6, no assignment | 146 / 224,809 | 19.3 / 20.9 / 9.44 | 18.3 / 19.6 / 9.98 |
| Four active markers | 148 / 225,025 | 19.3 / 20.6 / 9.50 | 19.3 / 20.6 / 9.75 |
| Five active markers | 148 / 225,079 | 18.9 / 20.5 / 17.52 | 19.4 / 21.1 / 9.44 |
| Question dialog open | 148 / 225,079 | 19.1 / 20.7 / 10.09 | 19.3 / 20.5 / 9.97 |
| Five completed markers | 148 / 225,079 | 18.9 / 20.4 / 10.06 | 19.5 / 21.0 / 10.33 |
| Five markers, environmental wind | 148 / 225,079 | 18.9 / 20.3 / 9.78 | 19.4 / 20.7 / 10.35 |
| Five markers, wind and audio | 148 / 225,079 | 18.9 / 20.5 / 9.84 | 19.3 / 20.4 / 9.64 |

Low uses 146 draws and 188,974 triangles for four marks or 189,028 for five. Its final interval medians range from 36.8 to 38.1 ms and p95 from 40.4 to 42.2 ms. GPU medians range from 9.60 to 10.87 ms. The final time to first render spans 282.0 to 2,150.3 ms across cases, compared with 286.7 to 772.4 ms in the baseline. The greatest value occurred once in Chrome Review before an active assignment. Edge's final maximum was 778.1 ms. One Chrome five-marker trial also showed a higher GPU median, while the other five-marker configurations clustered near 10 ms. CPU submission and p99 samples are retained in the raw files. The first audio activation took 64.9 ms in Chrome and 59.4 ms in Edge with one original 1,536,000-byte ambience loop. Disjoint timer queries and graphics context loss were not observed in these cases.

The static build grew from 76 files and 10,723,164 bytes to **84 files and 10,768,459 bytes**. The recorded cold HTTP response bodies grew from 8,225,371 to 8,266,037 bytes. The label atlas is generated locally at first visible use. These short cases characterize the measured host. Longer headed sessions on the school's actual hosting network remain unmeasured. [Chrome baseline](evidence/phase-6/performance-baseline-chrome.json) · [Edge baseline](evidence/phase-6/performance-baseline-msedge.json) · [Chrome Phase 6](evidence/phase-6/performance-final-chrome.json) · [Edge Phase 6](evidence/phase-6/performance-final-msedge.json)

## Reproduce

Reproduce these historical results from `4297c5a` using Node.js 22 or later and desktop Chrome/Edge. Serve the site locally with `npm.cmd run dev`, open **Digital Electronics** and select **Synthetic practice demo**. Use an independent build from the Gate 5 merge for matched comparisons. [Current retest steps](phase-6-instructor-review.md)

```powershell
npm.cmd ci
npm.cmd run build
npm.cmd test
npm.cmd run test:geography
npm.cmd run test:browser
node tests/architecture-review.mjs --output .review-output/phase-6-final/architecture
node tests/environment-review.mjs --output .review-output/phase-6-final/environment
node tests/phase-5.4-review.mjs --output .review-output/phase-6-final/surface
node tests/phase-5-final-review.mjs --output .review-output/phase-6-final/phase5-final
node tests/phase-6-review.mjs --capture --painting-baseline .review-output/phase-6-baseline-dist --output .review-output/phase-6-final
node tests/phase-6-performance.mjs --baseline-root .review-output/phase-6-baseline-dist --output .review-output/phase-6-final
node scripts/marker-layout.mjs .review-output/phase-6-map
python -X utf8 tools/validate_assignments.py assignments/manifest.json
```

The instructor passed thirteen of fifteen synthetic-demo checks on this revision. The next review covers the circles, relocated Q01 and replacement race. Real private exports and provider checks remain pending. [Instructor decision](decision-log.md) · [Refinement retest](phase-6-instructor-review.md)
