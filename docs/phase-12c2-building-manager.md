# Qingming ordinary building manager

[Registry](../src/worlds/qingming-riverside/modular-building-registry.js) · [Manager](../src/worlds/qingming-riverside/modular-building-assets.js) · [Cell batches](../src/worlds/qingming-riverside/modular-building-batches.js) · [Map ownership](phase-12c2-local-shared-textures.md)

## A placement during a visit

1. West, city and east builders add owner IDs to the existing instance rows as they are created. The domed roof and window meshes also have an owner. Original matrices and colors are retained in their original order for the affected batches. Gameplay still uses the existing footprints.
2. At each Qingming update the horizontal distance to the registered pivot selects the next level. The direction of travel affects the selected band. The nearest missing keys receive at most two simultaneous geometry jobs. No job is queued for a distant silhouette. In-flight work that has become distant can finish into the bounded cache.
3. After integrity, material and spatial validation, prepare a source once. A late result can populate only its own key. The manager derives the next visible set afresh each update. First load retains the proxy, and a pending migration retains the last valid LOD. A failed desired LOD returns that host to its proxy. Subsequent updates do not spin on the same failure.
4. Coalesce changes within each cell, select the oldest dirty cell and prepare its new batches before detaching the previous set. Compact only its owned instance rows, keeping unrelated props and the original conservative sphere. Attach through the normal handscroll cell API so main visibility and layer 2 follow the existing 154 / 106 m cell policy. All three changes happen synchronously before drawing.
5. On painting exit abort reads, detach models, restore proxy matrices and colors, dispose private buffers and materials, release leases and close bitmaps. No world resource is required by the Starry Night entry point.

| Level | Enter on approach | Leave on retreat |
|---|---:|---:|
| LOD0 | ≤18 m | >22 m |
| LOD1 | ≤34 m | >38 m |
| LOD2 | ≤44 m | >48 m |
| Original silhouette | Beyond outer band | Inside 44 m |

This near range keeps the accepted window and threshold detail. The shorter outer range limits extra cells on both sides of a river. The same rule applies to every host. At approximately 50.6 m even a warm bridgeward row has returned to the original silhouette. The canonical view requires no ordinary model or PNG. No camera-specific exclusion, new collision or landmark threshold is used.

## Review interface

In the Qingming `review=1` Settings panel, select a placement and press **Inspect building**. Choose `proxy`, `auto`, `lod0`, `lod1` or `lod2` for that placement. The separate strategy menu selects production `auto`, forced `individual` or forced `static` for the world. The output shows active batches, instanced members, map readiness, key count, source plus merged MiB and last cell rebuild. The explicit poses are virtual viewpoints. They may be outside walkable ground. Restore individual modes to automatic or reload before measuring an ordinary entry.

In a review session, `window.__skyReview.state().buildings` reports desired and committed levels, ownership, reflection eligibility, failures and allocations. `buildingReport()` adds bounded load, migration and callback records. Callback times are in milliseconds on the document performance clock. The method `setBuildingMode(id,mode)` and `setBuildingStrategy(strategy)` drive the same controls. Ordinary entries expose none of these hooks. The older [12C.1 isolated gallery](phase-12c1-results.md) remains separate.

[Lifecycle and failure cases](phase-12c2-regression-results.md) · [Endurance](phase-12c2-long-session-performance.md)
