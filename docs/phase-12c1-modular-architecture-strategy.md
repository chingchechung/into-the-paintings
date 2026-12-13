# Phase 12C.1 · Ordinary architecture strategy for review

**Propose C, static batches by compatible material within one spatial cell, as the starting point.** Keep A available for individual exceptions where visibility differs sharply. Reserve explicit instancing for substantial repeated components with measured benefit. None of these choices have instructor approval yet.

## Why these samples

The [ten placements](phase-12c1-building-placement-contract.md) exercise four of the 20 current cells. The full world, existing population and twelve production landmarks stay mounted during comparisons. Only the separate inspection turntable isolates a model.

- `stage-village-farmhouse` is a complete H1 at the real theater loop. The smaller outbuilding and cottage test whether H1 also works among riverside shops.
- In R2a, `west-storage-wing`, `west-quay-store` and `quay-side-workshop` face the landing road in the storage cell. `west-river-dwelling` gives a fourth frontage along the same continuous walk in the next cell. The gap and existing inn remain. Walking from X −143 toward −86 reveals the second cell without altering the quay.
- R3 uses `city-shop-153`, `city-shop-155`, `city-shop-174`, `city-shop-182` and `city-shop-189` around the existing inn at 166. This group puts narrow, wide, bare, short-shade and posted fronts on both sides of the street. Inspect the side-street junction at X 142 and the rear shoulder near 153. The city gate and courtyard keep their existing silhouettes.

## Why C is a candidate

The [matched browser views](evidence/phase-12c1/gallery/README.md) and [draw accounting](phase-12c1-instancing-and-batching.md) show that C keeps the appearance of A while reducing the whole-scene Review draws from 140 to 117 at the street and 252 to 241 at the settlement. In R3, B costs one additional batch per pass for 20 active window bars. A can reject individual buildings and submits 5,124 fewer triangles than C at the street. Merging the whole route would lose even more culling precision and disrupt reflection eligibility.

[Timings](phase-12c1-performance-results.md) show a local GPU increase versus the original massing in all three cases. A smaller draw list does not consistently lead to a faster frame. The [palace tests](phase-12c1-palace-gpu-investigation.md) also point to coverage and the cost of shading overlapping surfaces. The first production experiment should suppress buried details at authoring time, keep fronts closed, and measure the actual roof and facade passes. The ordering candidate changed a small number of pixels and remains diagnostic only.

Keep the placement registry separate from collision ownership. Use the accepted terrain and cells for all strategies. Preserve the original far geometry until a replacement proves no additional C2 work. Build batches from validated sources after compatible assets are ready. Prefer preparing one changed cell at a time, combining nearby completions and reusing baked variant data on reversals. Compare that with static prebuilt material groups for repeatedly visited cells. Limit the rebuild cost before adding more buildings. [Cache and transfer tradeoffs](phase-12c1-resource-management.md)

## Proposed next decisions

1. **Gate 12C.1** — review appearance, thresholds, fallback and [provisional resource targets](phase-12c1-world-scaling-estimate.md). Confirm the role mapping for the R3 shops and whether the domed pavilion belongs with courtyard production. The inventory's commercial specification includes a sign role. The prototype intentionally uses no readable signs.
2. **Phase 12C.2, after separate authorization** — finalize H1, riverside dwellings and shops, commercial widths, the two inns and two court hosts. Reconcile the 34 registered origins against the live builders before replacing any proxies. Review the additional unregistered boxes separately. Keep generation deterministic, share compatible local maps, validate every transformed assembly and rerun navigation, mixed fallback, education, nested-site and cross-painting tests. Measure C2 and all nine historical views plus both clusters. Repeat the entire route and long sessions, including cell-boundary reversals and camera restoration. Stop for review before a subsequent phase.
3. **Phase 12C.3 proposal only** — survey the small wood and stone crossings, dock surfaces, boats, market stalls and street props. Select a few representative examples for approval before larger groups. Keep hull clearances, landing transitions, existing tracks, question access and reflection eligibility. Request distinct authorization before starting.

No ordinary model replacement, renderer policy change, new course content, public deployment or release is part of this review.
