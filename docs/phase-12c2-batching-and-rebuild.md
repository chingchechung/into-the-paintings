# Cell batching and rebuild accounting

## Construction

The default is C, static material batches within each existing cell. A member contributes exactly one selected LOD at a time. Compatible roles can share a draw across placements currently at different detail levels. Each membership key includes the cell, strategy and ordered placement/LOD keys. Material identity includes the PBR factors, vertex color flag, sidedness, normal scale and exact common map objects. The source allowlist and GLB checks constrain the remaining shader state. No landmark material or ordering is edited.

The two inns, residential court and domed pavilion use A, a separate set of meshes per placement. Their taller or wider silhouettes can leave the frustum independently of the neighboring row. In production a cell with at least 32 compatible stock stiles uses B for those members. Smaller groups are baked into the timber draw. This is a local threshold to bound the cost of an extra draw. It has no claim to be the globally optimal threshold.

The first byte-equality check found 19 encodings of the same window section. Position and planar UV values differ by at most 4.7684 × 10⁻⁷ after subtracting local origins. The [simulation](../scripts/architecture/ordinary-simulation.mjs) checks those streams within 5 × 10⁻⁷ and requires identical indices, normals, tangents and colors. Stile length is carried by the instance transform. Both rendering paths apply the same seed tint.

## How work is bounded

Each verified source is transformed once. A singleton borrows its baked buffer. Larger buckets allocate contiguous attribute arrays, copy each typed stream and offset the indices. The union of the original transformed spheres avoids another vertex scan. This trades some culling precision for cheaper updates. A commit rebuilds the changed cell, including the compatible buckets within it. An unchanged cell is never rebuilt. The most recently detached nonempty set up to 1.5 MiB can swap back by signature. Other detached private buffers are disposed.

At most one cell commits per animation callback. Completion bursts are coalesced. Queue delay includes time waiting behind other cells. There is no preassembled pending queue. A new cell's private buffers coexist briefly with the outgoing set during atomic replacement. Per-cell measurements include assembly, mask updates, detachment, attachment and disposal. Per-callback measurements encompass the complete commit. Neither includes async parsing, the one-time bake or GPU upload. Load times, submitted frame intervals, CPU submission and GPU timer results are separate evidence. Upload cost cannot be isolated from a long frame by timing the JS merge alone.

## Warm-cache geometry exercise

`node scripts/architecture/ordinary-simulation.mjs` loads every real GLB through r187, binds mock texture objects for Node, checks all 368 linked members, tests global forced modes and traverses both directions at ≤1 m spacing. The [1,686 settled samples](evidence/phase-12c2/inventory/route.json) include 89 distinct keys. The test verifies actual compacted row counts, dome visibility, layer selection, complete restoration and zero outstanding leases.

| Metric | Peak or complete cache |
|---|---:|
| Prepared source arrays including stock and baked members | 18,733,620 B |
| Raw unique GLB buffer bytes before preparation | 18,258,972 B |
| Shared canonical stile within prepared source | 1,416 B |
| Source geometries / compatible materials | 783 / 6 |
| Active hosts / assembled batches | 13 / 22 |
| Assembled triangles | 23,762 |
| Active merged arrays | 2,457,136 B |
| Instance matrix and tint arrays | 3,344 B |
| Detached recent batch buffers | 1,559,088 B |

These are independent maxima. Frame-by-frame real movement can differ, particularly at boundaries. A conservative geometry upload estimate counts the source arrays plus private merged, recent and instance arrays, about 21.7 MiB at those combined maxima if every source were uploaded. Many source arrays are used only for copying. Add about 2 MiB for six RGBA8 mip chains. This is a payload estimate. Driver allocation, renderer overhead, temporary copies and bitmap storage are additional. The source budget is separate from the active merged budget. The full finite key space fits, so there is no evict-and-redownload cycle.

Forcing every host to LOD0 gives the same 103,460 assembled triangles under A, C and production, in 138, 42 and 59 batches respectively. This stress case bypasses distance policies. It does not measure rendered triangles or imply a frame-rate benefit. Compare [matched GPU results](phase-12c2-performance-results.md) and [movement timings](phase-12c2-long-session-performance.md) with the old 3.20 / 10.50 / 11.40 ms p50 / p95 / max.
