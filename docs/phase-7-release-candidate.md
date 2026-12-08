# Into the Paintings v1.0.0 release preparation and candidate history

## Stable release preparation

The instructor deployed and tested RC2 `ac5ae841e1d722a710b09a0b01c9298ff5ecd7fc` on the university website, reported that it works correctly and accepted Gate 7. The instructor requested the official v1.0.0 GitHub Release after confirming the manual merge of PR #8. Actual Google Form submission and comprehensive production TLS coverage remain independently unverified. [Decisions D45–D46](decision-log.md) · [Publication checklist](release-checklist.md)

The local archive `.release-artifacts/into-the-paintings-v1.0.0-web.zip` is **4,867,108 bytes**, SHA-256 `151bce78fcc2524804dd12ff777f401b31f9fecf4d5aec2527e8178c68538499`. The archive bytes and all 86 runtime entries (10,778,458 bytes uncompressed) match the accepted RC2 ZIP. The sole assignment file is the empty bootstrap manifest. Both RC ZIPs remain available for rollback. The project and lockfile root now specify `1.0.0`. Three.js `0.187.0` and Playwright Core `1.65.2` remain pinned. [Packaging audit](phase-7-packaging-audit.md)

| Final check on 2026-12-08 (Asia/Taipei) | Result |
| --- | --- |
| `npm.cmd ci --no-audit` and `npm.cmd run build` | Clean install and 86-file static build passed |
| `npm.cmd run package` | Two clean staging runs produced identical ZIP and sidecars. The ZIP matched accepted RC2 byte for byte |
| `npm.cmd test` and `npm.cmd run test:geography` | 83/83 unit tests and 4/4 geographic tests passed |
| Pinned Maze JS/Python parity and `python -B -X utf8 tools/validate_assignments.py assignments/manifest.json` | 92/92 synthetic cases agreed, including 22 normalized accepts. The bootstrap manifest passed |
| `node tests/phase-7-refinement.mjs` on the official ZIP extraction | Chrome 158.0.8127.108 and Edge 158.0.4370.61 passed the three-control toolbar, fixed original Hybrid C, Original Painting View return with progress and Form eligibility, Clean View and fullscreen |
| `node tests/phase-7-static.mjs` on the official ZIP extraction and a disposable publication copy | Both browsers passed root and nested HTTP mounts, both built-in demos, file-backed synthetic v1 and v2 units, and all-pass Form gating |

All listed commands exited 0. The browser runs served `.review-output/v1.0.0/official-extracted/`; the file-backed fixtures were placed only in the separate `synthetic-publication/` extraction. Their provider links were checked with synthetic data. The accepted RC2 performance and stability evidence remains applicable to the identical payload. [Deployment guide](deployment.md)

## RC2 production interface

