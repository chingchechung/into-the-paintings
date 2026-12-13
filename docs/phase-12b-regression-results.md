# Phase 12B.2 verification log

Tests ran locally on 2026-12-13 (Asia/Taipei) in Windows 11 Education, Node 24.14.0, Three.js r187, Chrome 159.0.8154.58 and Edge 159.0.4402.55. [Regression data](evidence/phase-12b/production/regression.json) and [capture index](evidence/phase-12b/production/README.md) accompany the following results. All final commands below exited 0. The [model checks](phase-12b-production-validation.md), [performance runs](phase-12b-production-performance.md) and [15-minute trace](phase-12b-long-session-performance.md) are separate.

## Build and protected data

The accepted 12A.2 ZIP was checked before use. It has 113 files, 6,165,877 bytes and SHA-256 `d8a009f625f16be1b25f558013b48f99854cadf3c90cced5ed2c9c8ead6ff2d8`. The control extraction also matched its original entries. The pre-production build had 113 files and the original suite had 126 tests. After integration those 126 and five additional tests passed. Geography passed 4/4.

[Packaging](../scripts/architecture/package-landmarks.py) uses the project build and deterministic ZIP writer twice. In the isolated outputs only, new and changed JS inputs use LF. Untouched text must match the accepted archive exactly after any necessary line-ending conversion. This handles the local 193 CR bytes of `bridge-asset.js` without editing the original. Both ZIPs matched byte for byte. The [149-file inventory](evidence/phase-12b/production/runtime-inventory.json) contains only the empty schema 1 bootstrap manifest under assignments. It excludes references, sample gallery, Blender sources, tooling, tests and backups.

[Baseline comparison](evidence/phase-12b/production/geometry.json) found 109 original entries byte-identical. Only cells, city, east and visual-prototype changed. The additions are three Qingming modules and 33 production GLBs. All three Rainbow Bridge digests match in the repository, control and extraction. Each site's own constructors produced identical city/east footprints (53 + 91), roads, landmark metadata, cell bounds, gate and drainage crossing, plus identical primary roads, limits, region data and question sites. Serializing the soffit function initially exposed CRLF versus LF in the unchanged function body. Normalizing that line ending in the comparator resolved the assertion without changing any values. The bridge loader, six regions, 36 supports, 41 bidirectional seams, 20 cells, walking constants, education and Starry Night sources are preserved.

```powershell
$p = '.review-output/phase-12b/production'
$site = "$p/verification/static"
$control = '.review-output/phase-12a/production-final/zip/static'
npm.cmd ci --cache .npm-cache --no-audit --no-fund
# Historical before-change build, followed by the integrated trial
npm.cmd run build -- --output "$p/before"
npm.cmd run build -- --output "$p/trial"
python -B scripts/architecture/package-landmarks.py "$p/verification"
$env:PAINTINGS_BUILD_OUTPUT = $site
npm.cmd test
npm.cmd run test:geography
node tests/phase-12b-baseline.mjs "$control" "$site" "$p/geometry.json"
```

Use fresh isolated build destinations on rerun, including a new sibling of `verification`. The package script refuses an existing destination. The continuous session used the integrated trial build, verified identical to the extraction except for line endings. The visual harness builds its own candidate. Production navigation, fault and entry tests use the extracted ZIP.

## Browser outcomes

