# Ordinary architecture coverage

2026-12-13 (Asia/Taipei) · [Live records](evidence/phase-12c2/inventory/coverage.json) · [Delivery identities](asset-specifications/qingming-riverside/asset-inventory.json) · [Route simulation](evidence/phase-12c2/inventory/route.json)

## How to count the buildings

The [profile](../scripts/architecture/ordinary-profile.mjs) joins the Phase 11C placements to the live west, city and east builders. Each owner must match the pivot, dimensions, cell and collider. [Coverage](../scripts/architecture/ordinary-coverage.mjs) also visits the returned instance rows and the bridge-market footprints. The initial inventory was written before full export. A second pass corrected a report-only mistake in deferred roof extents. Roof instances have their own batch, so their matrix must be found by roof spans instead of the index following the wall. The authorized placement records did not change.

| Authorization | Count | Art and clearance review |
|---|---:|---|
| A · Rural | 5 | [Shed, cottage, farmhouse, outbuilding and shelter](phase-12c2-rural-architecture.md) |
| B · Riverside | 9 | [West and east waterfronts, including the far bank](phase-12c2-riverside-architecture.md) |
| C · Commercial | 16 | [Shops 123 through 266 and posts](phase-12c2-commercial-architecture.md) |
| D · Inns | 2 | [City gallery and western frontage](phase-12c2-inns-and-special-buildings.md) |
| E · Specialists | 2 | [Residential court and round-window dome](phase-12c2-inns-and-special-buildings.md) |

The 34 production placements own 628 procedural instance rows plus two separate dome meshes. The ownership tag includes the original sign, threshold, canopy and posts wherever present. Only these rows and meshes may disappear. Ground markings, actors, adjacent stalls and all physical supports and colliders stay with their builders.

All 34 width, depth and height tuples differ. A repeated complete shell would require stretching the windows, boards, tiles or eave spans. The [registry](../src/worlds/qingming-riverside/modular-building-registry.js) separates each placement from a recipe keyed by type, facade variant, bays, dimensions, awning and stable seed. The ten accepted recipes retain their generators, facing and seeds. The exterior work yields eight H1, twenty-two S1, two inns and two specialist forms. The families share authoring tools, six maps and compatible window stock. Whole buildings use unit scale.

The symmetric mass does not specify a shop's front. The [placement rule](../scripts/architecture/ordinary-profile.mjs) rotates the local +Z facade toward the recorded road or quay, preserving the solid's angle and adding π where needed. For the court and dome the reference is the −40 m lane. The orchard keeps its small rotation. The [geometry report](phase-12c2-production-validation.md) checks transformed surfaces, including the low rear of 153 and six posted shades.

## What stays procedural

| Location | Count | Suggested review |
|---|---:|---|
| R2a | 1 | `far-bank-long-house` could use a wider H1 or a waterfront storage variant. |
| R2b | 11 | Four near and seven far shopfronts in the Rainbow Bridge core have independent roof and gallery geometry. Their `shop-wall` collider centers are shifted 0.20 m toward the street. Treat them as a composition group requiring matched C2 and bridge-level comparisons before any replacement. |
| R3 | 5 | Secondary shops at x = 151, 166, 181, 207 and 222 on z = −46 need side-lane variants. The second 166 is separate from the city inn. |
| R4 | 4 | School and bathhouse candidates, waterfront yard and overbank timber house need a use and frontage review. Preserve the uncertainty in the candidate names. |

These **21** buildings stay outside the production registry. Two additional composition roofs at (16, −54) and (28, −57) are backdrop scenery. The rural theater remains a separate structure. The 12 protected landmarks retain 36 checked GLBs. The other 44 registered prop and crossing records include four small crossings, five dock or quay records, five boats, 27 stalls and three banners. They describe working placements, not a complete loose-prop census. Crops, trees, cover and the existing ambient population remain environmental work.

## Cost after reconciliation

Raw geometry files plus six PNGs total **19,282,019 bytes** for these 34 placements. The 21 unregistered buildings, two backdrop roofs, theater, protected assets and future props add zero new asset bytes here. Projecting a production cost for them would require choices about their geometry and new approvals. The [settled bidirectional simulation](phase-12c2-batching-and-rebuild.md) uses the exact 102 resources and records a 13-host peak under the production thresholds. The earlier 17-host value was a planning estimate.
