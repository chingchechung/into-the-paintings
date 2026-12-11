# Phase 8 multi-world architecture proposal

Phase 8 authorizes research and planning. The released Starry Night world at `8028a21f16c9c969ad2eb94b15c33175ce3d9b8a` is the compatibility reference. The second world is `qingming-riverside`, with its own Qing Court handscroll interpretation and Rainbow Bridge opening. [Scope and decisions](decision-log.md) · [Component audit](phase-8-component-reuse-audit.md)

This document preserves the Phase 8 design study. Phase 9 implements Architecture A with a walkable Qingming development placeholder. Use the implementation record for the actual module boundaries and the remaining design work. [Phase 9 implementation](phase-9-multiworld-implementation.md)

## Choose one static entry and fresh navigation

| Criterion | A. Shared entry, selected world module, document navigation | B. Distinct painting entries, shared core | C. Same-page world replacement |
| --- | --- | --- | --- |
| Implementation and Starry Night risk | Small bootstrap and a narrow adapter around the accepted startup. Existing paths and subsystem behavior can stay where they are. | An independent second entry insulates the old startup, but common UI and education wiring tend to diverge or require a second consolidation. | Highest risk. Renderer, DOM event listeners, asset fetches, dialogs, audio and navigation all need a complete teardown path. |
| Education reset | Fresh instance per document, with an explicit browser-history restoration guard. | Same fresh-instance benefit and same browser-history caveat. | Reset, cancel and resource disposal must be exhaustive and atomic. |
| Assets, GPU and memory | Lazy world module after selection. Each document owns one renderer and active world. A history-cached document can temporarily retain resources, so test repeated navigation and pause inactive work. | Strong isolation and simpler per-entry import graphs. Browser history may likewise retain the old page. | Can theoretically share renderer/cache, but overlapping async loads, transient residency and leaks need active management. |
| Deployment and URLs | Single `index.html`, query deep links at root or a nested site. Bare URL stays Starry Night. No route rewrite. | Either two HTML paths or extra dispatch wiring to retain the requested query URLs. Nested relative imports and links require two entry checks. | Single static entry and deep links are possible. History ownership and invalid selections need a bespoke client lifecycle. |
| Build and next painting | One shared runtime list plus exact per-world manifests. Adding a world requires a registry entry and its own manifest/tests. | More entry assets/HTML shells to maintain and verify with each painting. | Shared package, but feature additions inherit all teardown and cache contracts. |

Recommend **A**. If extracting the shell into A would require changing the accepted Starry Night render or camera path, keep the old initializer behind a thin adapter first. Revisit B only if the Phase 9 placeholder exposes a concrete regression that a small boundary cannot contain. C is a comparison only. [Source boundary](phase-8-component-reuse-audit.md) · [Regression plan](phase-8-regression-strategy.md)

```mermaid
flowchart TD
    URL[Current index.html plus painting query] --> Registry[Exact allowlist and default]
    Registry -->|starry-night or fallback| SN[Lazy load accepted Starry Night adapter]
    Registry -->|qingming-riverside| QR[Lazy load Qingming definition]
    SN --> Host[One renderer and one active world per document]
    QR --> Host
    Host --> Edu[New learning UI, loader and attempt]
    Edu --> Root[Same relative assignments directory]
    Host --> Select[Painting Selection]
    Select -->|Different world, new document| URL
```

The diagram is a proposal. Keep existing Starry Night paths and module entry points wherever extraction has no demonstrable deployment or reuse benefit. Use an explicit ID-to-loader table with literal import specifiers. The value of `painting` never becomes a filename, import URL, link destination or asset base. The common shell should import only shared settings and lifecycle code before selection. In particular, moving the listener while keeping eager imports of `scene.js`, `terrain.js`, `panorama.js` and `architecture.js` in the new shell would defeat isolation. [Current bootstrap](../src/main.js) · [Current static HTML](../index.html)

### Minimal interface

| Owner | Required input or responsibility |
| --- | --- |
| Registry | Painting ID, localized UI title, canonical artwork/artist metadata, museum link, provenance reference and a lazy factory reference. Artwork text and URLs are reviewed constants. |
| World factory | Supplies scene geometry, lighting, sky/atmosphere, materials, vegetation, static and dynamic assets, render/update hooks as needed, environment/ambience profile, and readiness or a recoverable initialization error. It owns its explicit runtime inventory and review viewpoints. |
| World view and surface | Canonical pose, fixed frame/lens if configured, walking lens and bounds, terrain/road and collision policy, plus world-owned question anchors and marker style. Starry Night keeps its current heightfield and collision rules. |
| Shared host | App shell, keyboard/focus and modal input gating, renderer setup where compatible, common settings initialization, frame tick, selected-world-only dispatch, Original Painting View action, education construction, diagnostics plumbing and error handling. The per-world visibility/motion hooks receive the same lifecycle and reduced-motion state. |
| Learning | Uses the current public assignment contract, one shared manifest, and a fresh nonpersistent attempt for the current document. The world supplies marker data and placement. Assignment data never selects world geometry or identifier. |

