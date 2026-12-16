# Gate 12C.4E · The field, city and estate

**Accepted 20/20 on 2026-12-16 (Asia/Taipei).** See the [six-rider follow-up](phase-12c4e-cavalry.md) for the current verification site, roster and comparison. This page preserves the accepted static-field evidence at `ee0fc47c758cceaf188cdee2abee209e01898ea4`.

 The instructor confirmed R1 and R2a at 18/18 each and the market at 19/19, adopting density B. The development base is [PR #23](https://github.com/chingchechung/into-the-paintings/pull/23), merge `db2a254e2929f446d639b33f996455e05eb7ae82` from `5079db6d7a12568361346058c8b0e393f9cc192d`. Work on `feature/phase-12c4e-r3-city-regional-scene-reconstruction` uses implementation commit `f03980cf0876c0b9dec7cc4a5b82324131f2e75c`. Date of engineering checks is 2026-12-15 Asia/Taipei.

[Teacher walkthrough](phase-12c4e-instructor-review.md) · [Artwork and gaps](phase-12c4e-artwork.md) · [Plan and terrain](phase-12c4e-spatial.md) · [Field](phase-12c4e-drill.md) · [Compound](phase-12c4e-estate.md) · [Shared library](phase-12c4e-assets.md) · [Timing and visibility tables](phase-12c4e-performance.md)

## Findings on foot

* The field has a second horizon beyond the entrance. From the entry axis, the independent depth pass found 48 R3 figures covering at least 16 pixels each in Review. The equivalent PR #23 view was outside the walking boundary. At the formation, 44 were visible and 43 covered at least 16 pixels.
* The gate opening stays clear. Review frames looking into the city went from 13 visible figures to 46, including 33 new figures. Looking back, the change was 39 to 53. The shop walk went from 16 to 36. Figures in the far background contribute to these counts.
* The house is quieter. A single figure appears at the lane entrance, three around the court and two in the gallery view. The west path frames water and pine trees, while the circular gate frames the main hall.
* No original bank, bridge, formal building, question, assignment, painting selection or Starry Night asset moved. The local slopes of two hills and scenery trees at the additional sites are the only changes to the distant landscape. The [historical coverage matrix](research/qingming-riverside/phase-12c4a-coverage.json) remains unchanged.

## Evidence and scope

The [implementation diff](https://github.com/chingchechung/into-the-paintings/commit/f03980cf0876c0b9dec7cc4a5b82324131f2e75c) adds five city modules. Their integration touches the visual prototype, layout, mapping, terrain and landscape. The market module exposes its existing packing routine. The remaining implementation files are build tools, review launchers, diagram, gallery and tests. No new dependencies.

All local paths below are relative to `.review-output/phase-12c4e/`. Two fresh builds produced identical `final/into-the-paintings-phase-12c4e-verification-web.zip` archives. **20,149,229 bytes**, 311 files and 64,918,758 unpacked bytes. SHA-256 `4661c75885b8b903bdf10a6ad539bbc06a86bc6fc39bd17dfe71339e0d8ac3cc`. The comparison to PR #23 allows only the eleven runtime changes above. The extracted `final/static/` matches `final/runtime-inventory.json`. The only assignment is `assignments/manifest.json` with schema 1 and no units. The site uses the original diagram. The private `local-review/` uses the approved 4096 px research thumbnail. No deployment, new license, real coursework or external submission was performed.

The [private atlas builder](../scripts/handscroll/city-gallery.mjs) checks the 35 matched viewpoints in `control23/` and `city/`, with 70 depth counts per build. It reuses the existing 09 A/B comparison and the other sixteen unmodified articles, and includes the [drawing](research/qingming-riverside/phase-12c4e-city.svg) and fifteen new source windows. All 232 gallery images decoded in Chrome. The R3 filter retains the inherited link to 15, which is still unchanged. The illustrated HTML is `gallery/index.html`. Production assets contain no crops, atlas or local thumbnail.

## Development checks

The baseline suite passed 172/172. Separate stage builds of 309, 310 and 311 files accompanied the field, street and estate. Local frustum checks estimated 79,504 new triangles in the full field. The street stage brought the inventory to 187,474 triangles. A cart's bounds at the inner shop, a courtyard bystander and the rear turn were corrected. The initial integrated run caught the two expected support additions in the historical snapshot and an unintended shift of the residential locator. The test now checks all 36 original surfaces and 41 original seams in order, plus the exact new pair of each. The projection now starts its estate blend beyond the historical anchor and passes the original continuity tolerance.

The integrated pilot on both presets sampled seven poses and checked the view from the ground. It informed the final grille, paving and camera coverage changes. The dome is visible between shop roofs in `domewide` and round windows fill `dome`. The final archive incorporates the additional screens, packed buffers and collision adjustments. All final procedures below use the same candidate payload, with isolated rebuilds for tests that build their own copy.

## Full candidate regression

Windows 11 Education 10.0.26300, Node 24.14.0, Chrome 159.0.8154.58 and Edge 159.0.4402.55. Tests launched after the final runtime corrections. All exit codes below were 0. Functional jobs ran in parallel outside the direct timing sessions.

| Final run | Result |
|---|---|
| `unit-final.log` and `geography.log` | 178/178 including six R3 cases, plus 4/4 geography |
| `final/regression-chrome/status.jsonl` and `final/regression-msedge/status.jsonl` | 18/18 tasks. Both browsers passed education, selection and isolation, visual pairs, lifecycle, four crossings, bridge production, full-world smoke and C2. Root entry checked both browsers, historical gallery checked Chrome. |
| `overview-chrome` and `overview-msedge` | Public entry, private image, missing image fallback, original view, Settings, Clean View, Fullscreen, both qualities, position frame, 245 outward and 168 return road samples per browser. Additional 15/11 field and 33/23 house samples forward/return. Largest observed branch tracking error below 2 × 10⁻¹² m. |
| `parity-chrome` and `parity-msedge` | 48 turns each, no roster or LOD changes. Theater, rural, landing, shop, market and downstream comparison mean RGB below 0.000001, with small raster differences retained. |
| Quick launch | All seven starts checked in both browsers. C2 has no review API. Six walking starts move using W with R3 and 62° FOV. |
| `gallery/index.html` | 22 plates, 232 decoded images. Initial filter assertion incorrectly expected only 09–14. The repeated check verifies the inherited R4/R3 cross-reference to 15 as well. |

Each browser passed 11 URL/network cases, 8 history scenarios, 16 real browser painting restorations, 20 stress switches and 14 visual pairs. Synthetic student workflows cover learning progress, return, Form gating and the experimental rendering paths. They do not establish actual Google Form submission, TLS configuration or performance on another device.

### Current C2 and historical evidence

The ordinary entry and explicit C2 Refined are compared at two sizes. The separate reviewed baseline now uses the intact PR #23 B scene including the market, with all 56 models ready. No suppression of people or reconstruction of earlier shells in this comparison. Both the 0.1 mean RGB and 5% changed-area limits apply. The old [PR #22 comparison and historical shells](phase-12c4d-results.md) remain available.

| Browser | Canvas | Pixels changed from #23 | Mean RGB |
|---|---|---:|---:|
| Chrome | 1250 × 1000 | 566 | 0.003988 |
| Chrome | 1920 × 1080 | 654 | 0.002744 |
| Edge | 1250 × 1000 | 560 | 0.003926 |
| Edge | 1920 × 1080 | 658 | 0.002770 |

### Starry Night and Chrome

Three interleaved PR #23 self-controls and three direct comparisons ran with the original [student workflow and pixel checks](../tests/phase-6-review.mjs), while separate functional regressions ran. Each entry shows any changed pixels / pixels over two / maximum channel difference. Limits remain 12 pixels over two and maximum difference 12.

| Run in `pairs/` | 1250 × 1000 | 1920 × 1080 | Result |
|---|---|---|---|
| control1 | 0/0/0 | 3/2/7 | Pass |
| direct1 | 0/0/0 | 2/2/10 | Pass |
| control2 | 7/6/10 | 0/0/0 | Pass |
| direct2 | 0/0/0 | 0/0/0 | Pass |
| control3 | 0/0/0 | 0/0/0 | Pass |
| direct3 | 0/0/0 | 0/0/0 | Pass |

The [previous intermittent failures](phase-12c4d-results.md) remain unexplained. A passing series does not establish that the difference cannot recur.

## Timed verification

The current pair of Chrome sessions completed 21 scenarios per quality per ZIP. All 84 samples passed the Fixed LOD0, visible tab, rebuild and archive checks. Both water presets reached R4 from R2b and from R1 at both R1 starting speeds. Review normal and Shift recorded 31.7 ms interval p95 each. Low recorded 62.2 ms each. C2 costs, initial load increase, cumulative data and all interval outliers are in the [comparison](phase-12c4e-performance.md). The exact local logs are `timing-pr23/report.json` and `timing-city/report.json`.

## Reproduction

Use a fresh evidence directory for a repeat. Preserve all earlier sites. The diagram is drawn from the registered city geometry. The private steps require the instructor's local source directory, approved 4A image derivatives and existing PR #23 atlas. Commands are run from the checkout with the pinned packages already installed. Local timing commands run separately from browser regressions.

```powershell
$d = '.review-output/phase-12c4e'
$old = '.review-output/phase-12c4d/final/static'
$env:PAINTINGS_BUILD_OUTPUT = $old
npm.cmd test
node scripts/handscroll/city-plan.mjs
node scripts/handscroll/city-gallery.mjs --sources
node tests/phase-12c4b-browser.mjs --city timing-pr23 $old perf
node tests/phase-12c4b-browser.mjs --city control23 $old
node --test tests/phase-12c4e.test.mjs
python scripts/handscroll/package-overview.py --city
python scripts/handscroll/local-artwork.py --city
$env:PAINTINGS_BUILD_OUTPUT = "$d/final/static"
npm.cmd test
npm.cmd run test:geography
node tests/phase-12c4b-browser.mjs --city city
node scripts/handscroll/city-gallery.mjs
.\scripts\architecture\ordinary-regression.ps1 -City -Run regression-chrome -Select 'chrome|entry'
.\scripts\architecture\ordinary-regression.ps1 -City -Run regression-msedge -Select 'msedge'
foreach ($c in 'chrome','msedge') {
    node tests/phase-12c4a-browser.mjs $c overview --city
    node tests/phase-12c4b-parity.mjs $c parity --city
    foreach ($start in 'field','gate','shops','entry','court','gallery','C2') {
        node scripts/handscroll/city-walk.mjs $start $c --check
    }
}
foreach ($i in 1,2,3) {
    node tests/phase-6-review.mjs --root $old --output "$d/pairs/control$i" --painting-baseline $old --browser chrome
    node tests/phase-6-review.mjs --root "$d/final/static" --output "$d/pairs/direct$i" --painting-baseline $old --browser chrome
}
node tests/phase-12c4b-browser.mjs --city timing-city "$d/final/static" perf
python -X utf8 scripts/handscroll/city-report.py
```
