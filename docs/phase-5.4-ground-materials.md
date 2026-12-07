# Phase 5.4 ground, paving and ridge materials

The hillside now has broad, continuous cover from muted grasses, dry soil and exposed limestone. Small cultivated parcels and drier olive surrounds follow the existing tree and crop groups. The downhill road reads as packed soil with scattered gravel. Limestone paving becomes more prominent after the entry and grades toward compacted soil at the verges and outskirts. These scene choices use regional examples of stony paths, dry grasslands, olive cultivation and limestone relief. [Parc naturel régional des Alpilles landscape mosaic](https://www.parc-alpilles.fr/les-alpilles/des-paysages-remarquables/mosaique-des-paysages/) · [Parc interpretation of rural routes](https://www.parc-alpilles.fr/nos-actions/education-a-lenvironnement-et-au-territoire/linterpretation-du-territoire/) · [MoMA, The Olive Trees](https://www.moma.org/collection/works/80013) · [Asset provenance](phase-5-provenance.md)

## Surface construction

- The regional atlas samples the existing terrain at local metre coordinates. Smooth seeded variation blends green and dry grass, small limestone exposures and dry soil. Gradient strength nudges exposed rock across steeper folds. Oriented masks apply lower vegetation below olive trees and subtle 1.76 m cultivated rows at three authored parcels. The atlas uses the real building anchors to wear back ground at footings and keep threshold approaches clear. [Mask definitions](../src/world/ground-cover.js)
- Ground and roads read the same regional colour and vegetation channel. Near detail uses one tile with separate fine soil, tapering grass-stroke and chalk channels. The material scales the fine variation down from 22 to 112 m. Review and Low share identical broad surface materials. [Runtime](../src/world/ground-materials.js)
- The road shader uses the existing signed-distance clip's edge depth and fades to the adjoining ground at the exact paved edge. The gravel tile repeats every 2.8 m and uses warped positions, varied chip sizes and subdued exposure. Weathered stone repeats every 3.7 m and mixes into the village centre from Z −19 to −42 m. Irregular stone outlines and dusty joints are in the tile. Lighting, terrain height, road positions and indices are the same as the Phase 5.3 reference. [Roads](../src/world/roads.js) · [Geometry signatures and regression](../tests/ground-materials.test.mjs)
- The three existing ridges share one material and reuse the chalk detail channel. Broad elevation bands and slight lateral variation tint the existing colours gently. The original radius, crown and geodata transform are untouched. The unlit ridge layers retain their established relation to the fog-bearing nearer landscape. The matte ground uses the existing Lambert lighting and mesh normals with colour variation in place of additional normal or roughness maps. [Ridge source](../src/world/ridges.js) · [IGN record](phase-2-geographic-data.md)

## Assets and rendering cost

| PNG | Size | Bytes | Role |
| --- | --- | ---: | --- |
| `ground-cover.png` | 512 × 512 | 465,282 | sRGB ground colour plus linear vegetation in alpha |
| `surface-detail.png` | 256 × 256 | 140,288 | Linear soil, blade and chalk channels, 2.2 m repeat for ground |
| `packed-earth.png` | 256 × 256 | 85,080 | sRGB compact soil and gravel |
| `limestone-paving.png` | 256 × 256 | 85,771 | sRGB limestone faces and dark aggregate joints |

The four original PNGs occupy **776,421 bytes** before HTTP headers and an estimated **2,446,672 bytes** for RGBA8 with all mip levels. The build copies them under `assets/materials/ground/`. Terrain and road materials share the same texture objects, and the three ridge meshes share their material. The existing five mesh submissions are reused, with the same geometry and no added render pass. [Foundation and surface snapshots](evidence/phase-5.4/ground-closeups-before-after.webp) · [Asset directory](../assets/materials/ground/) · [TSL implementation](../src/world/ground-material-nodes.js)

The matched Chrome road render displayed the materials on GLSL WebGL 2, forced WebGL 2 TSL and native WebGPU. Every route loaded the four unique local images. With a missing detail map, the other maps continue to render and the affected sampler uses a neutral one-pixel texture. With missing broad cover, the Phase 5.3 surface materials stay visible. Both injected cases kept the world usable on a nested local mount and reported the missing resource. [Integrated browser review](../tests/phase-5.4-review.mjs)

## Matched resolution comparison

The area-wide atlas spans 340 × 385 m including the visual verge. At 256² its footprint is 1.33 × 1.50 m per texel, leaving slender cultivated lines and the field-to-soil transition soft. The 512² sample resolves the low-contrast rows at the same camera and gives the footing masks more samples across their feathered edges. The 256² original detail tiles stay small because they repeat over metre-scale surfaces. The 1024² atlas remains a generation option for future review. [Matched field frame](evidence/phase-5.4/ground-resolution.webp)

Both resolution captures used Chrome 158, fixed Hybrid C at 8 s, Review preset, DPR 1, 800 × 500 and the existing night lighting. The camera was at X −51 m and Z −15.8 m, with the eye 2.4 m above ground, looking toward the western cultivated plot at X −58 m and Z −22 m. Only the broad cover PNG changed between captures. The comparison variant is available via an ignored output directory. The normal build uses the committed 512² atlas.

```powershell
node scripts/generate-ground-textures.mjs
node scripts/generate-ground-textures.mjs .review-output/phase-5.4-256-atlas --cover-size 256
npm.cmd run build
node --test tests/ground-materials.test.mjs
```

The original generator uses seed `188954` for terrain coverage and fixed per-tile seeds for metric detail. Repeated generation into a separate directory with spaces and Unicode matched all four SHA-256 values.

| File | SHA-256 |
| --- | --- |
| `ground-cover.png` | `aad37ad1eb6a78ee497d5edc71eb3f9c82b83dcf76f5a1b23de2b86cc26394d0` |
| `surface-detail.png` | `87f6b9a5453e3f308c758245fc0cac3f33399d460ea34d2b9aecb76f72fcec86` |
| `packed-earth.png` | `bd3f1b53fc18c7be713246bbd4f02951d9f6fdd7afb5a75b2c5dc68d68fad590` |
| `limestone-paving.png` | `382e3a26a7348acf09ec7b4b907558ef665dcf670fa53f415497f12fc1ea0f89` |

Site startup and integrated comparison instructions are in the [Phase 5.4 results](phase-5.4-results.md).
