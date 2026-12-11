# Phase 9 regression results

Tests ran on Windows 11 on 2026-12-11 (Asia/Taipei) with Node 24.14.0, npm 11.21.1, Python 3.14.3, Three.js r187 and Playwright Core 1.65.2. Primary channels were Chrome 158.0.8127.108 and Edge 158.0.4370.61. The PR #9 merge `836b9baa85b8be370b43c5195ed3ca3e43475c28` was verified in the fetched `main` before creating the feature branch. The official v1.0.0 ZIP was read as the visual baseline. [Phase 9 results](phase-9-results.md)

Initial Git checks found tracked files clean and the existing local coursework backup outside the planned edits. `git fetch origin main`, the ancestry check, `git switch main`, `git merge --ff-only origin/main` and `git switch -c feature/phase-9-multiworld-infrastructure` verified and established the review branch.

## Local build and contract checks

| Command or check | Observed result |
| --- | --- |
| `npm.cmd ci --cache .npm-cache --no-audit --no-fund` | Exit 0, installed two pinned packages after verifying the tracked manifest was empty. |
| `npm.cmd run build -- --output .review-output/phase-9/candidate-web` | Exit 0, 94 runtime files in isolated output. Pre-change isolated build had 86 files. |
| `npm.cmd test` | 83/83 baseline and 86/86 after implementation, including the unchanged assignment contract and 92 independent JS/Python compatibility cases, plus registry URL validation and lifecycle unit checks. |
| `npm.cmd run test:geography` with `PAINTINGS_BUILD_OUTPUT=.review-output/phase-9/verified-web` | 4/4, verified preserved IGN fingerprints, reproduced the derived profile and checked isolation in the extracted verification build. |
| `python -B -X utf8 tools/validate_assignments.py .review-output/phase-9/verified-web/assignments/manifest.json` | Exit 0, valid empty template. The manual checklist's separately generated synthetic manifest, S01 and S02 also passed Python validation. |
| `npm.cmd run package` twice | Both isolated verification ZIPs were byte-identical, 4,874,749 bytes, 94 files and 10,796,271 uncompressed bytes. SHA-256 `206ef8edf8854d4ac8648258002b2bae759e0a6752f4295fe504b219db880e42`. |
| Read-only archive comparison | Verified all 94 entries against the recorded hashes and sizes. All 36 asset and vendor files match v1.0.0 byte for byte. The notices match after Windows line-ending normalization. The v1.0.0 ZIP remains `151bce78fcc2524804dd12ff777f401b31f9fecf4d5aec2527e8178c68538499`. |

The verification archive contains only the empty bootstrap manifest under `assignments/`, both worlds' authorized runtime, the existing review pages, notices and shared r187 dependencies. The Git diff left Starry Night assets and Blender source, dependency metadata, public contracts, Python validator and manifest unchanged. Raw museum images, research derivatives, local backups, real coursework, test logs and Node development packages are outside the static inventory. [94-file inventory](evidence/phase-9/build-inventory.json)

## Painting navigation and learning

Run `node tests/phase-9-multiworld.mjs --root <isolated-build> --browser <chrome|msedge> --output <isolated-evidence>`. Each browser passed 11 root/nested URL and network cases and eight education history scenarios. Both paintings practice four-question v1 and five-question v2 units through the same assignment directory. Passing the final required answer enables the Form, and fresh documents begin with no active unit, old answers, prompt, dialog, markers or Form link. Histories covered completed, partial and demo sessions, open question and confirmation, and the canceled delayed manifest and unit requests. Shared controls, ordinary visibility/focus changes, and returning to Original Painting View preserved the current attempt.

Both browsers recorded 16 actual `pageshow.persisted=true` events on restored painting documents after omitting the Playwright BFCache-disabling launch flag. Every former stage was hidden and inert, followed by a fresh reload of the same URL. CDP emitted zero non-restoration diagnoses in these cases. Both browsers then completed 20 cross-painting switches, including rapid duplicate selections, sound opt-in and changed quality. Each target mounted one canvas. The runs observed zero console errors, uncaught page errors or WebGL context losses. JavaScript heap, DOM and listener counters are snapshots affected by history retention and garbage collection. They provide finite-run evidence. [Functional report, requests, timings and screenshots](evidence/phase-9/functional/)

