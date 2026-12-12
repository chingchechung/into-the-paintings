# Phase 12A.1 Blender and browser workflow

The sample source uses **Blender 4.5.17 LTS** (build `2f5ec98689b8`) and its Khronos glTF Blender I/O 4.5.51 exporter. The bridge profile is generated directly from the accepted Three.js bridge. It supplies deck stations, soffit stations and shared dimensions. The engineering part of the model stays in JavaScript. Each geometry module uses profile coordinates and emits named Blender meshes into component collections. The material module builds seeded, periodic maps as local originals. [Bridge profile script](../scripts/architecture/rainbow-bridge-sample-profile.mjs) · [Blender authoring script](../blender/worlds/qingming-riverside/scripts/rainbow_bridge_samples.py) · [Material source](../blender/worlds/qingming-riverside/scripts/rainbow_bridge_materials.py)

The authoring convention is one metre per unit. World `(X,Y,Z)` maps to Blender `(X, −Z, Y − 1.2)`. The asset root is the unchanged bridge landing pivot `[0, 1.2, 0]` in world coordinates. The GLB exports Y-up with local origin `[0, 0, 0]` and a +Z facing reference. Apply this translation only when placing the GLB in the comparison. Named meshes, materials, metric UVs, vertex tones, the reference axis, and the Cycles camera and lights are retained in the editable files. Generated image dependencies are packed in each `.blend`. GLBs join the render meshes by material and embed PNGs, normals, tangents and vertex colours. Triangulation for export is applied after saving the editable authoring mesh. [Model and GLB checks](phase-12a-sample-validation.md)

## Open the review

From the repository root on the prepared development machine, serve the verified gallery output.

```powershell
npm.cmd run serve -- 8080 /review/phase-12a/ .review-output/phase-12a/gallery
```

Open the gallery and select a family, variant and camera preset. Drag to orbit or use the wheel to zoom. Changing the variant within one family retains the selected view. Use the C2 Refined links for the baseline, M1 and M2. Remove `&frame=painting` and use a 1920 × 1080 viewport at DPR 1 for the widescreen match. The separate ordinary copy opens at the original painting selector defaults. [Gallery](http://localhost:8080/review/phase-12a/rainbow-bridge.html) · [Fixed C2 Refined baseline](http://localhost:8080/review/phase-12a/context/index.html?painting=qingming-riverside&review=1&environment-motion=off&frame=painting) · [Ordinary Qingming](http://localhost:8080/review/phase-12a/?painting=qingming-riverside)

## Rebuild the samples and gallery

Use the commands below from the repository root. `BLENDER_EXECUTABLE` can point to a Blender 4.5.17 install on another machine. The reference images are unnecessary for regeneration. For a second rebuild, choose a fresh output suffix. The static verifier uses empty bootstrap coursework.

```powershell
npm.cmd ci --cache .npm-cache --no-audit --no-fund
$phase = '.review-output/phase-12a'
$runtime = "$phase/runtime-rebuild"
$samples = "$phase/samples-rebuild"
$gallery = "$phase/gallery-rebuild"
$blender = $env:BLENDER_EXECUTABLE
if (-not $blender) {
    $blender = '.review-output/phase-4-toolchain/blender-4.5.17-windows-x64/blender.exe'
}
New-Item -ItemType Directory -Path $phase -Force | Out-Null
npm.cmd run build -- --output $runtime
node scripts/architecture/rainbow-bridge-sample-profile.mjs "$samples/bridge-profile.json"
& $blender --background --factory-startup --threads 6 --python-exit-code 1 --python blender/worlds/qingming-riverside/scripts/rainbow_bridge_samples.py -- "$samples/bridge-profile.json" $samples --renders
node scripts/architecture/verify-rainbow-bridge-samples.mjs $samples
node scripts/architecture/build-rainbow-bridge-review.mjs $runtime $samples $gallery
node tests/phase-12a-samples.mjs --root $gallery --output "$phase/browser-rebuild"
npm.cmd run serve -- 8080 /review/phase-12a/ $gallery
```

The local reviewed output is `.review-output/phase-12a/samples-final/`. Open any file beneath `blender/` to inspect its source or under `glb/` to inspect the corresponding material-batched export. It also contains `textures/`, `captures/` and the machine inventory. Git carries the generators, inspection code, measured metadata and JPEG evidence. The editable binaries remain in the ignored local output. [Inventory and captures](evidence/phase-12a/samples/README.md)