The instructor reported that RC1 `7817038110538ed73bda9c838b340d571a1b0e81` displayed correctly on their own hosting. RC2 continued the same branch and PR and became the accepted Gate 7 baseline. [Decisions D43–D45](decision-log.md) · [PR #8](https://github.com/chingchechung/into-the-paintings/pull/8)

The bottom toolbar contains Original Painting View, Digital Electronics with its practice counter, and Settings. Ordinary visits use the original Hybrid C sky and canonical opening. The production A/B/C buttons and preset viewpoint dropdown were removed. Their historical assets and controls for automated review remain available via `review=1`. The return button restores the 49.5° painting view, orientation and input state. Both browsers verified that it preserves a completed assignment, the Form gate, quality, sky speed and freeze, environment motion, and sound and volume. The MoMA link, fullscreen and Clean View stay at the top. With a desktop menu expanded, the nearby-question prompt shifts clear of it so the menu and prompt are both clickable. [Production UI smoke](evidence/phase-7-refinement/production-ui.json)

## RC2 archive

`npm.cmd run package` produced `.release-artifacts/into-the-paintings-v1.0.0-rc2-web.zip` at **4,867,108 bytes**, SHA-256 `151bce78fcc2524804dd12ff777f401b31f9fecf4d5aec2527e8178c68538499`. Both clean runs matched the actual ZIP bytes and every inventory entry. The archive includes only the empty bootstrap manifest under `assignments/`. RC1 remains available alongside RC2. [Packaging audit](phase-7-packaging-audit.md) · [RC2 86-file inventory](evidence/phase-7-refinement/packaging-inventory.json) · [本機與靜態站複驗](deployment.md)

## RC2 screenshots

These headless Chrome captures come from the extracted archive. The opening, toolbar, Settings, Clean View and fullscreen use the ordinary page. Walking starts with a real movement key. Review-mode positioning frames the pending and completed markers. The assignment and Form screenshots show synthetic course data.

| View | RC2 evidence |
| --- | --- |
| Opening and toolbar | [Original Painting View](evidence/phase-7-refinement/01-initial-painting.jpg) · [Three controls](evidence/phase-7-refinement/02-toolbar.jpg) |
| Walking and menus | [Walking View](evidence/phase-7-refinement/03-walking-view.jpg) · [Assignment selection](evidence/phase-7-refinement/04-assignment-selection.jpg) · [Settings](evidence/phase-7-refinement/05-settings.jpg) |
| Practice | [Pending gold marker](evidence/phase-7-refinement/06-pending-marker.jpg) · [Completed green marker](evidence/phase-7-refinement/07-completed-marker.jpg) · [Completed dialog and Form](evidence/phase-7-refinement/08-completed-question-form.jpg) |
| Display | [Clean View](evidence/phase-7-refinement/09-clean-view.jpg) · [Fullscreen](evidence/phase-7-refinement/10-fullscreen.jpg) |

## RC2 regression and stability

On 2026-12-08 (Asia/Taipei), `npm.cmd test` passed 83 cases and `npm.cmd run test:geography` passed four. The pinned original Maze Lab JavaScript and Python validators agreed with this project's JavaScript on 92 synthetic compatibility cases, including 22 normalized accepts. The Python CLI also accepted the empty bootstrap manifest.

All seven existing Playwright suites exited 0 on the extracted RC2 in Chrome 158.0.8127.108 and Edge 158.0.4370.61. The suites exercise the 1.5 s first-movement transition, village routes and both speeds, building and terrain assets, both quality levels, animation and ambience, and both assignment schemas and replacement guards. The WebGL 2, native WebGPU and forced WebGL 2 TSL paths passed. The separate RC2 production smoke used `node tests/phase-7-refinement.mjs` and verified the remaining controls, fullscreen, and restoring the painting after course completion. [Seven-suite matrix](evidence/phase-7-refinement/regression.json) · [Production smoke results](evidence/phase-7-refinement/production-ui.json)

The Phase 6 browser runner compared the actual RC1 and RC2 painting canvases with the UI hidden, identical canonical camera settings, sky frozen at 8 s, and environment motion paused. Both 1250 × 1000 frames matched pixel for pixel. The 1920 × 1080 frames matched exactly in Chrome. Edge differed at five pixels, with a maximum delta of seven per 8-bit channel. All four comparisons passed the existing acceptance threshold. [Canvas comparison and hashes](evidence/phase-7-refinement/painting-comparison.json)

The static workflow ran via `node tests/phase-7-static.mjs` in Chrome and Edge on Windows 11. It checked MIME, expected 404s and the absence of external rendering requests at the root and two nested mounts. The clean extraction exercised both built-in practice variants. A separate extraction exercised physical synthetic v1 and v2 file placement, refresh, completion and Form eligibility. Synthetic provider links were inspected without completing an external form. [Static test results](evidence/phase-7-refinement/static.json)

The Chrome layout spot check kept the toolbar and both menus within the viewport at widths of 600, 640, 800 and 1440 px. The learning panel can still reach beyond the viewport at phone-width settings of 360 and 375 px, where RC1 also clipped. The tested matrix remains desktop Chrome and Edge.

The representative `node tests/phase-7-stability.mjs --seconds 90 --headless` run finished a full held-key walking and practice cycle in each browser on Intel UHD 770, 800 × 850 at DPR 1. Chrome ran 126.453 s and Edge ran 127.404 s. Each covered 433.9 m, reached 4/4, retained Form eligibility and logged zero errors, warnings, external requests or context loss. The headless run used controlled visibility events. RC1 retains the extended benchmark and sustained desktop evidence. [Chrome stability](evidence/phase-7-refinement/stability-chrome.json) · [Edge stability](evidence/phase-7-refinement/stability-msedge.json)

## RC1 historical evidence

The local candidate was prepared from the accepted Gate 6 merge `64eaf585e0d5ad5baf97590a851a8cb657c799af` on `feature/phase-7-release-candidate`. The instructor passed all ten final Phase 6 checks at `8f71846be0d9e36f6c5963b19b4e6a2ab7ea421e`. The acceptance includes the relocated Q01 and circle effects, actual educator-supplied JSON and video/Form links, Form gating and immediate unlock in every question, and preserved progress, art and navigation. Actual Form submission and production Apache operation remain separate checks. [Decisions D39–D41](decision-log.md) · [Merged Phase 6](https://github.com/chingchechung/into-the-paintings/pull/7)

## Candidate artifacts

| Local artifact | Verified value |
| --- | --- |
| `.release-artifacts/into-the-paintings-v1.0.0-rc1-web.zip` | **4,867,592 bytes** |
| SHA-256 | `0ac4fc6463086f84d6e67e0cb275c15da7d0ba3d31058002503c301dcfba2318` |
| RC1 checksum record | [RC1 archive inventory](evidence/phase-7/packaging-inventory.json) |
| Uncompressed payload | **86 files, 10,780,421 bytes** with `index.html` at archive root |

Two independent clean stages produced identical inventories, SHA-256 values and ZIP bytes. The actual ZIP was extracted and its 86 entries verified. The sole coursework entry is the empty v1 manifest. The cleanup resolved the exact workspace `dist/` path and checked for reparse points before removing the authorized temporary build. The rebuilt development output contains the empty manifest, and the separate instructor backup directory remains outside this cleanup. [Packaging audit](phase-7-packaging-audit.md) · [Per-file inventory](evidence/phase-7/packaging-inventory.json)

## Verification index

| Area | Review evidence |
| --- | --- |
| Baseline and bounded changes | [Performance baseline](phase-7-performance-baseline.md) · [Optimization decisions](phase-7-optimization.md) |
| Sustained desktop exploration | [Stability report](phase-7-stability-results.md) |
| Static hosting and teacher workflow | [部署指南](deployment.md) · [教師操作](phase-6-teacher-publishing.md) |
| Exact package and attribution | [Packaging audit](phase-7-packaging-audit.md) · [Third-party notices](../THIRD_PARTY_NOTICES.txt) |
| Manual approval | [教師複驗清單](phase-7-instructor-review.md) · [Release checklist](release-checklist.md) |

The Windows portability check installed the pinned dependencies offline and ran build, manifest validation and package from a separate working directory on physical disk 0 (D:). The development workspace is on disk 1 (C:). The Unicode directory and spaces had no effect on the package hash. The copied development server served the nested mount with matching MIME types, an empty manifest and a 404 for absent units. [Physical-drive evidence](evidence/phase-7/cross-drive.json)

On 2026-12-08 (Asia/Taipei), both the baseline and rebuilt source passed 83 unit tests, four geographic tests and 92 pinned assignment cases, of which 22 normalized to identical accepted values. All seven existing browser suites exited 0 in each of Chrome and Edge on the frozen baseline and on the actual extracted candidate. The baseline runners came from the downloaded Git tree, and the candidate runners served the extraction using `--root`. The suites exercised the main WebGL 2 path, native WebGPU and forced WebGL 2 TSL. The exact raw IGN raster measured 11,200,000 bytes and retained SHA-256 `f328dd5657cd20fb4041887fcfc08c0bcc0e0afb35a547813a7c441077395be6`. Its source files stay local and the package carries the derived ridge profile with attribution. [Browser regression matrix](evidence/phase-7/regression.json) · [Geographic provenance](phase-2-geographic-data.md)

The headless baseline recorded six 30-second movement trials per browser across Review and Low on Intel UHD 770. Review median intervals were 16.70 ms and capped Low was 33.30 ms. Short matched checks of the extracted candidate reached the same medians. Chrome and Edge cold first render peaked at 723 and 726 ms during the baseline trials. The previously observed two-second startup outlier did not appear in these visits. At the church, L2 Review measured 14.07 and 15.63 ms median GPU time compared with 11.09 and 11.41 ms for the cooler L1 preset. The candidate keeps the approved L2 appearance, quality levels and renderer. [Benchmark protocol, samples and limitations](phase-7-performance-baseline.md) · [Options evaluated](phase-7-optimization.md)

The headed candidate runs completed nine circuits in each browser. Chrome ran for **960.120 s** and walked 3,912.99 m. Edge's recovery run ran for **962.116 s** and walked 3,914.50 m. Each handled 49 dialogs with zero console errors, context losses or external request attempts, and retained one ambience buffer and source. The qualifying Edge run followed a 643.578 s initial attempt that stopped at a fullscreen wait. The recovery brought the target window forward before switching fullscreen. Both qualifying runs supplied controlled visibility changes to exercise sound suspension, and the sampled resource counters describe the observed sessions only. [Stability report and traces](phase-7-stability-results.md)

## Standalone static and coursework retest

The candidate archive served over HTTP at the root, `/review/` and `/course/digital-electronics/into-the-paintings/`. The test checked HTML, JS, CSS, JSON, GLB, PNG, WebP and notices MIME types, a missing unit and missing vendor file, and a denied raw geographic lookup. Chrome and Edge started in Original Painting View on WebGL 2, walked into the village, exercised sound and quality controls and completed each synthetic demo. Both also loaded the same extraction through a local self-signed HTTPS endpoint using a test-only browser exception.

The static publication test added UTF-8 synthetic `S01.json` and `S02.json` plus their manifest, in that order, to a second disposable extraction. Both browsers loaded those physical files over nested HTTP without a rebuild and verified Form gating. The offline CLI also accepted the written manifest and listed units. The clean extracted copy retained only the public manifest, and a fresh hash of the original ZIP matched `SHA256SUMS.txt`. A first run of the browser harness read the previous waypoint's prompt before the next render. The retest waited for the intended marker and passed without changing runtime code. [HTTP and HTTPS results](evidence/phase-7/static-hosting.json)

Apache was unavailable in the test environment. The static HTTP fixture and loopback HTTPS endpoint tested the extracted files without serving the development source. Validate the actual Apache mapping, TLS certificate and Google Forms submission at the instructor's separate acceptance step. The browsers tested are installed Windows 11 desktop editions on one physical Intel UHD 770, with a separate physical disk used for portability testing. [部署與排錯](deployment.md) · [教師複驗](phase-7-instructor-review.md)

```powershell
node tests/phase-7-static.mjs --root CLEAN_EXTRACTION --publication SECOND_CLEAN_EXTRACTION --cert LOCAL_TEST_CERT --key LOCAL_TEST_KEY --output docs/evidence/phase-7/static-hosting.json
node tests/phase-7-visual.mjs --baseline FROZEN_BASELINE_DIST --candidate CLEAN_EXTRACTION --output docs/evidence/phase-7/visual
```

## Matched visual regression

Chrome rendered 28 pairs with the same camera, viewport, backend, fixed sky time and static motion preference. Each JPEG shows the merge baseline on the left and the extracted RC on the right. The pixel checks use the full-resolution renders before JPEG encoding. Eight pairs matched exactly. Each P3 frame differed in seven pixels. Across the complete set, the largest count of changed pixels in any frame was 1,061 of 2,073,600 (0.052%) on the right branch. The largest channel difference was 27 out of 255 on that view. The runtime code and art have no intentional visual changes. [Per-frame settings and decoded pixel counts](evidence/phase-7/visual/comparison.json)

| Scene | Baseline and candidate pairs |
| --- | --- |
| Original frame and hillside | [P3 1250 × 1000](evidence/phase-7/visual/painting-1250.jpg) · [P3 1920 × 1080](evidence/phase-7/visual/painting-1920.jpg) · [Downhill](evidence/phase-7/visual/downhill.jpg) · [Foreground cypress](evidence/phase-7/visual/foreground-cypress.jpg) |
| Village network | [Entrance](evidence/phase-7/visual/entry.jpg) · [Left branch](evidence/phase-7/visual/left.jpg) · [Right branch](evidence/phase-7/visual/right.jpg) · [First cross street](evidence/phase-7/visual/cross1.jpg) · [Second cross street](evidence/phase-7/visual/cross2.jpg) |
| Architecture and landscape | [Church entrance](evidence/phase-7/visual/church-entrance.jpg) · [Detailed house](evidence/phase-7/visual/detailed-house.jpg) · [Simplified house](evidence/phase-7/visual/simplified-house.jpg) · [Olive grove](evidence/phase-7/visual/olive-grove.jpg) |
| Sky directions | [Rear](evidence/phase-7/visual/rear.jpg) · [Zenith](evidence/phase-7/visual/zenith.jpg) |
| Active markers and surfaces | [Q01 pending on gravel](evidence/phase-7/visual/q01-pending.jpg) · [Q01 passed](evidence/phase-7/visual/q01-passed.jpg) · [Q02 on grass](evidence/phase-7/visual/q02-pending.jpg) · [Q03](evidence/phase-7/visual/q03-pending.jpg) · [Q04](evidence/phase-7/visual/q04-pending.jpg) · [Q05 on stone](evidence/phase-7/visual/q05-pending.jpg) |
| Dialog, completion and art mode | [Question](evidence/phase-7/visual/question-dialog.jpg) · [4/4 with Form](evidence/phase-7/visual/four-complete-form.jpg) · [5/5 with Form](evidence/phase-7/visual/five-complete-form.jpg) · [Pure art](evidence/phase-7/visual/pure-art.jpg) |
| Low comparison | [P3 Low](evidence/phase-7/visual/painting-1920-low.jpg) · [Church entrance Low](evidence/phase-7/visual/church-entrance-low.jpg) · [Q01 passed Low](evidence/phase-7/visual/q01-passed-low.jpg) |

## Candidate provenance

| Distributed component | Basis and evidence |
| --- | --- |
| Hybrid C panorama and sky programs | Original project work. MoMA supplies a reference and a link. The bundle contains the project panorama and carries no MoMA scan, image or museum-site assets. [Sky provenance](phase-1-provenance.md) · [MoMA object record](https://www.moma.org/collection/works/79802) |
| GLBs, architectural palette and ground textures | The five detailed buildings, foreground cypress, shared simplified-house textures, four ground PNGs and procedural vegetation are authored in this project. The accepted binaries and their authoring sources retain earlier hashes. [Building provenance](phase-4-provenance.md) · [Environment provenance](phase-5-provenance.md) |
| Far ridge | The trackable profile derives from IGN RGE ALTI® v2.0. The official catalogue identifies IGN and the 2026-10-01 revision. Licence Ouverte 2.0 permits transformation and redistribution with attribution. The notice gives the source, revision date, extraction date and transformation. [IGN dataset](https://www.data.gouv.fr/datasets/rge-alti-r) · [Licence Ouverte 2.0](https://www.data.gouv.fr/pages/legal/licences/etalab-2-0) |
| Lanterns, sound, arrows and rosettes | Original geometry, synthesis and procedural materials. The renderer generates the effects locally. [Lantern and sound provenance](phase-5-provenance.md) · [Learning provenance](phase-6-component-provenance.md) |
| Fonts | Uses locally installed system UI and Georgia/serif fallbacks. The archive includes no font file or external font request. |
| Three.js and browser tooling | Four runtime modules, four addons and MIT license match pinned `three@0.187.0` files byte for byte. Playwright Core `1.65.2` is a development-only test dependency. The lockfile audit reported zero advisories for this dependency tree on 2026-12-08. [Upstream license](https://github.com/mrdoob/three.js/blob/r187/LICENSE) · [Lockfile](../package-lock.json) |
| Learning code, assignment format and links | Independently implemented app and validators. Compatibility with the existing Python editor uses its documented public JSON contract. The candidate ships the app, local synthetic demos and an empty manifest. [Component provenance](phase-6-component-provenance.md) · [Verified contract](phase-6-assignment-compatibility.md) |

Van Gogh's 1889 public-domain painting is the composition reference. Permissions for a specific museum digitization, installation photograph or recording are a separate matter. The candidate carries the authored scene and links to the collection record. The instructor retains the overall license decision. [MoMA artwork and image licensing](https://www.moma.org/collection/works/79802)

## v1.0.0 release notes

- Explore the continuous hillside and Provençal village inspired by Vincent van Gogh's *The Starry Night*. The opening composition transitions to walking, with local Hybrid C artwork and warm village lighting.
- Practice Digital Electronics through four- and five-question assignments, with paths marked by floating arrows and glowing circles. Passing every active question unlocks the teacher's Form from any question dialog or the assignment menu.
- Use desktop Chrome or Edge with WebGL 2. Review and Low are available, and wind and optional ambience have separate controls. Native WebGPU and forced WebGL 2 TSL remain experimental.
- Extract the static website to a clean directory. Curriculum authors may manually add validated units from the existing assignment editor, followed by the matching manifest.

The verified website download is `into-the-paintings-v1.0.0-web.zip`. Publication awaits the instructor's confirmation of the PR #8 merge. [Publication checklist](release-checklist.md)
