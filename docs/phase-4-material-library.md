# Phase 4.1 material library

The shared palette supports the church and west branch house in the existing cool and warm nighttime lighting. Colour, normal and roughness inputs translate through glTF metallic-roughness and available emissive properties. The previews use the actual authored and exported resources. [Material implementation](../blender/scripts/materials.py) · [Church inspection](evidence/phase-4/church-lighting.webp) · [House inspection](evidence/phase-4/house-lighting.webp)

| Role | Surface and use |
| --- | --- |
| Limestone masonry and dressed stone trim | Low-relief block courses for church walls and softly varied dressings for lintels, sills, arch rings and quoins |
| Aged lime plaster | Subtle, tileable worn variation on the house exterior. Broad stochastic color and finer normal variation keep the wall readable under blue night lighting |
| Terracotta canal tile | Muted warm-red courses on nave and house roofs, with geometry at the visible eaves, ridges and selected edges |
| Weathered timber and painted shutter | Brown doors, grilles and louvres, and subdued sage shutters. The meshes supply material breaks, hinges and depth |
| Blue-gray window glass and amber emissive glazing | Two opaque surface treatments for depth and warmth. Amber panes use emissive factor and strength. Unlit panes retain their distinct dark color |
| Blue-gray spire and dark iron | Cool slate pattern on the pointed steeple, and restrained fittings and deep recesses |

The images are original, deterministic 128 × 128 PNGs. The generator derives tileable albedo or tangent-space normals from metric UVs, authored course patterns and seeded periodic lattice noise. It packs images in the editable sources and embeds used PNGs in each GLB. Albedo uses sRGB and normals use Non-Color. Glass, emission and iron use factors. The two self-contained samples carry their own used textures, so the decoded-memory estimate counts both assets.

The official validator reported zero errors, five generated-tangent-space warnings for the church and six for the house. Those warnings reflect the choice to export normals and UVs while letting the renderer derive tangent space from derivatives for each normal-mapped primitive. The informational `UNUSED_OBJECT` messages identify UV accessors on three untextured primitives per asset. The browser renders and portable smoke passed with the selected r187 modules. [Recorded validator results](evidence/phase-4/model-metrics.json)

The church embeds 10 images and the house embeds 12. Estimated decoded RGBA8 storage including mipmaps is 0.83 MiB and 1.00 MiB respectively. This estimates only the building maps. Later models can reuse the material vocabulary and review the benefits of shared atlases after sample approval.
