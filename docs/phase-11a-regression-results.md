# Phase 11A regression and verification archive

The source base is the verified PR #11 merge `9f5a78597288fb36180e424c4fa4aa974d98d488`. `git fetch origin main` and `git merge --ff-only` updated local main before creating the authorized feature branch. The comparison preserved all shared course validators, manifest, Starry Night assets, player constants, navigation input and Starry Night walking solver. The shared marker display accepts one optional per-world reachability callback. The old Starry Night branch continues to use its original height and obstacle checks. [Walking compatibility](phase-11a-walking-surface-architecture.md)

## Checks performed

| Verification | Result |
| --- | --- |
| Clean installation and static build | `npm.cmd ci --cache .npm-cache --no-audit --no-fund` and the isolated build succeeded. r187 and its notice are included. |
| Unit, geometry and geography | 89 baseline tests, 106 candidate tests, four geographic checks and Python empty-manifest validation passed. The new tests cover the real support solver, repeated stacked ramps, collision and clearance, marker reachability, deck mesh agreement, actor footing and animated boat clearances. |
| Real bridge traversal | Chrome 159.0.8154.58 and Edge 159.0.4402.55 each completed ten route crossings. A four-crossing Chrome follow-up verified held-input clearing from each supported reset region and recorded the final diagnostics images. |
| Phase 10 function regression | Both browsers passed ordinary and review defaults, L2, Water B one pass, Low and unavailable-target fallback and recovery, working boat/crowd options, clearance at bank and entry to the authorized ramp. Chrome also reproduced the historical comparison captures in an isolated directory. |
| Phase 9 multi-world and learning | Each browser passed 11 URL and network cases, eight history scenarios, 16 real BFCache restorations and 20 stress switches. Synthetic v1/v2 practice verified Form gating, fresh attempts on painting and history transitions, and progress preservation on return. |
| Starry Night | The existing browser navigation suite passed in both channels, including the downhill road, both branches and cross streets, Shift and collision, Hybrid C and the native WebGPU and forced WebGL 2 TSL paths. All 28 Starry Night canvas pairs matched pixel-for-pixel against the accepted Phase 10 refinement archive. |
| Static deployment | Chrome and Edge passed root and two nested HTTP mounts, MIME and missing-resource checks, bootstrap demos, and physical synthetic v1/v2 publication in a separate extraction. Qingming requested its own walking modules and the shared assignment directory. Starry Night requested no Qingming world modules. |

The first Edge traversal test attempted to resume walking before the question dialog's queued close handler had restored input. The test now waits for the learning session to clear the current question. Edge completed ten crossings on rerun and Chrome passed the follow-up. The application dialog and focus behavior stayed on the existing path. Tests use synthetic content and loopback HTTP. Actual Form submission and university TLS remain outside this verification. [Commands, receipts and archive audit](evidence/phase-11a/regression-results.json)

## Verification archive

Two clean staging directories produced byte-identical ZIPs via the explicit runtime build and existing deterministic ZIP writer. The local archive is `.review-output/phase-11a/zip/into-the-paintings-phase-11a-verification-web.zip`. It contains 102 runtime entries, 10,908,877 uncompressed bytes and **4,910,426 ZIP bytes**. SHA-256 is `e0b0f307828a683a7ee52c223b72918680c9590c0b951dfab05a473dec8597a1`.

All 36 runtime asset and vendor files match the released v1.0.0 and accepted Phase 10 refinement archives. The existing river source has identical content after Windows newline normalization. Research data, tests, private coursework and backups are outside the runtime inventory. The only assignment entry is the empty manifest. All four protected archive hashes and all 22 original Qingming reference image hashes were rechecked. [Archive verification details](evidence/phase-11a/regression-results.json)
