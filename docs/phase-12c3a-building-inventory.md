# Phase 12C.3A building inventory

Base [PR #18](https://github.com/chingchechung/into-the-paintings/pull/18) · `2926ed8c1bd02410a4a8b10badbf01a080b71b12` · 2026-12-14 Asia/Taipei

## Ownership before modeling

[Live placement specifications](evidence/phase-12c3a/ownership.json) record cell, variant, pivot, yaw, solid, opening, street axis, neighbors, actor lanes, vendor points, roof-inclusive proxy bounds, source tile and confidence. [Reconciliation](../scripts/architecture/remaining-profile.mjs) locates tagged matrices and complete named mesh trees. Rows give geometry, slot, XYZ and diagonal transform values. Mesh pairs give material and face count. Slots are evidence, never identity. [Physical checks](evidence/phase-12c3a/validation.json) give exact roof bounds, ground contacts, low geometry and measured gaps.

| Authoring owner | Runtime cell | Scope |
| --- | --- | --- |
| handscroll-west | R1 · Village and theater clearing | 18 stage rows, audience retained |
| handscroll-west | R2a · Timber landing and storage yards | 17 long-house rows |
| architecture-prototype | land-4 | 11 independent subtrees extracted at each shop call, including roofs, screens and steps |
| handscroll-city | city-market and city-east-street | 18 rows per side shop at −46, distinguished by X **and** Z. No main-street inn rows at X 166 |
| handscroll-east | working-waterfront | 17 rows per auxiliary placement |

## 21 ordinary additions

All dimensions and insets in metres. XYZ uses Y up with base Y = 1.20. +Z has yaw 0, −Z has yaw π. Width and depth describe the body, height reaches the ridge. Inset is the minimum margin inside the accepted solid below 2.10 m. Click an ID for its in-world view.

| Placement | Region | Family · bays | X, Z · face | W × D × H | Triangles | GLB bytes | Inset |
| --- | --- | --- | --- | --- | ---: | ---: | ---: |
| [far-bank-long-house](evidence/phase-12c3a/views/after/far-bank-long-house.jpg) | R2a | H1 outbuilding · 5 | -133.7, -25.6 · +Z | 15 × 7.6 × 5.641 | 4780 | 543088 | 0.006 |
| [rainbow-near-west-34](evidence/phase-12c3a/views/after/rainbow-near-west-34.jpg) | R2b | S1 narrow · 3 | -34, 34 · -Z | 9 × 6 × 3.72 | 2470 | 304912 | 0.08 |
| [rainbow-near-west-17](evidence/phase-12c3a/views/after/rainbow-near-west-17.jpg) | R2b | S1 wide · 3 | -17, 33.5 · -Z | 8.4 × 5.8 × 4.55 | 2504 | 308732 | 0.08 |
| [rainbow-near-east-17](evidence/phase-12c3a/views/after/rainbow-near-east-17.jpg) | R2b | S1 gallery · 5 | 17, 35 · -Z | 9.6 × 6.7 × 7.58 | 5268 | 617416 | 0.06 |
| [rainbow-near-east-30](evidence/phase-12c3a/views/after/rainbow-near-east-30.jpg) | R2b | S1 narrow · 3 | 30, 34 · -Z | 7.7 × 5.3 × 3.72 | 2392 | 294376 | 0.08 |
| [rainbow-far-west-36](evidence/phase-12c3a/views/after/rainbow-far-west-36.jpg) | R2b | S1 narrow · 5 | -36, -29 · +Z | 10.3 × 6.7 × 3.72 | 3170 | 378436 | 0.08 |
| [rainbow-far-west-22](evidence/phase-12c3a/views/after/rainbow-far-west-22.jpg) | R2b | S1 wide · 5 | -22, -28 · +Z | 10.1 × 6.9 × 4.55 | 3290 | 394708 | 0.08 |
| [rainbow-far-west-8p6](evidence/phase-12c3a/views/after/rainbow-far-west-8p6.jpg) | R2b | S1 wide · 3 | -8.6, -32 · +Z | 8.4 × 5.9 × 4.55 | 2552 | 317932 | 0.08 |
| [rainbow-far-east-10](evidence/phase-12c3a/views/after/rainbow-far-east-10.jpg) | R2b | S1 gallery · 5 | 10, -29 · +Z | 11.8 × 7 × 7.58 | 5424 | 634892 | 0.06 |
| [rainbow-far-east-26p8](evidence/phase-12c3a/views/after/rainbow-far-east-26p8.jpg) | R2b | S1 wide · 3 | 26.8, -28 · +Z | 9.4 × 6 × 4.55 | 2578 | 320348 | 0.08 |
| [rainbow-far-east-42](evidence/phase-12c3a/views/after/rainbow-far-east-42.jpg) | R2b | S1 narrow · 3 | 42, -29 · +Z | 9.1 × 6 × 3.72 | 2470 | 305792 | 0.08 |
| [rainbow-far-east-28](evidence/phase-12c3a/views/after/rainbow-far-east-28.jpg) | R2b | S1 gallery · 5 | 28, -41 · +Z | 9.3 × 6.9 × 7.58 | 5242 | 613440 | 0.06 |
| [side-shop-151](evidence/phase-12c3a/views/after/side-shop-151.jpg) | R3 | S1 narrow · 3 | 151, -46 · +Z | 9 × 6 × 5.284 | 2590 | 318144 | 0.0075 |
| [side-shop-166](evidence/phase-12c3a/views/after/side-shop-166.jpg) | R3 | S1 wide · 4 | 166, -46 · +Z | 9.1 × 6.5 × 6.355 | 2998 | 367176 | 0.0075 |
| [side-shop-181](evidence/phase-12c3a/views/after/side-shop-181.jpg) | R3 | S1 workshop · 3 | 181, -46 · +Z | 9 × 6.4 × 5.522 | 2614 | 325252 | 0.0075 |
| [side-shop-207](evidence/phase-12c3a/views/after/side-shop-207.jpg) | R3 | S1 wide · 4 | 207, -46 · +Z | 10 × 6.4 × 5.403 | 3050 | 370204 | 0.0075 |
| [side-shop-222](evidence/phase-12c3a/views/after/side-shop-222.jpg) | R3 | S1 narrow · 3 | 222, -46 · +Z | 8.5 × 5.4 × 5.284 | 2612 | 323332 | 0.0075 |
| [waterside-school-candidate](evidence/phase-12c3a/views/after/waterside-school-candidate.jpg) | R4 | H1 compact · 5 | 334, -38 · +Z | 12 × 8.1 × 6.1765 | 3786 | 443048 | 0.061 |
| [bank-bathhouse-candidate](evidence/phase-12c3a/views/after/bank-bathhouse-candidate.jpg) | R4 | H1 compact · 3 | 337, 35.3 · -Z | 9.5 × 8.8 × 5.284 | 2570 | 321624 | 0.061 |
| [waterfront-yard](evidence/phase-12c3a/views/after/waterfront-yard.jpg) | R4 | H1 outbuilding · 4 | 357, 36 · -Z | 11.1 × 7.2 × 5.165 | 3328 | 443420 | 0.061 |
| [overbank-timber-house](evidence/phase-12c3a/views/after/overbank-timber-house.jpg) | R4 | S1 workshop · 4 | 346, -37.4 · +Z | 10.6 × 7.8 × 5.403 | 3172 | 382732 | 0.0625 |

## Separate specialist

| Placement | Region | Family · bays | X, Z · face | W × D × H | Triangles | GLB bytes | Inset |
| --- | --- | --- | --- | --- | ---: | ---: | ---: |
| [rural-theater](evidence/phase-12c3a/views/after/rural-theater.jpg) | R1 | stage open-pavilion · 3 | -168, 43.6 · -Z | 13 × 7.8 × 6.08 | 3580 | 427832 | 0 |

The two backdrop roofs at (16, −54) and (28, −57) stay procedural. The [accepted 34-host register](../src/worlds/qingming-riverside/modular-building-registry.js) remains intact. [Catalog](../src/worlds/qingming-riverside/architecture-catalog.js) adds one `-lod0.glb` and one matching [editable source](../blender/worlds/qingming-riverside/remaining/) per new placement. [Source hashes](evidence/phase-12c3a/sources.json) refer to .blend and embedded intermediates. [Packaged hashes](evidence/phase-12c3a/runtime-inventory.json) cover the external-map GLBs. Total ordinary inventory 55, plus one theater and the independent 12 major landmark placements.
