# Qingming Riverside asset specifications

The version 1 inventory covers twenty asset classes for `qingming-riverside`. Current placement, envelope, openings and nearby collision IDs come from the live greybox and its geometry receipts. Triangle and texture budgets, material slots, GLB paths and proposed phase assignments are working specifications for review. Work on production models requires authorization after Gate 11C. [Inventory](asset-inventory.json)

| Work package | Proposed first deliverables |
| --- | --- |
| 12A | Small stone, arch-band, paving and railing samples against the protected Rainbow Bridge envelope. A selected sample can lead to the bridge model after instructor review. [Rainbow Bridge production brief](rainbow-bridge-production-brief.md) |
| 12B | Large timber bridge, city gate and wall, ceremonial gateway and representative pavilions and palace masses. Candidate Songzhu Hall remains an interpretation-dependent envelope. [Timber bridge brief](large-wooden-bridge-production-brief.md) · [City gate brief](city-gate-production-brief.md) |
| 12C | Rural, waterfront and commercial architecture, courtyards, boats, docks, stalls, minor crossings and representative street props. [Modular strategy](modular-architecture-strategy.md) |

`currentWorldPlacement` identifies existing proxy variants and their candidate asset transforms. `expectedInitialInstanceCount` is the proposed installed count across those named sites. A city-wall register entry represents the combined span, with two proposed flanks. The inventory distinguishes the load-bearing ground or water datum from the vertical extent of rails, foundations and roofs. [Authoring conventions](asset-conventions.md) · [Asset QA](asset-validation.md)

`canonicalComposition` records the instructor-selected C2 Refined settings and grounded pose directly from the Qingming runtime. Use it for production review at both 1250 × 1000 and 1920 × 1080. The established proxy footprints and budgets remain the starting constraints. [Canonical reference](../../phase-11c-canonical-composition.md) · [Gate 11C acceptance](../../phase-11c-instructor-review.md#教師驗收紀錄)

Regenerate from the current runtime in a fresh ignored output directory to preserve the accepted Phase 11B records.

```powershell
node tests/phase-11b-layout-report.mjs .review-output/phase-11c/asset-layout
node scripts/architecture/prepare-qingming-assets.mjs `
  .review-output/phase-11c/asset-layout/hero-asset-envelopes.json `
  docs/asset-specifications/qingming-riverside/asset-inventory.json
```

Artwork identifiers in the inventory refer to local research-only files. Record rights and provenance for any external source proposed for production. Model original geometry and create new, rights-cleared materials. [Artwork analysis](../../research/qingming-riverside/12-direct-artwork-image-analysis.md)

## Active architecture registry · 12C.3A

[Inventory](asset-inventory.json) keeps `ordinaryProduction` as the accepted 34-host receipt. `remainingProduction` adds 21 regular exteriors and a separate theater. [Catalog](../../../src/worlds/qingming-riverside/architecture-catalog.js) exports `ordinaryBuildings` (55), `structures` (56 including the specialist) and `additions` (22). Each addition specifies `levels: [0]`, a single file with SHA-256, byte count and FNV, world transform, envelope, allowed material roles, cell and policy. Use [placement specifications](../../phase-12c3a-building-inventory.md) and [export instructions](../../phase-12c3a-production-validation.md). The 12 major landmark placements retain a separate registry.
