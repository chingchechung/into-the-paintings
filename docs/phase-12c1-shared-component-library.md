# Phase 12C.1 · Shared architectural details

[H1 field notes](phase-12c1-rural-house-samples.md) · [S1 field notes](phase-12c1-shop-samples.md) · [Dimension and validation contract](phase-12c1-building-placement-contract.md)

## From proxy to editable asset

The [profile reader](../scripts/architecture/modular-profile.mjs) resolves a placement against the inventory, landmarks, ground, actual solid and adjacent road. The ID seeds the finishes, opening arrangement and shade configuration. One configuration drives all three levels. The eave elevation is computed from the host envelope, the front is local +Z, and each model has a ground-center pivot. Yaw follows the intended street. There is no world-space scaling of buildings. Closed leaves, visible jambs and shallow steps signal exterior-only access.

The [ordinary kit](../blender/worlds/qingming-riverside/scripts/modular_buildings.py) extends the [landmark kit](../blender/worlds/qingming-riverside/scripts/landmark_kit.py). The [exporter](../blender/worlds/qingming-riverside/scripts/landmark_samples.py) accepts optional assembly and post-save linking callbacks. Historical callers retain their original assembly, selection, material and export defaults. The expanded palette is applied only within the dedicated modular Blender invocation. The Blender Z-up scenes retain independent parts, cameras, lighting, UVs and packed generated maps. GLBs contain Y-up meshes and front metadata, without lights or cameras.

| Component | Reuse boundary | Variation |
|---|---|---|
| Roof, ridge, tile strips | Existing curved hip profile plus H1 gable sections generated to size | Ridge setback, tile count, eave height, corner lift |
| Posts, beams, seats, braces | Metric kit primitives | Bay spacing, tie spans, rafter positions and optional lintel knees |
| Lime panels and ends | Continuous wall bodies and separate timber | Local tone, loft height, end studs, vents and rear panels |
| Doors and thresholds | Shared closed double leaves, trim and step | About 2.03–2.06 m tall leaves, 1.48–2.04 m nominal widths |
| Windows and shutters | Shared screen, rails, blind recess and folded shutter construction | Light width, sill and transom, optional counter and shutters |
| Fine window stiles | One linked 12-triangle stock section at LOD0 | Fixed 32 × 30 mm cross section, length only along local vertical |
| Sunshades | S1 scaled by bay layout, separate hem and short arms | Rolled, short or posted at the two existing solid centers |

## Color, texture and geometry

The six roles are `timber_frame` and `roof_tile` in both families, `lime_wall` and `stone_threshold` for H1, and `wall_infill` and `awning` for S1. Stone at an S1 doorstep uses a cool mineral vertex tone in the infill batch. The bare front keeps a furled blind. No sign text, palace gilding or additional material is needed. All textures come from the project's [original procedural map generator](../blender/worlds/qingming-riverside/scripts/landmark_materials.py). The project owner supplied the artwork references for local research. No reproductions are embedded in the meshes, maps, evidence or website.

Near roofs carry explicit tile rhythm. The intermediate stage removes the fine bars, tile runs and much of the small trim. At distance the main mass, ridge and dark openings remain. Each complete variant uses four role meshes per LOD. LOD0 also carries linked transforms for the stiles. They travel in the same GLB and can be instanced or folded back into the timber mesh. Each member keeps common UVs. The runtime applies the same seed tint to vertices in A/C or to instance color in B. [Runtime comparison](phase-12c1-instancing-and-batching.md)

## Reproduction on the project machine

The [editable scenes](../blender/worlds/qingming-riverside/modular-samples/) and [GLBs](../review/phase-12c1/models/) are the first export. They are outside the runtime allowlist. Run in an unused output directory. The recorded first and second exports used `.review-output/phase-12c1/authoring` with the same arguments. This example uses a new directory and the local, previously verified Blender installation. The script path and target can also be used with an explicit Blender 4.5.17 executable on another machine.

```powershell
$root = '.review-output/phase-12c1/authoring/rebuild'
New-Item -ItemType Directory -Path $root -ErrorAction Stop | Out-Null
$env:BLENDER_USER_RESOURCES = Join-Path $PWD "$root/settings"
$exe = '.review-output/phase-4-toolchain/blender-4.5.17-windows-x64/blender.exe'
$tools = 'blender/worlds/qingming-riverside/scripts'
node scripts/architecture/modular-profile.mjs "$root/profile.json"
foreach ($pass in 'first','repeat') {
  & $exe --background --factory-startup --threads 4 --python-exit-code 1 --python "$tools/modular_buildings.py" -- "$root/profile.json" "$root/$pass"
  if ($LASTEXITCODE -ne 0) { throw "Export failed $pass" }
}
node scripts/architecture/verify-modular.mjs $root .review-output/phase-4-validator/package/index.js
& $exe --background --factory-startup --threads 1 --python-exit-code 1 --python "$tools/landmark_sources.py" -- "$root/first" "$root/repeat"
```

The GLB comparison checks against the supplied files. Blender save bytes can vary. The [first-export receipts](evidence/phase-12c1/authoring/validation.json) record the observed editable hashes. The metadata count correction, smoke regeneration and roughness repack check are detailed in the placement report.
