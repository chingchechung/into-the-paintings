# Gate 12C.4G · Garden and palace reconstruction

2026-12-17 Asia/Taipei · **Instructor accepted 20/20** · [Start and review in 繁體中文](phase-12c4g-instructor-review.md) · [Plates 18–22](phase-12c4g-artwork.md) · [Assets](phase-12c4g-assets.md) · [Performance](phase-12c4g-performance.md)

The instructor accepted R3 20/20, its two mounted trios 8/8 and R4 20/20, including responsiveness in both presets. [PR #25](https://github.com/chingchechung/into-the-paintings/pull/25) merged at `17cc1b31ef8b89241f935be4c7dbcc350a5dfb88`. The new branch `feature/phase-12c4g-r5-garden-palace-reconstruction` starts there. Runtime and test commit `52bd4ff9fcea7422eee228866ec1a572fcb24902`. See [D101–D102](decision-log.md). [PR #26](https://github.com/chingchechung/into-the-paintings/pull/26) merged at `9127b8ffcc134cb4f2e8f4605efc4c4f42bb177a` after the regional review.

## Walk and composition

![Garden circulation and palace massing](research/qingming-riverside/phase-12c4g-garden.svg)

Read X eastward along the road and +Z downward on the drawing. The placement units are metres. The palace extension uses the candidate rectangle because the existing six-metre strip between Z 64 and 70 accommodates circulation but cannot fit even the 9 m deep stepped hall. Both branches are optional. Together they add 2,347 m² of support before obstacles. The primary road still measures 840.3436 m, rounded to 840.344 m. There is no teleport or end event.

| Section | Where to go | Support and boundaries |
|---|---|---|
| 18 | From the last freight landing, look past the roofed wicket toward the arch at X 386. Turn at X 397 around the planted rock. | Existing 4.2 m promenade at Z 24 and western bank. The screening wall has a central opening. |
| 19 | Walk beside the fenced lawn, turn at Z 49, then retrace the spur. | X 405–423, Z 47–51. The first 5 m rise from 1.2 to 2.1 m, then 13 m level. Side rails and end barrier. The existing island route at X 439 remains separate. |
| 20 | Continue around the west side to Z 67.75. Turn at X 427 into the screened forecourt. Cross the east arcade between posts at Z 85.5. | X 405–470, Z 70–105. The first 6 m rise to 2.4 m. The 29 m court connects by slope to both rear and east banks. Open galleries with individual post collisions. |
| 21 | Look over the water steps and masted boat from the bank, then approach the original hall from X 463.2. | Dry viewing from the bank, island and gallery. No water walking. Existing east-bank building footprints retained. |
| 22 | From X 454, Z 81.3 look up toward the tower. Return along the promenade to Q05 at (483,24) and the outlook at (487,24). | The original ramp and terrace remain. Terminal steps, rocks and gate beyond the outer rail are scenic. Turn freely to look back or return. |

[Paths and camera targets](../tests/garden-probes.mjs) · [Support definitions](../src/worlds/qingming-riverside/handscroll-layout.js) · [Terrain](../src/worlds/qingming-riverside/handscroll-terrain.js) · [Locator](../src/worlds/qingming-riverside/handscroll-mapping.js)

The complete solver has 42 supports and 48 seams, up by four and five respectively. Ground meshes use the same height functions as walking. The 190 added obstacles cover railings, occupied courtyards, planting, figures and posts. Behind a barrier the lawn is blocked as one enclosure. The wide locator blends toward 19 by the deer and dam, then 20–22 along the new branch. Main-road anchors are unchanged.

## Local evidence

All paths below are relative to the ignored `.review-output/phase-12c4g/`. Keep the supplied artwork, local site, gallery and screenshots on the research machine. The verification ZIP uses the wide diagram and contains no local artwork.

| Path | Contents |
|---|---|
| `final/static/` | Extracted ordinary site. 321 files, 64,991,129 bytes, empty schema 1 manifest and no other assignment file. |
| `final/into-the-paintings-phase-12c4g-verification-web.zip` | 20,180,666 bytes. SHA-256 `e5ee466af58b4c76c3742c2eb669bec58883fc93a4b6986cc58b0e52795027d5`. See `final/runtime-inventory.json` and `final/SHA256SUMS.txt`. |
| `local-review/` | Local-only artwork thumbnail used by the quick starts. |
| `atlas/index.html` | All 22 plates. Select R5 to include the adjoining 17. Select 18–22 for 17 original crops, 37 paired player views, routes and details. Older analyses remain expandable. |
| `before/` and `candidate5/` | Forty matched views per build, including C2, riders and landing controls. Review screenshots and two presets of depth counts. |
| `r5-deer.mp4` | One 40 s animal cycle captured from the extracted Review WebGL scene. 960 frames at 24 fps, 1280 × 720, H.264. Offline sampling with cuts at 9, 27 and 34 s. No performance inference from playback. |

Two builds and archives were byte-identical. The recorded PR #25 ZIP hash was checked first. Only five new garden modules and four existing runtime files changed in the inventory. Every extracted file was hashed. The build includes neither source crops nor private footage. The offline atlas decoded 393 images and preserved the entire 01–17 article block byte-for-byte. All references resolved locally. Capture time was 6 s, Review B, 1920 × 1080, 62° and 1.66 m eye height except for the canonical control. The nine previous cameras over newly added ground are labelled virtual. Only the new side can actually be walked there.

## Automated verification

Executed on Windows in Chrome 159.0.8154.58 and Edge 159.0.4402.55. Evidence from the final candidate is listed below. The performance sessions ran separately from functional tests. The [performance report](phase-12c4g-performance.md) includes the higher GPU cost, timing variation and loading range. A smooth manual result for R4 does not establish acceptance for R5.

* With `PAINTINGS_BUILD_OUTPUT` set to the corresponding extraction, `npm.cmd test` passed 185/185 on PR #25. The final run passed 192/192 including seven [R5 tests](../tests/phase-12c4g.test.mjs). `npm.cmd run test:geography` passed 4/4. See `baseline.log`, `unit-final.log` and `geography-final.log`. The archived route, original seams, added seam extents and height profiles are checked separately. The joint test sampled all four hooves, ground contact and the conservative motion bound over a full cycle. Disposal was checked once per tracked resource.
* Each browser checked the ordinary and research locator, missing-image fallback, pointer control, Settings, Clean View, Fullscreen, return, the six-region main route and the five garden paths in both directions. Normal outward and Shift return. The maximum sampled position error was below 0.000001 m. Turning the locator on or off left the rendered canvas hash unchanged. See `routes-chrome` and `routes-msedge`.
* Each browser compared 13 earlier views against PR #25. Chrome matched 12 PNGs exactly and Edge matched 11. Maximum mean RGB differences were below 0.00001 in both browsers. Forty-eight rapid rotations per browser returned no population, LOD or rebuild errors. These comparisons look back into R4. Looking east across the boundary intentionally reveals new scenery.
* Both presets in both browsers showed live, paused and resumed motion, zero paused deer matrix writes and zero ordinary rebuilds. The separate mounted-actor sequence checked the six riders. Browser tests use synthetic education fixtures. They do not demonstrate real Form submission or production TLS.
* All 18 standard tasks passed (10 Chrome-side tasks including the shared entry and gallery checks, 8 Edge). These cover education, root and nested loading, multi-world state, 14 visual pairs per browser, asset lifecycle, four bridge crossings per browser, production bridge, world smoke tests, canonical composition and the isolated architecture gallery. Each browser completed 11 URL and network cases, eight history scenarios, 16 actual painting restorations and 20 stress switches. The accepted image tolerances are unchanged.
* All 19 names in the [start guide](phase-12c4g-instructor-review.md) passed `city-walk.mjs` with `--garden --check` in each browser. Each walking entry starts in the intended region and moved more than 0.22 m on W. C2 starts without the review interface.

### Commands and output names

Historical evidence only. Follow the [current manual guide](phase-12c5a-instructor-review.md) during 5A. Do not run the browser commands below.

These commands ran from the repository root. The gallery and paired builds are one-time generators that protect existing outputs. For a fresh run prepare the earlier accepted local archives, private originals and artwork folders first. Choose unused evidence names for repeat probes. The public site builds without these private inputs using the [standard instructions](../README.md).

```powershell
$dir = '.review-output/phase-12c4g'
$prior = '.review-output/phase-12c4f/final/static'
$site = "$dir/final/static"
node scripts/handscroll/garden-gallery.mjs --sources
python scripts/handscroll/package-overview.py --garden
python scripts/handscroll/local-artwork.py --garden
node scripts/handscroll/garden-plan.mjs
node tests/phase-12c4b-browser.mjs --garden timing25 $prior perf
node tests/phase-12c4b-browser.mjs --garden heavy25 $prior perf --only=wide,panorama,tier,shore
node tests/phase-12c4b-browser.mjs --garden timing5 $site perf
node tests/phase-12c4b-browser.mjs --garden before $prior views
node tests/phase-12c4b-browser.mjs --garden candidate5 $site views
node scripts/handscroll/garden-gallery.mjs
$env:PAINTINGS_BUILD_OUTPUT = $site
npm.cmd test
npm.cmd run test:geography
.\scripts\architecture\ordinary-regression.ps1 -Garden -Run regression-chrome -Select 'chrome|entry'
.\scripts\architecture\ordinary-regression.ps1 -Garden -Run regression-msedge -Select 'msedge'
foreach ($browser in 'chrome','msedge') {
  node tests/phase-12c4a-browser.mjs $browser routes --garden
  node tests/phase-12c4b-parity.mjs $browser parity --garden
  node tests/phase-12c4e-cavalry.mjs $browser "riders-$browser" $site --garden
  foreach ($start in 'seam','gateway','garden','deer','stags','twins','island','entry','court','gallery','colonnade','tier','ship','wide','palace','gate','vista','end','C2') {
    node scripts/handscroll/city-walk.mjs $start $browser --garden --check
  }
}
node tests/phase-12c4g-deer.mjs chrome deer-chrome --film
node tests/phase-12c4g-deer.mjs msedge
```

All final commands above exited 0. The start commands are grouped for convenience. The video uses FFmpeg. Browser captures, comparisons, and the `status.jsonl` logs in each regression folder are private. The public sources include only the generators, tests, vector plan and reports.

### Corrections during verification

A pilot found a turned end-rail footprint, a visitor close to the west passage and sightlines obstructed by a post and plantings. These were corrected before packaging. The first prior-build photo run after changing viewpoints also rejected an entry pose on a pre-existing rock. Both sides now use the same valid position beside it. Three older tests described the two new walks as unsupported land or limited the relief to its earlier extent. Retain all original arrays and test the precise new profiles and the two extended cells separately. The first overview probes saw an aborted local navigation in Chrome and missed the island origin on a reverse Shift sample in Edge. An explicit point at Z 45 on the same line now records that support. A bracket error in the new parity camera list was corrected. Both tools were rerun in both browsers without changing production code or image tolerances.
