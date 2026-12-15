# Phase 12C.4D · R2b Rainbow Bridge market

**Gate awaiting instructor review.** The instructor confirmed both R1 and R2a at **18/18 PASS**. [PR #22](https://github.com/chingchechung/into-the-paintings/pull/22) merged on 2026-12-15 at 16:03:07 Asia/Taipei. Its reviewed head was `7489435a665a85397fdf2967424dcc4216048ad0`. Branch `feature/phase-12c4d-r2b-rainbow-bridge-market-reconstruction` starts from updated main `434bd2423d533df505a62cba3d9702fa6e90e499`. Implementation and verification tools are in `8e5ea9d87c7e76eef08a4b5cb6b48cc7813a2be0`. The reviewed runtime includes the quay correction at `7d8188413df71f04cf85d33fa90ab5b99af9fdfe`. The handoff records the first run alongside the final verification.

[教師快速入口與驗收表](phase-12c4d-instructor-review.md) · [Artwork](phase-12c4d-artwork.md) · [Density](phase-12c4d-density.md) · [Assets](phase-12c4d-assets.md) · [Measurements](phase-12c4d-performance.md) · [Decisions D93–D94](decision-log.md)

## Walk and decision

From the R2a road the first distant cluster becomes a shoulder load, low display and paired parasols. Walk between the flower cart and existing shops to the mouth of the bridge. Look up the slope for gaps between buyers, then over the rail to the cargo vessel. At the crown, turn back once before following the crowd to the opposite awning. The last figures near a buffalo and tied parcels mark the return to open road.

**B is the proposed fixed version for both qualities.** The world has 349 configured figures including 117 existing dynamic actors, 39 semi-static and 193 static. A has 279. On Review the near bridge approach changes from 11 depth-visible people on #22 to 29 on A and 47 on B. At C2 it changes from 21 to 52 to 89. The wider visual gain on both banks costs GPU work and memory. Judge the opposite shore, Low walk, raft sightline and rapid turns on the intended desktop. All selection remains local to separate builds.

[Three plans at the same scale](research/qingming-riverside/phase-12c4d-market.svg) show PR #22 and the two arrangements without the original movers. No new road, bridge, building, bank expansion, actor route or camera. Work stays in 08 and the market part of 09. Drill, training and gate-facing scenes are deferred. No merge, deployment, release or next-phase work.

## Local evidence and safeguards

Under ignored `.review-output/phase-12c4d/`, `final/static` and `density-a/static` are clean extractions. Both reproducible builds ran twice with matching bytes. Each archive contains 306 files, 64,889,421 uncompressed bytes and just `assignments/manifest.json` for coursework (schema 1, empty units). Verification checked the inventory against #22 and SHA-256 of every file. Only the seven Qingming modules below differ. The two builds differ internally only in the default constant in `market-layout.js`. No new dependency, public artwork or sign text. Existing archives were read in place.

| Directory | Local verification archive | Bytes | SHA-256 |
| --- | --- | ---: | --- |
| final | `into-the-paintings-phase-12c4d-verification-web.zip` | 20,136,250 | `577d71c48e74856d253fa9900a8315c862ad961b71339a624a8c4908876a23c0` |
| density-a | `into-the-paintings-phase-12c4d-a-verification-web.zip` | 20,136,249 | `99a7eb609956d12d790622655a9d6c243900373ab9105a1cdff5f60265526477` |

The private `local-review` and `local-a` sites use the instructor's 4096 px scroll. Open `gallery/index.html` offline. The [gallery generator](../scripts/handscroll/market-gallery.mjs) compares camera equality and preserves the previous article markup outside 08–09. The 101 file references checked from the earlier gallery have identical bytes. All 156 image elements decoded. The R2b filter retains the prior cross-reference to 10 along with 08 and 09. The initial filter test assumed two results. It now asserts the three exact historical IDs after checking the prior index. `atlas-08.png`, `atlas-09.png` and `plan-check.png` are local checks. `prior`, `sparse` and `dense` hold the matched 26 Review photographs per build plus visibility reports for both qualities. `compare.jpg` is a small three-column contact sheet.

## Changed areas

* Runtime under `src/worlds/qingming-riverside/` adds `market-layout.js`, `market-goods.js` and `market-scene.js`, extends `village-actors.js` and `village-craft.js` and connects through `handscroll-west.js` and `visual-prototype.js`.
* Build allowlist, isolated packager, local artwork preparation, market walk, drawing and gallery tools. Browser probes, visible actor counting, cross-region comparisons, map checks, regression runner and seven new tests.
* Plan, README, AGENTS, decision log, 4C acceptance, 4D findings, layout and instructor sheet. Original art and browser output stay local.

## Verification commands

PowerShell from the repository root, Node 24.14.0, existing locked dependencies and local references. Commands describe the completed runs with repeatable names. Preparation requires the preserved 4A artwork, 4C atlas and earlier verification archives. Use a fresh output location when rebuilding. The scripts protect existing review directories. The initial PR #22 photographs were named `control` and then renamed `prior` to reserve the legacy atlas paths. The initial run used the same build and capture commands, then B before A without `--raft`. The final run reuses the three unchanged baseline reports and #22 photographs and reverses the two candidate runs.

```powershell
$d = '.review-output/phase-12c4d'
$old = '.review-output/phase-12c4c/final/static'
$ref = '.review-output/phase-12b/production/verification/static'
$env:PAINTINGS_BUILD_OUTPUT = $old
npm.cmd test
node scripts/handscroll/market-gallery.mjs --sources
node tests/phase-12c4b-browser.mjs --market timing-pr22 $old perf
node tests/phase-12c4b-browser.mjs --market prior $old
node tests/phase-12c4b-browser.mjs --market timing-pr21 .review-output/phase-12c4b/final/static perf
node tests/phase-12c4b-browser.mjs --market timing-pr20 .review-output/phase-12c4a/final/static perf
node --test tests/phase-12c4d.test.mjs
python -X utf8 scripts/handscroll/package-overview.py --market
python -X utf8 scripts/handscroll/package-overview.py --market --sparse
python -X utf8 scripts/handscroll/local-artwork.py --market
python -X utf8 scripts/handscroll/local-artwork.py --market --sparse
$env:PAINTINGS_BUILD_OUTPUT = "$d/final/static"
npm.cmd test
npm.cmd run test:geography
node tests/phase-12c4b-browser.mjs --market dense
node tests/phase-12c4b-browser.mjs --market sparse "$d/density-a/static"
node tests/phase-12c4b-browser.mjs --market timing-sparse "$d/density-a/static" perf --raft
node tests/phase-12c4b-browser.mjs --market timing-dense "$d/final/static" perf --raft
node scripts/handscroll/market-plan.mjs
node scripts/handscroll/market-gallery.mjs
node scripts/handscroll/market-walk.mjs near chrome B --check
node scripts/handscroll/market-walk.mjs deck msedge B --check
node scripts/handscroll/market-walk.mjs far chrome B --check
node scripts/handscroll/market-walk.mjs C2 chrome B --check
node scripts/handscroll/market-walk.mjs near chrome A --check
node scripts/handscroll/market-walk.mjs deck msedge A --check
node scripts/handscroll/market-walk.mjs far msedge A --check
foreach ($browser in 'chrome','msedge') {
    node tests/phase-12c4a-browser.mjs $browser overview --market
    node tests/phase-12c4b-parity.mjs $browser parity --market
}
# Initial run before clearing the diagonal. Its output is preserved under phase-12c4d-first.
.\scripts\architecture\ordinary-regression.ps1 -Market -Run regression-chrome -Select 'chrome|entry'
.\scripts\architecture\ordinary-regression.ps1 -Market -Run regression-edge -Select 'msedge'
foreach ($i in 1,2,3) {
    node tests/phase-6-review.mjs --root $old --output "$d/pairs/prior$i" --painting-baseline $ref --browser chrome
    node tests/phase-6-review.mjs --root "$d/final/static" --output "$d/pairs/candidate$i" --painting-baseline $ref --browser chrome
    node tests/phase-6-review.mjs --root "$d/final/static" --output "$d/pairs/direct$i" --painting-baseline $old --browser chrome
}

# Revised sites. Run browser groups outside the timing sessions.
foreach ($browser in 'chrome','msedge') {
    .\scripts\architecture\ordinary-regression.ps1 -Market -Run "regression-$browser" -Select "^(walk|canonical|smoke)-$browser$"
    .\scripts\architecture\ordinary-regression.ps1 -Market -Run "regression-confirm-$browser" -Select "^(bridge|canonical)-$browser$"
}
foreach ($i in 1,2,3) {
    node tests/phase-6-review.mjs --root $old --output "$d/pairs/control$i" --painting-baseline $old --browser chrome
    node tests/phase-6-review.mjs --root "$d/final/static" --output "$d/pairs/direct$i" --painting-baseline $old --browser chrome
}
node tests/phase-12c4b-browser.mjs --market repeat-pr22 $old perf --repeat-walk
node tests/phase-12c4b-browser.mjs --market incline-pr22 $old perf --low-incline
node tests/phase-12c4b-browser.mjs --market incline-sparse "$d/density-a/static" perf --low-incline
node tests/phase-12c4b-browser.mjs --market incline-dense "$d/final/static" perf --low-incline
```

## Checks on the review sites

* The unchanged PR #22 unit baseline passed 165/165. The isolated B site passed 172/172. The seven new cases cover density containment, clearances and existing tracks, forward and reverse lane checks in both builds, deck vertices, boat turns and shared disposal. The separate `npm.cmd run test:geography` passed 4/4. Both packaging workflows, local artwork preparation, gallery and diagram checks exited successfully.
* The two timing and visibility suites returned no browser errors. All seven local launch checks passed. The three walking entries moved with the real forward key in each build. C2 B opened with the engineering API disabled. Root, reload and review checks passed in both browsers.
* Chrome 159.0.8154.58 and Edge 159.0.4402.55 each passed the overview including normal and missing artwork, wide mode, Fullscreen, Clean View, Settings, selection, 245 forward and 168 reverse samples, seven R1, ten R2a and ten R2b waypoints. Four turns in 48 steps produced zero invalid actor, LOD or rebuild samples on each browser.
* The seven views looking away from the market passed the existing mean RGB limit of 0.1. On the first build, theater, farm, landing, storefront, R3 and R5 were exactly equal to #22 in both candidate comparisons. R4 differed by 12 pixels on Chrome (mean 0.00005932) and one on Edge (0.00000048). A repeated #22 Edge control itself varied by four pixels in R5. In the final rerun all seven candidate views were pixel-identical to #22 in each browser. A repeat of the #22 control in Edge varied by 13 pixels at R4 (mean 0.0000598). The same-time C2 data and the [artwork report](phase-12c4d-artwork.md) document the intentional market change. Sightlines from R2a toward R2b intentionally include the new market.
* Each browser passed 11 URL/network cases, eight history scenarios, 16 painting restorations, 20 stress switches and 14 rendered canvas pair checks. The education workflow used synthetic content. No actual Google Form submission, production deployment or TLS matrix was tested.

## Clearance correction and historical evidence

The initial Chrome and Edge runs stopped at the far-east quay in the original traversal test. The player's diagonal from X 8.8, Z −15 reached a bystander before reaching the river boundary. Two observers moved from X 8.58 and 9.49 to 11.76 and 12.57 on the same bank. No change to height, obstacles on the original quay, support solver, bridge or input. Added unit probes for both diagonals with four key delays. The unchanged traversal now passes four crossings per browser including normal and Shift movement, both quays, both docks, question progress and return to the original view.

The first two full regression lists had 14 successful entries and four failures across 18 entries, two for traversal and two for the C2 comparison against the historical building shells. The archived logs, screenshots and timing data stay under `.review-output/phase-12c4d-first/`. The final ZIP comparison against the first build changed only `market-layout.js`. Browser checks for education, entry, world switching, the 14 visual pairs, lifecycle and the separate architecture gallery used the initial build. The corrected build was used for final geometry, unit tests, market captures, walks, smoke tests, density comparisons, repeated Starry Night pairs and C2. The historical rehearsal and current market comparison are separate. No change to any Starry Night code or tolerance.

## Chrome Starry Night paired trials

[Unmodified test](../tests/phase-6-review.mjs), fresh browser per command, identical comparison settings and both frame sizes. Each cell gives any changed pixels / pixels with maximum channel difference above two / largest channel difference. The original limits are 12 pixels above two and a maximum difference of 12. Exit 1 records an assertion failure. A dash means that the earlier assertion stopped the comparison. Pose, FOV, aspect, resolution, sky, time and camera mode equality are checked before the pixel comparison.

The first series ran alongside regression jobs. Prior compares #22 with the historical 12B.2 control, candidate compares the first B build with that control, and direct compares B to #22. The all-pixel difference on candidate3 is an unresolved capture anomaly. The second series ran **one test at a time without other browser tests**, alternating #22 against itself (control) and the corrected B site against #22 (direct). Both final series passed two of three runs. The failure also reproduces on the unchanged site. This does not identify its cause or establish complete pixel stability. The camera and art files remain byte-identical. All failures are retained, including the 90-pixel difference in the first series.

| Build | Run | 1250 × 1000 | 1920 × 1080 | Exit |
| --- | --- | --- | --- | --- |
| Initial | prior1 | 0/0/0 | 2/1/3 | 0 |
| Initial | candidate1 | 0/0/0 | 1/1/6 | 0 |
| Initial | direct1 | 0/0/0 | 0/0/0 | 0 |
| Initial | prior2 | 0/0/0 | 0/0/0 | 0 |
| Initial | candidate2 | 0/0/0 | 0/0/0 | 0 |
| Initial | direct2 | 0/0/0 | 7/6/11 | 0 |
| Initial | prior3 | 0/0/0 | 0/0/0 | 0 |
| Initial | candidate3 | 0/0/0 | 2073600/2073600/244 | 1 |
| Initial | direct3 | 0/0/0 | 90/90/9 | 1 |
| Final | control1 | 0/0/0 | 0/0/0 | 0 |
| Final | direct1 | 0/0/0 | 2/1/3 | 0 |
| Final | control2 | 2/2/13 | — | 1 |
| Final | direct2 | 0/0/0 | 42/22/13 | 1 |
| Final | control3 | 1/0/2 | 0/0/0 | 0 |
| Final | direct3 | 0/0/0 | 2/2/10 | 0 |

## C2 Refined checks on corrected B

The historical 12B.2 capture predates both the new building exteriors and the market. The original shell-only comparison failed while the full new crowd was on screen. Even after restoring historical shells in an isolated test frame, the combined ordinary image differed from 12B.2 by about **5.16% at 1920 × 1080**, beyond the old single-change 5% bound. This historical aggregate does not pass that bound. The earlier ordinary versus explicit render and the restored shell checks keep their mean RGB limit of 0.1.

The [separate market mode](../tests/phase-11c-refinement.mjs) now compares the complete ordinary picture to the untouched #22 extraction and checks the former exteriors separately against 12B.2 at the original 5% bound each. The test alone hides exactly 21 newly named groups (67 meshes) to check the underlying background against #22 and recover the historical shells. It keeps both real entries, the normal screenshot and the comparison with #22 fully populated. The original test mode without a market control retains the aggregate check. No visibility control ships with the site.

| Browser | Frame | Ordinary vs explicit | Background vs #22 | Market vs #22 | Earlier exteriors | Combined vs 12B.2 | Restored shells mean RGB |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Chrome | 1250 × 1000 | 0 | 0 | 37,869 | 25,157 | 59,824 | 0.000813 |
| Chrome | 1920 × 1080 | 5 | 15 | 62,641 | 49,910 | 107,084 | 0.000517 |
| Edge | 1250 × 1000 | 6 | 0 | 37,875 | 25,157 | 59,818 | 0.000813 |
| Edge | 1920 × 1080 | 1 | 0 | 62,632 | 49,924 | 107,094 | 0.000546 |

Counts are changed pixels, with overlapping changes possible. Both final bridge checks and both final C2 checks exited 0, including camera position, pitch, yaw, FOV, restored settings, six returns and motion checks. See `final/regression-confirm-*/canonical/`. Instructor acceptance of the populated composition is still pending.