The nested startup captured 80 unique Starry Night HTTP paths and 22 Qingming paths per channel. Starry Night requested its approved GLBs, panorama and cypress and made zero Qingming scene requests. The 58 same-origin Starry Night GLB blob decode requests are recorded separately. Qingming made zero `assets/` HTTP requests and requested its own scene and neutral shared modules, including movement, marker display and education. The fixture server recorded the same deployment-relative assignment directory from both worlds.

## Matched Starry Night artwork and performance

`node tests/phase-9-visual.mjs` produced 14 matched canvas pairs in each browser. The comparisons fix viewport, DPR, camera pose, backend, Hybrid C time, environment time, Warm Village and quality. All 94 files in the test build match the extracted verification archive. The accepted canvas tolerance is fewer than 0.1% of pixels exceeding eight channel levels. All 28 pairs passed. Chrome matched every pair pixel for pixel. Edge matched five pairs exactly and differed by 73 pixels at 1250 × 1000 and 90 at 1920 × 1080 in Original Painting View. The largest count exceeding eight levels was 48 (0.00231%) in the Edge first cross street. The maximum channel difference across Edge pairs was 17, and the highest mean absolute per-channel difference was 0.000306. [Images and per-case measurements](evidence/phase-9/visual/)

The settled reference painting measured 146 draw calls and 224,809 triangles in each revision. Encoded cold HTTP body totals increased by 10,153 bytes, from 8,284,958 to 8,295,111. Chrome median frame interval was 32.8 → 32.6 ms and Edge 32.7 → 32.7 ms. GPU timer medians on Intel UHD 770 were 11.617 → 11.258 ms in Chrome and 10.100 → 11.025 ms in Edge. The report also records first render and submission, sky and world asset readiness and startup transfer. Single fresh contexts in a shared browser process, concurrent validation and a short 2.3-second settled sample limit time comparisons. The full Qingming performance budget remains for later prototypes. [Startup and GPU measurements](evidence/phase-9/visual/README.md)

## Existing browser regression and static deployment

The browser suite commands use `--root .review-output/phase-9/verified-web` with separate output directories. Static deployment also uses `--publication .review-output/phase-9/verified-publication` so its file-backed synthetic assignments stay in a separate extraction. The temporary site binds loopback. Actual Google Forms submissions and university HTTPS configuration were outside these tests.

All nine suites exited 0 in Chrome and Edge on the final verification ZIP. This includes `browser-review`, `architecture-review`, `environment-review`, `phase-5.4-review`, `phase-5-final-review`, `phase-6-review`, `phase-6-refinement`, `phase-7-refinement`, and `phase-7-static`. The existing Starry Night native WebGPU and forced WebGL 2 TSL checks passed. Static checks covered three HTTP mounts, declared media types, missing-file responses, the empty bootstrap, both demos, and physically staged synthetic v1/v2 fixtures in the second extraction. [Commands and exit codes](evidence/phase-9/legacy-regression.json) · [Static deployment report](evidence/phase-9/static-deployment.json)

### Test adaptations

- Phase 7 production UI continues to assert exact toolbar order and the absence of production sky and viewpoint controls. The expected order now includes Painting Selection. The dedicated Phase 9 test verifies its keyboard, dialog and navigation behavior.
- Phase 5.4 tree evidence still injects its test-only visibility probe at the same review-state hook, now in `src/starry-night.js` where the Starry Night initializer lives.
- The geography test accepts an optional output directory to check a new isolated build. Its assertions and default `dist/` target are unchanged.
- The initial Phase 6 refinement regression exposed a real click obstruction. The expanded dock shifted the open learning panel into the nearby question prompt. The prompt now sits farther right when the panel opens. The existing click assertion passed on the rerun, and the new functional test also clicks the prompt with the learning panel open in each world.
- Initial visual and functional test harness runs saw a Crashpad named-pipe startup failure for the sandboxed Edge process, mistaken classification of same-origin in-memory GLB blobs, a premature deferred-asset check, a floating-point Shift comparison and a CDP flag-query limitation. Narrow browser-launch approval and test harness corrections resolved those issues. The final comparisons retain the existing canvas tolerance and the HTTP isolation assertions. [Functional corrections](evidence/phase-9/functional/README.md#test-corrections) · [Visual setup and limits](evidence/phase-9/visual/README.md)
