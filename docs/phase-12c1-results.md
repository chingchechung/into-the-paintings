# Gate 12C.1 · Engineering handoff

2026-12-13 (Asia/Taipei) · `feature/phase-12c1-modular-architecture` · **Accepted 15/15 on 2026-12-13 (Asia/Taipei)**

The instructor accepted Gate 12C.1 **15/15** on 2026-12-13 (Asia/Taipei) at `1bfba15d2217910dc2daa90e7ee86caabdfd1646`. [PR #17](https://github.com/chingchechung/into-the-paintings/pull/17) merged at `1ca472f9a4006fb9adc78ecaf7cf05f8e7e2943e`. Phase 12C.2 authorizes the 34 registered hosts, approved H1/S1, both inns, court and dome, blank shop signs, local map sharing, cell batching with individual exceptions and selective instancing. Preserve the production palace, navigation, coursework and Starry Night. Stop at Gate 12C.2.

The following is the historical submission.

The instructor accepted [Gate 12B.2](phase-12b-production-instructor-review.md) 16/16 without additional comments at `a8949147b5690fbfe70ee7ded6fef47e6e1f6046`. [PR #16](https://github.com/chingchechung/into-the-paintings/pull/16) merged at `400b0586a9edeaba29dfe5283d68b83770dcfb22`. That verified main revision is the base of the experiment. The [decision log](decision-log.md) records the authorization and the engineering recommendation separately. The draft PR identifies the exact implementation commit.

[教師審查與本機操作](phase-12c1-instructor-review.md) · [Captured views](evidence/phase-12c1/gallery/README.md) · [Costs](phase-12c1-performance-results.md) · [Production proposal](phase-12c1-modular-architecture-strategy.md)

## Deliverables

| Work | Finding and evidence |
|---|---|
| A · [Palace GPU study](phase-12c1-palace-gpu-investigation.md) | Main-pass timer about 13.8 ms, reflection about 0.77 ms. Ordering changed 193 pixels. Keep the accepted palace unchanged. |
| B · [H1](phase-12c1-rural-house-samples.md) | Three rural forms, including the theater-loop farmhouse and two complementary waterfront hosts. |
| C · [S1](phase-12c1-shop-samples.md) | Seven shop exteriors, including the landing pair and the five R3 storefronts. |
| Shared [Blender kit](phase-12c1-shared-component-library.md) and [verification](phase-12c1-building-placement-contract.md) | 30 [editable files](../blender/worlds/qingming-riverside/modular-samples/), 30 [GLBs](../review/phase-12c1/models/). Repeated export matched all GLB hashes. 28,604 / 9,700 / 3,684 triangles across ten hosts. All three levels below their ceilings. |
| D · [Batching](phase-12c1-instancing-and-batching.md) and [resources](phase-12c1-resource-management.md) | Compare single buildings, instanced window members and merged cells. Six texture objects and six role materials after the capture tour. |
| E · [Regression](phase-12c1-regression-results.md) and [estimates](phase-12c1-world-scaling-estimate.md) | 135 unit and four geographic checks passed. Ordinary control byte-identical after documented newline handling. Estimate 34 registered hosts, up to 17 simultaneously active on the primary route. |

The main integration defined coordinate, material, component and ownership conventions. Parallel work covered palace diagnostics, H1/S1 authoring and later placement and regression checks. GPU benchmark runs were serialized. The production loader, GLBs, camera, water, routes, colliders, education, Starry Night and ordinary build allowlist are unchanged. No museum images, original coursework or release artifacts belong in the diff.

## Reproduce the integrated review

Use Node 24 and the existing locked dependencies. Run the [ordinary checks](phase-12c1-regression-results.md) first. The archive comparison requires the locally retained 12B.2 ZIP. The [authoring commands](phase-12c1-shared-component-library.md), [reopen and validation checks](phase-12c1-building-placement-contract.md) and [palace experiments](phase-12c1-palace-gpu-investigation.md) have separate local requirements. No Blender installation is needed to inspect the checked-in GLBs. All generated paths below are inside `.review-output/phase-12c1`.

```powershell
$r = '.review-output/phase-12c1'
node scripts/architecture/build-modular.mjs
node --test tests/phase-12c1.test.mjs
node tests/phase-12c1-gallery.mjs chrome "$r/samples/chrome-final" all
node tests/phase-12c1-gallery.mjs msedge "$r/samples/msedge-final" check
node scripts/architecture/estimate-modular.mjs
node tests/phase-12c1-performance.mjs headless "$r/benchmarks" 30000 1100
node tests/phase-12c1-performance.mjs headed "$r/benchmarks" 2000 1200
```

The final runs above exited 0. The separate `smoke` invocation with 600 ms windows was an instrument check during other tests and is excluded. Chrome supplied 56 measured views and one UI screenshot. The [JPEG check](../scripts/architecture/compare-modular.ps1) was run against the saved Chrome frames. Both browsers exercised actual navigation and fallback. [Per-run files](evidence/phase-12c1/) contain the model inventories, matrix samples, controls and experimental data. The evidence directory excludes transient captures, caches and private backups.

## Corrections and limits

- An initial shell command joined a PowerShell environment assignment incorrectly. The isolated build and test steps were rerun separately. Sandbox Edge launch failures and their verified retries are recorded in the regression report. No timeouts were increased.
- The first Blender receipt omitted the detached window bars in its component count. The count now precedes linking. Source roughness PNGs and GLB-packed channels are validated separately against their accepted counterparts. A small isolated authoring rerun logged a nonfatal extension-cache warning. See the placement report for the full checks.
- The first side-street camera faced the existing inn. The final gallery looks into the real junction at X 142. Check the narrow clearance around 189, the existing rear edge at 153 and the transition back to distant silhouettes in person.
- The fastest draw strategy varies by camera and trial. Synchronous cell rebuilds can take several milliseconds. Performance evidence applies to the recorded hardware and browser modes. The historical renderer timeout and 508 ms interval remain unexplained. No claim about real Forms submission, every production TLS configuration or sustained 60 FPS.
- Authorization stops at this draft. Production replacements, later phases, merge, release and deployment require separate decisions.
