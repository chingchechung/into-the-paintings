# Phase 12B.1 · Landmark sample strategy

The [14 instructor passes](phase-12a-production-instructor-review.md) on Rainbow Bridge established the production reference. [PR #15](https://github.com/chingchechung/into-the-paintings/pull/15) was verified merged at `f2af0cb4a1babcbf533d5b9c0787507e4dbd9a24` on remote main. Local main fast-forwarded from the Gate 11C merge. The owner authorized this sample gate on `feature/phase-12b-major-landmarks`. [Decisions D72–D73](decision-log.md)

The four groups exercise different construction problems while preserving the 1736 Qing Court version, the existing 840.344 m route, six regions, 36 walking supports, 41 seams, 20 spatial cells and all five temporary question approaches. Each uses the [inventory](asset-specifications/qingming-riverside/asset-inventory.json) and [Phase 8.1 local image index](research/qingming-riverside/12-direct-artwork-image-analysis.md). No original, crop or borrowed texture is distributed. Dimensions, colors, structure behind the visible faces and collision allowances are project decisions.

| Group | Sample scope | Remaining after review |
| --- | --- | --- |
| [A](phase-12b-timber-bridge-samples.md) | R4 long profile, trestles, plank seams, rail and one worked-up transition | Resolve repeated joints, alternate bank details and lower LODs |
| [B](phase-12b-city-gate-and-wall-samples.md) | R3 actual vault and open doors, storeys, one 3.75 m detached flank | Build the longer flank with a lower-cost surface treatment |
| [C](phase-12b-garden-landmark-samples.md) | R5 gateway, island and upper terrace frames | Review tier proportions, open routes and trim at distance |
| [D](phase-12b-palace-and-songzhu-samples.md) | R5 central exterior and R4 Songzhu Hall candidate | Wing and south gate variants, waterfront detailing |

The lead established the [kit interface](phase-12b-shared-architecture-kit.md), built A and the shared materials, exporter, validation and gallery. Three parallel Codex agents authored B, C and D in separate Python modules and recorded the crop readings and assembly checks. Integration, evidence and Git work remained with the lead. All Blender output stays local. The pinned generator and receipts support review in another checkout.

## Isolated context

The [gallery builder](../scripts/architecture/build-landmark-review.mjs) copies a fresh ordinary website into a separate ignored directory and asserts one occurrence of each expected hook. Only this copy separates landmark batches from their neighbours. Actual procedural builders still supply the footprints. An independent group retains the matching procedural meshes, including the vault and braces, for comparison. The long flank beyond the short wall sample uses simplified massing. The original crossing, existing craft, secondary buildings and terraces stay in place.

The [gallery](../review/phase-12b/gallery.js) decodes all eight samples sequentially for comparison. Models attach to their existing cells before traversal registers reflection layers. The panel switches between the context with all samples, matched greybox and a single isolated model. The isolated view filters the main camera to one model and the existing lights. Camera, water, L2, time and renderer are inherited from the Qingming review page. The accepted bridge remains available through its C2 Refined preset. The ordinary site has no gallery module, sample hooks, sample downloads or changed allowlist.

## Proposed Phase 12B.2 only

1. After separate approval, complete the R4 timber structure and both connections. Complete the gate and two detachable flanks with protected openings, wall ends and drainage crossing. Complete the gateway, both pavilion envelopes and the palace central, wing and south gate variants. Retain the candidate designation for Songzhu.
2. Build measured LODs per variant. Check render bounds, rail clearance, door and brace volumes, all footprint setbacks, supports, temporary anchors, Q05, docks and routes in the full world. Keep application physics, movement and population independent of asset readiness.
3. Follow [bridge-asset.js](../src/worlds/qingming-riverside/bridge-asset.js). A small Qingming-only helper could own fetch, abort, decode, identity checks, per-world resource disposal and shared map references keyed by hash and color space. Each structure would still own its procedural render group, placement, LOD thresholds and last valid scene. Use a visible fallback on failure. Cancel stale work when the selected painting changes and dispose late completions. Leave the accepted bridge loader intact.
4. Use cell visibility and reflection eligibility before requesting detail. Measure projected size and use distinct entry/exit distances to avoid rapid switches. Register meshes arriving after the initial cell traversal with the current reflection layer. Ensure detached flanks never hide a road, neighbouring shop or crossing.
5. Test real forward/reverse traversal at both paces, repeated switching, loading failures, learning isolation, both quality levels and cumulative CPU/GPU and memory cost. Seek final instructor approval on the same PR if practical. Phase 12B.2, 12C, tagging, release and deployment remain outside this gate.
