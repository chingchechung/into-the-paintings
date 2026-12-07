# Phase 4.0 Blender toolchain

## Executable discovery and verification

PATH and `BLENDER_EXECUTABLE` had no Blender entry. The uninstall and App Paths registries, conventional Blender Foundation paths, user applications and common portable locations yielded no local executable. The review used Blender Foundation's Windows x64 **Blender 4.5.17 LTS** ZIP as a project-local portable tool. The exact archive `blender-4.5.17-windows-x64.zip` was **398,351,060 bytes**. Its SHA-256 `282b9bfc14065d6341c0d70d83992f80bde09d99e0099bff260c94bbec93803d` matched the official manifest before extraction. The archive, executable and Blender user settings are in the ignored `.review-output/phase-4-toolchain/` directory. [Blender 4.5 LTS](https://www.blender.org/releases/4-5/) · [Official archive directory](https://download.blender.org/release/Blender4.5/) · [Official hashes](https://download.blender.org/release/Blender4.5/blender-4.5.17.sha256)

| Check | Observed result |
| --- | --- |
| `blender --version` | Blender 4.5.17 LTS, Windows x64 release, build hash `2f5ec98689b8`, built 2026-11-24 |
| Background Python | `bpy.app.background` true. Bundled Python 3.11.15 |
| Native exporter | `EXPORT_SCENE_OT_gltf`; emitted Khronos glTF Blender I/O v4.5.51 and glTF 2.0 |
| Material export | Embedded albedo and normal PNGs, metallic-roughness properties, emissive glazing, normals and UVs |
| Smoke model | Native Blender save and export succeeded. Editable source 245,457 bytes and GLB 31,940 bytes. The 2 × 3 × 1 m block plus a 5 mm front panel measured **2 × 3 × 1.005 m** in r187, with the front marker at (0.5, 0, 0.5) and two actual WebGL draws |
| Khronos smoke validation | Zero errors. One generated-tangent-space warning for the normal-mapped primitive. [Validation notes](phase-4-material-library.md) |

The saved editable source and GLB were produced by background Blender. Chrome 158.0.8127.108 loaded, measured and rendered the smoke GLB with the same local r187 modules that the world ships. The smoke fixture and results are separate from the runtime models. [Smoke authoring script](../blender/scripts/smoke.py) · [Browser smoke check](../scripts/architecture/smoke-browser.mjs)

## Use a local executable

From the repository root, set `BLENDER_EXECUTABLE` to your Blender executable or use the PATH lookup below. The checked portable package can be selected using the second approach shown in the comments. Use Node.js 22+ for the web frontend. Set `BLENDER_USER_RESOURCES` to an ignored scratch directory for background work.

```powershell
$blender = if ($env:BLENDER_EXECUTABLE) { $env:BLENDER_EXECUTABLE } else { (Get-Command blender).Source }
# For the verified portable copy in this checkout:
# $blender = (Resolve-Path .review-output/phase-4-toolchain/blender-4.5.17-windows-x64/blender.exe).Path
$env:BLENDER_USER_RESOURCES = Join-Path (Get-Location) '.review-output/phase-4-toolchain/settings'
& $blender --version
& $blender --background --factory-startup --python-expr 'import bpy, sys; print(sys.version); print(bpy.app.background); print(bpy.ops.export_scene.gltf.get_rna_type().identifier)'
& $blender --background --factory-startup --python-exit-code 1 --python blender/scripts/smoke.py -- --output-root .review-output/phase-4-smoke
npm.cmd run build
node scripts/architecture/smoke-browser.mjs
& $blender --background --factory-startup --python-exit-code 1 --python blender/scripts/generate_church.py
& $blender --background --factory-startup --python-exit-code 1 --python blender/scripts/generate_house.py
```

Append `-- --output-root .review-output/phase-4-repro` to each generator to produce an independent copy. The verified Khronos validator was downloaded with `npm.cmd pack gltf-validator@2.0.0-dev.3.10 --pack-destination .review-output/phase-4-validator --ignore-scripts` and extracted under the same ignored directory. Use the validator's extracted package directory with the CLI below. Omit `--validator` for the independent project-side structural check.

```powershell
node scripts/architecture/verify-models.mjs --phase-4.1 --validator .review-output/phase-4-validator/package --compare-root .review-output/phase-4-repro
```

Both shipped GLBs matched their independent build byte-for-byte in this run. Geometry checks compare world-node transforms, positions, normals, UVs and indices separately from serialized file hashes. Editable sources reopened in Blender with packed image resources. [Model measurements](evidence/phase-4/model-metrics.json) · [Modeling conventions](phase-4-modeling-guidelines.md)
