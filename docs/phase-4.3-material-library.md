# Phase 4.3 reusable architecture materials

The library retains the Phase 4.1 limestone, plaster, terracotta, weathered timber, sage shutters, dressed trim, dark iron, glass, amber glazing and slate roles. Phase 4.2 adds two plasters and three timber tones. The accepted asset binaries and their embedded maps match the Phase 4.1 hashes. The reusable export is an authoring catalog and standalone PNG set. The immersive site uses each model's embedded resources. [Historical palette](phase-4-material-library.md) · [Asset provenance](phase-4-provenance.md)

| Material IDs | Intended use |
| --- | --- |
| `limestone`, `stone_trim` | Exposed masonry, quoins, plinths, sills and door casing |
| `plaster`, `plaster_ochre`, `plaster_weathered` | West lime render, warm first-cross plaster, worn second-cross plaster |
| `roof_tile`, `spire` | Terracotta canal tile and blue-gray slate |
| `timber`, `shutter`, `shutter_blue`, `shutter_oxblood`, `shutter_charcoal` | Timber joinery and house-specific shutter variants |
| `dark`, `glass`, `glow` | Iron fittings, unlit glazing and warm emissive glazing |

There are fifteen material roles and twenty-four standalone map files. All maps are authored tileable 128 × 128 RGB PNGs. At RGBA8 with the full mip chain, a map takes approximately 85.3 KiB and an albedo/normal pair about 171 KiB. All standalone maps together would occupy about 2 MiB decoded with mips if loaded simultaneously. Only maps used by each detailed model are included in its GLB. The five self-contained builds carry 56 map copies, about 4.67 MiB with mips, before any runtime sharing. The five-building renderer continues to use the established batched meshes and simple proxy materials.

The catalog gives each image name, byte size, SHA-256, dimensions and colour space. Treat albedo as sRGB and use no colour-space conversion for tangent normals. The base-colour, roughness, metallic and emissive factors use the catalog's documented linear or scalar values. Emissive strength is 0.78 on `glow`. Models use dominant-plane UV projection at a 1.65 m repeat. A simplified mesh can use metre-scaled UVs and repeat wrapping to match the library. The authored pattern families are staggered masonry joints, repeating canal or slate courses, seeded periodic plaster noise and timber grain. The lattice seeds are 23153 and 14921. Normal maps use periodic finite differences, a strength per material and the same seamless wrap. [Generator](../blender/scripts/materials.py) · [Machine-readable catalog](../blender/materials/architecture/catalog.json)

The rendered inspectable walls and roof edges use the 128² assets together with actual relief geometry. Higher resolution remains unmeasured. Keeping explicit dimensions, hashes and a separate export gives Phase 5 a starting point for measuring texture sharing on the 26 simplified houses.

```powershell
& $blender --background --factory-startup --python-exit-code 1 --python blender/scripts/export_architecture_materials.py -- --output .review-output/phase-4.4-materials
```

Use the discovered executable from the [toolchain procedure](phase-4.2-results.md#reproduce-and-validate). The reviewed export lives at `blender/materials/architecture/`. All map pixels are generated in this repository. [Phase 4.2–4.4 integration](phase-4.4-integration-results.md)
