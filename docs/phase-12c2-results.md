# Gate 12C.2 · Modular architecture delivery

2026-12-13 (Asia/Taipei) · `feature/phase-12c2-modular-architecture-production` · **Original gate accepted 19/19**

The instructor accepted Gate 12C.2 **19/19** on 2026-12-14 (Asia/Taipei) at `372362a43e9763827c6f3fbb0f018c2b5bf1bfdd`. The additional report of conspicuous distant proxy swaps during approach requires a focused LOD refinement on [draft PR #18](https://github.com/chingchechung/into-the-paintings/pull/18). Visual acceptance of that correction is pending. Priority for 12C.3A is the remaining 21 buildings and rural theater, with two C2 backdrop roofs reviewed separately. Planning only.

[Transition refinement report](phase-12c2-lod-transition-refinement.md) · [Matched walking sequences](evidence/phase-12c2/refinement/index.html) · [Refinement inventory](evidence/phase-12c2/refinement/verification/runtime-inventory.json)

The focused candidate adds an early 281,556-byte far library, directional prefetch and facade-dependent ranges. The seven Chrome paths recorded zero swaps to or from the original procedural building during motion. C2 submits 218 draws and 309,888 triangles. The historical Low stalls remain open. See the report for remaining detail changes and the increased geometry and transfer costs.

The following preserves the original submission and its measurements.

[教師驗收與啟動指令](phase-12c2-instructor-review.md) · [Local comparison viewer](evidence/phase-12c2/views/index.html) · [Camera and LOD records](evidence/phase-12c2/views/captures.json)

The instructor [accepted 12C.1](phase-12c1-instructor-review.md) 15/15 without additional comments at `1bfba15d2217910dc2daa90e7ee86caabdfd1646`. [PR #17](https://github.com/chingchechung/into-the-paintings/pull/17) merged at `1ca472f9a4006fb9adc78ecaf7cf05f8e7e2943e`. This is the verified branch base. The draft PR identifies the exact submission revision. [Decision D80](decision-log.md) records authorization before production.

## Delivery

| Question | Evidence |
|---|---|
| Which buildings changed? | [34 registered, 21 deferred, two backdrop roofs](phase-12c2-building-inventory.md) |
| What was authored? | [Five rural](phase-12c2-rural-architecture.md) · [Nine riverside](phase-12c2-riverside-architecture.md) · [Sixteen commercial](phase-12c2-commercial-architecture.md) · [Two inns, court and dome](phase-12c2-inns-and-special-buildings.md) |
| Can the sources be reopened? | [102 editable scenes](../blender/worlds/qingming-riverside/ordinary/) · [Blender receipts](evidence/phase-12c2/authoring/source-check.json) · [Delivery assets](../assets/worlds/qingming-riverside/ordinary/) |
| What limits apply? | [Transformed geometry and allowances](phase-12c2-production-validation.md) · [Asset inventory](asset-specifications/qingming-riverside/asset-inventory.json) |
| How are resources shared? | [Local image trial](phase-12c2-local-shared-textures.md) · [Building manager](phase-12c2-building-manager.md) · [Batch, LOD and source accounting](phase-12c2-batching-and-rebuild.md) |
| What did the browsers measure? | [GPU and CPU comparisons](phase-12c2-performance-results.md) · [Long session and navigation](phase-12c2-long-session-performance.md) · [Regression and failures](phase-12c2-regression-results.md) |

Three parallel work packages covered original Blender authoring and historical regressions, transformed validation and matched performance, and continuous navigation. The integrator reconciled live placements, defined resource identities, ran the six-level conversion trial, implemented proxy ownership and production rendering, prepared static artifacts and coordinated browser evidence. Timed GPU comparisons ran serially.

## Review priorities

The reference camera retains 217 draws and 309,798 triangles on cold entry and after returning. Production street batching reduces submission count relative to individual production meshes, with less precise culling. In the two 30-second Review windows per site, street GPU medians rose from 5.99 to 12.18–12.57 ms compared to 12B.2. Riverside medians rose from 6.05–6.06 to 10.45–11.22 ms. The cost of close views should be weighed against the new detail.

Chrome covered 3,419.671 m across 30 walks and accessed all 102 levels in 905.016 seconds. Edge covered 265.551 m in focused navigation. Movement rebuild p95 was 2.8 ms in Chrome and **4.0 ms in Edge**, missing the strict under-4 objective there. A bounded replay found that adding detached slots under the same byte cap did not avoid the three slower Edge events. Subdividing the cell has a draw cost and needs a separate measured comparison.

There were 81 Chrome and two Edge submitted intervals over 250 ms. All 78 identifiable Chrome movement events occurred in Low, and 76 had no concurrent cell rebuild. Long intervals also occurred during settled Low controls on the accepted site. The historical 508 ms observation remains unresolved. The data cannot establish the absence of leaks or guarantee frame rates. Instructor review should include continuous movement on the intended classroom hardware.

## Verification archive

The verification ZIP stays local under `.review-output/phase-12c2/verification/into-the-paintings-phase-12c2-verification-web.zip`. It contains 262 runtime files, 55,717,491 bytes extracted and 18,523,832 bytes compressed. The SHA-256 from both independent builds is `abd5f88460029ea7a1f4fce4fa3e2144ff9324565175b2115ccfed9457a24a22`.

[ZIP file hashes](evidence/phase-12c2/verification/runtime-inventory.json) · [Control comparison](evidence/phase-12c2/verification/comparison.json) · [Checksum](evidence/phase-12c2/verification/SHA256SUMS.txt)

The site contains 144 GLBs across both worlds, of which 102 are new, and 25 PNGs including the six new shared images. Its only coursework file is the empty schema 1 bootstrap manifest. No Blender scene, research crop, comparison viewer, test, private backup or sample asset ships. The older accepted archive and the Phase 12C.1 gallery are preserved. No tag, release or deployment is part of this gate.

## Next scope

Propose a sample-first 12C.3 after separate approval. Ask which of the 21 auxiliary buildings should remain silhouettes or receive a dedicated family. Protect the bridge composition before treating either line of shops. Try one small wooden crossing, one stone crossing and one dock section with the existing support and collision records. Then assess the other quays, market stalls, awnings, crates, baskets, barrels, merchandise and street furniture.

Before modeling the large cargo boat and smaller covered boats, inventory existing animated parts and their parents, pivot axes, waterline contact, rigging, displacement through the motion cycle, and swept clearances beneath both bridges. Verify representative samples at the existing motion limits before considering replacements. No new routes, readable shop names or 12C.3 implementation is included.
