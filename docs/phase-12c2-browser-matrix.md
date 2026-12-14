# Phase 12C.2 · Historical browser checks

**All 18 checks passed after one targeted retry.** The [browser matrix and command record](evidence/phase-12c2/regression/browser-matrix.json) include the original failure, retry, UTC start times, wall times, exit codes, local log hashes, image differences and the archive identities. The runs used Windows 11 Education, Node 24.14.0, Three.js r187 and Intel UHD Graphics 770 through ANGLE Direct3D 11 (30.0.101.1002).

The [serial runner](../scripts/architecture/ordinary-regression.ps1) uses the [verified build](phase-12c2-regression-results.md) and the accepted Phase 12B.2 comparison site. On 2026-12-13 (Asia/Taipei) both extracted sites matched their respective archives, 262 files for the candidate and 149 for the control. The headless checks used local HTTP, synthetic coursework and intercepted provider tabs. They did not submit a live Form or test a university TLS endpoint.

## Which site each test used

- Root entry, assignment, history, landmark, traversal, bridge and C2 tests used the extracted Phase 12C.2 site. Entry observers registered before navigation. Nested path checks exercised the same relative asset URLs.
- The Phase 9 image harness extracts its SHA-256-checked Phase 12B.2 control and builds a fresh candidate inside each visual run. Both generated candidates matched the packaged file set. Eleven JavaScript files differed only by CRLF versus LF in each run. The Phase 6 fixed-painting check runs separately with the extracted comparison site.
- The Phase 12C.1 compatibility check targets the preserved isolated gallery. It loads its own approved experimental models. The ordinary site stays separate.

The [traversal allowlist](../tests/landmark-paths.mjs) recognizes ordinary GLBs and maps only when the exact registered paths exist under the selected site. All 108 current resource names passed the membership check. The historical control admitted zero of them. This keeps the older landmark counts and cold-entry expectations independent of ordinary buildings.

## Reading the image comparisons

The Phase 9 check compares 14 Starry Night canvas pairs per browser. Each view must have fewer than 0.1% of pixels with any RGB channel difference greater than 8. The separate Phase 6 comparison permits at most 12 pixels above a difference of 2 and a maximum channel difference of 12. The Phase 11C comparison checks the mean RGB difference against 0.1 for ordinary C2 Refined, explicit C2 Refined and the reviewed control. These checks have different metrics. None of the image thresholds changed.

The original Phase 6 workflow exercised native WebGPU and TSL WebGL in fresh contexts with the same 12,000 ms default timeout. Both browsers passed. The [prior Chrome timeout](phase-12c1-regression-results.md) and [historical 508 ms long frame](phase-12b-long-session-performance.md) remain unexplained. The short functional checks are separate from the production performance study.

| Check | Chrome 159.0.8154.58 | Edge 159.0.4402.55 |
|---|---:|---:|
| Phase 6 at 1250 × 1000, changed pixels | 0 | 0 |
| Phase 6 at 1920 × 1080, changed pixels / above 2 / maximum channel delta | 0 / 0 / 0 | 7 / 6 / 11 |
| Phase 9 visual pairs passing | 14/14 | 14/14 |
| Changed pixels summed across all Phase 9 pairs | 115 | 154 |
| Pixels above 8, total / highest in one view | 8 / 2 | 22 / 9 |
| Largest percentage above 8 in one view | 0.00009645% | 0.00043403% |
| URL and network cases | 11 | 11 |
| History scenarios / genuine BFCache restorations | 8 / 16 | 8 / 16 |
| Stress switches | 20 | 20 |

The largest affected fraction appeared at Q01 pending in Chrome and at the second cross street in Edge. The tests cover both four- and five-question units in both paintings, wrong-answer retries, Q05 visibility, Form gating and detached museum links. Original Painting View, Settings, Clean View, mode changes and Fullscreen preserved learning progress. Painting changes started fresh sessions, including during pending assignment loads.

## Movement, world entry and fallback

Both browsers completed the following checks.

- **Entry.** Starry Night loaded its own six models and no Qingming resources. Cold C2 Refined loaded Rainbow Bridge LOD0 plus gate, north and wall LOD2. Three resets added no GLBs. Reload repeated the same four. The engineering controls remained restricted to review mode.
- **Traversal.** Four Rainbow Bridge crossings used both directions and both paces. Seven boundary probes passed. The runtime's cargo envelope calculation retained 0.611 m arch clearance. Six regional crossing checks and six regional returns covered R1, R2a, R2b, R3, R4 and R5.
- **Model lifecycle.** The bridge tests exercised missing, delayed, malformed and interrupted loads. The landmark suite exercised all 11 managed placements, the 33-file cache, missing near and distant assets, malformed content, root and identity mismatches, a bounds error, delayed readiness and a painting switch in flight.
- **C2 Refined.** The largest mean RGB differences from Phase 12B.2 were 0.000026 in Chrome and 0.000081 in Edge, rounded upward. The comparison also exercised movement, motion, Clean View, Low Water A and the original timing checks. After six returns per browser, the readout remained at 217 draw submissions and 309,798 triangles, with 126 geometries and 14 textures.

Chrome also completed the original gallery's two walking and backtracking checks. Four reentries retained the same matrices and colors without extra transfers. A missing file and malformed bytes each affected only the selected sample. A pending switch added no sample requests to the new world. The explicit pagehide test released the sample resources.

## Review-only locator correction

The first entry run stopped in Chrome's review mode after the ordinary entry and reload checks. Playwright found two outputs matching `#qingming-review output`. The selector now matched both the landmark readout and the new building readout. Both the old site and the candidate insert the landmark output directly after its LOD selector. [The entry test](../tests/phase-12b-entry.mjs) now uses `#qingming-landmark-lod + output` for the readiness wait and readback. This change preserves all five modes, the exact expected status text, texture count, pending count and model request checks. The site files and timeouts stayed unchanged.

The first command exited 1 after 17 passes and the entry failure. The targeted rerun exited 0 after the locator correction. Chrome and Edge passed all entry assertions. Edge previously failed to launch inside the Windows sandbox during Phase 12C.1. Both runs here used approved local execution outside that sandbox.

```powershell
& './scripts/architecture/ordinary-regression.ps1'
& './scripts/architecture/ordinary-regression.ps1' -Run regression-retry -Select '^entry$'
```

The local logs remain under `.review-output/phase-12c2/verification/regression` and `regression-retry`. Use a fresh name such as `-Run regression-recheck` to repeat the matrix from the repository root. The runner requires the verified extractions, the 12B.2 archive and the preserved [12C.1 gallery](phase-12c1-instructor-review.md).
