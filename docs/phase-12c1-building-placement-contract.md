# Phase 12C.1 placement and export checks

2026-12-13 (Asia/Taipei) · [Placement data](evidence/phase-12c1/authoring/profile.json) · [Geometry, bytes and digests](evidence/phase-12c1/authoring/validation.json) · [Blender reopen and repeat export](evidence/phase-12c1/authoring/source-check.json)

All 30 GLBs passed the offline checks. All 30 editable scenes reopened, and a second independent export matched every GLB byte for byte. The results cover ten experimental exterior placements at three levels of detail. They describe the authored assets at their intended world transforms. Runtime batch membership and instructor visual review are separate checks.

## Which geometry owns the placement

[The profile](../scripts/architecture/modular-profile.mjs) joins the [inventory](asset-specifications/qingming-riverside/asset-inventory.json) to the [western reach](../src/worlds/qingming-riverside/handscroll-west.js) and [city reach](../src/worlds/qingming-riverside/handscroll-city.js). The placement ID, cell, ground center, roof envelope, adjacent roads, solid and any posts come from the accepted scene. R3 uses `city-shop` for several collision records, so the join also checks the center. Every pivot is at Y = 1.20 m. The body width and depth are the corresponding solid dimensions less 250 mm, preserving the 125 mm margin on each side.

Each GLB has a unit, unrotated, ground-centered root named for its authoring family. The root extras identify the placement, LOD, +Z front, pivot and yaw. A local front marker and the modeled projecting threshold both point toward +Z. Blender saves metric Z-up components. GLTFLoader decodes Y-up geometry. Apply each child transform, then rotate the whole building around Y and translate to the recorded pivot. No whole-building scaling is needed.

The [existing procedural body](../src/worlds/qingming-riverside/greybox-parts.js) carries matching screens on opposite sides. In R1 and R2a the steps and doors face the appropriate horizontal road segment, with a half turn where the road lies at smaller Z. In R3 the original step independently identifies the street side. The verifier reads the actual instance matrices of both screens, the roof and the city step. The original solid stays at yaw zero in all ten cases.

| Placement | Family | Road-facing yaw | Triangles L0 / L1 / L2 | Closest low geometry to an adjacent road centerline, m |
|---|---|---:|---:|---:|
| `stage-village-farmhouse` | H1 | 180° | 2,780 / 752 / 284 | 7.581 |
| `west-storage-wing` | H1 | 180° | 2,442 / 608 / 248 | 8.081 |
| `west-quay-store` | S1 | 180° | 3,770 / 1,328 / 480 | 5.783 |
| `quay-side-workshop` | S1 | 0° | 2,362 / 812 / 324 | 6.783 |
| `west-river-dwelling` | H1 | 180° | 2,466 / 776 / 264 | 9.131 |
| `city-shop-153` | S1 | 0° | 2,502 / 956 / 360 | 2.010 |
| `city-shop-155` | S1 | 180° | 3,134 / 1,148 / 432 | 3.483 |
| `city-shop-174` | S1 | 180° | 3,092 / 1,124 / 408 | 3.983 |
| `city-shop-182` | S1 | 0° | 2,752 / 980 / 384 | 2.660 |
| `city-shop-189` | S1 | 180° | 3,304 / 1,216 / 500 | 2.715 |

The two R2a H1 hosts retain their existing riverside classification. The five R3 hosts retain their commercial IDs. Each sample uses its four [H1](phase-12c1-rural-house-samples.md) or [S1](phase-12c1-shop-samples.md) roles. This experiment does not resolve the future commercial sign or material specification. The lower triangle and texture caps of family and host apply. This gives H1 3,500 / 1,470 / 560 triangles and S1 4,200 / 1,764 / 672.

## Walking clearance

[The verifier](../scripts/architecture/verify-modular.mjs) clips triangle edges at 2.10 m above ground. Each clipped polygon must fit wholly in one convex body box or one accepted post cylinder. This catches faces spanning two valid supports. All 18,594 low triangles passed. The 864 ground-contact vertex observations across LODs agreed with the terrain. The nearest horizontal separation between any sample envelope and a neighboring landmark or solid was 1.873 m, between shop 153 and the inn. Rotated neighbors use enclosing boxes. The table gives conservative distances before subtracting player radius.

The evidence stores signed edge margins for the adjacent route segments. Negative values indicate a projection over the drawn road edge or river boundary. Every low margin equals or improves on the existing solid, and every full-height projection stays within the existing roof or posted shade allowance.

