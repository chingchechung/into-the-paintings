# Phase 12A.2 production Rainbow Bridge

The instructor accepted all seven Gate 12A.1 checks and selected M2 / P1 / R1 / A1 on 2026-12-13 (Asia/Taipei). This asset was produced on the existing PR #15 branch from approved sample commit `d2867d99f5e07375fedde4f991516e18ca9ef236`. The original C2 Refined position, 50° FOV, L2, Water B, population and six-second start remain the canonical comparison. [Instructor acceptance](phase-12a-sample-instructor-review.md#教師驗收紀錄) · [Review evidence](evidence/phase-12a/production/README.md)

## Model and materials

The 42 m bridge uses the existing triangulated profile across both springings, the full intrados and the Z ±21 m landings. M2 uses radial joints, three continuous raised bands and staggered horizontal courses. P1 uses rectangular slabs with recessed seams on both ramps and across the market. R1 uses longitudinally mapped posts, twin beams and spaced diagonals on both sides. The A1-derived faces at either bank use separately offset joint patterns, raking fascia and flush landings. The complete span continues through the former sample boundaries. All surface maps are original. [Blender generator](../blender/worlds/qingming-riverside/scripts/rainbow_bridge_production.py) · [Local artwork analysis](research/qingming-riverside/12-direct-artwork-image-analysis.md)

The four slots share two tileable sets, stone and timber. Each set uses three 256 px embedded PNGs for sRGB base colour, linear tangent normal and packed linear roughness. Nonmetallic warm-grey stone uses seeded multiscale value noise, restrained mottling and a 0.32 normal scale. Timber uses seeded elongated grain, smooth warp and a 0.27 normal scale. Rail UVs follow each timber member. Stone repeats approximately every 0.85 m. Fine texture comes from the maps. The three arch bands, slab joints and rail silhouettes are geometric. Matched before/after views apply the Phase 12A.1 material functions and production sets to the same LOD0 geometry. [Material generator](../blender/worlds/qingming-riverside/scripts/rainbow_bridge_production_materials.py) · [Matched images](evidence/phase-12a/production/README.md#materials)

| Export | Triangles / budget | GLB bytes | Meshes / slots |
| --- | ---: | ---: | ---: |
| LOD0 | 21,966 / 26,000 | 2,594,612 | 4 / 4 |
| LOD1 | 8,741 / 10,920 | 1,167,916 | 4 / 4 |
| LOD2 | 4,007 / 4,160 | 664,464 | 4 / 4 |

The same six images total 226,442 encoded bytes in each export, approximately 2 MiB combined in RGBA8 with mipmaps. LOD1 combines larger courses and removes small bevels. LOD2 uses larger surface strips and simplified rail components with the same arch and deck grade. The asset receipts give the individual images, hashes, bounds and geometry. [Asset inventory](evidence/phase-12a/production/production-validation.json) · [Placement, switching and caching](phase-12a-production-runtime.md)

## Blender sources and reproducible export

The editable source retains 1,068 construction meshes, six packed images and one identity root. Blender 4.5.17 LTS and Khronos glTF Blender I/O 4.5.51 exported metre-scale Y-up GLBs with a +Z facing marker. All runtime levels apply the world pivot `[0, 1.20, 0]` once. Export geometry is batched by material after saving the editable Blender file. [Editable source](../blender/worlds/qingming-riverside/hero-assets/rainbow-bridge.blend) · [Authoring receipt](evidence/phase-12a/production/authoring.json)

```powershell
npm.cmd ci --cache .npm-cache --no-audit --no-fund
$out = '.review-output/phase-12a/production-rebuild'
$blender = $env:BLENDER_EXECUTABLE
if (-not $blender) {
    $blender = '.review-output/phase-4-toolchain/blender-4.5.17-windows-x64/blender.exe'
}
node scripts/architecture/rainbow-bridge-sample-profile.mjs "$out/bridge-profile.json"
& $blender --background --factory-startup --threads 6 --python-exit-code 1 --python blender/worlds/qingming-riverside/scripts/rainbow_bridge_production.py -- "$out/bridge-profile.json" $out --renders --before-materials
node scripts/architecture/verify-rainbow-bridge-production.mjs $out .review-output/phase-4-validator/package/index.js
```

The three validated runtime binaries are in [hero-assets](../assets/worlds/qingming-riverside/hero-assets/). A second export reproduced their exact bytes. The earlier-material comparison GLB stays in the ignored authoring output.

## Static review and archive

```powershell
node scripts/architecture/package-rainbow-bridge-verification.mjs .review-output/phase-12a/production-new-zip
npm.cmd run serve -- 8080 /review/phase-12a/ .review-output/phase-12a/production-new-zip/static
```

Use a fresh output directory for each build. Open the nested review link and use **Settings → Rainbow Bridge** to change treatments. In ordinary Qingming the bridge chooses the detail level automatically. The verification ZIP is at `.review-output/phase-12a/production-final/zip/into-the-paintings-phase-12a2-verification-web.zip`. Two independent builds produced the same **6,165,877-byte** ZIP with 113 runtime files and 15,429,511 uncompressed bytes. The only assignments file is the empty bootstrap manifest. SHA-256 `d8a009f625f16be1b25f558013b48f99854cadf3c90cced5ed2c9c8ead6ff2d8`. [Runtime inventory](evidence/phase-12a/production/runtime-inventory.json) · [Nested review](http://localhost:8080/review/phase-12a/?painting=qingming-riverside&review=1&environment-motion=off)

## Engineering output

Every GLB passed the full Qingming asset checker and Khronos glTF Validator with zero errors and warnings. Each level has **139,689 deck rays** at 1 cm longitudinal intervals plus exact runtime profile stops and both seams. LOD0 and LOD1 recess up to **9.0002 mm** at joints, with a maximum positive residual below **0.0003 mm**. LOD2 agrees within 0.0002 mm. Every deck and soffit ray found a surface. The rails stay in the accepted side envelope and the measured rail top is approximately 1.038 m above the deck.

The aperture check covers the complete arch, springings, bands, foundations and intrados. It intersects triangle edges with the runtime profile planes and checks **67,089 soffit rays per level**. The smallest signed residual was approximately −3.13 μm relative to the current aperture. The resulting conservative clearance of **0.604521–0.604524 m** agrees with the accepted **0.6045242518338343 m** to within 0.000004 m. Across **11,521** timestamps at 0.025 s through one full cargo loop, the minimum clearance bound against the live animated cargo mesh boxes was **1.316227 m**. These boxes include the hull, cabin and cargo, rigging, oars, bob, pitch and roll. Cargo stayed at least 3.497 m from the dock boxes. The moored skiff remained at least 19.282 m clear along X from the bridge and 16.504 m from the dock boxes. [Clearance, rail and deck measurements](evidence/phase-12a/production/production-validation.json)
