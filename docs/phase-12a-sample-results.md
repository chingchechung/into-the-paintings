# Phase 12A.1 results

On 2026-12-13 (Asia/Taipei) the instructor passed all seven Gate 12A.1 checks, selected M2 / P1 / R1 / A1 and authorized Phase 12A.2 on the existing branch and draft PR #15. The comparisons below remain the sample-phase record. [Instructor feedback](phase-12a-sample-instructor-review.md#教師驗收紀錄)

The Phase 12A.1 sample branch starts from PR #14 merge `4409a71325ce93ef72e148a60d6d21551e25e552`, which includes accepted head `4700d4692df411517709a2668483ef25f2672437`. The new output consists of seven editable Blender models, seven validated GLBs, seven Blender renders and 27 browser comparison images. The isolated stage and C2 Refined preview are for Gate 12A.1. [PR #14](https://github.com/chingchechung/into-the-paintings/pull/14) · [Evidence gallery](evidence/phase-12a/samples/README.md)

| Decision | Recommendation for instructor review | Rationale |
| --- | --- | --- |
| Masonry | **M2**, with quieter fine grain in the next iteration | M1 has a cleaner continuous contour and narrower joints. M2 better separates the radial stones and bands in the close view. It adds 328 sample triangles with the same two material slots. Its fine pattern is comparatively busy up close, and the improvement is subtle in C2. |
| Paving | **P1** for the main aisle | P1 has a clear row rhythm at walking height with 1,156 triangles. The additional clipped corners and varied seams in P2 read at walking distance and nearly double sample geometry. Consider using its larger stone-size variation near a visually important landing, subject to selection. |
| Railing | **R1** for the repeating bays | Both silhouettes leave the market stalls and opening visible. R2's collars and peg ends become apparent close to the rail, at roughly twice the triangle count. If approved, place more detailed rail joints selectively beside the market and approaches. |
| Approach | Retain the sample's continuous pavement and open terminal | The stepped fascia and short two-rail section show the material transition with the deck seam at Y 1.20 m. Align wood grain with each post and fit the terminal and apron individually to both actual banks during full production. |

The C2 reference and the two local masonry variants use the same accepted fixed composition. The bounded central substitution exposes the difference in course rhythm while keeping the visual bridge aperture in place. The seam to either proxy wing remains visible. Paving, railing and approach treatments are assessed in the isolated L2-lit stage, which provides separate views from the deck, bank and river. [Component details](phase-12a-sample-art-direction.md) · [C2 comparison](evidence/phase-12a/samples/README.md#c2-refined)

The ordinary static build matches all 109 files of the accepted Phase 11C verification archive byte for byte and contains only the empty assignment manifest. The sample GLBs are requested only by the gallery and explicit in-context review. In both browsers the accepted Qingming scene continues to use its greybox, C2 Refined, L2 and Water B / Low Water A. The local archived releases and 22 original research images passed their previous hash checks. [Runtime audit](evidence/phase-12a/samples/runtime-audit.json) · [Regression commands and results](evidence/phase-12a/samples/regression-results.json)

All 122 unit tests and four geography checks passed. Chrome and Edge each passed six Qingming crossings, including Rainbow Bridge, and six Original Painting View restorations. Each passed 11 multi-world URL cases, eight history scenarios, 16 painting restorations and 20 stress switches. Both passed 14 Starry Night visual pairs. Chrome's largest difference was 12 pixels in a frame, with one pixel above eight RGB levels. Edge matched all 14 exactly. The synthetic assignment checks exercised Form availability locally. [Exact test receipts](evidence/phase-12a/samples/regression-results.json)

## Proposed Phase 12A.2

1. Record the instructor's M, P and R selections and decide the changes needed at the approach. Continue the review branch only after separate Phase 12A.2 authorization.
2. Join the accepted treatments into the actual 42 m structure, including both springings, both approaches, and the full deck and rail runs. Maintain the 3.60 m aisle, stall and flag envelopes, collision references and exact deck/soffit profile.
3. Prepare shared stone and timber atlases and candidate LOD0/1/2 geometry. Revalidate mesh coverage, full boat sweeps and both support transitions on the integrated geometry. Retain the referenced engineering proxy as a measurable fallback while evaluating the production candidate.
4. Compare frozen C2 Refined at both sizes and both walking directions, including bank seams, normal walking height and market stalls. Measure draw submissions, reflection, memory, load, GPU and long-frame intervals against the same accepted baseline.
5. Submit the full bridge and integration gate for separate instructor review. [Gate 12A.1 checklist](phase-12a-sample-instructor-review.md) · [Full bridge asset brief](asset-specifications/qingming-riverside/rainbow-bridge-production-brief.md) · [Performance feasibility](phase-12a-sample-performance.md)