| Inspect at walking height | Measured condition |
|---|---|
| Side street behind 153 | Rear low detail reaches 0.240 m into the painted strip at LOD0. The original solid already reaches 0.325 m into it. The roof projects 0.750 m at 3.60 m height, within the 0.770 m proxy projection. |
| Side street behind 182 | Low geometry clears the road edge by at least 0.410 m. The roof projects 0.100 m at 3.75 m height, within the original 0.120 m. |
| Posted shade at 189 | The main roof depth is limited to 6.14 m. The independent original canopy reaches local +3.755 m. The sample reaches +3.739 m. The hem projects 0.139 m over the street at 2.308 m clear height, compared with 0.155 m at 2.260 m originally. The two 95 mm radius posts at X 184.516 and 193.484, Z −21.190, clear the street edge by just 15 mm. |
| Workshop and landing | The low body stands 0.360 m inland. The roof projects 0.150 m over the river at 3.00 m height, within the 0.170 m proxy reach. The nearest full envelope stays 6.873 m from the west dock. The smallest low margin to the landing spur is 3.985 m at the quay store. |

## Validation and repeatability

The [existing Qingming validator](../scripts/architecture/verify-qingming-asset.mjs) checks the embedded buffer and PNGs, indexed triangles, finite coordinates, normals, UVs, nonzero area and local calibration. The supplemental pass checks Three.js r187 transformed geometry, unit normals, attributes, material channels, all placements and the shared screen member. Its LOD0 geometry has 12 triangles and changes only in length. The 96 placed stiles are included in triangle counts. Khronos glTF Validator 2.0.0-dev.3.10 reported zero errors, warnings, infos and hints across all 30 files.

| Ten placements | GLB bytes | Triangles | Mesh nodes |
|---|---:|---:|---:|
| LOD0 | 5,673,296 | 28,604 | 136 |
| LOD1 | 3,444,604 | 9,700 | 40 |
| LOD2 | 2,711,248 | 3,684 | 40 |

The [30 review GLBs](../review/phase-12c1/models/) total 11,829,148 bytes. The [30 editable scenes](../blender/worlds/qingming-riverside/modular-samples/) total 10,256,058 bytes and contain 2,743 editable objects. The evidence compares the SHA-256 of each repository copy against the first export. Its relative filenames refer to the independent export directories. Repository copies use just the basename. Only GLBs have a byte-reproducibility claim.

Two initial checks exposed differences between authoring and export.

1. Comparing embedded PNG bytes directly with the source failed for both roughness images across all 30 GLBs. Blender repacks the roughness channels. Comparing the source and embedded sets separately to the [accepted Songzhu receipt](evidence/phase-12b/production/validation.json) matched all six 256 × 256 maps at both stages. The accepted Songzhu GLB hash was checked too.
2. The first Blender reopen stopped at the farmhouse object count. Export batch counts omitted the linked stiles. The original receipt listed 117 timber members after linking, while the saved scene held 125. The verifier restores the eight verified mesh nodes for this legacy receipt and applies the same rule to the other unmarked receipts. The [exporter](../blender/worlds/qingming-riverside/scripts/landmark_samples.py) now records editable counts before linking and marks modular receipts. A fresh three-level farmhouse export under `authoring/h1/smoke/` reopened with 144, 62 and 23 objects respectively, using raw counts. Its GLBs matched the original hashes. Blender logged an extension cache write warning during this isolated export. Export and reopen both exited 0.

The three final commands below exited 0 from the project root with the original `first` and independent `repeat` exports present. The evidence step also requires the original editable files to match the repository copies. For independent regeneration in a fresh directory run the first two checks against the regenerated pair. A newly saved Blender file can have different bytes.

```powershell
node scripts/architecture/verify-modular.mjs .review-output/phase-12c1/authoring .review-output/phase-4-validator/package/index.js
& '.review-output/phase-4-toolchain/blender-4.5.17-windows-x64/blender.exe' --background --factory-startup --threads 1 --python-exit-code 1 --python blender/worlds/qingming-riverside/scripts/landmark_sources.py -- .review-output/phase-12c1/authoring/first .review-output/phase-12c1/authoring/repeat
node scripts/architecture/verify-modular.mjs .review-output/phase-12c1/authoring .review-output/phase-4-validator/package/index.js --evidence
```
