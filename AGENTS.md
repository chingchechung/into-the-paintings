# AGENTS.md — Into the Paintings

## 1. Mission and current authorization

Repository: `chingchechung/into-the-paintings`  
Project: **Into the Paintings / 走進名畫**  
First world: **The Starry Night — The World of Vincent van Gogh**  
Second world: **Along the River During the Qingming Festival — Qing Court Version / 清明上河圖（清院本）**

Policy baseline: 2026-12-06 (Asia/Taipei)

Read this file and `Plan.md` in full before taking any action. The instructor is the project owner and final reviewer. This is a new independent repository; Engineering City Lab and Engineering Maze Lab are references, not targets for modification.

**CURRENT SCOPE** · **Gate 15 Final · v1.1.0 release preparation** · 2026-12-18 (Asia/Taipei). The instructor merged [PR #29](https://github.com/chingchechung/into-the-paintings/pull/29) at `4055e6b8292a19b7c777759ecf287324e26e4fde` and authorized a release preparation PR on `release/v1.1.0`. Preserve the [12/12 accepted RC2](docs/phase-15-rc2-instructor-review.md) runtime byte for byte. [Package audit](docs/v1.1.0-packaging-audit.md) · [Release notes](docs/v1.1.0-release-notes.md) · [Checklist](docs/release-checklist.md). Stop for instructor review and manual merge. No tag, GitHub Release or deployment in this step.

**Phase 15 RC2 history.** The instructor [accepted all 12 local Chrome checks](docs/phase-15-rc2-instructor-review.md) with zero failures or pending checks. Duration provisionally recorded as 10 minutes. All four outstanding RC1 items and existing teacher export compatibility passed. Keep the Qingming cloud and ruyi markers, existing Q01–Q05 positions and production titles. [PR #29](https://github.com/chingchechung/into-the-paintings/pull/29) has merged. Campus testing, migration and release remain unconfirmed.

**RC1 baseline.** On 2026-12-17 (Asia/Taipei) the instructor accepted [Gate 12C.5B](docs/phase-12c5b-instructor-review.md) **20/20** and adopted the optimizations. Perceived smoothness was similar to PR #27. Art, Fixed LOD0, Water B, long walks, painting switches and the in-house wide six-region diagram were normal. [PR #28](https://github.com/chingchechung/into-the-paintings/pull/28) merged at `c22ffefde6d73bbdc4f6a6cd82cc4c47f5f66d4d`. Freeze this runtime for **v1.1.0 RC1**. Audit [13 and 14](docs/phase-15-requirements-coverage.md) without reimplementation. [Regression](docs/phase-15-regression-results.md) and [packaging](docs/phase-15-rc1-packaging-audit.md) lead to [instructor review](docs/phase-15-rc1-instructor-review.md).

**Gate 12C.5B history.** The instructor accepted [5A](docs/phase-12c5a-instructor-review.md) **20/20**, all 22 plates and the three local edits including both joins. [PR #27](https://github.com/chingchechung/into-the-paintings/pull/27) merged at `cfb29e4d56479130089b6b7d5ebff948327cfd57`. Use the existing wide six-region diagram for development, measurement, instructor review and packaging. Keep its dimensions, position, visibility toggle, locator and Original Painting View unchanged. The image strip and full gallery remain private local research only. [5B verification](docs/phase-12c5b-results.md) passed [manual review](docs/phase-12c5b-instructor-review.md).

**Gate 12C.5A history.** The instructor confirmed [4G](docs/phase-12c4g-instructor-review.md) **20/20**. [PR #26](https://github.com/chingchechung/into-the-paintings/pull/26) merged at `9127b8ffcc134cb4f2e8f4605efc4c4f42bb177a`. All 22 regional reconstructions are accepted. [Full-world review](docs/phase-12c5a-results.md) covers visual integration only. Use archived evidence and browser-free checks. The instructor accepted all 20 checks.

**Gate 12C.4G history.** On 2026-12-17 (Asia/Taipei) the instructor confirmed [R4](docs/phase-12c4f-instructor-review.md) **20/20**, including acceptable operation on both water presets. [PR #25](https://github.com/chingchechung/into-the-paintings/pull/25) merged at `17cc1b31ef8b89241f935be4c7dbcc350a5dfb88`. Plates 01–17 are accepted. [R5](docs/phase-12c4g-results.md) covers 18–22 only. The instructor accepted all 20 checks.

**Gate 12C.4F history.** On 2026-12-16 (Asia/Taipei) the instructor accepted [R3](docs/phase-12c4e-instructor-review.md) **20/20** and the [two mounted trios](docs/phase-12c4e-cavalry.md) **8/8**. [PR #24](https://github.com/chingchechung/into-the-paintings/pull/24) merged at `5300821422594732626a3c727bf4036520ce29a8`. [R4](docs/phase-12c4f-results.md) covers the existing timber crossing and working banks in 15–17. [Gate 12C.4F](docs/phase-12c4f-instructor-review.md) passed 20/20.

**Regional history.** On 2026-12-15 (Asia/Taipei) the instructor confirmed R1 and R2a at 18/18 each and R2b at **19/19 with B adopted**. [PR #23](https://github.com/chingchechung/into-the-paintings/pull/23) merged at `db2a254e2929f446d639b33f996455e05eb7ae82`. [R3](docs/phase-12c4e-results.md) covers the field in 09 and 10–14 up to the eastern street exit. The instructor accepted [Gate 12C.4E](docs/phase-12c4e-instructor-review.md) **20/20** on 2026-12-16 (Asia/Taipei).

**Gate 12C.4B history.** [PR #20](https://github.com/chingchechung/into-the-paintings/pull/20) established the accepted wide locator and comparison atlas. [R1 delivery](docs/phase-12c4b-results.md) covered 01–04 and retained the theater exterior.

**Previous scope — 12C.4A.** [PR #19](https://github.com/chingchechung/into-the-paintings/pull/19) merged at `9ac19d0060719fee8aa8b8a502309f8231012ebb`. On 2026-12-15 (Asia/Taipei) the instructor retained the rural theater exterior and architectural style as the foundation and authorized [Phase 12C.4A](docs/phase-12c4a-results.md). Add the Qingming-only Handscroll Overview and reassess all 22 source images against the existing six regions. The local artwork version, atlas and all screenshots containing exhibition pixels stay in ignored `.review-output/phase-12c4a/`. Ship the original six-region diagram in the verification ZIP. Verify the exact file and rights before any future image substitution. No new models, people, merchandise, terrain or route changes. All expansion and density scenarios remain proposals. Stop for [instructor review](docs/phase-12c4a-instructor-review.md).

**Historical Gate 12C.3A.** The instructor authorized the remaining architecture on 2026-12-14 (Asia/Taipei) after [PR #18](https://github.com/chingchechung/into-the-paintings/pull/18) merged at `2926ed8c1bd02410a4a8b10badbf01a080b71b12`. [Phase 12C.3A](docs/phase-12c3a-results.md) adds 21 ordinary buildings and an independent rural theater to the original 34. Keep all 56 structures at Fixed LOD0 in both qualities. Only the original 34 have alternative assets. Preserve all 12 major landmark policies, actors, routes, 20 cells, coursework, Starry Night and both composition roofs. No prop, crossing or environmental work. Stop for [instructor review](docs/phase-12c3a-instructor-review.md).

**Historical Gate 12C.2.** The instructor accepted **7/7** Fixed LOD0 checks on 2026-12-14 (Asia/Taipei) at `b4837572e62d06cc3139b259fff415bed602c92e` and selected it for all 34 ordinary buildings in both Review and Low. The original Gate 12C.2 **19/19** stands. [Final verification](docs/phase-12c2-final.md) · [PR #18](https://github.com/chingchechung/into-the-paintings/pull/18). Preserve the existing models, cell and frustum culling, shared resources, fallback and the separate policies of all 12 major landmarks. Automatic and fixed LOD1–3 are engineering comparisons only. No cross-fade, merge, release, deployment or Phase 12C.3A.

**Previous refinement.** The instructor accepted Gate 12C.2 **19/19** on 2026-12-14 (Asia/Taipei) at `372362a43e9763827c6f3fbb0f018c2b5bf1bfdd`. The additional report of conspicuous distant proxy swaps during approach requires a focused LOD refinement on [draft PR #18](https://github.com/chingchechung/into-the-paintings/pull/18). The subsequent fixed-detail decision supersedes the proposed switching strategy. Priority for 12C.3A is the remaining 21 buildings and rural theater, with two C2 backdrop roofs reviewed separately. Planning only.

**Previous authorization.** The instructor accepted Gate 12C.1 **15/15** on 2026-12-13 (Asia/Taipei) at `1bfba15d2217910dc2daa90e7ee86caabdfd1646`. [PR #17](https://github.com/chingchechung/into-the-paintings/pull/17) merged at `1ca472f9a4006fb9adc78ecaf7cf05f8e7e2943e`. Phase 12C.2 authorizes the 34 registered hosts, approved H1/S1, both inns, court and dome, blank shop signs, local map sharing, cell batching with individual exceptions and selective instancing. Preserve the production palace, navigation, coursework and Starry Night. Stop at Gate 12C.2.

The instructor explicitly authorized clearing the temporary coursework in this development project's generated `dist/` on 2026-12-08 (Asia/Taipei). Resolve and verify the exact generated path and reject reparse points before removing it. Leave independent backups and research data alone. Use the empty bootstrap manifest in the clean development build and ZIP. Teacher content is placed manually in a separate extracted site.

The instructor's explicit current-turn scope and approvals determine what may be done. Later phase authorization must be specific; do not treat merge, a successful test, or an earlier proposal as permission to advance. Record confirmed decisions and phase changes in `docs/decision-log.md` (and propose any necessary Plan/AGENTS gate updates for review). If instructions conflict, prioritize explicit instructor-approved scope, safety, licensing and preservation of existing work. Pause only the blocked portion and continue safe independent tasks where useful.

## 2. Non-negotiable product direction

Preserve the confirmed requirements R01–R09 in `Plan.md`:

- An immersive walkable 3D interpretation of *The Starry Night* with Digital Electronics education.
- Fixed Original Painting View on the hillside; this is the initial spatial anchor and composition acceptance baseline. The road begins there and descends continuously into the village. Returning to this view must not erase education progress.
- Keep surrounding slopes and hill-to-town views; the village road graph has two main branches and two cross streets. Avoid unnecessary road networks, maze behavior or separate scenes for the hill and town.
- Selected church and roadside houses receive refined Blender modeling; other buildings can be simplified. Preserve geometric and architectural detail rather than treating every house as a box or applying a global coarse oil-paint filter.
- Refined stylized 3D ground, strongly painterly Van Gogh sky. Shared sky is visible from outdoor locations across the world, subject to normal occlusion.
- Floating arrows indicate question locations; do not introduce modern terminals, mandatory NPCs or easels in their place.
- Incorporate authentic geographic/historical information, clearly distinguish artistic interpretations, and avoid unsupported claims of exact 1889 reconstruction.

Do not assume fixed town dimensions, model counts, exact marker points, renderer, sky algorithm, interiors, mobile support, extra roads, flight mode or pure art mode. These are review items or proposed defaults. No multiplayer, AI NPC service, login system, tracking, real-time external geographic API, VR or other large scope additions without explicit approval.

For the second world, use the National Palace Museum Qing Court version dated 1736. The approved direction is a continuous walkable interpretation of the full scroll with Rainbow Bridge as the canonical composition, and Auspicious Clouds and Ruyi motifs for Qingming ground markers. Painting Selection starts a fresh education session on switching or revisiting. Preserve in-world Original Painting View and the identical public assignment contract, plus the released Starry Night camera, routes, assets, controls and six-petal rosette. Gate 11B accepted the six regions and 840.344 m route. Detailed asset dimensions, camera refinements and the current five regional question anchors remain working specifications. Keep the Phase 8.1 collection, crops and annotated images under ignored `research-data/` for local research. [Direct artwork findings](docs/research/qingming-riverside/12-direct-artwork-image-analysis.md)

## 3. Before work and repository discipline

1. Inspect working directory, `git status --short --branch`, current branch, remote names/URLs and base revision. Read any existing relevant project docs. Check remote/branch status with non-destructive commands if network access permits. Do not print credentials or token-bearing URLs; redact sensitive values in reports.
2. Confirm the intended new repository; do not write to `engineering-city-lab`, `ece_hw_webproject` or unrelated projects. Never change the instructor's global Git configuration, existing Git history, or unrelated files.
3. Preserve all instructor edits and untracked files. The initial `Plan.md` and `AGENTS.md` may be placed manually in the checkout; incorporate them on the research branch if appropriate. Do not delete, reset, stash, overwrite or discard user work to get a clean tree. If checkout is empty or has no valid base, report the issue and choose only non-destructive steps authorized by the instructor.
4. Use a dedicated branch from verified `main` for each approved work package, e.g. `research/phase-0-foundations`, `prototype/phase-1-sky`, `feature/phase-2-terrain`. Avoid mixing unrelated changes or multiple phase implementations in one PR. Fixes within the active phase may use the same review branch when the instructor requests it.
5. No direct commit to `main`, force-push, destructive reset/clean, rewriting tags, history migration, branch deletion affecting other work, or auto-merge. No automatic repository creation, visibility changes, license selection, secrets configuration or branch-protection changes. Never modify the Git hash algorithm; the proposed repo uses SHA-1, while future release artifacts use SHA-256 checksums.
6. If the approved workflow permits, commit focused changes, push only the intended branch, and open a draft PR with scope, evidence, limitations, test instructions and review questions. Verify remote results before claiming success. If GitHub authentication, network restrictions or permissions prevent push/PR, retain local changes and report exact blocker, branch/commit and safe manual next step. Never invent PR numbers/URLs.
7. Stop for instructor review at each phase gate. Do not merge, deploy to Apache, upload real coursework, create tags, publish a Release, or change visibility without distinct authorization.

## 4. Phase 0 research operating instructions (completed)

The Phase 0 reports guide Phase 1. For follow-up research, use the same evidence and rights standards below. When work is delegated, assign non-overlapping outputs and have one integrator reconcile evidence. Subagents inherit the active scope, rights, privacy and Git restrictions.

- Prefer primary sources: museums and archives, official geographic products, upstream source/license files and exact repository revisions. Record accessible URL, author, date/period of evidence, access date, specific relevant finding and license. Cite evidence in each report, not just in a final list.
- Distinguish **confirmed fact**, **source claim**, **inference**, **artistic decision**, **proposed implementation** and **unverified**. Modern maps and photos do not demonstrate a specific 1889 arrangement. The painting is not a surveyed map.
- Verify claims about Painting Worlds, Walking Into Van Gogh, Impasto and The World of Van Gogh. Use public demos for visual observations, official public source for implementation details, and pinned commits/tags for code findings. Do not infer license from a GitHub URL or infer code from screenshots. Do not scrape private/proprietary deployed bundles or assets. If a site or repo cannot be inspected, explicitly record that limitation.
- Compare at least the feasible sky approaches and rendering stacks outlined in `Plan.md`, with a recommended next-phase experiment, proposed metrics and clear reasons. Research only: do not implement prototypes or report fabricated FPS. Use conceptual diagrams or pseudocode in docs as needed, not executable application code.
- Check authoritative City/Maze Lab schemas and original validators at the referenced revisions. Preserve exact semantics and record rights. Do not assume the entire reference project is MIT or that all prior files are accessible. Do not contact students or request real answer files.
- Keep research artifacts small and auditable. Source metadata/links are preferred over downloaded maps, images, datasets, source trees, fonts, audio or models. Do not commit external material without verified permission and approval. Record unavailable sources and license ambiguity in `docs/research/SOURCE_REGISTER.md`.
- Complete all required Phase 0 Markdown outputs, decision log and a concrete review checklist. Verify internal links/paths, factual support and consistency with Plan. If evidence is incomplete, label it and propose a bounded experiment or decision for the instructor rather than pretending it was verified.

## 5. Source, asset, and data governance (all phases)

- A painting may be public domain while a particular digital reproduction, photo, 3D derivative, soundtrack, font or site asset has separate terms. Public availability is not a redistribution license. Check intended use (research, adaptation, bundling, redistribution and any attribution/share-alike obligations) separately.
- Preserve provenance for code, maps, DEM, textures, models, references, fonts and audio. Record exact source/commit, author, license/version, terms URL, access date, allowed use, attribution text, local filename/hash if authorized, modifications and dependencies. Do not ship material with unknown/incompatible terms. For mixed geodata/derived databases, investigate applicable ODbL or other obligations and present questions for owner review; no blanket license assertions.
- Prefer original Blender/procedural assets, documented references and rights-cleared textures. Do not copy code/assets from a demo with no established license; do not assume MIT covers all its artwork. No paid asset purchases, external image generation API calls or other billable services without explicit approval.
- Keep required notices in future distribution. Do not select or change the project's own license until the owner authorizes it; do not remove upstream notices. Private development is not a substitute for license compliance.
- Do not commit real course questions/answers, private GUI exports, student info, tokens, credentials, private server configuration or backups. Use synthetic test fixtures and an empty default manifest. Treat logs/screenshots as potentially sensitive. Do not post secrets in PRs, reports, commands or tool outputs. Avoid unnecessary access to unrelated data.
- Keep raw/reference downloads, cache, temporary screenshots, `.blend1` backups and large intermediate assets outside tracked runtime files. Introduce `.gitignore`/asset storage only when relevant to the authorized phase and review large binary strategy before tracking. Preserve editable source and reproducible scripts for approved assets.
- Keep the original IGN DEM and its local records under the ignored `research-data/` directory. Exclude it from Git, the static build and future deployment packages. Use relative project paths for assets, Blender tools and geographic processing. Resolve optional executables through PATH, configuration or an explicit override.

## 6. Engineering guidance

Apply these guardrails only within the instructor-approved phase.

### 6.1 Architecture and dependencies

Use a modular Three.js application with one render/update loop, a world/scene layer, camera/player/input, sky subsystem, asset management, education subsystem and UI kept separate. The education session must not control terrain/physics. Keep world configuration, canonical camera and question ground anchors in single, testable sources of truth. Avoid building a general engine, an unnecessary backend or an overcomplex toolchain.

Choose renderer and exact Three.js version based on approved research/prototype evidence. Pin all versioned dependencies consistently, including addons; use reproducible lockfiles and local shipped dependencies where appropriate. No floating `@dev`, `latest`, or mixed Three.js versions. Do not fetch mandatory runtime assets from unstable public URLs. Final output must be static HTTP(S), nested-directory friendly, and not require development tools on Apache. External course video/Form links are intentional exceptions. Document any runtime external dependencies.

Use metric world scale (proposed Three.js convention Y-up), document axis/coordinate choices and maintain reproducible terrain transformations. Ground/collision and visual meshes must agree sufficiently for walking. Keep movement stable across FPS and focus changes; avoid uncontrolled catch-up time steps. No unnecessary traffic/vehicle modules from City Lab.

### 6.2 Sky and composition

Use the Gate 1 decision of C Hybrid on WebGL 2/GLSL with local Three.js r187. Preserve A as the static fallback, B in the comparison, and the WebGPU/TSL experiment with the actual backend shown. Keep directional, distant sky coordinates, natural occlusion, 360-degree coverage, stable directions and controlled motion. Preserve the provisional 1250 × 1000 frame and responsive desktop view. Phase 1 manual acceptance covers actual interaction smoothness. A quantitative FPS target is still provisional.

Preserve the Gate 3 P3 composition, grounded canonical anchor, 49.5° painting FOV and 62° walking FOV. Keep the 1.5 s transition on first deliberate movement and both returning paths. Confirm building silhouette and placement against the accepted views.

### 6.3 Blender and assets

After explicit model-phase authorization, author the selected hero church and roadside house sample before producing additional buildings. Use original/reference-backed assets with a reproducible Blender pipeline, known units/pivots/orientation, named objects/materials, GLB export and metric validation in Three.js. Document asset count, triangles, textures and provenance. Prioritize near-player detail, stable silhouettes, natural warm windows and appropriate geometry/material efficiency. Reuse selected house models with controlled variations and simplify background structures. Do not model every building individually or create interiors without approval. Validate from multiple accessible sides and retain editable source/generator scripts. Don't silently replace an approved asset with a generated image or billboard.

### 6.4 Education compatibility

Use original City/Maze assignment contract and teacher GUI if approved and verified. Read `Plan.md` Section 7 and inspect exact schemas/source; do not implement from a summary alone. Do not change v1/v2 field semantics, option count, `correctOptions` single-select accepted-set behavior, URL rules, 4/5 question logic, manifest allowlist or loader transactional safety. Do not rebuild the teacher GUI. No actual teaching JSON in the repository. Use relative URLs and synthetic fixtures.

Floating arrows are the spatial representation; they do not introduce collision objects. Proposed Q01–Q05 labels, status, proximity and X interaction require review. Q05 is hidden/inactive in four-question units. Wrong answers allow retry, passing remains recorded, explanation optional, Google Form unlocks only after every required question passes. Explicit safe external links, no watch tracking, no automatic new tabs, no identity/grade collection. Demo must not pretend external links are real. Failed/canceled loads preserve the active session, and Original Painting View/movement must not clear it. Keep UI keyboard-accessible and avoid input leakage when dialogs are open.

## 7. Tests, performance and evidence

Before an authorized code change, establish relevant current repository baselines (if any); after changes, run focused and applicable full regression. New repo initially has no established test baseline: do not copy City Lab test counts as this repo's results. Phase 0 is docs-only; validate report completeness, provenance and consistency, not nonexistent runtime tests.

For implementation phases, include pure logic tests, data/asset consistency tests and browser-level workflows as appropriate. Test real navigation and sky behavior rather than only screenshots. Validate canonical view restoration, downhill road, both branches/cross streets, collision, upward look, sky continuity, and education progress preservation. Add targeted regression for bugs. Avoid weakening tests to make them pass. Record skipped tests, failures and environmental constraints.

Measure performance before/after changes using an agreed repeatable scenario: hardware, GPU/driver, OS, browser version, viewport/DPR, quality preset, cache condition and duration. Report FPS/frame times, resource/draw metrics and package size when actually measured. Do not claim virtual/software GPU results as physical GPU performance, mocked external links as real submission, screenshots as full interaction tests, or generated assets as manually approved. Numerical budgets and target device matrix require instructor review. Do not promise mobile support unless tested and approved.

For every phase report, record commands actually executed, exit status/results, files changed, artifacts and paths, exact commit(s), and limitations. Use UTC or explicit timezone for timestamps. Mark manual/instructor tests as pending until actual feedback. Record review decisions faithfully; never assert human approval without evidence.

## 8. Packaging and release guardrails

For an authorized static verification build or release, create a clean runtime distribution with necessary assets, dependencies, attribution and notices, root `index.html`, relative paths and an empty `assignments/manifest.json` with `schemaVersion: 1` and `units: []`. Exclude source/test fixtures, actual course JSON, development scripts, secrets, caches and unneeded large binaries. Verify file list, nested path loading, correct MIME, missing-file behavior and no critical hidden network dependency. Phase 11C verification uses `.review-output/phase-11c/`, separate from the protected Phase 11B and earlier archives.

Compute SHA-256 on the actual ZIP bytes. For an authorized release, verify `SHA256SUMS.txt`, release notes and uploaded asset metadata agree. The v1.0.0 release and local RC archives are rollback references. The instructor controls merges, tags, release publication, actual school deployment and real course publication.

## 9. Documentation and communication

Default technical documentation and code comments: English; preserve original French names, include Chinese labels as useful. Summarize each phase for the instructor in Traditional Chinese, unless requested otherwise. Use UTF-8. Prefer precise requirements, IDs, small reviewable changes and source citations rather than speculative filler.

At the end of each authorized work package, report:

1. Scope completed and how it meets the active phase; branch, commit and draft PR if actually available.
2. Deliverable paths and concise conclusions; decisions versus alternatives; changes to the decision log.
3. Evidence, tests actually run and results; explicit limitations, blockers and missing access/rights.
4. Instructor review/acceptance checklist and decisions needed. Do not automatically start the next phase.

## 10. Gate 15 Final · v1.1.0

Use `release/v1.1.0` from the verified PR #29 merge. Only version metadata, offline packaging, verification and documentation may change. Keep Three.js r187 and all dependency pins. No browser automation, OS, account, profile or QA settings changes. Keep all private course files, local research and investigation records out of Git and the website.

Use `npm.cmd run package:release` only for a new output directory. The sole runtime source of truth is the original RC2 ZIP at `.review-output/phase-15/rc2/` with SHA-256 `4a3c387dbc8cc31846a88cc7ffbfa37efcbbea6f1299cd8b4149a55d1bddf70b`. Stop on any mismatch. Preserve RC1, RC2, #28 and v1.0.0. Verify the existing `.release-artifacts/v1.1.0/` with `npm.cmd run verify:release`. The inventory stays local.

Only after the instructor confirms the release PR merge and explicitly authorizes publication, verify the reviewed tree on main and check for an existing tag or release. Stop on either conflict. Follow the [publication checklist](docs/release-checklist.md) for the annotated tag, two assets and download verification. School deployment requires separate authorization.

### Archived Phase 15 · v1.1.0 RC2 accepted and frozen

Keep `feature/phase-15-v1.1.0-release-candidate` on [PR #29](https://github.com/chingchechung/into-the-paintings/pull/29). The final candidate is [the accepted revision](https://github.com/chingchechung/into-the-paintings/commit/2417a59e905d8213457639bd10319172edb8ecc3) and its [original ZIP](docs/phase-15-rc2-packaging-audit.md) with SHA-256 `4a3c387dbc8cc31846a88cc7ffbfa37efcbbea6f1299cd8b4149a55d1bddf70b`. Preserve `.review-output/phase-15/rc2/`, RC1, PR #28, v1.0.0, all earlier archives, teacher data, private research and both incident reports. No changes to runtime, art, scenes, performance, education, dependencies, packaging or version. Use read-only checks.

Documentation and review status only. No browser automation, OS, profile or QA changes, lockout reproduction or real submissions. Keep [campus staging and migration](docs/deployment.md) pending separate authorization. Stop after marking the existing PR ready for review. No merge, tag, release or deployment.

### Archived Phase 15 · RC1

Use `feature/phase-15-v1.1.0-release-candidate` and one draft PR. Keep production code, assets, assignment contract, diagram and dependencies frozen at #28. Preserve all rollback archives, teacher data, private research and both incident reports. Use `npm.cmd run package` only for a fresh RC1 directory. Use `-- --repeat` for additional clean pairs. Validate the actual extraction under `.review-output/phase-15/rc1/static/`. Only isolated, ignored siblings may receive synthetic course files. Keep private courses and real Form submissions out of verification.

Use browser-free tests and the existing browser for teacher review. Do not change QA architecture, personal profiles or OS settings. No lockout reproduction or launch retries. Propose purpose, method and exact launch count and await teacher authorization before any automated browser run. Record gaps without auto-accepting Gates 13 or 14. Stop for instructor review. No merge, stable tag, release, deployment or later work.

### Archived Gate 12C.5B

Use `feature/phase-12c5b-full-world-performance-optimization`. Retain the accepted PR #27 verification site and ZIP. Keep new verification evidence in ignored `.review-output/phase-12c5b/`. Preserve 700 people (123 dynamic, 52 semi-static, 525 static), all animations, 20 visibility cells, the entire 840.344 m walk and branches, C2 Refined, market B, 56 Fixed LOD0 placements in both presets, all 12 landmark policies, L2, Water B and A, learning and Starry Night.

Require independent conservative camera decisions. Keep model detail, resolution, mirror fidelity and animation rates. Compare resource evidence with the diagram control. Separate offline counts from live measurements. Preserve both incident reports. Do not change security, profiles or QA architecture, reproduce lockouts or automatically retry browser starts. Before any new browser automation, propose purpose, method and launch count and wait for teacher approval. Stop after one draft PR for manual review. No merge, tag, release, deployment or later phase.

### Archived Gate 12C.5A

Work on `feature/phase-12c5a-full-world-visual-integration`. Keep the [22-plate matrix](docs/phase-12c5a-matrix.md), seven transitions and three [local changes](docs/phase-12c5a-integration.md) together. Preserve 700 people, deer and riders, C2 Refined with market B, 56 Fixed LOD0 placements, all routes, 20 cells, both water presets, locator, teaching and Starry Night. Keep the gallery, studies, private site, logs and ZIP under ignored `.review-output/phase-12c5a/`. Preserve the 4G atlas and both local incident reports.

For this gate, use browser-free unit, geography, asset, HTTP and build checks. Do not run historical browser launchers, retry browser failures, reproduce account lockouts, modify Windows security or personal browser profiles, or redesign QA. Any new automated browser check needs a proposed purpose and method and prior instructor approval. Provide a loopback server for manual use in an existing browser. One draft PR. No merge, release, tag, deployment or 5B implementation.

### Archived Gate 12C.4G

Work on `feature/phase-12c4g-r5-garden-palace-reconstruction` and a single draft PR. Preserve the first 17 plates, 609 people, 20 visibility cells, island route, Q05, terrace and existing art. Limit new ground to the [garden plan](docs/research/qingming-riverside/phase-12c4g-garden.svg). Keep 56 Fixed LOD0 buildings and independent landmark policies. Require both water presets, mounted groups, education, locator, lifecycle and Starry Night regression. Keep all private evidence and the local site in ignored `.review-output/phase-12c4g/`. Compare against PR #25. Stop for instructor review. No merge, tag, release, deployment or Gate 12C.5.

### Archived Gate 12C.4F

Use `feature/phase-12c4f-r4-regional-scene-reconstruction` and one draft PR. Keep all work in 15–17 on [the two banks](docs/research/qingming-riverside/phase-12c4f-waterfront.svg). Preserve the 495 accepted actors, both crossing models, supports, C2 Refined with market B, 56 Fixed LOD0 buildings, 12 independent landmarks, 20 cells, learning and Starry Night. Compare with the intact PR #24 cavalry ZIP. Retain pixel thresholds and earlier evidence. Confine verification sites and the private atlas to ignored `.review-output/phase-12c4f/`. Stop at instructor review. No merge, tag, release, deployment, R5 or whole-world optimization.

### Archived Gate 12C.4E instructions

Use `feature/phase-12c4e-r3-city-regional-scene-reconstruction` and the existing draft PR #24. The current follow-up covers the six riders only. Keep all 495 people, including the 42 static figures in the ranks. Compare the moving trios with the intact accepted R3 archive and isolate new evidence under `.review-output/phase-12c4e/cavalry/`. Limit the two lateral sites to the [R3 drawing](docs/research/qingming-riverside/phase-12c4e-city.svg). Keep the 349 accepted actors and the market B, 56 Fixed LOD0 buildings, 12 independent landmarks, 20 cells, original route, learning and Starry Night. Check both qualities against the intact PR #23 B archive. Retain earlier evidence. Re-run the complete regression on the final candidate with the same Chrome pixel tolerance. Keep private evidence in ignored `.review-output/phase-12c4e/`. Stop before merge, release, tag, deployment or R4/R5 work.

### Archived Gate 12C.4D instructions

Use `feature/phase-12c4d-r2b-rainbow-bridge-market-reconstruction` and one draft PR. Only dress the existing bridge, banks, shopfronts and boats in the market. Preserve 117 dynamic, 27 semi-static and 69 static actors, C2 Refined, the 20 cells, fixed ordinary models, individual landmark policies, navigation, education and Starry Night. Compare fixed density builds in both water modes against PR #22 and retain #20 and #21 controls. No live density selector. Keep all private evidence and builds in ignored `.review-output/phase-12c4d/`. No merge, release, tag, deployment or R3 work.

### Archived Gate 12C.4C instructions

Use `feature/phase-12c4c-r2a-regional-scene-reconstruction` with one draft PR. Only dress the settlement, dock and river in 05–07. Preserve the 117 movers, 48 R1 actors, Fixed LOD0, independent major landmarks, Water B/A, 20 cells, original navigation and learning, Starry Night and earlier archives. Keep private images, comparisons and builds under ignored `.review-output/phase-12c4c/`. Check the three walk builds and both presets separately. Do not merge, publish, deploy, tag or proceed to R2b.

### Archived Gate 12C.4B instructions

Use `feature/phase-12c4b-r1-regional-scene-reconstruction` and one draft PR. Keep regional work in 01–04. Preserve 117 dynamic actors, 20 cells, both architecture policies, the 840.344 m route, coursework and Starry Night. Keep all museum imagery and comparisons private under ignored `.review-output/phase-12c4b/`. Keep the ordinary website independent of them. Preserve PR #20 and older archives. No merge, deployment, release, tags or R2a work without fresh authorization.

### Archived Gate 12C.4A instructions

Use `feature/phase-12c4a-handscroll-overview` from verified main and a single draft PR. Keep the 840.344 m route, 36 supports, 41 seams, 20 cells, 55 ordinary buildings and theater at Fixed LOD0, 12 independent landmark policies and all previously reviewed controls, artwork presentation and education. Compare UI separately from canvas parity. Preserve earlier archives and teacher files. No merge, publication, deployment or further work without a new instruction.

### Archived Gate 12C.3A instructions

Use `feature/phase-12c3a-remaining-architecture` and one draft PR to main. Preserve accepted archives and isolate new outputs in `.review-output/phase-12c3a/`. Check the 55 ordinary placements separately from the individual theater. Keep the far library at 34 entries. Require zero ordinary substitutions or batch rebuilds during post-ready production walks. No merge, deployment, release, tags or work on 12C.3B.

### Archived Gate 12C.2 instructions

[Review checklist](docs/phase-12c2-instructor-review.md) · [Delivery and verification](docs/phase-12c2-results.md). Keep the ordinary GLB/PNG set together. Continue to require embedded maps for all protected landmark files. [LOD transition evidence and costs](docs/phase-12c2-lod-transition-refinement.md). Keep the far binary and its generated index together with their 34 verified source placements. The original gate passed. Fixed LOD0 is the accepted production default. Stop at PR #18 for manual merge.

Use `feature/phase-12c2-modular-architecture-production` with a draft PR to main. Preserve all 36 landmark GLBs, samples, research data, backups and archives. Inventory the live builders before mass authoring. Keep the additional proxy buildings and other phases out of production scope. Validate nested deployment and the empty bootstrap manifest in isolated outputs. No merge, tag, release, deployment or 12C.3 work.
