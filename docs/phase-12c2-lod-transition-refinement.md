# Phase 12C.2 · Building continuity during exploration

2026-12-14 (Asia/Taipei) · [Draft PR #18](https://github.com/chingchechung/into-the-paintings/pull/18) · [Focused instructor check and launch commands](phase-12c2-instructor-review.md) · [Offline frame viewer](evidence/phase-12c2/refinement/index.html)

**Historical comparison.** The [final decision](phase-12c2-final.md) retains the automatic transition logic for engineering review only.

The instructor accepted the original **19/19** checks at `372362a43e9763827c6f3fbb0f018c2b5bf1bfdd`. [D82](decision-log.md) records the additional report before implementation.

> 會觀察到明顯的靠近建物附近後，遠處幾棟正在切換成建模的模型的現象，我覺得太過明顯。

The candidate keeps the silhouette of each of the 34 registered buildings across the visible landscape. On seven keyboard paths, the original switched between procedural and authored forms 50 times. The candidate made zero such switches after settling, while still changing detail 104 times. **Instructor acceptance of this specific change is pending.** The original [results](phase-12c2-results.md), [long-session measurements](phase-12c2-long-session-performance.md), assets and archive remain available.

## What changed in the picture

Look at the right-hand building across the river. The previous facade became a two-level timber elevation in the span of a single update. A resource prefetch moved that change to the intended frame, but retained the visual jump. At the very same 44 m boundary, the LOD3 trial already shows the upper floor before LOD2 arrives. The selected policy also moves this wide building's transition to 56 m.

| Original, before and after | Matched 44 m LOD3 trial, before and after |
|---|---|
| ![Old far facade](evidence/phase-12c2/refinement/walks/baseline-chrome/across-3.jpg) | ![Production-derived far facade](evidence/phase-12c2/refinement/walks/silhouette-chrome/across-3.jpg) |
| ![Old approach after activation](evidence/phase-12c2/refinement/walks/baseline-chrome/across-7.jpg) | ![Matched approach after activation](evidence/phase-12c2/refinement/walks/silhouette-chrome/across-7.jpg) |

Open the [viewer](evidence/phase-12c2/refinement/index.html) locally. It plays eight consecutive actual WebGL canvas frames per strip at reduced speed. Each frame shows its distance, committed level and relative time. Select the commercial street, bridgeward shops, waterfront or settlement and **正式版 · 實際切換帶** for five examples straddling the new transition. The other two targets were already inside their wider bands at the start. Original and final 44 m sequences cover all seven routes. The displayed JPEGs are captures, with no interpolation. Readback can affect timings. The long walks and GPU measurement intervals do not read back images.

### Reproduction and attribution

The [test driver](../tests/phase-12c2-lod-walk.mjs) starts each route at a grounded pose. W approaches, S retreats, Shift+W repeats, Shift+S returns in Low. Every route turns 180° and restores the Original Painting View through its button. The seven lines follow R2a, bridgeward shops, R3 commercial street east and west, the side junction, working waterfront and a pier looking across the river. Positions, inputs and frame times are in the [traces](evidence/phase-12c2/refinement/walks). Each JSON file records initial nearby states, every subsequent selection, readiness, actual level and reflection membership change, transfers, resource completions, migrations and callback costs. Frame columns are rAF time, x, z, batches, assembled triangles, merged bytes, GLB source bytes, active loads, submitted draws and triangles.

- **Mismatch at a distance.** The former proxy's simpler roofs, solid openings, timber spacing and material color differ even after loading finishes. Prefetch alone retained 26 entries and 24 exits. Extending the model to 80 m still produced 18 such exchanges on other hosts. The same-threshold LOD3 trial removes the old facade at the boundary independently of changing the range.
- **Resource delay.** All seven original targets first requested LOD2 just inside 44 m. They became visible 16.7–66.7 ms later at 43.70–43.92 m. All seven prefetch-only targets were ready when selected. Initial placements use a fresh browser context per path with a pause for the starting view. This is a local cold visit followed by a warm approach, not a remote bandwidth or latency simulation.
- **Sequential commits.** On the baseline, 36 of 37 late level changes were waiting for data. Ready changes can still queue behind another cell. The original maximum movement queue was 33.3 ms. The new maximum was 65.9 ms, with p95 0.1 ms on both. Of the nine final late selections, six were reductions of detail waiting for resources and three were ready cell changes. All kept an existing model. The staged work can still be seen as successive fine-detail changes.
- **Intermediate and close detail.** Window bars, fine woodwork, surface maps and dome treatment still change. The seven matched images below separate these from the larger proxy discontinuity. No transparent overlap or complementary dither was added. The measured far match and single-owner switch avoid a second geometry pass, fade materials and per-pass coverage coordination.
- **Reflection.** No independent LOD decision was found for reflection. Each cell applies its existing main and water participation masks to the committed object before submission. A change can be visible twice on Water B. Water A omits reflection.

## Representative decision before rollout

[Seven early prototypes](evidence/phase-12c2/refinement/prototype-geometry.json) used the reviewed build's manager, masking and real rendering, with an isolated adapter for the new level. [Pixel evidence](evidence/phase-12c2/refinement/representatives.json) compares each host with the same scene, time, pose and other buildings held fixed. Values are sums of absolute RGB channel differences over the whole 1280 × 720 framebuffer. Smaller implies closer image agreement in that view. This is not an estimate of the percentage of pop-in a person will perceive.

| Representative | Proxy to L2 | L3 to L2 | Reduction | L1 to L2 | L0 to L1 |
|---|---:|---:|---:|---:|---:|
| H1 farmhouse | 2,186,509 | 324,247 | 85.2% | 258,247 | 427,414 |
| S1 narrow 153 | 3,076,771 | 385,181 | 87.5% | 757,966 | 386,510 |
| S1 wide 174 | 5,688,220 | 452,102 | 92.1% | 1,024,321 | 523,841 |
| Tall 189 | 6,814,205 | 506,164 | 92.6% | 1,015,274 | 503,057 |
| City inn | 8,893,520 | 643,040 | 92.8% | 1,424,581 | 1,052,685 |
| Courtyard | 3,617,257 | 997,017 | 72.4% | 415,123 | 238,840 |
| Dome | 3,032,776 | 359,556 | 88.1% | 2,263,956 | 354,987 |

An individually authored fourth Blender pass would add a separate source to maintain. A parametric shell would have to reproduce the specialist roof and gate profiles. Deriving from the accepted sources preserves the city inn gallery, courtyard entrance and roofed gate, dome and circular facade elements without that duplication. The generator checks all seven comparison outcomes before building the full library. The courtyard remains the largest measured L3 discrepancy and the dome has the largest L1 versus L2 difference. Inspect both closely.

## Runtime policy

[Generator](../scripts/architecture/ordinary-far.mjs) · [Library and source hashes](../src/worlds/qingming-riverside/modular-building-far-index.js) · [Geometry evidence](evidence/phase-12c2/refinement/production-geometry.json) · [Distance policy](../src/worlds/qingming-riverside/modular-building-policy.js) · [Manager](../src/worlds/qingming-riverside/modular-building-assets.js)

1. Verify the existing LOD2 GLB hash and shape. Bake its authored transforms and vertex colors. Replace only qualifying shallow, axis-aligned timber relief boxes with their outside double-sided face. Keep roof curvature and the main opening geometry. Store local position in signed 16-bit units of 1/3000 m, normalized signed byte normals, sRGB byte color and 16-bit indices. The library carries 9,270 triangles versus 13,930 across the original LOD2 set. It adds one opaque depth-tested vertex-color material, no texture or new GLB. The .85 linear multiplier approximates the base tone of the mapped surfaces. Texture and lighting differences remain.
2. Fetch the 281,556-byte binary once when the Qingming manager starts. The first render does not await it. The same length and integrity checks as the GLBs apply, including the non-secure HTTP corruption fallback. Decode to world coordinates using registered pivots and yaw. Cache 394,524 typed-array bytes. Original procedural buildings remain available during startup or failure. Ordinary GLBs and six shared PNGs are still demand-loaded. Failed map-dependent hosts fall back independently of the map-free library.
3. Use `s = max(0.56 × width, height)` in metres as a bounded facade-size estimate. At the fixed 50° reference FOV, relative projected height is approximately `s / (2 × distance × tan(25°))`. The unclamped outer ratio is about 16.5% of frame height. This is a scale heuristic, independent of device resolution. It does not account for actual occlusion. No camera or fog changes were made.

| LOD | Enter, metres | Exit | Speculative lead |
|---|---|---|---|
| 0 | clamp(2.75s, 18, 22) | +4 m | 6 m |
| 1 | clamp(5s, 34, 40) | +4 m | 6 m |
| 2 | clamp(6.5s, 46, 56) | +4 m | 9 m |
| 3 | Other relevant hosts | Existing spatial cell leaves visibility | One shared early load |

4. Queue only the adjacent finer level in visible cells, using horizontal camera bearing and distance change. A forward dot above .35 qualifies. When closing, coarse LOD2 also qualifies while backing up and finer levels still require a positive forward component. Actual visible requests win over speculative ones, then nearer jobs win. Limit concurrent GLB jobs to two in addition to the fixed library and shared-map requests. The finite 102-key cache stores prepared sources and avoids repeat downloads. A distance jump above 12 m resets stale hysteresis, including after a return. Normal walking retains the four-metre release margin.
5. Stage a complete changed cell per callback. The same mask owns proxies, specialist meshes, typed-array batches and compatible instances in both passes. Unchanged signatures skip assembly. Keep the existing one-cell reuse limit. Early tests exposed a queued cell that left visibility before its first commit and held the pending flag indefinitely. Clear that abandoned queue entry. A deterministic test and the repeated B2 run cover it. Disposal aborts pending requests, detaches the cells, restores masks, releases cache leases and disposes the far geometry and shared material.

## Movement and loading measurements

The [summary](evidence/phase-12c2/refinement/comparison.json) is derived by [this script](../scripts/architecture/ordinary-lod-report.mjs). Chrome 159.0.8154.58 and Edge 159.0.4402.55 ran on local HTTP at 1280 × 720, DPR 1, L2, batched medium population, motion off and time 6. Each path runs about 12–13 m per leg with an unchanged controller. The original uses the preserved extracted ZIP. A adds anticipation with 18/34/44 m thresholds. B1 adds an extended outer threshold to A. B2 adds the far library to A with the old thresholds. The final build adds size-dependent thresholds. Candidate copies change the policy in isolated builds only. A and B1 walking recordings preceded the fix for abandoning a queued first far commit. Neither loads the far library. Matched rendering costs below use the corrected code in every candidate.

A late selection means the committed level differs from the new desired one on its first sampled callback. Totals include off-axis hosts. The forward subset uses the bearing of each pivot within a nominal 50° vertical FOV converted to the viewport width. This estimates potential visibility and cannot detect occlusion. A cold page starts each path. Bytes sum the actual GLB, PNG and far binary encoded bodies across visits, including orientation and return. They count repeated visits, excluding scripts and headers.

| Run | Paths | Proxy entries / exits | Late / selected | Forward late / selected | GLBs | Payload bytes | Movement rebuild p95 ms |
|---|---:|---:|---:|---:|---:|---:|---:|
| Original | 7 | 26 / 24 | 37 / 126 | 29 / 88 | 85 | 17,020,673 | 6.4 |
| A | 7 | 26 / 24 | 9 / 128 | 2 / 90 | 104 | 20,978,101 | 2.6 |
| B1 80 m | 7 | 10 / 8 | 9 / 92 | 2 / 58 | 149 | 23,601,297 | 3.0 |
| B2 | 7 | 0 / 0 | 9 / 128 | 2 / 90 | 104 | 22,948,993 | 3.5 |
| Final Chrome | 7 | 0 / 0 | 9 / 104 | 3 / 66 | 113 | 24,130,341 | 3.6 |
| Final Edge | 3 | 0 / 0 | 3 / 38 | 0 / 25 | 43 | 9,728,113 | 1.3 |

All Chrome policies share the same seven paths. Edge samples bridgeward, street east and across. Compare aggregate costs only over identical paths. The compressed library is transferred per cold context. The seven Chrome visits cost about 42% more than the original in architecture payload. A single longer visit amortizes the binary. Warm Shift approaches added zero GLB keys in all seven original and final Chrome paths. Other warm legs added two in the final set.

| Target | Original commit m | Original delay ms | A request and ready m | Final request and ready m | Final queue / load ms | Final activation m |
|---|---:|---:|---:|---:|---:|---:|
| Settlement | 43.70 | 66.3 | 51.84 | 51.84 | 229.7 / 3.8 | 51.65 |
| Bridgeward | 43.86 | 33.9 | 51.05 | 51.05 | 83.1 / 4.0 | 48.74 |
| Street east | 43.73 | 66.7 | 51.39 | 51.39 | 116.2 / 3.7 | 47.49 |
| Street west | 43.79 | 50.2 | 51.39 | 51.39 | 133.0 / 5.2 | 47.49 |
| Junction | 43.75 | 50.0 | 51.35 | 51.35 | 83.1 / 4.2 | Already active at 51.29 |
| Working | 43.81 | 50.0 | 52.04 | 52.04 | 116.3 / 4.8 | 45.99 |
| Across | 43.92 | 16.7 | 51.78 | 51.78 | 66.8 / 4.8 | Already active at 51.72 |

Request and ready coincide here because each target was in range during the initial stationary settle. Baseline traces expose the first loading distance and completion time, without an independent ready-distance or request-queue field. The final candidate logged 51 speculative loads, with queue median 0.1 ms and p95 117 ms. Overall GLB service median/p95 moved from 9.3/87.2 ms to 6.4/48.9 ms in these visits. Far readiness from manager start was 90.3–189.8 ms, median 94 ms. Slow networks may expose the procedural fallback longer.

### Continuous walk and stalls

The additional [original](evidence/phase-12c2/refinement/walks/baseline-chrome/continuous.json) and [final](evidence/phase-12c2/refinement/walks/final-chrome/continuous.json) street traversals cover x 130–207 at z −24, returning along the same path twice. The 77 m legs include all near and intermediate changes. Resource bodies grew from 7,801,515 to 8,896,939 bytes. No warm leg added a key. Late changes fell from 38/178 to 6/172. Procedural exchanges fell from 57 to zero. Rebuild p95 went from 1.4 to 1.5 ms. These are end-to-end walks with separate submitted-frame samples of 18.5 s for each normal leg and 12 s for each accelerated leg.

| Leg | GPU median ms, old → final | CPU submission median ms | Submitted p95 ms | Submitted max ms |
|---|---|---|---|---|
| W Review B | 5.13 → 5.43 | 0.8 → 0.9 | 16.8 → 16.8 | 66.6 → 66.7 |
| S Review B | 5.22 → 5.09 | 0.8 → 0.9 | 16.8 → 16.8 | 16.9 → 17.0 |
| Shift W Review B | 5.69 → 5.14 | 0.8 → 0.9 | 16.8 → 16.8 | 16.9 → 16.8 |
| Shift S Low A | 4.43 → 4.55 | 0.5 → 0.6 | 33.4 → 33.4 | 33.5 → 33.5 |

Neither matched run recorded a submitted interval above 250 ms during these samples. **The historical Low issue remains unresolved.** Chrome previously recorded 81 submitted intervals over 250 ms and a 507.3 ms maximum. Edge focused maximum was 506.1 ms. Similar gaps existed on the earlier baseline. The instructor's acceptable Review and Low movement feedback applies to the original version. No scheduler change or claim about long-session improvement follows from this short test.

## Rendering and resource cost

[Captured timings and pass audits](evidence/phase-12c2/refinement/costs/lod.json) · [Route simulation](evidence/phase-12c2/refinement/route.json)

Windows build 10.0.26300, i7-12700, Intel UHD Graphics 770 driver 30.0.101.1002. Headless installed Chrome, GPU timer queries, no disjoint result. Viewport 1920 × 1080, DPR 1, Low internal 1382 × 777. Each variant started in a fresh context and used the same poses, L2, time 6, population and water settings. One 1,150 ms window per view and quality, followed by a separate direct draw audit. The seven views are C2, bridgeward, commercial street, settlement approach, across, junction and working waterfront. The repeated C2 return is checked separately. Values are means of seven view medians. Timing differences this small are subject to noise and run order. The CPU measure covers render submission only.

| Policy | Review main draws / triangles | Reflection draws / triangles | Review GPU / CPU ms | Low GPU / CPU ms | Cold C2 ordinary GLBs | Visit body bytes |
|---|---:|---:|---:|---:|---:|---:|
| Original | 92.71 / 93,458 | 70.14 / 59,010 | 7.600 / 1.086 | 6.625 / 0.557 | 0 | 7,254,575 |
| A | 92.71 / 93,458 | 70.14 / 59,010 | 7.716 / 1.114 | 5.232 / 0.557 | 0 | 8,319,723 |
| B1 60 m | 95.29 / 93,842 | 72.71 / 59,395 | 7.671 / 1.100 | 6.139 / 0.557 | 1 | 8,418,843 |
| B1 80 m | 96.86 / 93,960 | 74.43 / 59,509 | 7.582 / 1.186 | 6.565 / 0.629 | 3 | 8,584,435 |
| B1 100 m | 98.86 / 94,002 | 76.29 / 59,546 | 7.974 / 1.186 | 6.878 / 0.571 | 5 | 9,183,547 |
| B2 | 94.14 / 93,100 | 71.00 / 58,644 | 8.025 / 1.186 | 5.381 / 0.743 | 0 | 8,601,279 |
| Selected | 95.71 / 93,385 | 72.57 / 58,929 | 7.615 / 1.243 | 5.164 / 0.771 | 0 | 8,700,399 |

Visit bytes include ordinary GLB and PNG bodies over both qualities, plus the far binary where applicable. B1 also requested the six maps on entry. B2 isolated the silhouette benefit without forcing any of those requests at C2. Size scaling in the final build puts the LOD2 change farther away for large buildings whose detail occupies more of the screen. The 80 m option recorded a slightly lower average GPU time, but it still swaps old proxies and requires additional textured geometry. The selected design accepts extra main and reflection calls for continuity. These observations do not establish a speedup.

C2 Review now submits **218 / 309,888** on cold entry and return, including main 133 / 197,002 and reflection 85 / 112,886. Previously 217 / 309,798, split 132 / 196,892 and 85 / 112,906. Low C2 is 133 / 190,014 with no reflection pass. The 50° camera, L2, visibility and bridge/landmark policy are unchanged. No benchmark-specific exception was added.

| Ordinary resource | Reviewed | Selected | Working objective |
|---|---:|---:|---:|
| Additional asset payload | 18.39 MiB | 18.66 MiB | ~20 MiB |
| Retained source arrays | 17.87 MiB | 18.24 MiB | ~20 MiB |
| Peak active merged bytes | 2.37 MiB | 2.88 MiB | ~4 MiB |
| Active hosts | 13 | 26 | Compare |
| Assembled batches | 22 | 26 | ~24 |
| Assembled triangles | 24,102 | 32,910 | ~26,000 |
| Movement rebuild p95 Chrome / Edge | 2.8 / 4.0 ms | 3.6 / 1.3 ms | <4 ms |

The historical and new movement samples differ in length and coverage. Use the paired results above for direct comparisons. The bidirectional 1,686-sample simulation warms all GLBs explicitly. Its assembled counts precede frustum culling and differ from view submissions. Keeping production-compatible silhouettes in every relevant spatial cell accounts for more hosts. Batches and triangles exceed the working objectives. The higher counts are retained for visual continuity with one shared far material and preserved specialist culling. The 19,563,575 asset bytes include 19,062,108 GLB bytes, six PNGs totalling 219,911 bytes and the new library. Arrays use 19,128,144 bytes, active merged peak 3,016,292 bytes, instance peak 3,952 and separate recent-cell peak 1,544,708. These exclude JS objects and GPU allocations.

## Integrity and regression

[Verification inventory](evidence/phase-12c2/refinement/verification/runtime-inventory.json) · [SHA-256](evidence/phase-12c2/refinement/verification/SHA256SUMS.txt) · [Revalidated placements](evidence/phase-12c2/refinement/validation/assets.json) · [Browser run records](evidence/phase-12c2/refinement/regression.json)

- The original `.review-output/phase-12c2/verification/into-the-paintings-phase-12c2-verification-web.zip` remains 18,523,832 bytes, 262 files and 55,717,491 extracted bytes. SHA-256 `abd5f88460029ea7a1f4fce4fa3e2144ff9324565175b2115ccfed9457a24a22`.
- Two fresh builds yielded byte-identical `.review-output/phase-12c2/refinement/verification/into-the-paintings-phase-12c2-lod-verification-web.zip` files. **18,609,510 bytes**, **266 files**, **56,011,064 extracted bytes**. SHA-256 `dbaecdc69d55db7573149052fbced49aafecf5d0bc32dbf86555d1b8e16c540e`. The earlier diagnostic build before the queued-cell fix stays outside the reviewed output.
- All 262 prior paths remain. Only the ordinary manager, batches, resources, review and Qingming integration modules differ. The new binary, index, decoder and policy account for the four additions. All 144 GLBs and 25 PNGs match byte for byte, including 36 protected landmark GLBs and 102 ordinary GLBs. All Starry Night, bridge, palace, camera configuration, collision, education, switching, museum URL and scheduling code is preserved. The assignment directory contains only the empty schema 1 manifest. No coursework, research collection or backup entered the package.
- Original unit baseline 141/141. Final 145/145 unit and 4/4 geography checks. All 102 geometry files and 34 placements passed the existing validation including 3,744 contact checks, with zero Khronos errors or warnings. The report hash matches the earlier [validation](evidence/phase-12c2/validation/assets.json). The far test rebuilt every stream from its source, checked attributes, indices and nondegenerate triangles and found a maximum world bounds deviation of **0.1671 mm**. The full warm route verified proxy masks, individual ownership, reflection membership, one commit per callback and cleanup.
- [Chrome nested mount](evidence/phase-12c2/refinement/lifecycle/chrome.json) and [Edge root](evidence/phase-12c2/refinement/lifecycle/msedge.json) passed 14 lifecycle scenarios each. This includes absent, corrupt and delayed library, failed maps or models, holding LOD3 while LOD0 loads, holding LOD0 while LOD1 loads and cancellation during a real speculative LOD2 request. The old world's pagehide counters for keys, images, references, arrays and batches returned to zero. The next document made no ordinary or far requests.
- Chrome and Edge each passed 11 URL/network cases, 8 history scenarios, 16 restorations, 20 stress switches, 4 bridge traversals, education workflows, landmark failure tests, handscroll smoke and C2 checks. Both compared 14 Starry Night canvas pairs with zero mean channel difference. C2 differed slightly from the earlier 12B.2 control, with mean RGB differences below 0.001 at 1250 × 1000 and 1920 × 1080. Root/reload checks and the isolated gallery also passed. The education checks use fixtures, without submitting external forms.
- The first Chrome bridge stability run failed the equal-allocation check under concurrent functional testing. Edge passed. The original assertion then passed on an isolated Chrome rerun, returning 147 geometries and 20 textures on all four cycles. Instrumentation recorded 9, 9, 9 and 11 ordinary keys. The bridge alone can be ready before the newly requested pose renders. This is a plausible timing effect, not a confirmed cause of the first failure. The test now renders each pose and requires the ordinary and landmark queues to settle before sampling, also checking active bridge detail, resource errors and the same four-way allocation equality. The strengthened test passed on both browsers, at 148 geometries and 20 textures in each of four cycles. Both retained 9, 11, 11 and 11 ordinary keys and had no pending work at the four samples. All 18 functional suites have a passing result. The initial failure and reruns remain in the run records.
- The host, resource IDs and hashes originate in the existing project-authored Blender assets. No outside geometry, images, service, package upgrade or new license was introduced. Only isolated outputs are used. The local comparison page opens without network access.

### Reproduction notes

Run from the project root with the locked tools, previous verified local builds, authoring receipts and validator available. Keep existing archives. Packaging requires a fresh target. The commands below group the runs on this workstation by purpose. Commands are shown for PowerShell. When repeating packaging use another empty child of the same refinement directory. The browser drivers default to the preserved extracted sites. The original and candidate walks were run in separate fresh browser contexts, serially for timed measurements. Functional Chrome and Edge suites used separate output roots. Logs and intermediate builds remain local. [Implementation and review record](https://github.com/chingchechung/into-the-paintings/pull/18) ties the revision to this report.

```powershell
node tests/phase-12c2-lod-walk.mjs baseline
node scripts/architecture/ordinary-far.mjs prototype
node tests/phase-12c2-lod-samples.mjs
node scripts/architecture/ordinary-far.mjs production
node scripts/architecture/verify-ordinary.mjs --refinement
npm.cmd run build -- --output .review-output/phase-12c2/refinement/trial
node scripts/architecture/ordinary-lod-study.mjs
node tests/phase-12c2-lod-walk.mjs prefetch
node tests/phase-12c2-lod-walk.mjs extended80
node tests/phase-12c2-lod-walk.mjs silhouette chrome 'riverside|junction|across'
node tests/phase-12c2-lod-walk.mjs silhouette chrome 'bridgeward|street-east|street-west|working'
python scripts/architecture/package-ordinary.py .review-output/phase-12c2/refinement/verification --lod
Copy-Item .review-output/phase-12c2/refinement/verification/runtime-inventory.json,.review-output/phase-12c2/refinement/verification/SHA256SUMS.txt docs/evidence/phase-12c2/refinement/verification/
$env:PAINTINGS_BUILD_OUTPUT='.review-output/phase-12c2/refinement/verification/static'
npm.cmd test
npm.cmd run test:geography
$env:PAINTINGS_LOD_REPORT='1'
node --test tests/phase-12c2-lod.test.mjs
node tests/phase-12c2-lifecycle.mjs
node tests/phase-12c2-performance.mjs lod docs/evidence/phase-12c2/refinement/costs
node tests/phase-12c2-lod-walk.mjs final
node tests/phase-12c2-lod-walk.mjs final msedge 'bridgeward|street-east|across'
node tests/phase-12c2-lod-walk.mjs baseline chrome continuous
node tests/phase-12c2-lod-walk.mjs final chrome continuous
node scripts/architecture/ordinary-lod-report.mjs
node tests/phase-12c2-lod-viewer.mjs
.\scripts\architecture\ordinary-regression.ps1 -Refinement -Run regression-chrome -Select 'chrome|entry'
.\scripts\architecture\ordinary-regression.ps1 -Refinement -Run regression-edge -Select 'msedge'
.\scripts\architecture\ordinary-regression.ps1 -Refinement -Run regression-retry -Select '^bridge-chrome$'
.\scripts\architecture\ordinary-regression.ps1 -Refinement -Run regression-settled -Select '^bridge-'
```

The comparison report and review viewer are development evidence excluded from the static ZIP. The final site is a local verification build. PR #18 remains a draft for the instructor. No merge, release, tag or deployment is included.

## Proposed Phase 12C.3A, planning only

The instructor prioritized the [remaining 21 buildings](phase-12c2-building-inventory.md) and one rural theater. Authorization for production is still required. Keep the current hulls, street activity, canonical composition and gameplay. Start with a footprint and ownership check, then review one example per distinct group in the existing scene. Use the same GLB hash and local-map pipeline, adjacent prefetch, projected-size bands and compact far silhouettes. Re-measure library startup, transfer, per-cell assembly and both water modes as coverage grows.

| Region | Deferred work | Review before expanding |
|---|---|---|
| R1 | One rural theater, outside the 21 | Stage roof, audience sightlines, support and footprint |
| R2a | One long house across the river | Long frontage, roof rhythm and reflection |
| R2b | Four near-bank and seven far-bank shops | Treat as an eleven-building group. Protect the existing 0.20 m collider offsets, stalls, people, market clearances and bridge traffic. Compare C2 at 1250 × 1000 and 1920 × 1080, both approaches, bridge deck and waterline before replacement. |
| R3 | Five secondary-street shops | Side-lane openings at x 151, 166, 181, 207 and 222, separate from the inn |
| R4 | Four auxiliary buildings | Review tentative uses and waterside frontages without assigning unsupported historical functions |

Review the two C2 backdrop roofs at (16, −54) and (28, −57) separately as composition elements. Do not count them as buildings or assume they require replacement. The other props and crossings remain outside this proposal. No assets in this table have been produced in this refinement.
