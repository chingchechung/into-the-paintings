# Phase 5.1 shared materials for the simplified village

The same 26 simplified houses retain their anchor coordinates, footprint, roof shape, height, façade layout and polygon count. The five detailed asset placements and their original fallback proxies follow the Phase 4 code path. Palette changes apply to the simplified houses. [Accepted placement references](phase-3-world-layout.md#five-replacement-anchors) · [Village code](../src/world/village.js)

| Surface | Phase 4.3 catalogue roles and assignment |
| --- | --- |
| Walls and chimneys | Aged, ochre and weathered lime plaster and exposed limestone. Material families follow a fixed sequence keyed by the accepted anchor index. Per-instance tint varies wall tone. |
| Roofs, eaves and chimney caps | Shared terracotta canal tile maps. A fixed set of six subtle tint variations gives neighbouring roofs different warmth. |
| Foundations and stone surrounds | Limestone footings and dressed stone for door surrounds and window sills. |
| Doors, window frames and shutters | Weathered wood grain for doors and frames. Existing shutters alternate among sage, blue-gray, oxblood and charcoal. The existing narrow window bars use dark iron. |
| Windows | Cool opaque unlit glazing. Existing lit openings use the catalogue's warm emissive factor and strength. |

### Shared textures and metric repeats

The build generates a local runtime catalogue from the Phase 4.3 authoring export. It copies 14 used roles and their textures, verifies image SHA-256 and folds duplicate map files by colour space and content hash. The 15 distinct PNGs use 165,941 bytes. With the runtime catalogue, the material subset adds 179,544 bytes to the static build. At full RGBA8 mip chains the textures have an estimated footprint of 1,310,700 bytes, approximately 1.25 MiB. This estimate covers the shared simplified-house maps. The mapped resources are the original 128 × 128 authoring PNGs. [Build script](../scripts/build.mjs) · [Authoring catalogue](../blender/materials/architecture/catalog.json) · [Material provenance](phase-4.3-material-library.md)

At startup all surfaces have scalar colours. One asynchronous local request obtains the catalogue and one shared texture promise serves each distinct image. Albedo uses sRGB. Normal maps use non-colour data, with the catalogue's scale. Roughness, metallic and emissive settings come from the same catalogue. An unavailable map keeps the affected role's scalar colour or vertex normals and allows other maps to load. [Runtime material pool](../src/world/building-materials.js)

Boxes share one unit geometry. Roofs share one geometry per accepted roof form. Their UV axes encode the local face direction, with the run and rise of each sloped face. The shader multiplies these axes by each instance's dimensions and divides by the 1.65 m catalogue repeat. Wide walls therefore receive more repeats than narrow ones, and pitched tiles follow the actual slope distance. Core GLSL and the experimental TSL backends use the same UV axes and scale for albedo and the derivative tangent frame. [Metric surface data](../src/world/village.js) · [Material and UV tests](../tests/building-materials.test.mjs)

### Batching and review

The simplified village uses 14 shared material objects across 16 instanced draws when all batches are visible. The three terracotta batches share one material across the two roof geometries and the box geometry. Once the five detailed models finish replacing their proxies, the equivalent Phase 4 simplified houses use four instanced batches. The isolated simplified-house WebGL 2 render submitted 16 calls and 6,772 triangles. The integrated camera-specific counts and GPU timing are recorded alongside the vegetation results. [Phase 5.3 results](phase-5.3-results.md)

Run `npm.cmd run build` to regenerate the runtime subset under `dist/assets/materials/buildings/`. For the source palette regeneration command, see the [Phase 4.3 material workflow](phase-4.3-material-library.md). Use `node --test tests/building-materials.test.mjs` to verify sharing, fallback and the geometry's repeat distances.
