# Texture ownership in Qingming

The six 256 × 256 PNG sources are original [procedural mineral and timber maps](../blender/worlds/qingming-riverside/scripts/landmark_materials.py). Each set has base colour, tangent normal and roughness data. GLBs embed their own maps. The two flanks require only mineral maps. Each exported role retains its own material, tint, roughness and normal scale. The [receipts](evidence/phase-12b/production/validation.json) include source digests, embedded images and slot mappings.

A padded atlas would couple independent repeats, force UV changes at masonry joints and timber ends, and require mip gutters. Keeping two repeating sets preserves the metric tiling. It trades repeated embedded bytes and transient decode work for simple offline deployment. The cache operates after decode and does not reduce the ZIP or first transfer cost.

[The cache](../src/worlds/qingming-riverside/landmark-textures.js) maps each parsed texture to its GLB image through the r187 parser associations. It compares the full encoded bytes and colour space, UV channel, mapping and matrix, wrapping, filters, mipmaps, anisotropy, format, type, orientation, alpha and unpack properties. Matching does not require HTTPS. Copied PNG slices avoid retaining a complete GLB. Bindings are checked before replacement. Each model owns one reference per unique compatible texture regardless of its number of materials. Duplicate textures are disposed and redundant bitmaps closed unless still referenced. On stop the last owner releases the retained texture and image. No material objects are pooled across files. The Rainbow Bridge keeps its original ownership.

## Observed ownership

[Chrome](evidence/phase-12b/production/chrome-lifecycle.json) and [Edge](evidence/phase-12b/production/msedge-lifecycle.json) each loaded 33 files once over three cycles. Both retained 6 distinct image objects and 6 texture objects after discarding 174 duplicate textures. The three mineral entries had 33 owners each, the timber entries 27 each. Tests also exercise independent sampling properties, last-owner disposal and a decode that finishes after shutdown.

RGBA8 plus a 4/3 mip chain gives 2,097,152 bytes for the six retained textures. Independent allocation of the same 180 references would be about 60 MiB across all levels. This estimate excludes compressed copies, temporary decoding, non-landmark resources, driver overhead and render targets. It is not a GPU heap measurement. Renderer allocation counters vary as meshes actually enter view.
