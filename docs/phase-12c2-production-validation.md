# Phase 12C.2 geometry, resources and placement

2026-12-13 (Asia/Taipei) · [All 102 measurements](evidence/phase-12c2/validation/assets.json) · [Ownership](evidence/phase-12c2/inventory/coverage.json) · [Authoring digests](evidence/phase-12c2/authoring/sources.json) · [Reopened scenes](evidence/phase-12c2/authoring/source-check.json)

The [validator](../scripts/architecture/verify-ordinary.mjs) passed every placement at every LOD. It checked the five rural, nine riverside, sixteen commercial, two inn and two specialist registrations against the live builders. The production designs use eight H1 and twenty-two S1 exteriors plus the four specialists. The [102 editable scenes](../blender/worlds/qingming-riverside/ordinary/) total 35,252,898 bytes with 10,044 editable objects. Independent embedded exports reproduced every GLB. The checks cover the geometry and its intended world placement. Visibility, active batches, frame times and visual approval require separate evidence.

## Delivery contract

The [production directory](../assets/worlds/qingming-riverside/ordinary/) contains exactly 102 GLBs and six shared local PNGs. A GLB requires all six files beside it. Only their exact relative filenames are allowed. No embedded landmark loader settings changed.

| All 34 placements | Geometry GLB bytes | Decoded source array bytes | Mesh nodes | Placed triangles |
|---|---:|---:|---:|---:|
| LOD0 | 12,556,716 | 12,218,168 | 506 | 103,460 |
| LOD1 | 4,614,072 | 4,381,224 | 138 | 36,196 |
| LOD2 | 1,891,320 | 1,659,580 | 138 | 13,930 |
| Total | 19,062,108 | 18,258,972 | 782 | 153,586 |

Adding 219,911 image bytes brings the delivered asset total to 19,282,019 bytes (18.39 MiB), saving 22,229,805 bytes against the 41,511,824 bytes of embedded authoring GLBs. The source count (17.41 MiB) sums distinct decoded attribute and index buffers per GLB. Shared stiles count once per underlying buffer. This excludes renderer allocations, cached transforms, active merges, GPU uploads and textures. The triangle column includes all instances and levels for inventory accounting. No single view is expected to submit that total.

The original [embedded validator](../scripts/architecture/verify-qingming-asset.mjs) runs on each Blender export. Production checks compare the full mesh and scene declarations, every referenced accessor's data bytes and metadata, every image byte, material channels and sampler settings. The only root changes are placement ID, production variant ID and the reserved sign ID where applicable. Timber uses grain maps and the other roles use mineral maps. Color uses the albedo map, with normal and roughness treated as data. All six 256 × 256 images match [the accepted export vocabulary](evidence/phase-12c1/authoring/validation.json).

Khronos glTF Validator 2.0.0-dev.3.10 opened the actual production bytes through an allowlisted external resource callback. It returned **zero errors, warnings or hints** and 612 informational `URI_GLB` notices, six intentional relative dependencies per GLB. The validator requires exactly those notices. Three.js r187 GLTFLoader decoded each embedded and delivered scene independently. The offline loader substitutes texture handles during mesh decode. Browser tests cover the actual image decode and display. The [ordinary runtime checks](../src/worlds/qingming-riverside/modular-building-resources.js) also accepted every file and root.

## Geometry and preserved access

Every delivered asset has an identity root, a +Z facade marker, a ground pivot at Y 1.20 m and the declared role set. The [profile](../scripts/architecture/ordinary-profile.mjs) keeps placement and variant IDs distinct. Transform each mesh by its parent chain and apply the placement's rotation and translation once. The orchard shed preserves the underlying −0.13 rad alignment with a half turn toward the field loop. The three far-bank sites without adjacent road records face the quay. All other fronts intersect the intended road segment. The verifier also checks the original R3 steps and the opposite screen faces of the procedural masses.

The checker rejected nonfinite attributes, invalid indices and zero-area world triangles. Every placement met both its family and host triangle ceilings. Heights stayed fixed and triangle counts declined at each level. The 318,048 transformed vertex observations include 3,744 at ground level. Below 2.10 m, every clipped polygon must lie within a single convex body or post footprint. This tests crossing edges even where the original triangle extends above head height. All 64,070 low triangles passed. The only excluded surface is the matching 13 × 6.8 × 0.028 m paved courtyard slab, twelve triangles per level. Both door leaves were ray-tested from the facade at all 102 levels. All 24 shop and inn sign positions retained blank boards and stable IDs.

The signed distances below measure metres from the painted street edge. Negative values extend over paint. Existing solids already occupy those margins. No route or collision data changed. Heights and distances exclude player radius.

| Street or side street | Low detail | Existing solid | Full extent | Original full extent |
|---|---:|---:|---:|---:|
| 128 posts | −0.335 | −0.335 | −0.489 | −0.505 |
| 153 rear, LOD0 | −0.240 | −0.325 | −0.750 | −0.770 |
| 182 rear, LOD0 | 0.410 | 0.325 | −0.100 | −0.120 |
| 189 posts | 0.015 | 0.015 | −0.139 | −0.155 |
| 215 posts | 2.215 | 2.215 | 2.061 | 2.045 |
| 247 posts | −0.085 | −0.085 | −0.239 | −0.255 |
| 266 posts | 3.315 | 3.315 | 3.161 | 3.145 |
| City inn posts | 2.215 | 2.215 | 2.061 | 2.045 |

All six posted shades retain both 95 mm radius columns and their 2.32 m nominal heights. The hem clears 2.308 m above the datum, compared with 2.260 m originally. At 153 the nearest low detail remains 2.010 m from the side-street centerline. The western inn clears the settlement road edge by 2.826 m at body height. Its short shade clears 2.368 m. The taller inn's rear eave reaches the painted edge without extending across it.

The courtyard preserves the original approach through a 4.42 m opening. A protected volume from the slab top to 2.30 m above the datum stays clear across the gate. The two post rims, five walls and solid rear hall were tested separately. Door rays reach that hall through the entrance. The full box over the approach includes the overhead gate and should not be read as a blocked lane. The dome keeps five circular stone reveals at all three levels and a cap rising 1.45 m. Its nearest low face stands 0.951 m outside the side-street edge.

The workshop remains 0.360 m inland at body height. Its roof extends 0.150 m over the river, within the existing 0.170 m reach. The minimum projected gap to either registered dock is 6.873 m. Neighbor tests use conservative horizontal envelopes for the other registered and deferred buildings, landmarks and solids. The nearest are the orchard shed and field divider (0.131 m), then shop 123 and the city gate (0.273 m). These are static checks. Moving boat envelopes remain a separate concern.

## Reproduction

From the project root with the two authoring exports, source receipts, delivery files and the local validator available, the following commands exited 0. Run the first after the initial Blender pass. Run [the source reopen check](../blender/worlds/qingming-riverside/scripts/landmark_sources.py) against the independent repeat before the last command.

```powershell
node scripts/architecture/verify-ordinary.mjs --receipts
node scripts/architecture/verify-ordinary.mjs --embedded
node scripts/architecture/verify-ordinary.mjs
```

The initial `--embedded --only H1,S1` run exited 1 for all three levels of shop 123. The reach supplied the gate dimensions in world axes and the first test rotated them again. Repeating with inventory-local dimensions and their corresponding heading resolved that false overlap. The same convention accounts for the fixed bow correction of moored vessels. The focused rerun passed all 90 levels and the complete reruns passed all 102. The test correction required no movement of either building.
