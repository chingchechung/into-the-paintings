# Phase 4.2 detailed village houses

The instructor accepted the Phase 4.1 church and west branch house after all eleven manual checks. The exact `.blend` and GLB hashes and geometry signatures were recorded at `a48146810f2526253749bff0410e28094143df1d`. The committed verification script compares each accepted file with the historical record. The three new houses are pending Gate 4 review. [Decision D23](decision-log.md) · [Phase 4.1 asset hashes](evidence/phase-4/model-metrics.json)

| House | Architectural treatment | Structural footprint | GLB width × height × depth |
| --- | --- | --- | --- |
| [West branch](phase-4-house-sample.md) | Sage board shutters, lime render, off-centre entry and gabled canal tile roof | 8.5 × 7.4 m | 8.840 × 8.481 × 7.740 m |
| [East branch](phase-4-east-house.md) | Exposed limestone and quoins, blue-gray shutters, four-pitch terracotta hip | 7.5 × 7.9 m | 7.938 × 9.085 × 8.412 m |
| [First cross](phase-4-first-cross-house.md) | Ochre plaster, axial entry, three regular upper bays, paired oxblood louvres and a raised flue rim | 8.3 × 7.1 m | 8.640 × 9.489 × 7.440 m |
| [Second cross](phase-4-second-cross-house.md) | Worn lime and exposed stone, asymmetrical casements, charcoal single shutters and a lower masonry chimney | 8.0 × 6.8 m | 8.340 × 9.315 × 7.140 m |

Each design uses the authoritative anchor dimensions and foundation from the world. The shared generator constructs recessed façade geometry, dominant-plane metric UVs, terracotta tiles and caps, exposed footing and stepped entry geometry, then uses the accepted exporter to create an editable packed `.blend` and a material-batched GLB. The editable scenes retain named meshes and a facade marker. The resulting files use +Y up, principal facade at +Z, and a horizontally centered origin on the foot of the plinth. [Generator](../blender/scripts/generate_village_house.py) · [Cross-street profiles](../blender/scripts/cross_house_designs.py) · [Common export](../blender/scripts/common.py)

## Reproduce and validate

From the repository root, choose the verified Blender 4.5.17 LTS executable via `BLENDER_EXECUTABLE`, PATH or the local portable copy. The optional output root leaves a separate editable scene and GLB for comparison. Run any of the three commands independently. Omit the final `--output-root` argument intentionally when writing the review copies to the checkout. [Toolchain discovery and download evidence](phase-4-toolchain.md)

```powershell
$blender = if ($env:BLENDER_EXECUTABLE) { $env:BLENDER_EXECUTABLE } else { (Get-Command blender).Source }
$env:BLENDER_USER_RESOURCES = Join-Path (Get-Location) '.review-output/phase-4-toolchain/settings'
& $blender --background --factory-startup --python-exit-code 1 --python blender/scripts/generate_village_house.py -- east-branch-house --output-root .review-output/phase-4.4-repeat
& $blender --background --factory-startup --python-exit-code 1 --python blender/scripts/generate_village_house.py -- first-cross-house --output-root .review-output/phase-4.4-repeat
& $blender --background --factory-startup --python-exit-code 1 --python blender/scripts/generate_village_house.py -- second-cross-house --output-root .review-output/phase-4.4-repeat
node scripts/architecture/verify-models.mjs --compare-new-root .review-output/phase-4.4-repeat --validator .review-output/phase-4-validator/package/index.js --output .review-output/phase-4.4-model-metrics.json
$sources = (Get-ChildItem -LiteralPath blender/source -Filter *.blend -File).FullName
& $blender --background --factory-startup --python-exit-code 1 --python blender/scripts/audit_source.py -- --compare-root .review-output/phase-4.4-repeat --output .review-output/phase-4.4-source-audit.json @sources
```

The three repeat exports match each tracked GLB byte for byte. Geometry hashes cover transforms, positions, normals, UVs and indices. The full GLB hash also covers primitive material assignments, image bytes and asset metadata. Packed Blender sources reopen and can be compared by their scene contents. Editables can serialize differently between Blender processes. [All five metrics and validator output](evidence/phase-4-final/model-metrics.json) · [Reopened Blender source audit](evidence/phase-4-final/source-audit.json)

Khronos Validator `2.0.0-dev.3.10` found zero errors in every model. The church and east house each report five `MESH_PRIMITIVE_GENERATED_TANGENT_SPACE` warnings. The other three houses each report six. The exported normals and UVs let Three.js r187 derive each normal-mapped material's tangent basis. Every GLB also reports three informational unused UV accessors on untextured materials. All five embed their textures and use the existing loader without an external decoder.

The east house uses 7,046 triangles, around 17% over the initial 6,000 reference, to show four actual tile pitches, five rounded cap runs and masonry quoins at eye level. Its GLB remains below 0.6 MB with eight primitives and ten images. The first and second cross houses use 5,274 and 4,759 triangles. Each uses nine primitives and twelve images. These are measured review budgets. [Material exports](phase-4.3-material-library.md) · [Runtime comparison](phase-4.4-integration-results.md)
