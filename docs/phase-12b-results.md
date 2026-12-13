# Phase 12B.2 · Major Qingming landmarks

**Gate 12B.2 awaits [instructor review](phase-12b-production-instructor-review.md).** The instructor accepted [all nine sample checks](phase-12b-sample-instructor-review.md) without extra comments on 2026-12-13 (Asia/Taipei) at `8f586aef301b2391a4b0da9d40e4ac92fc4c2886` and explicitly authorized this production pass. [Draft PR #16](https://github.com/chingchechung/into-the-paintings/pull/16) records the production SHA on `feature/phase-12b-major-landmarks`. Its history includes the accepted PR #15 merge `f2af0cb4a1babcbf533d5b9c0787507e4dbd9a24`. See D75–77 in the [decision log](decision-log.md).

| Group | Delivered placements and visual decisions |
| --- | --- |
| [A](phase-12b-production-timber-bridge.md) | Large timber bridge with both braced ends, light decking, chestnut structure, railings and stone footings |
| [B](phase-12b-production-city-gate-and-walls.md) | Gate and tower with three eave lines, fixed open leaves, 19.75 m north and 3.75 m short wall flanks |
| [C](phase-12b-production-garden-landmarks.md) | Vermilion ceremonial gateway with blank panel, single green island pavilion and distinct green/ochre raised outlook |
| [D](phase-12b-production-palace-and-songzhu.md) | Central palace, smaller wing and separate south gate, plus the five-bay grey-tile Songzhu Hall candidate |

The 11 placements have 33 [editable Blender files](../blender/worlds/qingming-riverside/landmarks/) and 33 [GLBs](../assets/worlds/qingming-riverside/landmarks/) with matching `<id>-lodN` names. Total source size is 12,972,193 bytes and total GLB size is 20,935,848 bytes. Their [per-level inventory](asset-specifications/qingming-riverside/asset-inventory.json), [generation and validation](phase-12b-production-validation.md) and [actual browser comparisons](evidence/phase-12b/production/README.md) are available for inspection. All 33 passed r187 and Khronos checks and repeated exports matched. The original production Rainbow Bridge retains its independent loader, M2/P1/R1/A1 design and hashes.

The [LOD policy](phase-12b-production-lod.md) selects all three city pieces at LOD2 from C2. The [asset manager](phase-12b-landmark-asset-manager.md) replaces individual proxies within existing cells. The [texture cache](phase-12b-shared-texture-management.md) shares six decoded maps across 180 model references. Per-placement fallback remains available. The only palace proxy shape refinement is the local rear setback documented in Group D. No new access, route, camera, character or learning changes are included.

## Evidence and limitations

- [Regression results and commands](phase-12b-regression-results.md) include 131 unit and 4 geographic passes, dual-browser traversal, switching, synthetic coursework and 28 unchanged Starry Night pairs. Historical Chrome TSL startup timing remains a separate observation.
- [Endurance](phase-12b-long-session-performance.md) covers the route in both directions, repeated regional movement, learning, resets and subsequent painting changes. [Cumulative performance](phase-12b-production-performance.md) compares nine views including the distant gate and palace. The 180 draw / 300,000 triangle working targets remain under pressure. No artistic detail was removed to meet these provisional targets.
- Verification only, at `.review-output/phase-12b/production/verification/into-the-paintings-phase-12b2-verification-web.zip`. Two builds produced [149 files](evidence/phase-12b/production/runtime-inventory.json), 36,383,598 bytes extracted, 15,142,191 bytes zipped and [SHA-256](evidence/phase-12b/production/SHA256SUMS.txt) `9f601c3b95229c44409b9153d5d3b4b40549842229bc8643266f0d912e7bb29b`. No real coursework is packaged. No merge, tag, deployment, release or version change is part of this review.

## Proposed Phase 12C, subject to separate authorization

Start with a small modular proof for one rural dwelling and one shop frontage, borrowing the candidate hall's natural timber, grey tiles and screen vocabulary. Parameterize bays and roof rhythm, share compatible repeating material maps and instance repeated pieces within each cell. First compare one populated street and a waterfront cluster with these same nine poses. At C2 the measured 217 draws and 309,798 triangles already exceed the working reference. Propose no net additional C2 submissions for distant replacements, with repeated local geometry batched by role, and reject unbounded new map sets. Measure actual GPU, transfer, main/reflection cost and traversal before extending to inns, courtyards, crossings, quays, boats, stalls or props. None of those families is implemented or approved by this PR.
