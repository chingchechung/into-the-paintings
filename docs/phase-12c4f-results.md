# Gate 12C.4F · Large timber bridge and working waterfront

2026-12-16 Asia/Taipei. [Instructor accepted 20/20 · recorded 2026-12-17](phase-12c4f-instructor-review.md) · [Reading 15–17](phase-12c4f-artwork.md) · [Inventory](phase-12c4f-assets.md) · [Costs](phase-12c4f-performance.md)

Branch `feature/phase-12c4f-r4-regional-scene-reconstruction` from [PR #24](https://github.com/chingchechung/into-the-paintings/pull/24) merged at `5300821422594732626a3c727bf4036520ce29a8`. Implementation `bc88d2d32e8e86fdb1c4568e46f70f276d427263`. The instructor accepted the previous R3 at 20/20 and the mounted trios at 8/8. Decisions D99 and D100 in the [log](decision-log.md) distinguish those results from this new candidate.

![Measured site drawing](research/qingming-riverside/phase-12c4f-waterfront.svg)

## From the city to the landing

* 15. Start before the boundary at X 271. The loaded camels lead past the existing hall candidate to two new gables, a stepped hanging display and a partially open ring of onlookers. A bank-side pole net and dock provide separate reasons to look across the water. Eighteen new people stand or sit near the edges of the existing timber crossing. The 9 × 42 m span stays centered at X 320. Keep walking along its clear 4.4 m middle.
* 16. On the crown look toward positive X. The small vessel, stone stair, real circular opening and long gallery overlap in perspective. From the opposite shore walk along the eave for a sightline past the passenger canopy. The upper street has loading, trade and a handcart at the approach to the low crossing. The earlier host names, including Songzhu, remain candidates.
* 17. Walk across the low crossing to two tables under a propped awning. The near group is unloading. Past it, packed goods and a raised canopy mark the second boat. Turn toward the old yard to see the workbench. The last loads and trees leave the approach to 18 open.

All placements use X 272–367. No new walking ground, interior access, navigation branch or terrain edit. The main route remains 840.344 m with 38 supports, 43 seams, 20 cells and the original Q04 at (330, 25). The stairs outside dry ground and both moored craft are scenic. The two banks use 149 new fixed collision records, including people and enclosed spaces. No new AI or moving traffic. **609 people overall** comprise 123 dynamic, 45 semi-static and 441 static. The original R4 walkers and 114 additions give 130 within the region. The bridge, market B, 56 Fixed LOD0 structures and 12 independent landmarks retain their selectors and artwork.

## Private handoff

All paths here start in `.review-output/phase-12c4f/`. Open `atlas-r4/index.html` locally. The 22 plates retain the earlier 01–14 and 18–22 article blocks byte for byte. R4 includes adjacent 14 and 18 cross-references. Each new plate retains the earlier evidence in a disclosure. All 301 image elements decoded. Fourteen full-resolution windows are stored under `sources/`. The 27 paired views use fixed simulation time 6 s, the same supported position, rotation, 62° FOV and Review B. Direction and geometry comparisons are at player height. `atlas-15.png` through `atlas-17.png` are local previews. The museum material and all comparisons are excluded from Git and the ZIP.

The two clean builds and ZIP bytes matched. The extracted `final/static/` is the site tested. `local-review/` adds the locally held 4096-pixel strip for quick inspection. Use the [PowerShell guide](phase-12c4f-instructor-review.md) to launch either edition. The clean schematic works independently of the reference imagery.

* `final/into-the-paintings-phase-12c4f-verification-web.zip` · 20,163,992 bytes, 316 files, 64,952,192 uncompressed bytes. SHA-256 `1255c0c75e542063904de6bb6e3f4219af0199d2e584a363291945dce2dddf6f`.
* `final/runtime-inventory.json` compares with `phase-12c4e/cavalry/final/` under the same review parent. Control SHA-256 `f230b47fe06ce290a59a4ae7f15674e96b034ee63e03bfbefcf21b909d36fbee`. Only `visual-prototype.js` changed among old files. Four new `waterfront-*.js` modules add layout, buildings, craft and scene assembly. The 311 other files retain their hashes. Only the empty schema 1 assignment manifest is included. No teacher material, site deployment or release.

## Automated checks

* The PR #24 build passed all 180 original unit tests before the scene changes. The extracted new build passed **185/185**, including five new tests in [phase-12c4f.test.mjs](../tests/phase-12c4f.test.mjs), plus **4/4** geographic checks. See `baseline.log`, `unit.log` and `geography.log`. The overlap test includes earlier solids, the two existing traffic envelopes and the 4.4 m main corridor. The walking solver covered both speeds and directions, the two side lanes on the deck, dock, gables, landing and Q04. It rejects building interiors and wet edges. The tests also check locator continuity, head-only writes, hidden updates and one-time disposal.
* Both browsers passed the standard site, private artwork, missing artwork fallback, size, Settings, Clean View, Fullscreen, world selection, teardown, original view and wide locator workflows. Chrome `ramps-chrome/summary.json` and Edge `overview-msedge/summary.json` record 245 forward and 168 reverse samples over all six regions, both R3 side paths and nine R4 positions including Q04. The first Chrome engineering run in `overview-chrome` rejected direct placement exactly where the two supports meet (Z ±21). The two direct probes now start at Z ±20 on the ramps. All full traversals still cross the seams. No change to support selection.
* In `parity-chrome` and `parity-msedge` all eleven protected poses passed mean RGB difference < 0.1 against PR #24, with a separate repeated control. Chrome differed at nine pixels on the riders (mean 0.0000251), Edge matched all eleven. Forty-eight rotation frames at the deck and shelter had zero invalid batches or LOD states in either browser. The separate canonical suite kept its existing tolerance. Ordinary versus PR #24 at 1250 × 1000 and 1920 × 1080 changed 0 and 10 pixels in Chrome, 6 and 4 in Edge. Both `riders-*` runs confirmed six mounted IDs and live, paused and resumed updates in both qualities.
* Both browsers passed checks for the nine listed launch commands. Three supplemental close views were also checked in Chrome. The time series and depth probes ran separately. [Performance report](phase-12c4f-performance.md) includes both presets, the high-cost landing, the Low frame pacing and raw evidence paths below. The 18-task browser set includes both education paths, nested multi-world entry and history, 14 visual pairs per browser, lifecycle and fallback, four crossings per browser, bridge, smoke, canonical and isolated model gallery checks. Synthetic coursework covers progress, retry, gating and world changes. No actual form submission, university server or TLS check.

### Strict Starry Night comparison

Chrome 159.0.8154.58 passed all ten tasks. Edge 159.0.4402.55 passed seven of eight initially. Its first education test exited 1 at 1250 × 1000 with two pixels above two and maximum channel delta 13. The unchanged limits are 12 pixels above two and maximum 12. After the concurrent checks ended, the same task returned 0 and completed the education flow. **All 18 tasks have passing results**, including that retry. The two extra isolated runs against PR #24 both exited 0.

| Comparison | 1250 × 1000 above two / max | 1920 × 1080 above two / max |
|---|---:|---:|
| Chrome standard | 0 / 0 | 0 / 0 |
| Edge standard first attempt | 2 / 13 | stopped before second size |
| Edge unchanged repeat | 0 / 0 | 6 / 6 |
| Edge PR #24 against itself | 6 / 10 | 0 / 0 |
| Edge R4 against PR #24 | 0 / 0 | 0 / 0 |

The standard education checks compare with the preserved 12B.2 archive. No Starry Night files changed. The accepted control also shows minor variability. The exact source of the first mismatch is unresolved.

## Reproduction and evidence

Run from the checkout root on the research machine. The following records the successful paths in PowerShell. Use a fresh ignored phase output for reconstruction, leaving the earlier control ZIP, its inventory and the R3 gallery available. The builders refuse to replace existing outputs. The gallery reuses existing byte-checked earlier files with `--reuse` on this machine. Omit that flag for a fresh output. The atlas combines the original 26 camera records (including two engineering controls) with the three `detail` poses. The first two image runs preceded the three detail probes. On a new run the default also captures those poses.

```powershell
$d = '.review-output/phase-12c4f'
$b = '.review-output/phase-12c4e/cavalry/final/static'
$site = "$d/final/static"
node scripts/handscroll/waterfront-gallery.mjs --sources
node scripts/handscroll/waterfront-plan.mjs
python scripts/handscroll/package-overview.py --waterfront
python scripts/handscroll/local-artwork.py --waterfront
$env:PAINTINGS_BUILD_OUTPUT = $site
npm.cmd test
npm.cmd run test:geography
node tests/phase-12c4b-browser.mjs --waterfront timing24 $b perf
node tests/phase-12c4b-browser.mjs --waterfront timing4 $site perf
node tests/phase-12c4b-browser.mjs --waterfront matched24 $b views
node tests/phase-12c4b-browser.mjs --waterfront after $site views
node tests/phase-12c4b-browser.mjs --waterfront detail24 $b views --only=opening,inside,treads
node tests/phase-12c4b-browser.mjs --waterfront detail4 $site views --only=opening,inside,treads
node scripts/handscroll/waterfront-gallery.mjs --reuse
foreach ($c in 'chrome','msedge') {
    $run = if ($c -eq 'chrome') {'ramps'} else {'overview'}
    node tests/phase-12c4a-browser.mjs $c $run --waterfront
    node tests/phase-12c4b-parity.mjs $c parity --waterfront
    node tests/phase-12c4e-cavalry.mjs $c "riders-$c" $site --waterfront
    foreach ($view in 'approach','crest','scrolls','moon','landing','fromcity','exit','meal','C2') {
        node scripts/handscroll/city-walk.mjs $view $c --waterfront --check
    }
}
foreach ($view in 'opening','inside','treads') {
    node scripts/handscroll/city-walk.mjs $view chrome --waterfront --check
}
.\scripts\architecture\ordinary-regression.ps1 -Waterfront -Run regression-chrome -Select 'chrome|entry'
.\scripts\architecture\ordinary-regression.ps1 -Waterfront -Run regression-msedge -Select 'msedge'
.\scripts\architecture\ordinary-regression.ps1 -Waterfront -Run regression-repeat-msedge -Select 'education-msedge'
node tests/phase-6-review.mjs --root $b --output "$d/strict/control" --painting-baseline $b --browser msedge
node tests/phase-6-review.mjs --root $site --output "$d/strict/direct" --painting-baseline $b --browser msedge
```

The two `timing*/report.json` files contain all 36 measurements. `matched24`, `after`, `detail24` and `detail4` contain the matched images and visibility reports. `final/regression-*/status.jsonl` retains exit status and command lines. Scripts live in `scripts/handscroll` and `scripts/architecture`, with the isolated build list in `scripts/build.mjs`. Instructor approval of R4, a merge and any further region are separate decisions.
