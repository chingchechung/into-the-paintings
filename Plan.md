# Into the Paintings — Project Plan

**Repository:** `chingchechung/into-the-paintings`  
**Project:** Into the Paintings / 走進名畫  
**First world:** The Starry Night — The World of Vincent van Gogh / 星夜 — 走進梵谷的世界  
**Plan baseline:** 2026-12-06 (Asia/Taipei)  
Gates 0–7 are complete. The instructor accepted RC2 `ac5ae841e1d722a710b09a0b01c9298ff5ecd7fc` after university-site testing, and v1.0.0 was published from the PR #8 merge at `8028a21f16c9c969ad2eb94b15c33175ce3d9b8a`. Phase 8 research merged in PR #9 at `836b9baa85b8be370b43c5195ed3ca3e43475c28`. The instructor reviewed the local Phase 8.1 artwork analysis and authorized Phase 9. [v1.0.0 release](https://github.com/chingchechung/into-the-paintings/releases/tag/v1.0.0) · [Decision log](docs/decision-log.md)

**Current checkpoint** · **Gate 15 Final · v1.1.0 release preparation** · 2026-12-18 (Asia/Taipei). The instructor merged [PR #29](https://github.com/chingchechung/into-the-paintings/pull/29) at `4055e6b8292a19b7c777759ecf287324e26e4fde` and authorized a release preparation PR on `release/v1.1.0`. Preserve the [12/12 accepted RC2](docs/phase-15-rc2-instructor-review.md) runtime byte for byte. [Package audit](docs/v1.1.0-packaging-audit.md) · [Release notes](docs/v1.1.0-release-notes.md) · [Checklist](docs/release-checklist.md). Stop for instructor review and manual merge. No tag, GitHub Release or deployment in this step.

**Phase 15 RC2 history.** The instructor [accepted all 12 local Chrome checks](docs/phase-15-rc2-instructor-review.md) with zero failures or pending checks. Duration provisionally recorded as 10 minutes. All four outstanding RC1 items and existing teacher export compatibility passed. Keep the Qingming cloud and ruyi markers, existing Q01–Q05 positions and production titles. [PR #29](https://github.com/chingchechung/into-the-paintings/pull/29) has merged. Campus testing, migration and release remain unconfirmed.

**RC1 baseline.** On 2026-12-17 (Asia/Taipei) the instructor accepted [Gate 12C.5B](docs/phase-12c5b-instructor-review.md) **20/20** and adopted the optimizations. Perceived smoothness was similar to PR #27. Art, Fixed LOD0, Water B, long walks, painting switches and the in-house wide six-region diagram were normal. [PR #28](https://github.com/chingchechung/into-the-paintings/pull/28) merged at `c22ffefde6d73bbdc4f6a6cd82cc4c47f5f66d4d`. Freeze this runtime for **v1.1.0 RC1**. Audit [13 and 14](docs/phase-15-requirements-coverage.md) without reimplementation. [Regression](docs/phase-15-regression-results.md) and [packaging](docs/phase-15-rc1-packaging-audit.md) lead to [instructor review](docs/phase-15-rc1-instructor-review.md).

**Gate 12C.5B history.** The instructor accepted [5A](docs/phase-12c5a-instructor-review.md) **20/20**, all 22 plates and the three local edits including both joins. [PR #27](https://github.com/chingchechung/into-the-paintings/pull/27) merged at `cfb29e4d56479130089b6b7d5ebff948327cfd57`. Use the existing wide six-region diagram for development, measurement, instructor review and packaging. Keep its dimensions, position, visibility toggle, locator and Original Painting View unchanged. The image strip and full gallery remain private local research only. [5B verification](docs/phase-12c5b-results.md) passed [manual review](docs/phase-12c5b-instructor-review.md).

**Gate 12C.5A history.** The instructor confirmed [4G](docs/phase-12c4g-instructor-review.md) **20/20**. [PR #26](https://github.com/chingchechung/into-the-paintings/pull/26) merged at `9127b8ffcc134cb4f2e8f4605efc4c4f42bb177a`. All 22 regional reconstructions are accepted. [Full-world review](docs/phase-12c5a-results.md) covers visual integration only. Use archived evidence and browser-free checks. The instructor accepted all 20 checks.

**Gate 12C.4G history.** On 2026-12-17 (Asia/Taipei) the instructor confirmed [R4](docs/phase-12c4f-instructor-review.md) **20/20**, including acceptable operation on both water presets. [PR #25](https://github.com/chingchechung/into-the-paintings/pull/25) merged at `17cc1b31ef8b89241f935be4c7dbcc350a5dfb88`. Plates 01–17 are accepted. [R5](docs/phase-12c4g-results.md) covers 18–22 only. The instructor accepted all 20 checks.

**Gate 12C.4F history.** On 2026-12-16 (Asia/Taipei) the instructor accepted [R3](docs/phase-12c4e-instructor-review.md) **20/20** and the [two mounted trios](docs/phase-12c4e-cavalry.md) **8/8**. [PR #24](https://github.com/chingchechung/into-the-paintings/pull/24) merged at `5300821422594732626a3c727bf4036520ce29a8`. [R4](docs/phase-12c4f-results.md) covers the existing timber crossing and working banks in 15–17. [Gate 12C.4F](docs/phase-12c4f-instructor-review.md) passed 20/20.

**Regional history.** On 2026-12-15 (Asia/Taipei) the instructor confirmed R1 and R2a at 18/18 each and R2b at **19/19 with B adopted**. [PR #23](https://github.com/chingchechung/into-the-paintings/pull/23) merged at `db2a254e2929f446d639b33f996455e05eb7ae82`. [R3](docs/phase-12c4e-results.md) covers the field in 09 and 10–14 up to the eastern street exit. The instructor accepted [Gate 12C.4E](docs/phase-12c4e-instructor-review.md) **20/20** on 2026-12-16 (Asia/Taipei).

**Gate 12C.4B history.** [PR #20](https://github.com/chingchechung/into-the-paintings/pull/20) established the accepted wide locator and comparison atlas. [R1 delivery](docs/phase-12c4b-results.md) covered 01–04 and retained the theater exterior.

**Gate 12C.4A history.** [PR #19](https://github.com/chingchechung/into-the-paintings/pull/19) merged at `9ac19d0060719fee8aa8b8a502309f8231012ebb`. On 2026-12-15 (Asia/Taipei) the instructor retained the rural theater exterior and architectural style as the foundation and authorized [Phase 12C.4A](docs/phase-12c4a-results.md). Add the Qingming-only Handscroll Overview and reassess all 22 source images against the existing six regions. The local artwork version, atlas and all screenshots containing exhibition pixels stay in ignored `.review-output/phase-12c4a/`. Ship the original six-region diagram in the verification ZIP. Verify the exact file and rights before any future image substitution. No new models, people, merchandise, terrain or route changes. All expansion and density scenarios remain proposals. Stop for [instructor review](docs/phase-12c4a-instructor-review.md).

**Previous checkpoint.** The instructor authorized the remaining architecture on 2026-12-14 (Asia/Taipei) after [PR #18](https://github.com/chingchechung/into-the-paintings/pull/18) merged at `2926ed8c1bd02410a4a8b10badbf01a080b71b12`. [Phase 12C.3A](docs/phase-12c3a-results.md) adds 21 ordinary buildings and an independent rural theater to the original 34. Keep all 56 structures at Fixed LOD0 in both qualities. Only the original 34 have alternative assets. Preserve all 12 major landmark policies, actors, routes, 20 cells, coursework, Starry Night and both composition roofs. No prop, crossing or environmental work. Stop for [instructor review](docs/phase-12c3a-instructor-review.md).

**Historical Gate 12C.2.** The instructor accepted **7/7** Fixed LOD0 checks on 2026-12-14 (Asia/Taipei) at `b4837572e62d06cc3139b259fff415bed602c92e` and selected it for all 34 ordinary buildings in both Review and Low. The original Gate 12C.2 **19/19** stands. [Final verification](docs/phase-12c2-final.md) · [Manual acceptance](docs/phase-12c2-instructor-review.md). Retain Automatic and fixed LOD1–3 for engineering comparison. Preserve the twelve independent landmark policies. No new models or cross-fade. PR #18 awaits manual merge. Phase 12C.3A remains a proposal.

**Prior transition checkpoint.** The instructor accepted Gate 12C.2 **19/19** on 2026-12-14 (Asia/Taipei) at `372362a43e9763827c6f3fbb0f018c2b5bf1bfdd`. The additional report of conspicuous distant proxy swaps during approach requires a focused LOD refinement on [draft PR #18](https://github.com/chingchechung/into-the-paintings/pull/18). The [fixed-detail study](docs/phase-12c2-fixed-lod-study.md) followed this checkpoint. Priority for 12C.3A is the remaining 21 buildings and rural theater, with two C2 backdrop roofs reviewed separately. Planning only.

**Earlier checkpoint.** The instructor accepted Gate 12C.1 **15/15** on 2026-12-13 (Asia/Taipei) at `1bfba15d2217910dc2daa90e7ee86caabdfd1646`. [PR #17](https://github.com/chingchechung/into-the-paintings/pull/17) merged at `1ca472f9a4006fb9adc78ecaf7cf05f8e7e2943e`. Phase 12C.2 authorizes the 34 registered hosts, approved H1/S1, both inns, court and dome, blank shop signs, local map sharing, cell batching with individual exceptions and selective instancing. Preserve the production palace, navigation, coursework and Starry Night. Stop at Gate 12C.2.

---

## 1. Vision and product boundary

Create an immersive, browser-based 3D world inspired by Vincent van Gogh's *The Starry Night* (1889). The user begins on a hillside at a viewpoint resembling the composition of the original painting, walks down a continuous road into a small village, explores detailed buildings and the surrounding terrain, and can look up at the same distinctive Van Gogh-style sky from anywhere outdoors. The world also serves as a gamified learning environment for Digital Electronics (EMI).

This is a **new, independent project**, not a modification, fork requirement, or continuation of Engineering City Lab. Prior projects provide reusable engineering experience and, where authorized, reusable education modules. Preserve those projects and their existing releases.

The defining visual contrast is deliberate:

- **Ground:** refined stylized 3D architecture with believable scale, recognizable construction details, coherent lighting and terrain. Not merely primitive boxes with triangular roofs, and not necessarily photorealistic.
- **Sky:** strongly recognizable Van Gogh-style swirls, expressive brushstrokes, blue tones, yellow stars and moon, with restrained animation.
- **World:** a historically and geographically inspired artistic reconstruction, not a claim to be a literal reconstruction of Saint-Rémy in 1889.
- **Learning:** spatial question markers and an established external JSON/video/Form workflow, without intrusive modern terminals or a maze.

The architecture should allow future paintings as independent worlds, but only *The Starry Night* is in the initial release scope. Do not build a generalized multi-world engine before proving the first world.

## 2. Requirements and decision register

### 2.1 Confirmed by the instructor in the current design discussion

| ID | Requirement |
|---|---|
| R01 | Build a new independent immersive 3D web project, beginning with *The Starry Night*. Include Digital Electronics questions. |
| R02 | Use a fixed **Original Painting View** that returns to a hillside location and camera angle closely resembling the original painting. |
| R03 | The initial hillside road begins at Original Painting View and leads continuously into the village; retain the surrounding hills and the ability to look down at the town and walk into it. |
| R04 | Keep the village road network simple: two main branches and two cross streets. Avoid excessive intersections or maze-like navigation. |
| R05 | Use selected detailed Blender models for the church and houses/buildings along the roads; other houses may be simplified. Three.js and Blender are both appropriate tools. |
| R06 | Use refined 3D architectural styling on the ground and a strongly Van Gogh-inspired sky. Do not obscure detailed buildings with an indiscriminate painterly filter. |
| R07 | The distinctive sky must remain visible from outdoor positions throughout the world, including the hillside and the village, subject to natural occlusion. |
| R08 | Use floating arrows in the air to indicate Digital Electronics question locations. |
| R09 | Research and incorporate authentic geographic and historical information, while allowing the imaginary village of the original artwork to remain an artistic interpretation. |

### 2.2 Proposed engineering baseline (subject to review; not instructor-confirmed in every detail)

- Three.js with native browser rendering; Blender for selected original assets exported as GLB/glTF. Choose WebGL 2 versus WebGPU after a documented compatibility/performance assessment. Prefer simplicity and static deployment; do not mandate the City Lab renderer.
- Pure static website, suitable for Apache HTTPS and nested directory deployment. No required application server, database, user accounts or runtime Blender/Python. Development-only Node/Python/Blender are allowed.
- Pin exact dependency versions, keep lockfiles when a package manager is used, and prefer shipping local runtime dependencies and assets. No floating `@dev`/`latest` imports or CDN-only critical paths.
- Reuse the existing City/Maze Lab assignment contract and teacher GUI if rights and exact source versions are verified. Preserve their v1/v2 semantics; details in Section 7.
- Initial input proposal: desktop keyboard/mouse, WASD and/or arrow keys, walk/run, look up/down, safe return to the original viewpoint. First-person/third-person choice, touch support, flight mode and camera controls are to be reviewed. Flight, multiplayer and VR are not release requirements.
- A clean art-view mode, an original artwork comparison overlay, and optional marker hiding are desirable proposals, not approved features. Do not add a portal/gallery requirement. The main flow starts on the hillside, not in an unrelated room.
- Candidate marker behavior: Q01–Q05, gold for pending and green for passed, gentle vertical bob, proximity prompt and `X` interaction, no physical collider. Exact radius, marker placement, heights and UI are to be decided with prototypes. Never require a modern terminal or NPC to answer.
- Example layout target for testing only: compact walkable town, rather than a full-scale municipality; earlier discussion suggested a 300–400 m town and a broader terrain up to 2 × 2 km. These are **not** fixed dimensions. Prefer measured walking times and visual composition over a large empty map. Earlier estimates of building counts are non-binding; prioritize a small selected hero set.
- Initial repository configuration previously proposed: Private, SHA-1, README, no initial repository-wide license pending rights review. Verify actual state; do not change visibility or hash algorithm. SHA-256 release checksums remain independent of Git hash format.

### 2.3 Open decisions / explicit review gates

1. Which IGN DEM product, map period, coordinate extent and elevation resolution to use for future distant ridge profiles, and how to adapt the independently authored playable landscape.
2. Which source code (if any) to reuse, and which techniques are cleanly independently implementable. No upstream repository is selected yet.
3. Review hardware targets and working FPS, memory and download budgets for the accepted C Hybrid WebGL 2 baseline.
4. Exact ground scale, road width/grade, camera parameters, map/HUD and mobile scope.
5. Exact church reference, detailed model designs, asset palette, material specifics and whether any interiors are needed.
6. Question positions, interaction distance, whether all markers appear concurrently, whether markers are hidden at the initial painting view, and whether an optional pure art mode is included.
7. Final branding, translations, original painting image rights and deployment/release policy.

Record all proposals and approvals in `docs/decision-log.md`. Do not turn an unresolved decision into a permanent requirement without review. Choose only reversible research/prototype defaults as needed and label them.

### 2.4 Approved Gate 0 decisions

- Independently develop the application. Pin Three.js r187 (`0.187.0`) and all used modules to the same locally hosted package. Use WebGL 2 as the common Phase 1 baseline.
- Implement and compare authored texture A, procedural B, and hybrid C. Test a bounded WebGPU/TSL comparison for the leading candidate where practical. C is a candidate and Gate 1 decides the production technique. Numerical targets remain provisional.
- Use independently authored or rights-cleared sky assets. Link to MoMA for the original. Use a 1250 × 1000 controlled composition frame and responsive ordinary desktop viewing, with Chrome and Edge as priorities.
- For later phases, use an independently authored playable landscape with IGN DEM-informed distant ridges. Preserve the painting's church silhouette with historically informed Provençal architectural details. Maintain the City/Maze assignment contract and decide file reuse authorization before Phase 6. Implementation of those later phases requires separate approval.

### 2.5 Approved Gate 1 decisions

- Use C Hybrid as the primary sky and A as the static fallback. Keep B and the C WebGPU/TSL experiment available for comparison. Use the existing WebGL 2/GLSL renderer and pinned local Three.js r187 modules for the primary path.
- Preserve world-direction sky sampling, Original Painting View, desktop Chrome and Edge, fullscreen, Clean View, animation, quality and diagnostics. The instructor accepted the artistic and interaction experience in Phase 1. Performance figures remain provisional and the final composition belongs to Phase 3.
- Build Phase 2 with an authored walkable landscape, one descending road, two village branches, two transverse streets and preliminary 3D proxies. Derive distant profile evidence from bounded and attributed IGN data. Phase 2 work stops at Gate 2.

## 3. Spatial design and historical grounding

### 3.1 Canonical composition

Research the museum artwork and establish a reproducible camera reference: foreground cypress at the left, lower village and its church steeple, distant rolling mountain silhouette and sky-dominant composition with the major swirls, stars and moon. The screenshot should evoke the artwork without simply displaying a billboard or flat painting as the world. Camera position, target/orientation, FOV, aspect ratio, player ground anchor and height must be versioned in a scene configuration once accepted. Use a reference aspect ratio for composition checks, and adapt rather than distort for other screens.

The painting and walkable world may differ in exact geography. Label artistic alterations, and distinguish observations about the original artwork from creative interpretations. Do not claim that the painted church or village is an exact historical building or a literal view from the asylum window.

### 3.2 Conceptual road graph (not a measured map)

```text
                       Distant hills / Alpilles-inspired silhouette

                   left branch          right branch
                        |                    |
                        +---- cross 2 -------+
                        |   church / homes   |
                        +---- cross 1 -------+
                         \                  /
                          \                /
                           village approach
                                  |
                           winding downhill road
                                  |
                   Original Painting View / cypress / start
```

The two branches and two cross streets form a simple navigable loop network. No additional major streets unless approved. Short building entrances and natural footpaths may be proposed but must not accidentally create a maze. Church/hero-house placement, spacing and height should preserve the skyline from the original viewpoint. Terrain and road meshes need continuous surfaces and compatible collision; the user should be able to travel from the hillside into both branches without scene loading, jumps, clipping or mandatory teleportation.

Keep nearby natural hills, trees, and the downhill view accessible; the distant mountains may be visual background where appropriate. Define world boundaries with unobtrusive natural scenery and safe collision rather than allowing the user to fall out of the world. No obligation to simulate a whole geographic region.

### 3.3 Research sources and evidence requirements

Phase 0 must investigate the following as research leads, not pre-approved downloads, licenses or verified historical assertions:

| Topic | Starting points | Required question |
|---|---|---|
| Artwork | MoMA collection page: https://www.moma.org/collection/works/79802 ; museum scholarship and provenance | What is actually depicted, what is observation vs. imagination, and what image file can be redistributed? |
| Related works | Museum records for *The Olive Trees*, *Wheat Field with Cypresses*, and other Saint-Rémy works; Van Gogh letters (https://vangoghletters.org/) | Which contemporary paintings/letters help reconstruct vegetation, color, terrain and unseen directions? |
| Location/history | Saint-Rémy-de-Provence, Saint-Paul-de-Mausole, Alpilles; municipal heritage and archives: https://www.mairie-saintremydeprovence.com/ | Which locations, date ranges, views and architectural characteristics are supported by primary or authoritative sources? |
| Historic maps | IGN Remonter le temps: https://remonterletemps.ign.fr/ ; municipal cadastral archives; https://www.archives13.fr/ | Which 19th-century maps, cadastral records and photos are available, with actual dates, scale, terms and coverage? |
| Modern mapping | https://www.openstreetmap.org/ ; IGN official geographic data portals | Which present-day roads/building footprints/landmarks may be used as context without mislabeling them as 1889? What attribution/share-alike obligations apply? |
| Terrain | IGN elevation products; Copernicus DEM (official product documentation) | What resolution, vertical datum, horizontal CRS, coverage, accuracy, download and license are available? |
| Buildings | Historic photographs, architectural surveys, museum/municipal records, public-domain/appropriately licensed imagery | Which features of 19th-century Provençal houses and churches should guide asset modeling? How does the painted steeple differ from the real town? |
| Landscape | Historical imagery, contemporary paintings, regional landscape records | Which cypress, olive trees, rock formations, fields, dry stone walls and roads are appropriate? |

Create an evidence register, including stable URL, author/authority, publication/date of depicted scene when known, access date, evidence excerpt or precise description, scope, confidence, license/terms, allowed intended use, attribution, and relevant model/scene decisions. A current photo is not proof of a building's appearance in 1889. Record uncertainty rather than filling gaps with invented facts. Do not bulk mirror imagery/maps before rights review; metadata and links suffice initially.

If terrain is imported in a later phase, document source CRS and vertical datum, projected metric/local coordinates, origin and axis conventions, units, clipping, resampling, vertical scaling and all artistic modifications. Keep source and derived data clearly separated. Do not lock a CRS or world extent before research.

## 4. Open-source and technical investigation

### 4.1 Relevant projects to examine

| Project | Candidate relevance | Research lead |
|---|---|---|
| Painting Worlds | Overall feeling, accessible immersive art worlds; one of the instructor's preferred visual references | https://painting3d.rockeymen.xyz/ |
| Walking Into Van Gogh | Overall feeling, exploration of a Van Gogh world; one of the instructor's preferred visual references | https://walkingintovangogh.com/ |
| Impasto | Potential painterly/sky implementation and Three.js reference | https://github.com/mpfluger/impasto |
| The World of Van Gogh | Potential brushstroke/sky implementation and multi-art-world reference | https://github.com/Victor-EU/the-world-of-van-gogh |
| Engineering City Lab | Proven assignment loading, sessions, interactions, release packaging and regression approach | https://github.com/chingchechung/engineering-city-lab |
| Engineering Maze Lab | Teacher GUI and original assignment schemas/validators | https://github.com/chingchechung/ece_hw_webproject |

These URLs came from the design discussion and handoff. Availability, versions, claims, licenses, runtime behavior and asset rights must be checked independently. A demo alone is not permission to copy its code, shaders, images, audio, models or extracted bundles. Do not reverse-engineer or scrape proprietary deployed assets; use explicitly available source and licensed materials. If source is unavailable, record the limitation and use only design observations and independently authored implementations.

For each reference, record actual repository/author, commit or tag where accessible, license and asset exceptions, dependency stack, renderer, world/sky method, controls, public demo observations, strengths, shortcomings relative to R01–R09, reuse boundary, and whether direct reuse is viable. Separate inspected code from author descriptions and visual impressions. Compare adopting a base, reusing small permitted components, and greenfield Three.js development. The instructor's preferred demos are aesthetic references, not necessarily foundations.

### 4.2 Sky alternatives to prototype after Phase 0 approval

| Option | Method | Main tradeoff |
|---|---|---|
| A | High-resolution artistically authored 360-degree texture or cubemap | Predictable visual composition; static by default; seamless and polar mapping needed. |
| B | Procedural shader/flow field and layered brush strokes | Flexible animation; difficult to match the painting; shader/device performance risk. |
| C | Hybrid: authored base plus dynamic shader/brushstroke overlays | Potentially balances fidelity, motion and performance; compositing and seam complexity. |

Phase 1 compared all three options and the instructor selected C at Gate 1. The direction remains world-fixed during translation. Preserve seams, poles, recognizable celestial anchors, subtle motion and normal terrain, building and tree occlusion. Include fixed-time screenshots and runtime evidence at each applicable gate.

### 4.3 Architecture and asset strategy

Proposed separation of responsibilities (paths illustrative; finalize after research):

```text
src/ or js/
  core/          renderer, scene lifecycle, timing, input, player, camera
  worlds/        world configuration, terrain, roads, buildings, vegetation
  sky/           sky renderer, textures/shader parameters, motion
  education/     assignment loader/validator/session, markers, interaction
  ui/            mode/assignment menus, dialogs, progress, view controls
assets/          licensed runtime GLB, textures, sky, audio
assignments/     manifest.json (empty in public/release template)
blender/         approved source .blend and/or reproducible generator scripts
schemas/         verified schemas (if authorized to reuse)
tools/           research/data preparation, build/package/validation tools
tests/           unit, integration and browser tests; synthetic fixtures only
docs/            research, provenance, decisions, architecture, test evidence
```

Use one main update/render loop, independent education state and input/UI focus management. Do not make the world depend on the correctness of a question. Define world data and question anchor IDs independently of course contents. Keep the original painting camera configuration centralized. Avoid unnecessary engine abstractions, dependencies, live APIs, accounts and remote services. Development tooling may be built/bundled if output remains a static site.

## 5. Asset modeling and visual design

### 5.1 Selective Blender modeling

- **Hero assets:** the distinctive church and a small number of selected roadside houses/landmarks. Individually authored models with credible dimensions and details visible from eye level: wall thickness impressions, roof geometry/tiles, eaves, doors, windows, shutters, sills, chimneys and appropriate materials. Prefer external detail; interiors only if separately approved.
- **Reusable roadside assets:** reuse selected house designs and components where useful, with controlled variation (height, orientation, roof/wall colors, shutters and window lighting). Do not require an extensive modular kit prematurely.
- **Background assets:** simple Three.js geometry or simplified reusable meshes with recognizable roof silhouettes and window illumination, primarily to support the distant village composition.
- **Terrain/vegetation:** continuous hills, winding road, foreground cypress, regional trees and fields; use efficient procedural mesh and instancing where appropriate. Preserve mountain silhouettes and the line of sight from the original viewpoint.

On 2026-12-07 the instructor approved `church`, `west-branch-house`, `east-branch-house`, `first-cross-house` and `second-cross-house` as the five detailed replacement candidates. Keep the other 26 houses as simplified Three.js geometry and improve their appearance primarily with reusable materials and textures while keeping polygon counts modest. Candidate surfaces include stone and plaster, terracotta roofs, wood doors and shutters, window and emissive textures, and normal and roughness maps. Keep the material and lighting styles compatible with the detailed Blender models.

After the applicable phase is authorized, propose reference images or drawings with provenance. Validate the church and one representative roadside house before scaling production. Make the church's artistic and historical references explicit.

### 5.2 Modeling workflow

Use Blender Python scripts and/or editable `.blend` files where appropriate, with reproducible output, named objects/materials, consistent metric scale, orientation, origin, transforms, and glTF/GLB export settings. Verify the Three.js coordinate conversion and the model's pivot/base placement. Maintain asset metadata: source/reference, license, author, generator version, bounding box, materials, triangle count, texture sizes, output hash and intended usage. Verify lighting, mesh integrity and appearance from all accessible sides; avoid missing back faces, clipping, floating foundations, z-fighting and uncontrolled geometry duplication.

Use project- or script-relative paths for Blender sources, textures, exports and processing tools so the checkout can move across drives and parent directories. Optional executable or input locations can use PATH, environment variables or explicit arguments.

Use baked/texture details for fine repetition when appropriate and real geometry for important silhouettes and near-view details. Share materials and repeated assets; consider LOD, instancing, frustum culling and texture compression after profiling. Do not use external asset marketplaces, generated image APIs or paid services without permission; record provenance and terms for all generated or imported assets.

### 5.3 Lighting and atmosphere

Keep the ground readable at night with a coherent cool blue ambient environment and warm window/street lighting; avoid daytime brightness, overly dark navigation, excessive bloom, and generic photorealistic stars that compete with the painterly sky. The goal is high-quality stylized 3D ground plus expressive sky, not a full-screen painterly filter. Ambient wind/insects/optional music can be evaluated later, must have clear rights, be user-controllable and respect browser autoplay restrictions. No required audio for learning access.

## 6. Interaction and user experience

### 6.1 Original Painting View

- Default startup: canonical hillside viewpoint, looking toward the village and sky. Provide a clearly visible **Original Painting View** control.
- Starting movement should be continuous from this viewpoint along the downhill path; no forced jump into a separate town scene.
- Returning to the view restores canonical player anchor, camera orientation/height/FOV and safe ground position. Preserve active assignment and passed answers; clear incompatible movement velocity/input state so return is deterministic and safe.
- The fixed view should be repeatable within the agreed aspect ratio. Decide how to handle marker/UI visibility during composition viewing; do not silently disable educational functionality.
- Optional original painting comparison: only a rights-cleared file, credit and dismissible overlay; not a prerequisite for initial camera functionality.

**Phase 3 camera strategy C.** Use one continuous 3D world. Start with a composed 3D Original Painting View that closely resembles *The Starry Night*, then blend smoothly to a distinct Walking View camera on the first deliberate movement input. Start moving immediately and use a provisional camera blend of about 1–2 seconds, subject to visual review. Original Painting View return restores the canonical position, orientation, FOV and painting-view state. Keep the same world, buildings, terrain scale and celestial directions throughout the transition. Phase 3 reviews village proportions, church visibility, cypress placement, camera parameters and composition.

### 6.2 Navigation and accessibility

Desktop browser is the initial proposed target; confirm touch/mobile scope before implementation. Provide intuitive keyboard and mouse controls and an instruction overlay. Implement ground collision, slope handling, building collision and safe world boundaries; allow looking upward without forcing a movement mode. Consider reduced-motion sky option, UI keyboard access, readable contrast and non-color-only question state. If pointer lock is used, release it during dialogs and handle Escape/focus loss without stuck keys. No mandatory flight, teleport map, vehicles, NPCs or multiplayer. A return to Original Painting View is not an answer reset.

Phase 2.1 uses 3.8 m/s for ordinary horizontal travel and 5.7 m/s while either Shift key is held. Normalize diagonal movement at both paces and keep collision substeps at most 0.10 m.

## 7. Digital Electronics learning workflow

### 7.1 Reference contract and reuse boundary

The instructor wants Digital Electronics questions and floating arrows. The proposed compatible baseline is the existing Engineering City/Maze Lab system, not a new LMS or question editor. The supplied reference handoff is `Engineering_City_Lab_v1.0.0_專案交接報告.md` (2026-10-25). It identifies City Lab `v1.0.0` at commit `38b1dfdd73d766ec1d01999216b24dfca2126fad`, and Maze Lab contract reference `70cc35d9ce828bcd5357f16fe85f303aa2d30cd9`. This is historical evidence, not verification of today's `main` or authorization to copy every file. Inspect exact revisions and any later changes; verify reuse rights and seek access if a private source cannot be read. Do not change either source repo. If the handoff is not present in the local checkout, report that fact and use the specified source references only where accessible.

| Contract area | Required compatibility if reusing the established system |
|---|---|
| Manifest | `assignments/manifest.json`, `schemaVersion: 1`, `units` allowlist, entries with `unitId`, `title`, `file`; S01–S12, matching `Sxx.json`, unique IDs. Public template `units: []`. |
| Assignment | Schema v1 or v2, `schemaVersion`, `unitId`, `title`, `googleFormUrl`, `questions`, with 4 or 5 ordered question IDs Q01–Q04/05. |
| Question | `id`, `questionVideoUrl`, `explanationVideoUrl`, `options`; optional `title`, `prompt`, `explanationText`; original validators authoritative. |
| v1 | Exactly 4 options A–D, `correctOption` single answer. |
| v2 | 3 or 4 options, `correctOptions` accepted set; the student still selects **one** option. Any accepted option passes. Not a multi-select quiz. |
| Validation | Preserve original URL and schema rules, exact ordering/semantics, and compatibility tests. Do not invent a replacement validator or relax restrictions. |
| Loader | Relative URLs, validation before committing replacement, safe cancellation/stale requests, no destructive refresh failure. |

Use the authoritative source schema rather than treating this summary as a full schema. Preserve compatible teacher GUI export and independently deployable JSON. Phase 0 investigates feasibility; Phase 6 is the implementation gate. Do not publish real course JSON or mutate the GUI.

### 7.2 Marker and question flow

Proposed marker placement candidates are the hillside/approach and accessible positions along the two branches/cross streets. Do not finalize exact points before the ground layout. Keep Q05 hidden and non-interactive for four-question units. Each marker is an anchored floating arrow, optionally gently bobbing with a readable question ID and status. No modern terminal, mandatory easel or NPC. Marker ground anchor is accessible and does not overlap collision or become reachable through a wall; actual interaction radius and occlusion policy require prototype review.

1. Select and load a valid unit from the manifest (or run a synthetic Demo mode).
2. Approach an available arrow and explicitly interact (proposed `X`, plus accessible/touch control if in scope).
3. Open question UI, show question video link and options; clicking external links is explicit, opens a new tab safely (`noopener noreferrer`), and does not require watch tracking.
4. Wrong answers may be retried immediately. Passing a question updates that marker and session progress; later incorrect attempts do not revoke passed state.
5. Answering correctly exposes the English explanation video and optional text. Viewing it is optional.
6. When 4/4 or 5/5 are passed, expose the unit Google Forms link immediately. No movement challenge or exit required. Synthetic Demo must not expose fabricated real links.
7. Successful confirmed unit replacement or a full reload resets session progress, per prior contract. Failed/canceled replacements, moving, viewing art or returning to the original view must not erase progress. No cross-reload persistence unless separately approved.

Session state is independent of 3D location and render loop. Modal focus must prevent unintended movement/input. Do not collect student identity, answers, analytics or grades, check form submission or force video watch time. Static JSON exposes answers; this is practice, not a secure exam platform. Manifest is a publication allowlist, not access control. Teacher uploads units first and manifest last, with safe replacement/backups; do not automate actual school deployment.

## 8. Development phases and review gates

Each phase is a separate reviewable unit of work on a branch based on verified `main`, after explicit authorization. A phase gate means the instructor reviews evidence and decides whether to approve or request revisions. A PR merge alone does not authorize the next phase. The instructor authorized Phase 7 on `feature/phase-7-release-candidate`.

### Phase 0 — Research and design options (completed)

**Goal:** gather enough reliable geographic, historical, artistic, technical, licensing and compatibility evidence to make informed choices. Do not create the runtime application, Blender models, shader prototypes or final scene assets in this phase.

Workstreams (parallel research subagents if available; coordinate with a single integrator):

- P0-A Artwork and art history: original composition, authentic/imagined features, related works, artist letters, rights-cleared reference options.
- P0-B Geography and historic town: maps, DEM, Saint-Paul-de-Mausole/Alpilles, vegetation, 1889 evidence and limits; compare geographic approaches and data resolution.
- P0-C Architecture: identify plausible church/house references, scale, building details, preliminary hero asset candidates and provenance.
- P0-D Technical references: inspect legally accessible code and demos; compare the projects in Section 4, sky techniques, renderer, controls, performance and integration costs.
- P0-E Education: verify City/Maze handoff/source, actual contracts/tests, reuse/rights and dependency boundaries. No course data downloads or source imports.
- P0-F Integration: reconcile conflicting evidence, propose ground layout and canonical view, options/tradeoffs, phase acceptance metrics and an implementation recommendation. Do not force an upstream choice if evidence is insufficient.

Required committed deliverables (UTF-8 Markdown and optional metadata-only JSON/CSV; no restricted media):

| Path | Content |
|---|---|
| `docs/research/00-executive-summary.md` | Recommendation, evidence strength, major tradeoffs, risks, open decisions and questions for instructor. |
| `docs/research/01-artwork-and-composition.md` | Artwork/source facts, original view analysis, authentic vs. artistic elements, related works, composition acceptance proposals. |
| `docs/research/02-geography-and-history.md` | Historical timeline, actual location, map/DEM candidates, geographic bounds/CRS considerations, terrain and 1889 uncertainty. |
| `docs/research/03-architecture-and-assets.md` | Building reference shortlist, church choice alternatives, hero vs. simplified buildings, material/scale guidance, rights. |
| `docs/research/04-reference-projects.md` | Code/demo/source inspection matrix, version/license, provenance, actual reuse viability and limitations. |
| `docs/research/05-sky-and-rendering.md` | A/B/C sky design comparison, renderer/dependency choices, prototype plan, test viewpoints and proposed budgets. |
| `docs/research/06-education-compatibility.md` | Exact revision evidence, schemas, validator/session behavior, reuse boundaries, marker integration plan, test strategy. |
| `docs/research/07-world-layout-and-implementation-proposal.md` | Proposed layout, road graph, ground scale, camera/asset pipeline, module boundaries and phase-by-phase acceptance criteria; conceptual diagrams allowed. |
| `docs/research/SOURCE_REGISTER.md` | All source URLs, dates, claims, license/terms, attribution, use restrictions, confidence, unavailable sources and proposed assets/data. |
| `docs/decision-log.md` | Confirmed decisions, proposals, blockers and owner approval status. |

Research may use read-only browser/repository inspection, official documentation and small rights-permitted metadata downloads. If direct access is blocked, record the URL, failed action and what cannot be verified. Do not substitute guesses for inspected code. Include exact commit/tag and citations in the research docs. Reports should be actionable, not merely link lists. Use English for project technical docs by default; preserve original French titles and add Chinese terms where useful.

**Gate 0:** instructor reviews the research reports, chooses/approves sky prototype scope, renderer/dependency candidates, geographical approach and rights boundaries. Stop after reporting the branch/PR and review checklist; no Phase 1 until specifically authorized. Phase 0 research need not fabricate performance measurements.

### Phase 1 — Sky technical prototypes (accepted)

Build a single local static comparison site for A/B/C using the decisions in Section 2.4. Use a minimal proxy hillside, downhill path, cypress, village, steeple and distant ridges with a common set of lights and viewpoints. Provide a provisional Original Painting View, animation and quality controls, quiet diagnostics, navigation and the linked museum reference. Compare 360-degree continuity, zenith, occlusion, camera translation, motion, frame timing and initialization on the same scene. Document original assets, tests and actual browser/backends. Reserve production terrain, architecture and education for their respective approvals.

**Gate 1:** approve a sky implementation and renderer, appearance/motion targets and measurable performance budget; unresolved options are documented.

### Phase 2 — Terrain, road graph, simplified town and navigation (accepted)

Create a coherent metric world from approved terrain approach, continuous downhill path, two branches and two cross streets. Add simplified volume proxies for town/landmarks, collision and player/camera controls. Integrate the accepted sky. Validate road slopes, grounding, walking route timing, hill-to-town travel and upward viewing, accessible terrain boundaries and safe reset. Use versioned layouts/config; distinguish visual background and walkable mesh.

Phase 2.1 adds the approved movement paces and preserves the verified IGN source snapshot in local `research-data/`. Verify derivation and Git, build and future deployment exclusions. Record the approved future camera and modeling directions for their applicable phases. [Phase 2.1 results](docs/phase-2.1-results.md)

**Gate 2:** approve layout, walkability, scale, road simplicity, and terrain/sky integration via actual browser traversal. No extensive detailed buildings before this gate.

### Phase 3 — Original Painting View and artistic composition (accepted)

Tune camera, foreground cypress, mountain silhouettes, skyline and sky composition using a reference artwork and approved rights. Apply the approved camera strategy C described in Section 6.1. Preserve future education state via clear interfaces, compare screenshots at reference aspect ratio and other supported layouts, and test starting movement and reset from multiple street/hill points.

**Gate 3:** instructor accepts composition and locks initial camera/major landmark layout. Later composition-altering changes need explicit review.

### Phase 4 — Selected detailed Blender architecture (accepted)

Phase 4.0 verified local Blender execution, metric source files, a portable GLB pipeline and a live r187 load. In Phase 4.1 the instructor passed all eleven manual checks on `church` and `west-branch-house`. Retain those exact models and their approved placement, collision footprints and P3 composition. [Acceptance record](docs/decision-log.md)

Phase 4.2 authors `east-branch-house`, `first-cross-house` and `second-cross-house` at the existing anchors. Phase 4.3 extends and exports the reusable material library. Phase 4.4 integrates and compares all five detailed buildings while retaining the other 26 simplified houses. Continue the existing branch and draft PR.

**Gate 4:** the instructor passed all eleven final checks on the five buildings and merged PR #5. [Acceptance record](docs/decision-log.md)

### Phase 5 — Complete village atmosphere and landscape (accepted with final audio refinement)

Phase 5.1 applies shared architectural materials to the 26 existing simplified houses. Phase 5.2 introduces the principal cypress and reusable regional vegetation. Phase 5.3 arranges vegetation and ornaments along roads and in landscape zones. Phase 5.4's accepted lower crown and increased surface and plant coverage resolved the previous feedback. Phase 5.5 compares lighting, historically inspired lanterns and limited sky refinements. Phase 5.6 introduces subtle ambient motion and opt-in sound. The accepted composition, architecture, ground and walking layout remain the reference. [Teacher review and scope decisions](docs/decision-log.md)

**Gate 5:** the instructor passed all thirteen final checks and all three ambience-only follow-up checks. The accepted world uses L2, original Hybrid C, environmental wind and optional ambience. The instructor merged PR #6. [Gate 5 decision](docs/decision-log.md)

### Phase 6 — Digital Electronics integration (accepted)

After rights/source checks, implement or adapt the verified assignment contract, session, loader, question UI and floating markers. Test using synthetic fixture units v1/v2, four and five questions, correct/incorrect answers, stale/failed replacement, marker visibility, interaction and link gating. Validate actual compatibility with GUI exports privately when instructor supplies them; never commit true data. Decide pure art mode and marker behavior only as authorized.

**Gate 6:** all ten final checks passed, including instructor-provided assignment JSON and actual video and Form link opening. Actual Form submission and production Apache deployment remain separate checks. [Decisions D38–D39](docs/decision-log.md)

**Refinement review:** World practice and Pure art exploration are the two learning modes. Question and explanation video links remain in World practice. Add matching ground circles, move Q01 to a clear location on the existing downhill route and keep the active attempt intact during delayed replacement. Retest the new visual and transactional behavior in the existing draft PR. [Refinement](docs/phase-6-refinement.md)

### Phase 7 — Optimization, regression and release preparation (Gate 7 accepted)

Profile and optimize within agreed budgets, verify dependencies are pinned/local where feasible, test target browsers/real hardware and nested HTTP paths. Produce a clean reproducible static website ZIP and SHA-256 checksum file, preserve an empty manifest and no true course assets. Validate archive contents, licensing and download integrity. Document deployment, teacher content update, rollback and known limitations.

The instructor authorized removal of temporary test coursework from the verified generated development `dist/`. Independent backups remain outside that scope. Use a clean extraction of the candidate in a separate website directory and copy approved units and their manifest manually.

The instructor reported that RC1 at `7817038` displayed correctly after hosting it themselves. RC2 removes the three production sky choices and preset viewpoint dropdown. The toolbar keeps Original Painting View, Digital Electronics with progress, and Settings. Original Hybrid C is the fixed production sky. Historical skies and preset viewpoints remain available in internal review mode. The RC2 archive, matched painting canvas and synthetic practice workflows were verified before instructor acceptance. [RC2 evidence](docs/phase-7-release-candidate.md)

**Gate 7:** the instructor reported that accepted RC2 `ac5ae84` works correctly on the university website and authorized stable release preparation. The stable archive must match RC2 byte for byte. Actual Google Form submission and comprehensive production TLS coverage remain independently unverified. GitHub tagging and publication follow the instructor's merge confirmation. [Decisions D45–D46](docs/decision-log.md)

## 9. Acceptance, tests and performance evidence

Propose numerical budgets during Phase 0 and confirm after Phase 1/2 reference hardware tests. Do not claim a fixed FPS or size target was approved. Candidate measurement guidance: 1080p desktop Chrome/Edge; compare stable frame time, FPS (median and low percentile), draw calls, triangle count, GPU/CPU bottlenecks, memory where measurable, total packaged bytes and cold-load time. Note hardware, GPU/driver, OS, browser build, resolution, DPR, cache, scene, sky mode and test duration. Software/virtual GPU tests are functional evidence only. Aim for smooth navigation rather than arbitrary visual complexity. Mobile is conditional on approved scope.

| Acceptance category | Required evidence before release |
|---|---|
| Composition | Deterministic original-view screenshot, original painting reference and instructor review; viewport/aspect handling. |
| Continuous navigation | Start at hillside; walk down to town; traverse both main branches and both cross streets; safely return; no clipping, falling, stuck controls or unintentional teleport. |
| Sky | 360-degree view from hill, village and outskirts; coherent world-direction stars/swirl, natural occlusion, no obvious seams/parallax, controlled motion. |
| Assets | Church and chosen roadside houses detailed at eye level; simplified buildings remain visually coherent; GLB and asset provenance checks. |
| Education | v1/v2, 4/5 units, optional Q05, single-select accepted set, repeatable wrong answers, passed state retained, explanation and Form gate, safe loader failures, focus and return behavior. |
| Static deployment | Nested directory and root paths, correct MIME, missing files fail cleanly, no required CDN/service except intentional external course links; test without external rendering network access where local assets are expected. |
| Accessibility | Readable UI, no color-only status, keyboard focus, controls help, optional reduced-motion evaluation; supported input platforms explicitly documented. |
| Provenance | Each shipped asset/data/code component has verified redistribution basis and attribution; required license texts retained. |
| Packaging | Clean runtime-only ZIP, empty default manifest, correct relative URLs and archive root, SHA-256 computed on actual final bytes and checked against release notes. |

Tests should include pure logic unit tests, asset/layout consistency checks, browser workflows, synthetic education fixtures and physical instructor review. Establish baselines for this repository rather than copying City Lab's test counts or claiming its tests prove the new world. Save evidence and distinguish real browser/hardware from mocked links, software rendering, static checks and untested claims. No tests are claimed run as of this plan baseline.

## 10. Governance, risks and deliverables

- Use `AGENTS.md` as the operational guardrail. Work through feature/research branches and draft PRs. No direct changes to `main`, automatic merges/releases, remote deployments or visibility/license changes.
- Pin dependency versions and verify lockfiles. A past City Lab handoff identified floating Three.js dependencies as a risk; do not repeat that pattern. Use existing code only after verified rights and compatibility. Never change legacy repositories to make reuse easier.
- Treat public-domain status of the painting separately from a particular digitization, website image or derived asset. Treat code licenses separately from third-party asset/data licenses. Maintain provenance and attribution; block release of unresolved material. Keep research links rather than distributing restricted copies. Consult instructor when licensing is ambiguous; this is engineering documentation, not a legal determination.
- Keep initial repo private until explicit release/visibility approval. Do not add an overarching MIT license before instructor approval and inventory of third-party terms. Existing upstream notices must be preserved where reuse is authorized.
- High risks: artistic sky fidelity, ground/sky lighting integration, unreliable historic mapping, asset rights, steep terrain navigation, GPU/browser portability, excessive model complexity and education contract drift. Phase-specific prototypes and measured gates mitigate these.
- Data/asset pipeline must be reproducible and document generated vs. hand-authored sources. Keep raw data/download caches, credentials, actual assignment data, Blender backups and temporary large assets out of Git unless a specific authorized storage strategy is approved. The verified raw IGN snapshot and its local sidecars are excluded via `/research-data/`. Exclude that directory from static output and any future deployment package.
- Release deliverables (future only): source with licenses, reproducible asset/build scripts, `docs/architecture.md`, controls/teacher publishing/deployment docs, validation evidence, clean `into-the-paintings-vX.Y.Z-web.zip`, `SHA256SUMS.txt`, release notes and rollback instructions. Version naming and actual release require instructor approval.

## 11. v1.0.0 release preparation (completed)

1. Retain RC1 and accepted RC2. Set the project version to `1.0.0` on `feature/phase-7-release-candidate` and preserve the pinned dependencies and accepted runtime files.
2. Compare the stable ZIP and per-file inventory with accepted RC2. Verify the clean build, unit, geography and compatibility suites, and Chrome and Edge smoke tests on the extracted stable package.
3. Update [PR #8](https://github.com/chingchechung/into-the-paintings/pull/8) for manual instructor merge. Wait for the instructor to confirm the merge before tagging and publishing the official GitHub Release.

## 12. Multi-world continuation

The completed Starry Night world is `starry-night`. The authorized second artwork reference is *Along the River During the Qingming Festival — Qing Court Version* / 清明上河圖（清院本）, `qingming-riverside`, dated 1736 in the National Palace Museum collection. The full handscroll becomes one elongated walkable interpretation. Rainbow Bridge and its riverside activity are the canonical local composition. Auspicious Clouds and Ruyi motifs define the Qingming learning marker direction. Share the public assignment directory and contract. A painting switch or revisit starts a new nonpersistent attempt. Returning to Original Painting View inside the current world preserves the attempt. [Phase 8 research](docs/research/qingming-riverside/00-executive-summary.md) · [Decisions D47–D49](docs/decision-log.md)

| Phase | Scope and corresponding gate |
| --- | --- |
| **8 — Research and architecture (merged)** | Artwork and rights, complete scroll, spatial and asset plans, architecture alternatives, education and marker design, rendering and performance risk, neutral Starry Night baseline. The Phase 8.1 local direct analysis was completed and reviewed. |
| **9 — Minimal multi-world infrastructure (accepted and merged)** | The instructor accepted the default entry, Painting Selection, both worlds' walking and original views, Starry Night appearance and education, the Qingming demo, learning isolation across switches and history, in-world progress preservation and shared controls. The same entry, world and education boundaries carry forward. |
| **10 — Core visual prototypes (accepted and merged)** | The instructor selected L2 / Water B after the initial L1 / Water A proposal. Low and unavailable-target conditions use Water A. Retain C2 / 50° / Medium 40 Batched / 6 s as working defaults. [Prototype results](docs/phase-10-results.md) |
| **11 — Continuous Handscroll World and Multi-level Walking Surfaces (accepted and merged)** | Gates 11A and 11B accepted the support model, six-region layout and main route. Gate 11C selected C2 Refined and accepted local refinements, performance evidence and Blender specifications. PR #14 verified ordinary entry and merged. |
| **12 — Hero assets and architectural production (12C.2 accepted, Fixed LOD0 selected)** | 12A.1 accepted M2 stonework, P1 paving, R1 timber rails and the A1 approach. 12A.2 implements the complete clearance-preserving Rainbow Bridge. 12B.1 compares major landmarks, including the large wooden bridge, city gate, wall and garden structures. 12C proposes approved modular architecture, supports, boats, stalls and props. |
| **13 — Environment and dynamic objects** | Secondary buildings, vegetation, street props, shared painting-specific materials, decorative pedestrians/vendors/boatmen/boats/animals and carts, fabric/wind, daylight/atmosphere and optional ambience. Gate 13 checks density, route clearance and measured budgets. |
| **14 — Education integration** | Q01–Q05, Qingming motif, daylight readability, bridge interaction, v1/v2 parity and Form gating, painting reset. Gate 14 reviews accessibility and both worlds' student flows. |
| **15 — Regression, performance and release** | Both worlds passed the [RC2 local Chrome checks](docs/phase-15-rc2-instructor-review.md). Gate 15 Final prepares v1.1.0 for manual PR review. Publication and campus deployment have separate authorizations. |

The reviewed artwork set supports gradual transitions across the six regions. Retain the short crossing before the city gate, smaller crossings near the large wooden bridge, and the red-column gateway, quay and long wall at Jinming Pool. Include domed and round-window variants in building studies. The accepted development layout uses a route of 840.344 m. The 620 m and 1,100 m figures are historical travel-time estimates. The local exhibition images and derivatives are research-only and excluded from Git and runtime packaging. [Direct image analysis](docs/research/qingming-riverside/12-direct-artwork-image-analysis.md) · [Accepted layout](docs/phase-11b-handscroll-world-layout.md)

### Proposed Phase 11 — Continuous Handscroll World and Multi-level Walking Surfaces

| Work package | Proposed implementation and review |
| --- | --- |
| **11A — Layered walking surfaces and Rainbow Bridge traversal (accepted)** | The prototype connects banks, quays, docks, approach ramps and bridge deck. Automated tests verified both bridge directions, continuous height, rail/stall/river collision, support-aware markers and canonical reset. A separate stacked fixture exercises overlapping levels and overhead clearance because the existing arch spans open water. [Gate 11A acceptance and checklist](docs/phase-11a-instructor-review.md) |
| **11B — Complete six-region greybox layout (accepted and merged)** | The instructor accepted all 14 checks and the 840.344 m route through the six regions, including optional paths, both bridges, all minor crossings, city gate, island and garden. [Gate 11B results](docs/phase-11b-instructor-review.md#教師驗收紀錄) |
| **11C — Spatial refinement, frame pacing and Blender asset preparation (accepted and merged)** | Keep the accepted regional scale and support topology. The instructor accepted the local scenery, timing evidence and the 20-class asset baseline, and selected C2 Refined with its porter phase and backdrop for the ordinary entry. [Gate 11C record](docs/phase-11c-instructor-review.md#教師驗收紀錄) |

### Phase 12A — Rainbow Bridge

- **12A.1 samples accepted.** Compared masonry and intrados M1/M2, deck paving P1/P2, rails R1/R2 and one bank approach in a separate stage with matched C2 Refined central stonework substitutions. [Results](docs/phase-12a-sample-results.md) · [Instructor acceptance](docs/phase-12a-sample-instructor-review.md)
- **12A.2 accepted.** The project built the continuous 42 m bridge from M2 / P1 / R1 / A1 with refined stone and timber, fitted both approaches, batched the material roles and integrated three LODs with a procedural fallback. Both browsers were benchmarked and the walking, market and boat passage envelopes checked. [Asset brief](docs/asset-specifications/qingming-riverside/README.md)

### Phase 12B — Major landmarks

Phase 12B.1 establishes common roof, timber, stone and painted details through four groups of representative samples. Verify the ordinary build against the accepted 113-file ZIP and keep the review isolated. Gate 12B.1 passed. Phase 12B.2 completes eleven placements with three LODs, asynchronous loading, texture sharing, fallback, full-route tests and an isolated verification ZIP. Gate 12B.2 passed 16/16. [Samples](docs/phase-12b-sample-results.md) · [Instructor feedback](docs/phase-12b-production-instructor-review.md)

Phase 12C.1 isolates ten hosts at three levels from the ordinary site. Assess GPU cost, both families, the two populated clusters, cell ownership and the movement budget. [Results](docs/phase-12c1-results.md) · [教師審查與啟動指令](docs/phase-12c1-instructor-review.md)

Phase 12C.2 delivers the 34 registered ordinary hosts, resource and placement checks, full-route regression and long sessions for [teacher review](docs/phase-12c2-instructor-review.md). [Engineering evidence](docs/phase-12c2-results.md). [LOD transition evidence and costs](docs/phase-12c2-lod-transition-refinement.md). The next proposed 12C.3A review prioritizes 21 remaining buildings and the rural theater. Assess the two composition roofs separately. Small crossings, waterfront infrastructure, boats, stalls and street props remain outside this work. [Scope and open decisions](docs/phase-12c1-modular-architecture-strategy.md)

### Gate 12C.4A · Handscroll and coverage review

Review the normal-entry diagram and the isolated local thumbnail, right-to-left movement, position at crossings and side paths, Settings, Clean View, Fullscreen, return, switching and unchanged canvas. Inspect the 22-image [matrix](docs/phase-12c4a-artwork-coverage.md) and local atlas. Decide on the [site options](docs/phase-12c4a-spatial-expansion-options.md), [crowd trials](docs/phase-12c4a-population-strategy.md) and [object families](docs/phase-12c4a-prop-library-plan.md) separately. No scenario, asset count, historical site attribution or performance target is approved by this review request.

### Gate 12C.4B · Regional Scene Reconstruction

The instructor accepted 12C.4A 14/14. Evaluate regional sequences at walking height, integrating representative buildings, paths and open space, daily objects, the activities and distribution of people and correspondence to the actual scroll. Add reusable assets as each scene calls for them.

| Order | Source tiles | Subject | Authorization |
| --- | --- | --- | --- |
| R1 | 01–04 | Fields, lane, village and theater | [Accepted 18/18](docs/phase-12c4b-instructor-review.md) |
| R2a | 05–07 | Riverbank, landing and workshops | [Accepted 18/18](docs/phase-12c4c-instructor-review.md) |
| R2b | 08–09 | Rainbow Bridge and markets | [Accepted 19/19 · B](docs/phase-12c4d-instructor-review.md) |
| R3 | 09 seam and 10–14 | Parade ground, gate streets and large residences | [Accepted 20/20 · riders 8/8](docs/phase-12c4e-instructor-review.md) |
| R4 | 15–17 | Large timber bridge and working waterfront | [Accepted 20/20](docs/phase-12c4f-instructor-review.md) |
| R5 | 18–22 | Deer park and palace gardens | [Review pending](docs/phase-12c4g-instructor-review.md) |

The order is a work plan. Existing cross-tile evidence, including the parade ground near the seam of 09 and 10, stays in the historical matrix. Preserve established architecture, ground, navigation, learning and the first world. Check sightlines alongside costs on both quality settings. Stop after each regional review.

### Gate 15 Final · v1.1.0 release preparation

1. Update only the package versions, packaging tools, offline checks and release documentation. Keep all runtime files and dependency versions as accepted at `2417a59e905d8213457639bd10319172edb8ecc3`.
2. Verify the isolated build, 322 member hashes, empty manifest, notices, root and nested HTTP, assignment compatibility and identical 20,188,213-byte archive. The [audit](docs/v1.1.0-packaging-audit.md) records the exact checks and scope.
3. Open one draft PR for manual review. After instructor confirmation of the merge and explicit publication authorization, follow the [checklist](docs/release-checklist.md) to verify main, create a new annotated tag, publish the two assets and compare the downloads. Keep [school migration](docs/deployment.md) separate.

### Archived Phase 15 · v1.1.0 final candidate (RC2 accepted)

1. [RC1](docs/phase-15-rc1-instructor-review.md) recorded 16/20 on Chrome. Its items 11, 15, 16 and 19 passed in [RC2](docs/phase-15-rc2-instructor-review.md), including file-based S01/S02, question dialogs, Form gating and roaming with repeated painting switches.
2. Freeze revision `2417a59e905d8213457639bd10319172edb8ecc3` and the [audited package](docs/phase-15-rc2-packaging-audit.md). Preserve the reviewed files and prior rollback versions. No runtime or packaging changes.
3. Submitted the [release notes draft](docs/v1.1.0-release-notes-draft.md), [campus test and migration plan](docs/deployment.md) and [checklist](docs/release-checklist.md) on [PR #29](https://github.com/chingchechung/into-the-paintings/pull/29). The instructor merged that PR at `4055e6b8292a19b7c777759ecf287324e26e4fde`.

### Archived Phase 15 · v1.1.0 RC2 preparation

1. Keep RC1 at `269ae4820a976787abd86d9df93166bdbac515d1` as the frozen control. Carry Chrome items 11, 15, 16 and 19 forward without repeating all 22 plates.
2. Apply the [original design](docs/research/qingming-riverside/09-education-and-marker-design.md) to the current five handscroll supports. Fit the quay, rural road edge and high terrace. Keep the existing progression, display rules, world geometry and Starry Night rosettes. Use bilingual Qing Court titles.
3. Check the pinned runtime delta, independent ZIP builds, root and nested extraction, and a separate synthetic S01/S02 site. Use no automated browser launches. Wait at [PR #29](https://github.com/chingchechung/into-the-paintings/pull/29) for instructor review before any release action.

### Archived Phase 15 · v1.1.0 RC1

Retain the original 13–15 requirements above. The [coverage matrix](docs/phase-15-requirements-coverage.md) separates delivered work, historical acceptance and unresolved decisions on the Qingming ground motif, positions and prototype wording. Freeze art, performance, learning and navigation. Verify both worlds offline using the diagram, real HTTP and isolated synthetic files. Check two independent packages against #28. Protect v1.0.0 and all older artifacts. Use the [school migration and rollback guide](docs/deployment.md) only after separate deployment approval. Hold one draft PR for [manual review](docs/phase-15-rc1-instructor-review.md). No browser automation without prior approval of purpose, method and launch count. No release or deployment.

### Gate 12C.5B · Performance and resources (accepted 20/20)

Use the unchanged PR #27 diagram build as control. Check the [candidate decisions](docs/phase-12c5b-resource-optimization.md) against [matched evidence](docs/phase-12c5b-performance.md). Preserve the full walk, seven transitions, 20 cells, fixed ordinary detail, independent landmarks, reflection quality, 700 people and all motion. Limit adoption to proven invisible work or identical storage and update results. New browser automation requires a purpose, method, launch count and prior instructor agreement. The instructor accepted this gate and the optimization work.

### Gate 12C.5A · Full-world visual integration (accepted 20/20)

Compare all [22 plates](docs/phase-12c5a-matrix.md) and [seven transitions](docs/phase-12c5a-integration.md) against the accepted regional evidence. Three P1 changes cover the field beds and the road edges near the port and the timber crossing. Keep 700 people (123 dynamic, 52 semi-static, 525 static), the 840.344 m route, the branch paths, C2 Refined, market B, Fixed LOD0 and both water modes. Keep the full gallery local. No new browser automation without explicit approval of purpose and method. The [candidate list](docs/phase-12c5b-optimization-candidates.md) informed the separate 5B authorization.

### Gate 12C.4G · Gardens and palace courts (accepted 20/20)

Keep the 840.344 m promenade, the island and terrace walks, the 609 figures and all accepted architecture. Follow [the five plates](docs/phase-12c4g-artwork.md) from the last transfer through deer and paired pavilions to the two courts, then return to the eastern outlook. Add a west spur and a court behind the pond within [the mapped bounds](docs/research/qingming-riverside/phase-12c4g-garden.svg). Verify both water modes against PR #25. Keep all 22 comparisons local. The instructor accepted all 20 checks before 5A.

### Gate 12C.4F · Timber bridge and work along the two banks

Keep the 840.344 m route and the 495 people from PR #24. Use the [15–17 study](docs/phase-12c4f-artwork.md) to connect a gable display and open gathering to the loaded crossing, round opening, passenger shelter, dining tables and boat landing. Keep the existing dry footprint, bridge and approach widths. Compare [costs](docs/phase-12c4f-performance.md) with PR #24. Maintain the private 22-plate atlas. Stop for [review](docs/phase-12c4f-instructor-review.md) before work on 18–22 or whole-world optimization.

### Gate 12C.4E · Two side paths and the gate street (accepted 20/20)

The instructor requested a short return circuit for the six mounted figures. Preserve the 42 stationary ranks, central walking space and total of 495 people. Verify clearance through both turns and compare both presets with the accepted static field. The instructor accepted the supplemental motion 8/8.

Keep the original 840.344 m route and the accepted market B. On 09–14, lead the walker into an open field past the ordered files, across the short bridge and through the vault into the commercial streets. Connect the existing residential lane to the formal entrance, inner court and pool walk. Both branches are within the 4A study areas. [Drawing](docs/research/qingming-riverside/phase-12c4e-city.svg) · [Costs](docs/phase-12c4e-performance.md) · [Manual review](docs/phase-12c4e-instructor-review.md). No work east of R3.

### Gate 12C.4D · Rainbow Bridge markets (accepted 19/19 with B)

Read the uphill counters and the opposite bank from the unchanged C2 camera. Follow the flower cart, the paired box loads and bridge displays to the onlookers and the shaded service area. Judge the two fixed [density builds](docs/phase-12c4d-density.md) from both directions and compare the [costs](docs/phase-12c4d-performance.md) on long walks. Keep image 09’s drill ground, training and gate-facing work outside R2b. Replace only 08 and 09 in the local atlas. Stop for [instructor review](docs/phase-12c4d-instructor-review.md).

### Gate 12C.4C · Riverside passage (accepted 18/18)

Start on the quiet shoulder and look for dry storage and people moving tied loads. Follow the transfer from cart to landing and sail, then the sheltered raft opposite the tow line and finally the two-masted mooring beside the shops. Keep the 5 m lane and both approaches intact. Use the existing banks without expanding the river. Check the handoff at each end at both walking speeds and verify that activity is legible from the ground. Compare both water modes to PR #21 and PR #20. Keep 01–04 and 08–22 in the atlas. Only the instructor may approve this [walk](docs/phase-12c4c-instructor-review.md) and authorize further work.
