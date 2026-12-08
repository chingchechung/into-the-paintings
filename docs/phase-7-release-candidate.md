# Into the Paintings v1.0.0 RC1

The local candidate was prepared from the accepted Gate 6 merge `64eaf585e0d5ad5baf97590a851a8cb657c799af` on `feature/phase-7-release-candidate`. The instructor passed all ten final Phase 6 checks at `8f71846be0d9e36f6c5963b19b4e6a2ab7ea421e`. The acceptance includes the relocated Q01 and circle effects, actual educator-supplied JSON and video/Form links, Form gating and immediate unlock in every question, and preserved progress, art and navigation. Actual Form submission and production Apache operation remain separate checks. [Decisions D39–D41](decision-log.md) · [Merged Phase 6](https://github.com/chingchechung/into-the-paintings/pull/7)

## Candidate artifacts

| Local artifact | Verified value |
| --- | --- |
| `.release-artifacts/into-the-paintings-v1.0.0-rc1-web.zip` | **4,867,592 bytes** |
| SHA-256 | `0ac4fc6463086f84d6e67e0cb275c15da7d0ba3d31058002503c301dcfba2318` |
| `.release-artifacts/SHA256SUMS.txt` | Checksum of the written ZIP |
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

## Proposed v1.0.0 release notes

- Explore the continuous hillside and Provençal village inspired by Vincent van Gogh's *The Starry Night*. The opening composition transitions to walking, with local Hybrid C artwork and warm village lighting.
- Practice Digital Electronics through four- and five-question assignments, with paths marked by floating arrows and glowing circles. Passing every active question unlocks the teacher's Form from any question dialog or the assignment menu.
- Use desktop Chrome or Edge with WebGL 2. Review and Low are available, and wind and optional ambience have separate controls. Native WebGPU and forced WebGL 2 TSL remain experimental.
- Extract the static website to a clean directory. Curriculum authors may manually add validated units from the existing assignment editor, followed by the matching manifest.

Release notes and package remain candidates at Gate 7. [Approval checklist](release-checklist.md)
