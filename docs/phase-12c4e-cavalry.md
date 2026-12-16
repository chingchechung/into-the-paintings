# Gate 12C.4E · Six mounted figures

**2026-12-16 Asia/Taipei.** The instructor accepted [R3](phase-12c4e-instructor-review.md) 20/20 at `ee0fc47c758cceaf188cdee2abee209e01898ea4`. [Implementation](https://github.com/chingchechung/into-the-paintings/commit/e25a5c2e73d728a3dd8aa77008533d8f2ceb462e) changes the existing six mounts on [PR #24](https://github.com/chingchechung/into-the-paintings/pull/24). The instructor accepted the two moving trios 8/8 on 2026-12-16 (Asia/Taipei).

## Route and animation

At the [east side of the field](research/qingming-riverside/phase-12c4e-city.svg), the two trios ride opposite legs of a single circuit. The straight legs at X 77 and 83 run between Z −63.5 and −69.5. Tangent semicircles of radius 3 m connect them. The trios start half a lap apart with 4.1 m spacing measured along the path. At 1.65 m/s a lap takes 18.70 s. This route is an artistic interpretation. The original standing groups, spectators, steps, viewing platform, 34 × 28 m ground and main walking paths keep their positions.

The [original horse](https://github.com/chingchechung/into-the-paintings/blob/ee0fc47c758cceaf188cdee2abee209e01898ea4/src/worlds/qingming-riverside/city-field.js) was a single rigid procedural mesh without bones. [The new module](../src/worlds/qingming-riverside/city-cavalry.js) reuses its forms, the same six clothing and hat combinations, two village materials and shared frame clock. A four-beat cycle anchors each hoof to a print for 60% of a stride. The recovery phase lifts and advances the foot. Joint segments follow the hip and ankle. The mounted costume, head and saddle share a transform. Neck, tail, weight shift and stride phases vary with distance. No AI or model switching. Reduced motion and the existing environment toggle also govern the riders.

One fixed swept rectangle in the walking grid selects six oriented collision tests. If a player enters the path, both trios hold their poses together and continue from the same point when clear. This simple yield can pause a horse mid-step. The two existing infantry batches stay static. The eleven moving batches reuse the same matrices and bounds over a lap. Only their 108 instance transforms change, with the ordinary building cells untouched.

| Population | Accepted | Follow-up |
|---|---:|---:|
| Earlier moving figures | 117 | 117 |
| Moving riders | 0 | 6 |
| Semi-static | 39 | 39 |
| Static, including 42 in formation | 339 | 333 |
| **Total** | **495** | **495** |

The field has 69 static and 6 moving figures. R3 totals 140 static and 6 moving. One full submission of all R3 geometry remains 264,618 triangles. The [resource inventory](phase-12c4e-assets.md) changes from 41 to 52 batches and from 5,167,638 to 5,054,602 bytes of typed buffers.

## Matched measurements

The two local Chrome sessions ran separately at 08:39:55 and 08:45:43 UTC on Windows 11 Education 10.0.26300, i7-12700, Intel UHD 770 driver 30.0.101.1002, ANGLE D3D11, Chrome 159.0.8154.58. Fresh contexts on loopback, 1920 × 1080, DPR 1, motion on, system caches potentially warm. Each preset sampled C2 and the field entrance for 3.5 s each, continuous rotation for 5.76 s and the east-facing review position for 20 s. The last covers over one lap. The figures below show accepted → follow-up, with times in milliseconds. Calls and triangles include any reflection. CPU covers the rendering callback. Actor time covers the entire actor update.

| View | Calls | Triangles | Interval p50 / p95 | CPU p95 | GPU median | Actor p95 |
|---|---:|---:|---:|---:|---:|---:|
| Review B · riders | 184 → 195 | 374,668 → 374,668 | 31.2 / 31.8 → 31.2 / 31.8 | 6.6 → 6.8 | 13.75 → 14.43 | 0.5 → 0.7 |
| Low A · riders | 110 → 121 | 311,778 → 311,778 | 31.3 / 61.9 → 31.3 / 62.0 | 4.5 → 5.4 | 8.15 → 8.52 | 0.2 → 0.4 |
| Review B · entrance | 44 → 54 | 132,150 → 128,210 | 31.3 / 31.7 → 31.3 / 31.8 | 5.3 → 5.7 | 11.58 → 11.26 | 0.3 → 0.5 |
| Low A · entrance | 33 → 43 | 125,582 → 121,642 | 31.3 / 62.2 → 31.3 / 62.2 | 3.8 → 4.6 | 6.95 → 6.93 | 0.2 → 0.4 |
| Review B · turn | 208 → 218 | 410,892 → 410,952 | 31.3 / 31.8 → 31.2 / 31.8 | 6.9 → 6.5 | 11.74 → 12.03 | 0.5 → 0.6 |
| Low A · turn | 121 → 131 | 314,638 → 314,636 | 31.3 / 61.9 → 31.2 / 62.3 | 5.3 → 5.6 | 7.55 → 7.58 | 0.3 → 0.4 |
| Review B · C2 | 377 → 399 | 931,758 → 931,758 | 31.2 / 31.7 → 31.2 / 31.8 | 7.2 → 7.9 | 18.10 → 17.08 | 1.5 → 1.9 |
| Low A · C2 | 225 → 236 | 572,930 → 572,930 | 31.3 / 62.1 → 31.3 / 62.3 | 5.9 → 7.0 | 14.50 → 14.40 | 1.2 → 1.6 |

The rider view gained 11 draws. C2 Review gained 22 including 11 in the mirror. Review submitted 640 measured intervals in both rider runs. Low submitted 601 and 599. First render was 768 → 924 ms in Review and 335 → 345 ms in Low. These single-session figures include browser and driver variability. All 16 samples had nine initial ordinary builds, zero post-ready rebuilds and zero hidden callbacks. All 56 placements retained Fixed LOD0. No change to the twelve independent landmark policies, market B or C2 Refined.

## Evidence and reproduction

The dated results below apply to the local verification build. The original `.review-output/phase-12c4e/final` remains intact. Timing reports are in `riders-before/report.json` and `riders-after/report.json` beside that directory. All other new artifacts are in `.review-output/phase-12c4e/cavalry/`.

* Two clean packages matched byte for byte. `final/into-the-paintings-phase-12c4e-cavalry-verification-web.zip` contains **312 files, 20,152,314 bytes**, 64,925,047 unpacked. SHA-256 `f230b47fe06ce290a59a4ae7f15674e96b034ee63e03bfbefcf21b909d36fbee`. The only assignment is the empty schema 1 manifest. A separate comparison of both archives and their extractions found 306 identical files. Five Qingming modules changed and `city-cavalry.js` was added. The diagram stays in the ZIP. The local artwork thumbnail, archive of the earlier walkthrough and all new captures stay private.
* The original build passed 178 tests. Final unit tests passed **180/180** and geography **4/4**. The [motion tests](../tests/phase-12c4e.test.mjs) cover 1,200 intervals including the lap boundary. They check both trios against each other, the fixed footprints, side and central lanes, planted feet, saddle alignment, stable geometry counts, stationary infantry and the group pause. The first test of the swept bound exposed the longer ground shadow. The final 8.65 m radius encloses every part through the turns.
* Chrome 159.0.8154.58 and Edge 159.0.4402.55 each saw all six rider IDs in the depth pass at 0, 5, 10 and 15 s in both presets. The smallest sample covered 190 pixels. Live matrices changed, stayed unchanged while paused and moved again on resume. Both browsers passed all eight quick starts, the wide overview and both side paths. The 48-turn check on each browser found no batch or LOD changes. Nine fixed views against accepted R3 gave zero changed pixels in Chrome and one C2 pixel in Edge.
* The main regression recorded 17/18 passes on the first attempt and passed the remaining Edge task on repeat. Entry, learning, painting switches and isolation, visual comparisons, lifecycle, crossings, bridge, smoke, C2 against PR #23 B and gallery are covered. Education used synthetic data. Actual submission and deployment were outside scope.

### Starry Night pixel checks

The threshold stayed at 12 pixels above two channel levels, with maximum difference 12. Chrome matched at both sizes. Against the standard 12B.2 control, Edge first reported 15 pixels above two at 1250 × 1000 (maximum 10). The rerun reported zero and 11 at the two sizes (maximum 7). In a further comparison against the accepted R3 site while other suites were active, the control pair matched but the candidate differed by 22 pixels above two at 1920 × 1080 (maximum 13). All Starry Night payload files are byte-identical.

Once the other suites finished, two successive alternating pairs of the same Edge test passed with the original limits. Pixels above two at 1250 × 1000 and 1920 × 1080 were 0/0 and 4/3 for accepted versus accepted, and 0/10 and 0/0 for accepted versus candidate. This shows some variability even on the accepted site. The cause of the two earlier outliers remains uncertain. The first failure and repeat are under `final/regression-msedge` and `final/regression-repeat-msedge`. The isolated runs are in `strict/`.

### Local commands

Run from the project root with the preserved verification archives, prepared research thumbnail, local browsers and pinned dependencies. Choose new output directories for repeats. The package and local-copy scripts intentionally reject existing destinations. The quick start opens the prepared site. `--check` runs the automated walk instead.

```powershell
node scripts/handscroll/city-walk.mjs cavalry chrome
```

The following is the engineering run record. Browser timing sessions were separate from all other browser work.

```powershell
$d = '.review-output/phase-12c4e'
$f = "$d/cavalry"
$env:PAINTINGS_BUILD_OUTPUT = "$d/final/static"
npm.cmd test
node tests/phase-12c4b-browser.mjs --city riders-before "$d/final/static" perf --only=C2,field,turn,cavalry
node --test tests/phase-12c4e.test.mjs
node scripts/handscroll/city-plan.mjs
python scripts/handscroll/package-overview.py --cavalry
python scripts/handscroll/local-artwork.py --cavalry
node tests/phase-12c4b-browser.mjs --city riders-after "$f/final/static" perf --only=C2,field,turn,cavalry
$env:PAINTINGS_BUILD_OUTPUT = "$f/final/static"
npm.cmd test
npm.cmd run test:geography
.\scripts\architecture\ordinary-regression.ps1 -Cavalry -Run regression-chrome -Select 'chrome|entry'
.\scripts\architecture\ordinary-regression.ps1 -Cavalry -Run regression-msedge -Select 'msedge'
.\scripts\architecture\ordinary-regression.ps1 -Cavalry -Run regression-repeat-msedge -Select 'education-msedge'
foreach ($c in 'chrome','msedge') {
    node tests/phase-12c4e-cavalry.mjs $c "all-six-$c"
    node tests/phase-12c4a-browser.mjs $c overview --cavalry
    node tests/phase-12c4b-parity.mjs $c parity --cavalry
    foreach ($start in 'cavalry','field','gate','shops','entry','court','gallery','C2') {
        node scripts/handscroll/city-walk.mjs $start $c --check
    }
}
foreach ($n in 1,2) {
    node tests/phase-6-review.mjs --root "$d/final/static" --output "$f/strict/control$n" --painting-baseline "$d/final/static" --browser msedge
    node tests/phase-6-review.mjs --root "$f/final/static" --output "$f/strict/direct$n" --painting-baseline "$d/final/static" --browser msedge
}
node tests/phase-12c4e-cavalry.mjs chrome film "$f/final/static" --film
ffmpeg -v error -nostdin -n -framerate 30 -i "$f/film/frames/%04d.jpg" -c:v libx264 -threads 3 -crf 17 -preset fast -pix_fmt yuv420p -movflags +faststart "$f/film/r3-cavalry.mp4"
ffprobe -v error -count_frames -show_entries stream=codec_name,width,height,r_frame_rate,nb_read_frames,duration:format=size "$f/film/r3-cavalry.mp4"
```

`film/r3-cavalry.mp4` is a silent 1600 × 900 H.264 loop, 7,077,707 bytes. The encoder used 561 distinct frames of the actual scene rendered at equal time steps over one lap. The 30 fps playback rate is independent of live performance. `all-six-chrome/index.html` and `all-six-msedge/index.html` each show 20 one-second samples at walking height.
