# into-the-paintings
An immersive 3D web-based learning experience that brings famous paintings to life through interactive exploration, historically inspired landscapes, detailed architectural models, and gamified Digital Electronics education. Beginning with Vincent van Gogh's The Starry Night.

## v1.1.0 · Release preparation

The instructor accepted RC2 on desktop Chrome on 2026-12-18 (Asia/Taipei). **12/12 passed, zero failed, zero pending** in a session provisionally recorded as 10 minutes. This covers the four remaining RC1 checks and existing teacher export compatibility. The original gold and jade cloud and ruyi markers are approved at the five existing sites in **清明上河圖（清院本）** / **Along the River During the Qingming Festival — Qing Court Version**. The public development label is retired.

[PR #29](https://github.com/chingchechung/into-the-paintings/pull/29) merged at `4055e6b8292a19b7c777759ecf287324e26e4fde`. The official website package is ready for instructor review. The GitHub Release has not been published. [v1.0.0](https://github.com/chingchechung/into-the-paintings/releases/tag/v1.0.0) remains available for rollback. Campus migration and live form submission remain unverified.

[正式發布說明](docs/v1.1.0-release-notes.md) · [正式封裝稽核](docs/v1.1.0-packaging-audit.md) · [部署與回退](docs/deployment.md) · [發布核對](docs/release-checklist.md) · [RC2 教師驗收](docs/phase-15-rc2-instructor-review.md) · [RC2 離線回歸](docs/phase-15-rc2-regression-results.md) · [RC1 紀錄](docs/phase-15-rc1-instructor-review.md)

The verified package is `.release-artifacts/v1.1.0/into-the-paintings-v1.1.0-web.zip`. Its 20,188,213 bytes and 322 files match RC2 exactly. SHA-256 `4a3c387dbc8cc31846a88cc7ffbfa37efcbbea6f1299cd8b4149a55d1bddf70b`. The website package contains an empty assignment manifest. Keep teacher files and the audit inventory separate.

For maintainers with the accepted RC2 archive and its sidecars, `npm.cmd run package:release` creates the official directory once. Use `npm.cmd run verify:release` to check it without overwriting any artifact. The historical `package` and `package:rc2` commands target RC1 and RC2 respectively. See the audit for prerequisites. No browser automation is authorized.

On 2026-12-17 (Asia/Taipei) the instructor accepted [Gate 12C.5B](docs/phase-12c5b-instructor-review.md) **20/20** and adopted the optimizations. Perceived smoothness was similar to PR #27. Art, Fixed LOD0, Water B, long walks, painting switches and the in-house wide six-region diagram were normal. [PR #28](https://github.com/chingchechung/into-the-paintings/pull/28) merged at `c22ffefde6d73bbdc4f6a6cd82cc4c47f5f66d4d`.

## Gate 12C.5B · Full-world performance and resources (accepted)

The instructor accepted Gate 12C.5A **20/20**, including all 22 plates, field beds and both road transitions. The existing in-house **wide six-region diagram** is the standard for general development, performance tests, instructor acceptance and distribution. Keep the same size, position, locator, visibility controls and Original Painting View. The image strip and illustrated atlas stay local for research.

The accepted version checks static bounds separately in the main and mirror passes, shares fixed building vertex storage and avoids redundant animation work. The 700 people, both water presets and Fixed LOD0 remain in place.

[教師人工驗收及兩版比較](docs/phase-12c5b-instructor-review.md) · [Checks and ZIP](docs/phase-12c5b-results.md) · [Offline metrics and limits](docs/phase-12c5b-performance.md) · [Resource decisions](docs/phase-12c5b-resource-optimization.md)

No new browser automation without approval of purpose, method and launch count. Historical launch commands below are archived. Keep both local incident reports intact.

## Gate 12C.5A · Full World Visual Review Gallery (accepted)

The instructor accepted R5 **20/20**, completing the 22 regional plates. Follow the [matrix](docs/phase-12c5a-matrix.md) from the first field to the last pavilion. This pass adds three small groups of field and roadside details and blends two dirt-road joins. All 700 people and the original route remain in place.

[繁體中文驗收表及圖廊](docs/phase-12c5a-instructor-review.md) · [Seven transitions and changes](docs/phase-12c5a-integration.md) · [Checks and ZIP](docs/phase-12c5a-results.md) · [Future optimization candidates](docs/phase-12c5b-optimization-candidates.md)

The PR #27 control is the diagram build at `.review-output/phase-12c5a/final/static/`. The historical gallery at `.review-output/phase-12c5a/gallery/index.html` links the local research materials and six geometry studies. Keep it private.

The following historical instructions are subject to the current browser restrictions.

## Launch the immersive world from the v1.1.0 ZIP

Use Node.js 22+ for the local server and an existing desktop browser with WebGL 2. Follow [the checksum and extraction steps](docs/deployment.md) from the repository root. In that same PowerShell session, serve the new `$site` directory.

```powershell
node scripts/serve.mjs 8090 / "$site"
```

The world opens at **Original Painting View**, with the original Hybrid C sky. Use **WASD** or the arrow keys to start walking immediately as the lens opens to Walking View over 1.5 seconds. The browser's reduced-motion preference switches the lens immediately. Drag the canvas to look around. Walk at **3.8 m/s** or hold either **Shift** key for **5.7 m/s**. **Original Painting View** restores the 49.5° painting lens, starting pose and orientation, and clears held input while preserving practice and settings. Open the world at [localhost:8090](http://localhost:8090/).

The bottom toolbar contains **Painting Selection**, **Original Painting View**, **Digital Electronics** with its practice progress count, and **Settings**. The default entry selects Starry Night. Qingming Riverside (清明上河圖（清院本）) follows the accepted 840.344 m main route from the rural end through the docks, Rainbow Bridge, city gate and commercial streets, timber bridge and waterfront, and Jinming Pool gardens. Five fixed question sites span the route. Both paintings use the same assignment directory. Switching paintings starts a fresh attempt. Original Painting View, Clean View and Settings preserve the attempt in the current document. [Explicit Starry Night](http://localhost:8090/?painting=starry-night) · [Qingming Riverside](http://localhost:8090/?painting=qingming-riverside) · [Gate 11C checklist](docs/phase-11c-instructor-review.md)

Starry Night Settings offers the fixed 1250 × 1000 frame, sky animation speed and freeze, independent environment motion, Review and Low quality, and diagnostics. **Environment sound** starts off. Enable it to hear the original wind, insects and foliage ambience, then set **Volume**. Use **Clean view** or **V** while the canvas is focused to hide the controls. **Show controls** or **V** restores them. Sky prototypes A and B and preset viewpoints are available to internal regression tests in review mode.

Qingming opens at the instructor-selected **C2 Refined — Lower Framing**, with a 50° vertical lens, **L2 Natural Daylight**, **Water B Selective Scene Reflection**, 700 people across six regions (123 dynamic, 52 semi-static and 525 static) and an initial environment time of 6 seconds. The view includes the reviewed porter phase and far-bank roof and foliage groups. Low and an unavailable reflection target use Water A. Ordinary Settings offers the fixed frame, quality, diagnostics and environment motion. With `review=1`, **Composition** also offers the original C2. **Reset comparison** returns to C2 Refined and pauses the environment at 6 seconds. [Qingming review mode](http://localhost:8090/?painting=qingming-riverside&review=1) · [Low entry](http://localhost:8090/?painting=qingming-riverside&quality=low) · [Gate 11C selection and comparisons](docs/phase-11c-canonical-composition.md)

The page starts on WebGL 2. The Settings link **Try C / WebGPU** opens C's bounded TSL comparison. Diagnostics reports the actual backend. To force the TSL WebGL 2 path for comparison, open [the TSL/WebGL 2 preview](http://localhost:8090/?backend=tsl-webgl). Open [the fixed, paused proof frame](http://localhost:8090/?frame=painting&motion=off) for direct visual comparison.

## Serve v1.1.0 in a nested directory

```powershell
node scripts/serve.mjs 8091 /course/digital-electronics/into-the-paintings/ "$site"
```

The isolated static root includes exact Three.js modules and their license under `vendor/three/`. Pass `/` as the mount to serve at the root. Keep temporary coursework in an isolated copy. The upper-right artwork link opens the selected painting's reference in a separate tab. [Nested test entry](http://localhost:8091/course/digital-electronics/into-the-paintings/) · [Qing Court handscroll at the National Palace Museum](https://theme.npm.edu.tw/selection/Article.aspx?sNo=04000988) · [The Starry Night at MoMA](https://www.moma.org/collection/works/79802)

## Local verification archives

The C2 Refined closeout ZIP is in `.review-output/phase-11c/refinement/zip/`. The previously reviewed Phase 11C ZIP remains in `.review-output/phase-11c/verification-zip/`. [Closeout evidence](docs/evidence/phase-11c/refinement/README.md) · [Historical archive audit](docs/phase-11c-regression-results.md#verification-archive)

The Phase 11B verification ZIP, checksum and runtime inventory are in the ignored `.review-output/phase-11b/verification-zip/` directory. The historical Phase 11A files are in `.review-output/phase-11a/zip/`. Each archive uses the empty bootstrap assignment manifest. [Phase 11B archive audit](docs/phase-11b-regression-results.md#verification-archive) · [Phase 11A archive audit](docs/phase-11a-regression-results.md#verification-archive)

The Gate 10 refinement ZIP, checksum and runtime inventory are in the ignored `.review-output/phase-10/refinement/zip/` directory. The earlier reviewed ZIP is under `.review-output/phase-10-package/`. Both use the empty bootstrap assignment manifest. The official website archive is available from the released v1.0.0 tag. [Refinement archive and checks](docs/evidence/phase-10/refinement/README.md) · [v1.0.0 Release](https://github.com/chingchechung/into-the-paintings/releases/tag/v1.0.0) · [部署指南](docs/deployment.md) · [教師操作](docs/phase-6-teacher-publishing.md)

## R5 · From the last landing to the palace courts

Walk under the red arch, skirt the planted rock and turn through the green gate toward the deer. The twin pavilions form a short out-and-back walk. Follow the bank behind the pond to the inner gate. Cross the east gallery to see the high pavilion, then return to the original promenade and climb to the outlook near Q05.

[繁體中文驗收與快速入口](docs/phase-12c4g-instructor-review.md) · [Changes and checks](docs/phase-12c4g-results.md) · [Reading the painting](docs/phase-12c4g-artwork.md) · [Plan and paths](docs/research/qingming-riverside/phase-12c4g-garden.svg) · [Inventory](docs/phase-12c4g-assets.md) · [Costs](docs/phase-12c4g-performance.md)

Use the [RC2 review routes](docs/phase-15-rc2-instructor-review.md) to visit the palace. The ordinary build uses the independent diagram. Keep the research site, all reference images and the comparison atlas private.

## R4 · Timber crossing and working waterfront

Follow the camels to the hanging pictures, then turn onto the timber bridge. Look toward the covered passenger boat for the circular opening and stone steps. Beyond the low crossing, follow the tables to the freight boat. [Gate 12C.4F review guide](docs/phase-12c4f-instructor-review.md) · [Scene and checks](docs/phase-12c4f-results.md) · [Scroll evidence](docs/phase-12c4f-artwork.md) · [Plan](docs/research/qingming-riverside/phase-12c4f-waterfront.svg) · [Costs](docs/phase-12c4f-performance.md)

On the prepared research machine, run `node scripts/handscroll/city-walk.mjs approach chrome --waterfront`. Other R4 starts include `crest`, `scrolls`, `moon`, `landing`, `fromcity` and `exit`. Keep the reference images and comparison atlas local. The verification ZIP includes the schematic map.

## R3 · Field, gate street and garden

Follow the path at the tree before the short bridge. Inside the city, turn into the lane between the shops and take the west side of the old courtyard to the painted gate. Both paths return to the main route. The instructor accepted [Gate 12C.4E](docs/phase-12c4e-instructor-review.md) 20/20 and the cavalry supplement 8/8. Two trios now ride short return paths on the east side of the field. [Motion, clearance and cost](docs/phase-12c4e-cavalry.md). The clean site uses the wide schematic map. The full artwork and atlas stay on the research machine.

Use `node scripts/handscroll/city-walk.mjs cavalry chrome` on the prepared local review site. Other starts are `field`, `gate`, `shops`, `entry`, `court`, `gallery` and `C2`. [Results](docs/phase-12c4e-results.md) · [Artwork](docs/phase-12c4e-artwork.md) · [Site plan](docs/research/qingming-riverside/phase-12c4e-city.svg) · [Measured costs](docs/phase-12c4e-performance.md)

## R2b · Rainbow Bridge market

Look across the arch from C2 Refined, then walk past the flower cart, follow the sloping counters and look back at the boats. The two parasols are in the open space between the near-bank shops. Across the bridge the awning and hand-carried loads lead toward the quieter exit.

**The instructor accepted 19/19 and selected density B.** The normal build has one fixed arrangement. The two local sites compare the same walk at different crowd densities. After preparing the [private review sites](docs/phase-12c4d-instructor-review.md), use `node scripts/handscroll/market-walk.mjs near chrome B`. Substitute `deck`, `far` or `C2` for the starting point and `A` for the lighter trial.

[Results](docs/phase-12c4d-results.md) · [Artwork](docs/phase-12c4d-artwork.md) · [Plan](docs/research/qingming-riverside/phase-12c4d-market.svg) · [Density](docs/phase-12c4d-density.md) · [Shared assets](docs/phase-12c4d-assets.md) · [Performance](docs/phase-12c4d-performance.md)

## R2a · River traffic, landing and shopfronts

The instructor accepted Gate 12C.4C **18/18**.

After the theater, follow the near bank toward Rainbow Bridge. Turn off the lane toward the raised sail, walk out between the dock rails and look back at the carts. Return to the bank and follow the fence past the log raft. Look across to the towing party, then turn inland at the twin masts for the goods tables.

For private review use `node scripts/handscroll/rural-walk.mjs river chrome` or `node scripts/handscroll/rural-walk.mjs dock msedge`. The normal start stays at C2 Refined. [Local start and review](docs/phase-12c4c-instructor-review.md) · [R2a results](docs/phase-12c4c-results.md) · [Artwork](docs/phase-12c4c-artwork.md) · [Shared assets](docs/phase-12c4c-assets.md) · [Performance](docs/phase-12c4c-performance.md) · [Plan](docs/research/qingming-riverside/phase-12c4c-r2a-layout.svg)

## R1 · Fields, village and theater

The instructor accepted Gate 12C.4B **18/18**.

Gate 12C.4A passed **14/14**. On the near bank, follow the road from Rainbow Bridge toward the rural end. Past the theater and farmhouse, look for the red chair, the small timber crossing, kites and two buffalo. Turn back along the lane to see the gathering form around the stage. Both loops are open. The center aisle leads up to the stage edge.

On the instructor workstation run `node scripts/handscroll/rural-walk.mjs lane chrome` or `node scripts/handscroll/rural-walk.mjs stage msedge` for a temporary grounded start using the private review copy. The normal site still opens at the bridge. [Launch, screenshots and review](docs/phase-12c4b-instructor-review.md) · [R1 results](docs/phase-12c4b-results.md) · [Comparison](docs/phase-12c4b-performance.md) · [Before and after plan](docs/research/qingming-riverside/phase-12c4b-r1-layout.svg)

## Handscroll Overview · Qingming Riverside

Open [Qingming Riverside](http://127.0.0.1:8080/?painting=qingming-riverside) directly or use Painting Selection. The gold window tracks your approximate position from the countryside on the right toward the palace gardens on the left. The strip lets mouse drags through. Hide it with **×**, restore it under **Settings → Handscroll Overview**, or use Clean View temporarily. Original Painting View returns to Rainbow Bridge.

The ordinary build uses an original six-region diagram. The owner’s exhibition images, local thumbnail and offline comparison atlas are for private review only. No external image service is required. [Instructor launch instructions and checklist](docs/phase-12c4a-instructor-review.md) · [Phase results](docs/phase-12c4a-results.md) · [Artwork coverage](docs/phase-12c4a-artwork-coverage.md) · [Proposed sites](docs/phase-12c4a-spatial-expansion-options.md)

## Historical Phase 12C.3A architecture review

The Qingming world uses **55 ordinary exteriors and one rural stage** at Fixed LOD0. Keep the 124 GLBs in `ordinary/` with the six shared PNGs. The earlier 34 retain all engineering alternatives, including the separate far library. The additional 22 each have one level and remain at LOD0 in comparison modes. Landmark selection remains independent.

[Results](docs/phase-12c3a-results.md) · [Local comparison gallery](docs/evidence/phase-12c3a/views/index.html) · [Instructor checklist](docs/phase-12c3a-instructor-review.md)

For an extracted verification site, run `node scripts/serve.mjs 8080 / .review-output/phase-12c3a/verification/static`. Open [Qingming](http://127.0.0.1:8080/?painting=qingming-riverside) or [Painting Selection via Starry Night](http://127.0.0.1:8080/). The gallery opens locally from the repository.

## Historical Phase 12C.2 production architecture

The instructor accepted all 19 original checks and all seven Fixed LOD0 checks. Review and Low use the same full-detail models for the 34 ordinary buildings. The twelve major landmarks retain independent detail selection. [Final verification and ZIP](docs/phase-12c2-final.md)

[Engineering results](docs/phase-12c2-results.md) · [教師審查與啟動指令](docs/phase-12c2-instructor-review.md) · [Local before/after browser views](docs/evidence/phase-12c2/views/index.html)

Phase 12C.2 entries used 34 registered building exteriors. Keep the 102 GLBs and six local PNGs together under `assets/worlds/qingming-riverside/ordinary/`. The independent landmark files are unchanged. Open Settings with `?painting=qingming-riverside&review=1` to compare policies under **Building LOD Policy**. Choose Automatic to inspect an individual override. The review evidence and earlier experimental gallery are excluded from the website.

The instructor accepted Gate 12C.1 **15/15** on 2026-12-13 (Asia/Taipei) at `1bfba15d2217910dc2daa90e7ee86caabdfd1646`. [PR #17](https://github.com/chingchechung/into-the-paintings/pull/17) merged at `1ca472f9a4006fb9adc78ecaf7cf05f8e7e2943e`. Phase 12C.2 authorizes the 34 registered hosts, approved H1/S1, both inns, court and dome, blank shop signs, local map sharing, cell batching with individual exceptions and selective instancing. Preserve the production palace, navigation, coursework and Starry Night. Stop at Gate 12C.2.

## Phase 12C.1 modular architecture

The instructor accepted Gate 12B.2 **16/16** on 2026-12-13 (Asia/Taipei), without additional comments, at `a8949147b5690fbfe70ee7ded6fef47e6e1f6046`. [PR #16](https://github.com/chingchechung/into-the-paintings/pull/16) merged at `400b0586a9edeaba29dfe5283d68b83770dcfb22`. The instructor authorized only Phase 12C.1 for palace GPU diagnostics, isolated H1 and S1 families, per-cell rendering comparisons and a production proposal. Preserve the ordinary 149-file site. Stop at Gate 12C.1.

Compare the farmhouse, quay store, R2a settlement and R3 commercial street in the engineering gallery. Use the [startup and instructor guide](docs/phase-12c1-instructor-review.md) or browse [actual browser captures](docs/evidence/phase-12c1/gallery/README.md). The ordinary build has no experimental models or gallery UI. [Engineering results](docs/phase-12c1-results.md) · [Palace measurements](docs/phase-12c1-palace-gpu-investigation.md) · [Scaling proposal](docs/phase-12c1-world-scaling-estimate.md)

## Phase 12B.2 production landmarks

Eleven Qingming placements now load automatically in the ordinary site. The 33 production GLBs share the original mineral and timber maps. A delayed or failed file leaves walking available. The verification build is separate from the released website.

[Results](docs/phase-12b-results.md) · [教師驗收與啟動指令](docs/phase-12b-production-instructor-review.md) · [Matched screenshots](docs/evidence/phase-12b/production/README.md) · [Performance](docs/phase-12b-production-performance.md)

```powershell
npm.cmd run serve -- 8080 /review/phase-12b2/ .review-output/phase-12b/production/verification/static
```

[Ordinary world](http://localhost:8080/review/phase-12b2/?painting=qingming-riverside) · [Engineering review](http://localhost:8080/review/phase-12b2/?painting=qingming-riverside&review=1&environment-motion=off)

## Phase 12B.1 landmark samples

The instructor accepted Gate 12A.2 (14/14) on 2026-12-13 (Asia/Taipei). PR #15 merged at `f2af0cb4a1babcbf533d5b9c0787507e4dbd9a24`. Preserve M2 / P1 / R1 / A1 and the accepted Blender workflow. The instructor accepted all nine Gate 12B.1 checks on `8f586aef301b2391a4b0da9d40e4ac92fc4c2886` on 2026-12-13 (Asia/Taipei) without additional comments and authorized Phase 12B.2 production, three LODs, runtime integration and verification on the same [draft PR #16](https://github.com/chingchechung/into-the-paintings/pull/16). [Gate 12B.1](docs/phase-12b-sample-instructor-review.md) [Acceptance](docs/phase-12a-production-instructor-review.md)

The separate [historical gallery](docs/phase-12b-sample-validation.md) uses the preserved 12B.1 inputs. Run the following command from the repository root to revisit that copy.

```powershell
npm.cmd run serve -- 8080 /review/phase-12b/ .review-output/phase-12b/gallery
```

[Local gallery](http://localhost:8080/review/phase-12b/) · [教師審查表](docs/phase-12b-sample-instructor-review.md) · [Results](docs/phase-12b-sample-results.md) · [Blender and Three.js views](docs/evidence/phase-12b/samples/README.md)

## Review the Phase 12A.1 Rainbow Bridge samples

The historical review gallery compares two stonework, two paving and two railing treatments, plus a bridge-to-bank approach. Its isolated C2 Refined comparison substitutes central masonry against the Phase 11C proxy. [Sample workflow](docs/phase-12a-blender-workflow.md) · [Screenshots and checks](docs/evidence/phase-12a/samples/README.md) · [Instructor acceptance](docs/phase-12a-sample-instructor-review.md)

## Review the Phase 12A.2 production Rainbow Bridge

Qingming displays the procedural bridge while the GLB loads and switches to the detailed 42 m model when ready. The proxy also covers asset failures. In Qingming review mode, use **Settings → Rainbow Bridge** to compare the original proxy and three detail levels.

```powershell
npm.cmd run serve -- 8080 /review/phase-12a/ .review-output/phase-12a/production-final/zip/static
```

[C2 Refined bridge review](http://localhost:8080/review/phase-12a/?painting=qingming-riverside&review=1&environment-motion=off) · [Build, Blender and verification archive](docs/phase-12a-production.md) · [Comparison images](docs/evidence/phase-12a/production/README.md) · [Gate 12A.2 acceptance](docs/phase-12a-production-instructor-review.md)

## Local geographic research data

The preserved offline source is `research-data/IGN/RGE_ALTI/original-dem.bil`. Move the local `research-data/` directory with the checkout if you plan to regenerate geographic evidence. Git and the static build exclude it. The website uses the tracked derived profile. With Python on PATH and the preserved raster available, run `python scripts/geography/derive_alpilles.py --check`. After building, `npm.cmd run test:geography` verifies the data, derivation and exclusions. [Source and reproduction](docs/phase-2-geographic-data.md)

## Review the five Phase 4 buildings

With the local server running, open the [architecture inspector](http://localhost:8080/architecture-review.html). Select the church or any of the four houses, choose a façade or detail angle, and switch between neutral and village night lighting. Drag to orbit, scroll to zoom, and use the reset and wireframe controls to check the model. The immersive world loads the same five self-contained GLBs and retains the corresponding proxy if an individual model fails. [Gate 4 review](docs/phase-4-instructor-review.md) · [Integration evidence](docs/phase-4.4-integration-results.md)

## Review the Phase 5 environment

The world starts with the accepted Warm Village lighting and Hybrid C panorama. Compare the three lighting candidates, the Phase 5.4 baseline and the sky study from Settings in the [art review](http://localhost:8080/?review=1&motion=off&environment-motion=off). The [environment inspector](http://localhost:8080/environment-review.html) shows the village lantern, accepted cypress and other landscape assets in neutral or night lighting. Low reduces small-plant density and wind amplitude while retaining the same ground cover, trees, lanterns and obstacles. [Final audio retest](docs/phase-5-instructor-review.md) · [Phase 5 final results](docs/phase-5-final-results.md) · [Accepted Phase 5.4 surfaces](docs/phase-5.4-results.md)

Run `npm.cmd test` for unit tests. For the isolated site above, set `$env:PAINTINGS_BUILD_OUTPUT='.review-output/phase-12a/local-web'` before `npm.cmd run test:geography`, and run `npm.cmd run test:browser -- --root .review-output/phase-12a/local-web` for Starry Night. [Phase 12A.2 regression report](docs/phase-12a-production-performance.md) · [Blender preparation](docs/asset-specifications/qingming-riverside/README.md) · [Lighting and lanterns](docs/phase-5.5-lighting-atmosphere.md) · [Environment motion](docs/phase-5.6-environment-animation.md) · [Audio](docs/phase-5.6-audio.md)

## Digital Electronics practice

Open **Digital Electronics** to select a published assignment or **Synthetic practice demo**. The default manifest is empty. Choose the four-question v1 or five-question v2 demo to try practice without course files. Walk from the original view to reveal the golden arrows. Starry Night also shows its glowing ground circles, with Q01 10 m down the starting road. Qingming shows original cloud and ruyi medallions in gold, turning jade after a correct answer. Four-question units hide both Q05 marks. Approach a marker and press **X**, or select its nearby prompt. Each question accepts one selected answer. Passing all active questions in any order immediately unlocks the published unit's Form in the current dialog. It is also available when reviewing any question and in the assignment menu. Demo completion stays within the world.

**Pure art exploration** hides the learning markers and retains the practice attempt. Question and explanation videos are available from their World practice dialogs. The published JSON contains answers and is suited to practice. The existing Maze Lab Python editor exports the same unit files and manifest. Stage and validate exports separately from the development build. [Student workflow](docs/phase-6-learning-workflow.md) · [Teacher publishing](docs/phase-6-teacher-publishing.md) · [Gate 6 retest](docs/phase-6-instructor-review.md)

[RC2 verification](docs/phase-15-rc2-regression-results.md) used a separate synthetic course site for file-based practice checks. Browser automation requires separate prior authorization. Use `python -X utf8 tools/validate_assignments.py PATH` for read-only checks of an individual file or a manifest and its neighbouring exports. [Public contract](docs/phase-6-assignment-compatibility.md) · [Phase 6 refinement](docs/phase-6-refinement.md)