- Each browser completed 11 landmark walks plus 22 attempted boundary crossings. Both directions and paces were used on the timber deck. Gate and ceremonial gateway were crossed in both directions. The tests include wall and leaf collisions, both rail limits, banks, posts, causeway, terrace, Q05, palace and waterfront solids, keyboard and mouse input. The review harness places the starting point of each targeted walk. Full forward and reverse movement uses real controls. Edge also covered six representative handscroll crossings.
- Each browser completed four Rainbow Bridge crossings, seven boundary probes, and production bridge load, fallback, switch and repeated LOD checks. The only change to existing request allowlists admits registered production files. Cold C2 is restricted further to the specific distant variants.
- Each browser passed 11 URL/network cases, eight history cases, 20 stress switches and 16 real BFCache restorations. Root and nested URLs, default Starry Night, selection, regional and Original Painting View progress, switch reset, failed/cancelled loads, settings, mouse drag, Clean View, Fullscreen and detached artwork tabs passed. The museum links remain [MoMA](https://www.moma.org/collection/works/79802) and [National Palace Museum](https://theme.npm.edu.tw/selection/Article.aspx?sNo=04000988).
- Observers registered before navigation recorded the expected church and sky on Starry Night and no Qingming models. Qingming cold entry loaded Rainbow Bridge LOD0 and only gate/north/wall LOD2. No sample or cross-painting GLBs were seen. Three unforced resets added no downloads. Reload, in-flight switch and region changes are in the entry, lifecycle and session receipts. The root harness initially read network idle before the deferred church request and failed. It now waits for the actual church resource or bridge readiness before the same network assertion. The review readout test also waits for the 330 ms status refresh. Ordinary pages have no review controls.
- Each browser produced 14 matched Starry Night image pairs with zero changed pixels. Qingming ordinary and explicit C2 agree. Against 12A.2 the new distant silhouettes produce mean RGB channel differences of 0.0318 or less at 1250 × 1000 and 0.0224 or less at 1920 × 1080. The original 0.1 tolerance passed, including six repeated returns and the unchanged timing sanity tests. The isolated Chrome gallery smoke retained all eight proxy pairs, solo views and both water modes.
- The accepted 12B.1 report remains a historical timeout for experimental Chrome TSL WebGL at 12,000 ms, with separate readiness near 14,942 ms and reproduction on the control. In this phase the unmodified Phase 6 test ran in fresh browser contexts on the accepted control and then separately on the candidate. Chrome completed the ordinary workflow, native WebGPU and TSL WebGL on both. Edge completed all three on the candidate. Both candidate runs also passed the two fixed painting comparisons with zero changed pixels. The original threshold is unchanged. The earlier delay did not recur in these serial runs. Its cause remains unconfirmed.
- Four- and five-question workflows used synthetic assignments only, including retries, Q05 visibility and Form gating. The test intercepts provider tabs. No live submission, university deployment or production TLS verification occurred.

```powershell
node tests/phase-6-review.mjs --root "$control" --output "$p/control" --browser chrome
node tests/phase-11b-browser.mjs --root "$p/trial" --output "$p/session" --mode session --seconds 900
node tests/phase-12b-collisions.mjs "$site" "$p/nav" chrome
node tests/phase-12b-collisions.mjs "$site" "$p/nav" msedge
node tests/phase-12a-production.mjs --root "$site" --output "$p/bridge"
node tests/phase-11a-traversal.mjs --root "$site" --output "$p/walk" --current-anchors --traversals 4
node tests/phase-11b-browser.mjs --root "$site" --output "$p/smoke" --browser msedge
node tests/phase-9-multiworld.mjs --root "$site" --output "$p/worlds"
node tests/phase-9-visual.mjs --work-dir "$p/visual" --baseline-archive .review-output/phase-12a/production-final/zip/into-the-paintings-phase-12a2-verification-web.zip --baseline-sha256 d8a009f625f16be1b25f558013b48f99854cadf3c90cced5ed2c9c8ead6ff2d8 --baseline-label 12A.2 --candidate-label 12B.2
node tests/phase-11c-refinement.mjs --root "$site" --baseline "$control" --output "$p/canonical"
node tests/phase-12b-gallery.mjs .review-output/phase-12b/gallery "$p/gallery" chrome smoke
node tests/phase-6-review.mjs --root "$site" --output "$p/education" --painting-baseline "$control" --browser chrome
node tests/phase-6-review.mjs --root "$site" --output "$p/education" --painting-baseline "$control" --browser msedge
node tests/phase-12b-entry.mjs "$site" "$p/entry"
node tests/phase-12b-capture.mjs "$site" "$p/views"
foreach ($channel in 'chrome','msedge') {
  node tests/phase-12b-lifecycle.mjs "$site" "$p/life" $channel
}
```

Earlier capture passes were replaced by better sight lines for the gate and palace. The historical gallery uses the isolated sample copy built from the accepted ordinary inputs. Use that preserved environment or the accepted sample commit to reproduce it. The production runtime never invokes the gallery's copy-patching workflow.
