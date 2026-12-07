# Phase 4.1 west-branch house sample

`west-branch-house` is a two-storey roadside house for instructor review. The model keeps the accepted gable mass and street-facing anchor. Shallow stone surrounds, recessed timber joinery and individually curved terracotta courses give the sample enough depth to inspect from the street. [Original anchor and road layout](phase-3-world-layout.md)

## References and design

CAUE 13 and UDAP 13 describe rendered façades, dressed stone details, tall openings, movable shutters, entrance steps and round terracotta tiles as features of older regional centres. The CAUE and Parc naturel régional des Alpilles regional study documents related village and agricultural building types. These are modern observations and renovation recommendations. The sample's bay spacing, shutter colour, recessed stone entry, chimney and two-storey arrangement are original design choices informed by those construction types. The guidance and publication were accessed on 2026-12-07 (Asia/Taipei). [CAUE 13 and UDAP 13 historic-centre guides](https://www.caue13.fr/fiches-conseils-centre-ancien) · [CAUE 13 and Parc naturel régional des Alpilles, *Habiter les Alpilles*, 2012](https://www.caue13.fr/habiter-les-alpilles) · [Phase 0 architecture research](research/03-architecture-and-assets.md)

The front uses two warm upper bays, a dark lower bay and a timber door. The windows have separate stone reveals, projecting sills, timber muntins and shutter boards with hinge straps. Smaller rear and side windows respond to the simpler side elevations. The chimney cap sits below the roof ridge. The roof uses modest gable overhangs, dark undersides, rounded ridge caps and curved canal courses with narrow lap seams. Material microdetail comes from original packed maps. The maps and geometry have no imported photograph, plan, downloaded model or external texture resource. [Shared sample material library](phase-4-material-library.md)

## Placement and clearances

| Reference | Value |
| --- | --- |
| Anchor centre X, centre ground Y, Z | −30.000 m, −0.2944 m, −41.100 m |
| Rotation about world +Y | 1.400796 rad |
| Footing bottom at world pivot | −0.575080 m |
| Plinth top above the local origin | 0.639286 m |
| Wall height above plinth | 5.800 m |
| Gable rise | 2.000 m before the rounded ridge caps |
| Structural footprint and collider | 8.500 × 7.400 m |
| Exported bounds in glTF metres | X ±4.420, Y 0.000 to 8.481, Z ±3.870 |
| Principal entrance marker in glTF metres | (−1.080, 0.639, 3.700), front at local +Z |

Blender uses +Z up and −Y as the principal façade. The GLB uses +Y up, local +Z toward the main street, and a ground-centred pivot at the bottom of the model's plinth. The original proxy's footing gives the world-space Y. Recessing the door and cutting the stone treads into the plinth accommodates the approximately 0.43 m difference between approach ground and plinth top at the entry. The lower tread projects 0.07 m beyond the footprint. The window sills project at most 0.136 m, and the high roof overhang is 0.170 m. The existing rectangular player collider still defines the solid building. A conservative road clearance calculation enlarged both footprint axes by 0.136 m and subtracted the road half-width and player radius. Sampling each roadway centreline at intervals of at most 0.05 m gave the closest point on the west branch, with about 1.46 m of clearance. [Existing site placement and collision definitions](../src/world/village.js)

## Generate and inspect

Run the following from the repository root using the discovered or configured Blender 4.5.17 LTS executable.

```powershell
& $env:BLENDER_EXECUTABLE --background --factory-startup --python-exit-code 1 --python blender/scripts/generate_house.py
```

An optional `-- --output-root <path>` directs a repeat export to a separate directory. The script uses the shared metric workspace and compact material-batched glTF exporter. The editable file retains the named façade, plinth, joinery, roof and chimney parts. The shipped GLB uses matching packed material maps, mesh normals and UVs. [House generator](../blender/scripts/generate_house.py) · [Editable Blender source](../blender/source/west-branch-house.blend) · [Runtime GLB](../assets/models/west-branch-house.glb) · [Toolchain checks](phase-4-toolchain.md)

The neutral Blender inspection reopened the saved source and confirmed readable door recess, shutter and frame depth, tile curvature, eave edge and ground transition. The project's inspector and integrated street views show the exported model using the actual renderer and night lighting. [Instructor review](phase-4.1-instructor-review.md) · [Integration and validation](phase-4.1-results.md)

## Export measurements

| Metric | Measured value |
| --- | --- |
| Editable Blender source | 387,488 bytes |
| Runtime GLB | 502,784 bytes |
| Meshes, primitives, materials | 9, 9, 9 |
| Triangles and exported vertices | 5,808 and 9,110 |
| Embedded texture images | 12 PNG images at 128 × 128 |
| Estimated decoded texture storage | 1.00 MiB as RGBA8, including mipmaps |
| GLB SHA-256 | `2ba47d08ff0c832a9f624e4bf6bfa1445aaaa5e2146c4f1316f5d90be31ca2f8` |
| Geometry verification digest | `b33dd8758aa5c7acd7d69828901a3e3ef014b5e0038e49a96ab845b663120b79` |

Two exports with Blender 4.5.17 produced matching transform, vertex, normal, UV and index data. The final pair also happened to match at the GLB byte level. The editable Blender files saved by the two runs had different byte lengths. Khronos glTF Validator `2.0.0-dev.3.10` reported zero errors. It noted runtime-generated tangent space on six normal-mapped materials and informational unused UVs on three untextured materials. The glTF loader supplies the asset to the existing Three.js r187 renderer, which derives tangent space during shading for those surfaces. [Validation scripts](../scripts/architecture/verify-models.mjs) · [Common exporter](../blender/scripts/common.py)
