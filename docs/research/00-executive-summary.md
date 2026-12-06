# Phase 0 executive research summary

**Review status:** Gate 0, awaiting instructor review. **Evidence date:** 2026-12-06 (Asia/Taipei).

Use an independently authored, walkable hillside and village with one directional painterly sky. Test a hybrid sky against a static authored baseline and a procedural alternative. For the ground, preserve a clear downhill walk and a roofline that reads from the hillside, then use regional architecture and landscape evidence to add street-level detail. Keep the existing assignment contract and teacher-side export workflow as the compatibility targets. [World proposal](07-world-layout-and-implementation-proposal.md)

## Findings and decisions for review

| Area | Evidence and recommendation | Owner decision |
| --- | --- | --- |
| Artwork and viewpoint | MoMA identifies the view as an interpretation informed by Saint-Paul-de-Mausole. The painted village could not be seen from the room. The expanded collection viewer confirms the strong left cypress, low village and distinctive sky hierarchy. Use a 1250 × 1000 composition review with marked anchors and a linked museum reference. | Approve framing and drift criteria as working targets, and decide if any exact reproduction can be used beyond links. [Art and composition](01-artwork-and-composition.md) |
| Geography | Use a light, authored playable terrain model. Test the added value of modern IGN RGE ALTI 5 m for ridge/context calibration. Consider selective 1 m or Copernicus GLO-30 only for the appropriate scale and product type. The cadastre, photo and postcard findings support follow-up item checks. | Choose data-free or data-informed horizon for later terrain research. Approve exact coverage and rights before deriving or tracking any source data. [Geography and history](02-geography-and-history.md) |
| Buildings | The municipal history makes Saint-Martin a useful real reference and explains rebuilding before Van Gogh's stay. Combine a painting-led steeple and a Provençal church envelope. Author one detailed church and one representative house for later sample review. | Approve the composite direction and the boundary for archival images. Confirm the installed Blender version before the asset phase. [Architecture and assets](03-architecture-and-assets.md) |
| Experience and rendering | Painting Worlds offers a clear reference/return affordance. Walking Into Van Gogh demonstrates a layered, immersive opening. Impasto and The World of Van Gogh provide pinned rendering examples with scoped code notices. Proposed Phase 1 uses WebGL 2 and a pinned Three.js candidate for A/B/C, with a small WebGPU/TSL comparison if approved. | Approve experiment scope, reference assets, target browser/physical GPU matrix, metric targets and candidate dependency. Renderer selection follows measurements. [Case comparison](04-reference-projects.md) · [Sky experiment](05-sky-and-rendering.md) |
| Education | Nine authoritative contract files at the specified City/Maze pins match by Git blob ID. Verified key semantics include S01–S12, v1/v2, four/five ordered questions, v2 single-select accepted set, established URL rules and completion gating. Rights evidence does not establish cross-project permission for the Maze-derived files. | Approve the exact later adaptation/reuse boundary and resolve title checking parity and provenance before Phase 6. [Education compatibility](06-education-compatibility.md) |

## Remaining evidence gaps

- Exact local historic parcel sheets, aerial frames and postcard dates, and the chain of rights for any distributed museum reproduction, remain open. Decide whether the production site needs a comparison image before undertaking asset clearance. [Source register](SOURCE_REGISTER.md)
- The deployed source and licenses for Painting Worlds and Walking Into Van Gogh were not established. Live screenshots support appearance observations. No FPS, renderer benchmark or release-device claims were made from them. [Reference projects](04-reference-projects.md)
- The cited City Lab handoff is absent from this checkout. The pinned public contract and validators were verified through GitHub. GUI parity, reference test execution and final rights remain pending. [Education compatibility](06-education-compatibility.md)

## Scope and verification record

The [decision log](../decision-log.md) records scope and decisions. This review package contains this summary, seven topic reports, a source register and the decision log. It contains only Markdown. No runtime, Blender production, shader, dataset, fixture, CI or deployment work was carried out.

| Check performed | Result |
| --- | --- |
| `Get-Content` planning files, `git status --short --branch`, `git branch --show-current`, `git log`, `git remote`, `git rev-parse --show-object-format`, `rg --files` | Confirmed existing `main`, two untracked planning files and tracked README, SHA-1 object IDs, expected private GitHub remote and initial commit `70723ea5b6ce7f820e7c0ddd05752dbcd94cd0f6`. |
| GitHub repository metadata and `git ls-remote --symref origin HEAD refs/heads/main refs/heads/research/phase-0` | Metadata verified private repository and default branch. Initial sandbox network probe exited 128. Authorized network read succeeded. After the planning push, `HEAD` and `main` resolved to `590c9ea776201524522ab0ff24c271766f6ee341` and no remote research branch existed yet. |
| `git add -- AGENTS.md Plan.md`, `git commit --only` for the two paths, `git diff-tree --name-status` and `git diff --quiet HEAD^ HEAD -- README.md` on the baseline | Local sandbox stage initially failed with index permission denied. Authorized staging/commit succeeded. Baseline adds the two requested files and the README check exited 0. Baseline whitespace check flagged supplied Markdown hard breaks and final blank lines, which were preserved. |
| Normal fast-forward planning push and `git switch -c research/phase-0 <verified baseline>` | First main push was rejected by automatic review. The one-time authorization and verified two-file diff were supplied on a renewed request. Push, remote verification and branch creation succeeded. |
| Published product, museum and archive browsing, public GitHub HEAD/trees, pinned text files and connector comparison | Observed public demos in the app browser. Pinned and inspected rendering and education sources by revision. Source-specific HTTP failures, alternate access and rights gaps are recorded in the respective reports and register. No upstream code or content was vendored. |
| Python inline Phase 0 validation | Exit 0. Checked 10 UTF-8 Markdown deliverables against the Phase 0 table, 74 unique source IDs, 67 local links/anchors and 131 distinct external link targets for syntax. All checked paths resolved and the source IDs were accounted for. Source access is documented separately in the register. |

The research commit and review URL are recorded in Git and the review handoff. Instructor acceptance is pending.