Phase 9 needs a world selection boundary, initialization/error contract and proof with a simple placeholder. Treat the richer rendering, audio and surface hooks as interface pressure from later phases. Add each hook when the second implementation actually needs it. A fixed frame becomes world-owned when the second frame is designed. Keep the Starry Night 1250 × 1000 frame, 49.5° opening, 62° Walking View and 1.5 s transition tied to their existing behavior. [Config](../src/world/config.js) · [Camera state machine](../src/camera-view.js)

### URL, reload and settings policy

- Keep `/index.html` and the site directory entry equivalent to Starry Night. Accept exactly `starry-night` and `qingming-riverside`. For empty, unknown or repeated `painting` values, initialize Starry Night deterministically. A review build can log the rejected ID safely if needed, without displaying it as HTML.
- Use same-origin full document links built from the current deployment-relative URL. Keep the entry pathname and origin, including the case of a nested directory ending in `/`. No history rewrite, hash router or SPA server route. Keep assignment/resource resolution relative, including from both explicit selection URLs. The current loader uses `../../assignments/` from its own module URL and accepts a `baseURL`. Keep that loader at its existing depth, or inject one base URL resolved from the site entry if later integration relocates it. Selecting the current painting is a no-op. Normal browser refresh starts a fresh attempt as in v1.0.0. [Assignment loader](../src/education/loader.js)
- A direct legacy Starry Night URL retains `frame`, `motion`, `environment-motion`, `quality` and supported `backend` behavior. `sky`, `view`, `lighting` and `sky-art` remain gated by `review=1`; the public sky stays original Hybrid C. Generate ordinary switch links with only `painting`, leaving diagnostic and experimental flags behind. Within Starry Night, the experimental backend links must carry the explicit painting ID if present. Qingming stays WebGL 2 until its own backend is tested. A renderer link must never silently route into an unsupported world's code.
- The new production action is **Painting Selection** in the existing shell, with a keyboard-accessible list and current-painting indication. Match existing modal focus and close discipline. Preserve Original Painting View, Digital Electronics, Settings, Fullscreen and Clean View. Keep the museum link scoped to the displayed painting. No gallery landing page is required.
- Keep the current default Review/Low, sky/environment choices, reduced-motion preference and opt-in, initially off audio. Reinitializing the new document applies that world's defaults and supported explicit URL overrides. No settings or answering state is written to web storage. Returning to Original Painting View only restores the selected world's camera and clears held movement, while keeping the current attempt and settings.

### History and pending work

A full document navigation tears down ordinary JS state, but a browser may retain the same Document in its back-forward cache. For a restored world document with `pageshow.persisted === true`, keep the app inactive and request one normal reload of the current painting URL. The resulting fresh document has `persisted === false`; its initialization constructs a new attempt. For a document leaving via `pagehide`, gate further world/learning callbacks, suspend frame/audio input and abort outstanding assignment work through the existing cancellation layer plus a document generation guard for remaining async work. Any completion after the generation becomes inactive must be ignored. Use an early lifecycle listener and an inert/hidden old shell so focus, old Forms and markers cannot leak while a reload is pending. Tab focus, `visibilitychange` alone and provider links opening a separate tab preserve in-document practice. Do not attach a blanket `unload` handler, or rely on HTTP cache headers to make the reset correct. This conservative history policy treats a restored painting document as a fresh visit even after same-tab navigation to another site. [HTML history events](https://html.spec.whatwg.org/multipage/nav-history-apis.html#the-pagetransitionevent-interface) · [MDN pageshow](https://developer.mozilla.org/en-US/docs/Web/API/Window/pageshow_event) · [Browser BFCache behavior](https://web.dev/articles/bfcache)

```mermaid
flowchart TD
    Active[Current document, attempt may be active] -->|Original Painting View or art toggle| Active
    Active -->|Select a different painting| Leave[pagehide: gate callbacks, cancel requests, suspend]
    Leave --> Fresh[New document: empty attempt and current world start]
    Fresh -->|Back or Forward| History{pageshow persisted?}
    History -->|No| Fresh
    History -->|Yes| Guard[Old instance stays inert, reload current URL once]
    Guard --> Fresh
```

This isolation is a proposal, with no browser-history or stress measurement in Phase 8. Verify cold navigation and actual BFCache restoration independently. Default Playwright Chromium flags can disable BFCache, so check `pageshow.persisted` and DevTools eligibility rather than counting a normal document load as a restoration. Include repeated switches while manifest and unit are delayed, a completed 4/4 or 5/5 attempt, modal state, and browser Back/Forward. [Browser test plan](phase-8-regression-strategy.md)

## Static build and release

Keep one root HTML and one deployable ZIP. Preserve pinned Three.js `0.187.0`, local import maps, current notices and the single empty bootstrap manifest. Compose a deduplicated explicit runtime inventory from the shared allowlist plus one allowlist per approved world. Include only authorized shipped worlds in the ZIP, while deferring network requests/decoding for inactive worlds at runtime. Build should reject case collisions, missing required world files, unapproved extras, nested sibling dependencies and startup requests for assets of the other world. Keep raw research, `.blend` sources, development dependencies, fixtures and teacher content outside the distribution. The existing package writer can continue deterministic sorting, timestamps and integrity checks once the build emits the reviewed file list. Compare the Starry Night payload and execution paths with the v1.0.0 reference and verify two clean builds at the relevant future release gate. [Build](../scripts/build.mjs) · [ZIP writer](../scripts/package_zip.py) · [Release audit](phase-7-packaging-audit.md)
