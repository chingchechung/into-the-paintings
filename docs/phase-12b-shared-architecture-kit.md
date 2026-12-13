# Phase 12B.1 shared authoring contract

Author in asset-local Three.js (x,y,z) metres, y up, front +Z, origin at pivot. No yaw or placement in geometry. Use one role per component as listed in the sample brief. The exporter creates a single named identity root with assetId, sampleId and +Z empty. Keep model parts split by construction task. Each asset group passes local points into the shared kit. The kit runs inside Blender with mathutils and bpy.

- `k.box(name, role, (x,y,z), (width,height,depth), tone=1)` takes a centre.
- `k.beam(name, role, start, end, width, depth=None, tone=1)` takes endpoints and a rectangular section. For horizontal members depth is vertical thickness.
- `k.post(name, role, (x,y,z), radius, height, tone=1, sides=12)` starts at bottom.
- `k.mesh(name, role, vertices, faces, tone=1)` uses outward winding. Use convex faces.
- `k.roof(name, role, (x,y,z), width, depth, rise, ridge, lift=.20, ribs=16, tone=1)` creates a closed, swept hip roof with raised seams and ridge along X. The centre y is the minimum eave underside. Rise includes crest. Ridge is its length in metres, strictly between zero and width. Width and depth include trim. Count tile seams in the exported mesh when setting the per-roof budget.
- `k.bracket(name, role, (x,y,z), width=.8, height=.36, depth=.68, tone=1)` uses bottom centre, stacked interlocking cantilever blocks, 48 triangles.
- `k.panel(name, role, (x,y,z), width, height, tone=1)` places a framed lattice in XY centred at z with depth .08 m, about 120 triangles. Put a dark backing behind it.
- `k.deck(z)` returns the local timber bridge top, using measured runtime stations.

Tone is a scalar or linear RGB multiplier, applied to the role via vertex colour. Nominal sRGB bases are warm grey for stone and masonry, lighter trim, chestnut for timber and doors, dark grey-green for tile_roof, vermilion for painted_timber, vermilion_timber and colored_timber, blue-green for painted_fascia and corbel_trim, muted green for roof_tile and roof_tile_green, ochre for roof_tile_gold, light warm plaster for infill and walls. Give adjacent elements intentional tonal separation. Keep fine repetition restrained.

## Construction and surface library

[Landmark kit](../blender/worlds/qingming-riverside/scripts/landmark_kit.py) · [Maps and palette](../blender/worlds/qingming-riverside/scripts/landmark_materials.py) · [Exporter](../blender/worlds/qingming-riverside/scripts/landmark_samples.py)

Use round columns on stepped plinths, rectangular ties, short cross-grain seats and repeated screens. The city uses three swept roof lines with restrained trim and a gable cheek. The open island shelter and larger two-tier outlook use independent post grids and shared corner blocks. The palace carries a green skirt and ochre upper hip, while the more modest waterfront building uses a long grey ridge and propped shutters. The roof helper uses four profile intervals and a parabolic lift toward the corners. Continuous hip edges, raised longitudinal tile seams and solid ridge caps carry the silhouette. The eave seam ends have triangular closures. The hidden underside construction, joint layout and values are authored.

Palette swatches are authored in sRGB and converted to linear colour before applying each piece's tone. Vertex colour multiplies the neutral albedo. Blender's packed images and the GLB retain the same colour-space convention. The library imports the approved tile field, PNG writer and material node builder without editing the Rainbow Bridge generators. Mineral and timber surfaces use four octaves of seeded value noise with a smooth warp, seeds 173611 and 173615. Fine height gradients drive tangent normals at strengths 0.32 and 0.27. Base roughness is 0.81 and 0.72. Green carries linear roughness and metallic is zero. Mineral UVs repeat every 0.85 m. Grain projects along the member with a 1.68 m longitudinal period and 0.85 m cross period. No directional light or artwork pixels are baked into the maps.

Each self-contained export uses the same two 256 px repeating sets where both wood and mineral are needed. The wall needs only mineral. The gate fits its proposed two sets. For the other mixed surfaces the samples exceed the provisional count of one set while staying well below the area of one 1024 px set. This preserves independent tiling without boundary bleed. Evaluate a single padded atlas with appropriate UV splits alongside sharing the six unique image hashes at runtime before choosing a production layout. No new texture decoder is needed.

The editable source retains named components grouped by role. Source lighting and a local Cycles camera support inspection. The exporter saves before joining or triangulating the disposable geometry, enables Y-up export and embeds maps. Review placement applies only the inventory yaw and translation. All per-role swatches, image indices, component counts, bounds and checksums are in the [validation receipt](evidence/phase-12b/samples/validation.json).
