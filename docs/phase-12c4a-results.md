# Phase 12C.4A · Handscroll navigation and full artwork review

**Instructor accepted 14/14.** [PR #20](https://github.com/chingchechung/into-the-paintings/pull/20) merged at `5b7eb875dcd3e1762a2421eaa947cb5fdefa0beb`. The instructor selected the wide locator, 22-image offline atlas and continued Fixed LOD0. See [D89–D90](decision-log.md).

**Original handoff.** Work was on `feature/phase-12c4a-handscroll-overview` from verified main `9ac19d0060719fee8aa8b8a502309f8231012ebb`, the merge of [PR #19](https://github.com/chingchechung/into-the-paintings/pull/19) at 08:07:29 on 2026-12-15 (Asia/Taipei). Its reviewed head was `5e9140dcc3c99434ccf1c31ec54a240de59a1b9b`. The instructor retained the stage exterior and the architectural standard as the foundation for future scene work. No further checklist outcome is inferred. See [D87–D88](decision-log.md) and the [繁體中文啟動指令與驗收表](phase-12c4a-instructor-review.md).

The verified implementation and source data commit is `57c46af35b5dd3b4b8933806c49ecd7ae87f7773`. The subsequent handoff commit contains documentation only.

## What changed

The ordinary Qingming page now shows a slim, right-to-left handscroll with a gold position window, Chinese region name, close button and Settings checkbox. The overlay is a child of the existing fullscreen stage. It uses the existing update loop. A [wide and compact comparison](phase-12c4a-handscroll-overview.md) supports the wide candidate. A clean build uses an original diagram, while a **separate local copy** shows the 4096 × 127 exhibition preview. The [source and rights investigation](phase-12c4a-source-rights.md) could verify the catalog and offered licenses but could not establish redistribution rights for any actual full-scroll download in hand.

Only `visual-prototype.js` changed in the previous runtime file set. Five new Qingming files hold the [mapping](phase-12c4a-world-artwork-mapping.md), diagram, image selector, controller and styling. The static builder lists them explicitly. The local server gained SVG and JPEG MIME types. The existing regression launcher accepts `-Overview`. [Handscroll tools](../scripts/handscroll/) and [tests](../tests/) reproduce the work. There are no changes to existing meshes, materials, props, actors, lighting, cameras, navigation, support/collision data, assignment files, dependencies or Starry Night.

## Findings that affect the next decision

[All 22 images](phase-12c4a-artwork-coverage.md) · [192 item records](research/qingming-riverside/phase-12c4a-coverage.json) · [Local-source inventory](research/qingming-riverside/phase-12c4a-tiles.json) · [Missing landmark evidence](phase-12c4a-missing-landmarks.md)

| Reading order | Ground correspondence and largest discrepancy |
| --- | --- |
| R1 · 01–04 | Field, small bridge, village lane and theater survive. Procession, kite activity, grazing, possible temple setting and stage audience need independent assessment. |
| R2a · 05–07 | Stores, landing and bank houses give orientation. Boat-to-cart work and the variety of cargo and craft are missing or sparse. |
| R2b · 08–09 | The bridge is legible. Market groups and cargo activity lack density. The open field behind the waterfront in 09, between bridge and gate, has no equivalent parade ground or reviewing platform. |
| R3 · 10–14 | Gate, shops, dome and a courtyard exist. The official premises, large gateway, multiple courts and private garden are not reproduced at their painted scale. A branch maps back to 12. |
| R4 · 15–17 | The timber bridge and working banks orient the player. Songzhu, bathhouse and school identifications remain provisional. Household and work scenes need much more differentiation. |
| R5 · 18–22 | Gateway, island pavilion, lake and palace masses mark the end. The extended galleries, additional pavilions, deer meadow and layered palace gardens are compressed or absent. |

Seven assessments are COMPLETE, 82 PARTIAL, 16 PROXY, 67 MISSING, 15 UNCERTAIN and five OUT OF SCOPE. The counts describe individual features. A completed exterior says nothing about attendance or the surrounding compound. No percentage of the full painting is inferred.

1. Start with targeted clusters at the existing stage, bridge shops and landings. Keep all 117 configured actors. The [population study](phase-12c4a-population-strategy.md) found an empty front-of-stage view while nearby walkers were visible. Explore shared static poses and low-frequency gestures around the existing moving cast. Profiles 267 and 417 are proposed trials only.
2. Test a small [object library](phase-12c4a-prop-library-plan.md) with a shared palette, static groups by cell and instancing for repeated containers and goods. Keep carried items separate.
3. Keep the 840.344 m through route. [Option A](phase-12c4a-spatial-expansion-options.md) can support small groups. B reserves four possible side sites totalling 5,177 m² gross for the forecourt, field, residence and palace. C illustrates a 50 m extension, with greater route and collision impacts. [World layout](research/qingming-riverside/phase-12c4a-layout.svg). All proposals await separate authorization.

## Verification artifacts

All new evidence is under ignored `.review-output/phase-12c4a/`. Use **final/** for the actual candidate. Earlier `trial/`, `verification/` and `local-artwork/` were retained during calibration. They precede the bend correction. The intermediate `before-compositing/`, `repeat-final/` and `repeat-local-review/` copies predate the final cursor optimization. The folders `trial-chrome/` and `check-msedge/` contain the **final** overlay tests, including the private A/B screenshots.

| Path below the evidence root | Contents |
| --- | --- |
| `final/into-the-paintings-phase-12c4a-verification-web.zip` | **20,100,232 bytes** · SHA-256 `45ccde712c5be54459a691158e4812773257eaa136dec2e38ac50c8c3e60db37` |
| `final/runtime-inventory.json` and `final/SHA256SUMS.txt` | 294 files, 64,807,535 uncompressed bytes, paths and per-file SHA-256 |
| `final/static/` | Independently extracted and rehashed site. The only assignment is the schema 1 bootstrap with an empty units array. |
| `local-review/` | Separate copy of the extraction with one local photo and its selector. Never package this directory. |
| `artwork/` and `gallery/index.html` | Local candidates, source measurements, zoomable 22-pair atlas and six-region plan. Each `gallery/world/NN.json` records the exact survey camera, including elevated views. |
| `final/regression-*/` | Commands, timestamps, logs and exit codes. The previous UI measurements and isolated Edge rerun are under `before-compositing/`. |
| `population/`, `timing-*/`, `parity-*/` and `repeat-*/` | Local-only actor, timing and exact canvas evidence. [Method, tables and limitations](phase-12c4a-performance-results.md) |

## Tests and reproduction

The starting suite passed 150/150 against the #19 extraction. A new station equality test detected a 0.010824 m maximum correction on the Rainbow approach bend when sampled at 1000 intervals per segment. Capping the blend at the nearest straight approach eliminated it. An early local copier read an incorrect measurement key and stopped before copying. The final copier checks the generated `sizes` record. Two concurrent preliminary composition runs missed the timing assertion. Both final composition checks passed unchanged.

Run from the repository root with installed locked dependencies, the retained baseline archives, and the owner’s local source collection for the optional research steps. The following is the final sequence. Fresh evidence directories are required for package and browser runs that refuse overwrites. Use the retained outputs for ordinary manual review. The [source script](../scripts/handscroll/thumbnail.ps1) uses PowerShell 7 on Windows and System.Drawing.

```powershell
pwsh -NoProfile -File ./scripts/handscroll/thumbnail.ps1
node scripts/handscroll/space-layout.mjs
node tests/phase-12c4a-population.mjs
python scripts/handscroll/package-overview.py
python scripts/handscroll/local-artwork.py
$env:PAINTINGS_BUILD_OUTPUT = '.review-output/phase-12c4a/final/static'
npm.cmd test
npm.cmd run test:geography
.\scripts\architecture\ordinary-regression.ps1 -Overview -Run regression-chrome -Select 'chrome|entry'
.\scripts\architecture\ordinary-regression.ps1 -Overview -Run regression-edge -Select 'msedge'
node tests/phase-12c4a-browser.mjs chrome trial
node tests/phase-12c4a-browser.mjs msedge check
node scripts/handscroll/capture.mjs
node scripts/handscroll/gallery.mjs
node tests/phase-12c4a-gallery.mjs
```

- Both clean builds, packaging, thumbnail generation, local copying, atlas, plan and population probes returned 0. Two archives matched byte for byte. All 288 unchanged files match the earlier inventory. The previous ZIP retained SHA-256 `26c2e41b248a53f63c2dd7d046fdec4bb93dc7afbcaf957ff07b5fab6290fa2d`. Only original SVG artwork is new in the ZIP. The staged runtime bytes match the archive. A second scan compared every entry against 47 distinct hashes (22 exhibition originals, 22 atlas previews and three full-width thumbnails). No matches. There are no exhibition JPEGs, reference folders, atlas pages or research screenshots. The separate local copy has exactly 295 files and only the selector differs among the shared paths.
- Unit 155/155 and geography 4/4, both exit 0. All 18 existing browser jobs passed on the final implementation on their first run, ten in the Chrome group (including the shared entry test) and eight in the Edge group. On the earlier pre-compositing build, Edge initially exited 1 in education when 24 pixels exceeded two levels with a maximum difference of 13 in 1250 × 1000 Starry Night. An isolated rerun passed at both sizes with zero differing pixels and the original thresholds. Cause unconfirmed. The pre-compositing isolated command used `-Run regression-isolated -Select 'education-msedge'`. Final Chrome education canvases had no differing pixels. Edge recorded 7 and 2 differing pixels respectively (6 and 1 above two channel levels, maxima 10 and 3), within the existing test thresholds.
- Each browser completed 14 Starry Night canvas pairs, 11 URL/network cases, eight history scenarios, 16 painting restorations, 20 stress switches, four bridge crossings, lifecycle, smoke and composition checks. Education uses synthetic fixtures and controlled link navigation. Direct tests on 127.0.0.1 ports 8080 and 8081 confirmed HTML, SVG and JSON MIME types and that only the latter serves the local JPEG. No real submission or school deployment was tested.
- Each additional browser suite passed the normal entry, nested path, photo, missing photo, Settings, V, fullscreen, fixed frame, resize, drag, restore, switching and teardown checks. Each sampled 245 positions forward and 168 returning over the full live walking solver using the existing step API. Real W and Shift+ArrowDown input was also checked on the bridge. All samples retained 55 ordinary buildings plus theater at LOD0. Rebuild count remained nine after readiness. Both atlas tests returned 0.
- The 20 cells, 36 supports, 41 bidirectional seams, 12 independent landmark policies, C2, L2, Review B and Low A remain in place. No manual gate decision, merge, release, deployment or further phase is included.
