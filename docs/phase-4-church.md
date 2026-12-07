# Phase 4.1 church sample

## Architectural direction

The fictional church carries forward the Phase 3 silhouette of a long nave, slim front bell tower and pointed dark steeple. The MoMA catalogue explains that van Gogh assembled the village from other views and identifies the spire as closer to Dutch examples. The heritage records for Saint-Martin and Saint-Paul-de-Mausole supply regional context for dressed stone, arches and tower openings. CAUE/UDAP guidance supported the clay eaves, restrained exterior trim and timber details. The geometry and textures are original, and the sources are referenced by link. [MoMA object 472.1941](https://www.moma.org/collection/works/79802) · [Saint-Martin historic record](https://pop.culture.gouv.fr/notice/merimee/PA00081443) · [Saint-Paul-de-Mausole historic record](https://pop.culture.gouv.fr/notice/merimee/PA00081452) · [Regional construction notes](https://www.caue13.fr/fiches-conseils-centre-ancien) · [Phase 0 source and rights review](research/03-architecture-and-assets.md)

- The nave uses limestone masonry with arched openings cut into 0.46 m deep wall geometry. The front portal has two stepped orders of dressed stone, recessed timber leaves with individually modeled planks, dark straps and handles, a threshold and two low risers. The flanking bays, rear chancel lancet and three lancets per side have stone sills, jointed arch rings and recessed glazing bars. Selected panes are amber emissive.
- The square bell tower rises from the front of the nave. All four faces have inset louvred openings with staggered timber blades. A small stair slit sits below the front opening. Restrained masonry courses support the layered cornice and the tapered blue-gray steeple. The steeple hips have shallow seams that terminate below the apex.
- The roof combines terracotta material maps with actual geometry along the lower eave course, rake and ridge. Corner quoins, roof boards, arch stones and sill projections provide near-view relief. Small repeated masonry details use original packed base-color and normal maps from the shared library.

## Fit and orientation

The accepted `church` anchor remains at world X 12.0 m, ground-center Y −0.1847 m, Z −64.0 m, yaw −0.035 rad. The foundation uses the accepted footprint elevations, from Y −0.48877594 m under the terrain to Y 0.01827928 m at the wall base. Blender uses one unit per metre with +Z up and its principal facade facing −Y. The GLB pivot is centered horizontally on the bottom of the plinth, with +Y up and its face marker at approximately `(0, 0.507055, 7)` in local glTF coordinates. [Approved Phase 3 anchor](phase-3-world-layout.md#five-replacement-anchors)

| Authoring or export dimension | Value |
| --- | ---: |
| Foundation thickness | 0.507055 m |
| Collidable footprint | 8.8 × 14.0 m |
| Main wall height above foundation | 7.0 m |
| Nave roof rise | 2.6 m |
| Tower height above foundation | 13.3 m |
| Spire height | 7.0 m with 0.10 m overlap into the tower |
| Spire apex above pivot | 20.707056 m |
| Expected spire apex in the world | Y 20.21828 m |
| GLB extents, including high cornice and roof trim | X −4.570 to 4.570 m, Y 0 to 20.707056 m, Z −7.172 to 7.182 m |

The tower center sits 5.54 m forward of the pivot. The nave plan and solid exterior collider use the established footprint and yaw. The long-range spire derives from those same dimensions. The shallow entrance steps project 0.125 m forward and the window frame drip sill extends 0.145 m. Taller eaves and tower cornices are above the player's eye height. The door stands inside its reveal, and the nave stays a solid exterior obstacle.

## Editable workflow

Set `BLENDER_EXECUTABLE` to the verified Blender 4.5.17 LTS executable or use Blender from PATH. From the project root, generate both editable and runtime church files with the same command.

```powershell
& $env:BLENDER_EXECUTABLE --background --factory-startup --python-exit-code 1 --python blender/scripts/generate_church.py
# With Blender on PATH
blender --background --factory-startup --python-exit-code 1 --python blender/scripts/generate_church.py
```

The `SPEC` table controls the dimensions, foundation, entrance center, wall thickness and tower and spire proportions. The script builds independently editable mesh objects with meaningful names, outward normals and metric UVs. The common exporter keeps those objects in the packed editable Blender scene, then batches by material for the self-contained GLB. It exports normals and UVs and uses binary glTF 2.0 with the Y-up conversion. Use `-- --output-root <directory>` for a separate regeneration. [Modeling script](../blender/scripts/generate_church.py) · [Editable source](../blender/source/church.blend) · [Runtime model](../assets/models/church.glb) · [Shared exporter](../blender/scripts/common.py)

## Export and reproduction evidence

| Measurement | Result |
| --- | --- |
| Verified Blender and exporter | Blender 4.5.17 LTS, Khronos glTF Blender I/O v4.5.51 |
| Editable source | 421,208 bytes, 67 named mesh objects, 14 packed material images |
| Editable SHA-256 | `d0c0d511db4b034572d86b2e98b67f275ec607f9420e79a63f525e1c050420ce` |
| Runtime GLB | 1,130,712 bytes, 8 meshes, 8 triangle primitives, 14,658 triangles, 8 materials |
| GLB SHA-256 | `8604852e4acdca4a5116b3c437ebb7768394b9116f305c1119b3c8ae09d0fc67` |
| GLB geometry signature | `989a4c5ab2936042a497d6365711e7cd096710ed543adcee7eb2b270cf4f4145` |
| Embedded textures | Ten 128 × 128 RGB PNGs, about 0.83 MiB with RGBA upload and mipmaps |
| Low wall and step envelope at local Y ≤ 2.527 m | Absolute X ≤ 4.448 m, absolute Z ≤ 7.125 m |

The background generator completed twice successfully, including an alternate output directory. The two GLBs matched byte-for-byte. Both editable files reopened in Blender with matching names, parent links, metric geometry, UVs, material assignments and packed images. Their serialized file hashes differed. A neutral three-quarter Blender Workbench preview was rendered and inspected to check the front arch, side lancets, tiled eaves and steeple mass. Browser captures and integrated placement results are recorded with the phase review. [Shared material library](phase-4-material-library.md) · [Phase 4.1 results](phase-4.1-results.md)
