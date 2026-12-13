# Phase 12C.2 · Riverside architecture

Nine registered waterfront hosts span R2a and R4. The [live placement profile](../scripts/architecture/ordinary-profile.mjs) retains each host's inventory category while selecting H1 for enclosed dwellings and storage, or S1 for shopfronts and the workshop. The original [western](../src/worlds/qingming-riverside/handscroll-west.js) and [eastern](../src/worlds/qingming-riverside/handscroll-east.js) reaches still own the docks, waterfront circulation and collisions.

## Water and work

The locally supplied tiles 4, 7 and 9 were checked against the [direct study](research/qingming-riverside/12-direct-artwork-image-analysis.md). The `tile-04-quays-and-fields` detail shows clustered gables behind a broad bank. The `tile-07-fenced-bend-and-mooring` detail shows clear ground between the waterside fence and the activity behind it. In `tile-09-cityward-outer-landing`, roof timbers and a latticed transom appear above a shaded counter.

The production choices keep storage walls simple, group shutters around closed sales fronts and limit cloth to short shades or rolled blinds. Each S1 sign is a blank board on its door beam. The four earlier R2a samples retain their [accepted placement treatment](phase-12c1-building-placement-contract.md). The new series continues that treatment with fixed door sizes, measured roof spans and bay spacing fitted independently at each host.

| ID | Type | Bays | Front | Triangles L0 / L1 / L2 |
|---|---|---:|---|---:|
| `west-quay-store` | S1 store | 5 | −Z | 3,806 / 1,340 / 492 |
| `west-storage-wing` | H1 storage | 2 | −Z | 2,442 / 608 / 248 |
| `quay-side-workshop` | S1 workshop | 3 | +Z | 2,398 / 824 / 336 |
| `west-river-dwelling` | H1 cottage | 3 | −Z | 2,466 / 776 / 264 |
| `bridgeward-shop-row` | S1 wide | 5 | −Z | 3,562 / 1,316 / 468 |
| `far-bank-outlying-shops` | S1 store | 5 | +Z | 3,896 / 1,340 / 492 |
| `working-bank-storehouse` | H1 storage | 3 | −Z | 2,936 / 752 / 284 |
| `working-bank-shop` | S1 narrow | 3 | −Z | 2,530 / 848 / 360 |
| `eastern-bank-shop` | S1 wide | 4 | +Z | 2,856 / 968 / 396 |

## Review along the banks

Check the store and workshop from the intervening settlement road. Their entries face each other. The western workshop's shallow 3.7 m body leaves 0.360 m between its low geometry and the river limit at LOD0. Its dock separation is 6.873 m. At the working waterfront the storehouse and shop face the Z −24 m road. Their LOD0 low geometry clears the river by 0.625 m and 0.685 m. The eastern shop faces toward the crossing instead. No new canopy foot enters quay space. The five-bay bridgeward row should also be reviewed from the original view and while approaching it from the market.

[Inventory and deferred hosts](evidence/phase-12c2/inventory/coverage.json) · [Per-level bank, dock and neighbor checks](evidence/phase-12c2/validation/assets.json) · [Source receipts](evidence/phase-12c2/authoring/sources.json)
