# Qingming asset validation and replacement

Use the project's single-binary inspector and pinned Three.js r187 `GLTFLoader` to audit a proposed GLB. The checker validates the root, +Z marker, single local data buffer, active triangle geometry, finite vertex transforms, named materials, textures, bounds and declared budgets. Required external resources and geometry decoders fail the offline check. The checker reports SHA-256 and audits embedded PNG/JPEG headers and sizes. In Node it supplies terminal placeholder textures to the loader. Actual pixel decode, UV appearance, material response and light require browser review. [Verifier](../../../scripts/architecture/verify-qingming-asset.mjs)

The inventory includes candidate local bounds, protected opening boxes for the major spans and gates, and upward-facing deck samples for both bridges. The verifier rejects any render triangle entering a protected opening volume. Its rays check the visible bridge deck height against the accepted walking profile. Clearance checks are independent of the detailed collision mesh. They cover the selected samples and protected volumes. Independently verify the full moving boat envelope and the complete approaches, rails and height transitions in the runtime. [Machine-readable contract](asset-inventory.json)

```powershell
node scripts/architecture/verify-qingming-asset.mjs `
  .review-output/phase-12a/export/rainbow-bridge.glb `
  --asset rainbow-bridge --spec docs/asset-specifications/qingming-riverside/asset-inventory.json
```

## Integration contract

Keep a placement record keyed by the stable asset ID. The current procedural proxy and collision are the starting geometry and visibility fallback. Decode and validate a candidate asset, apply the approved placement transform, then replace the matching visible proxy after successful loading. Keep the existing proxy visible for any unavailable or invalid export. Retain simplified collision volumes, walking profiles, entry openings, boat routing envelopes and the spatial-cell identity. A visually detailed mashup of bridge, stalls and river may be convenient for art review. Runtime replacements should preserve each functional component and ownership boundary.

For closed buildings, check that the registered setback and solid footprint account for low additions, especially awning posts and steps. Check both directions on the adjacent routes and approach nearby question pockets. For bridges and arches, walk both ways at 3.8 and 5.7 m/s, compare terrain seams, check both shore and walk-height views, and preserve the cargo passage. Check Canonical View at its working framing and L2 / Water B, the applicable review candidate, fallback and temporary learning workflow. Store a versioned machine-readable receipt outside the runtime allowlist.

## Disposable calibration

The portable Blender 4.5.17 LTS tool created a three-mesh frame with one embedded 2 × 2 PNG. The offline r187 decode measured 36 triangles, centre pivot (0, 0, 0), front marker (0.35, 0.20, 1.60) m, and dimensions 2.40 × 3.00 × 3.20 m. The protected opening and three top-plane samples passed. The pinned local Khronos validator independently reported zero errors, warnings, infos and hints. Automatic tests also reject blocked openings, reversed facing and external image URIs. Both the authoring exercise and its outputs are split from actual production objects. [Calibration receipt](../../evidence/phase-11c/asset-calibration.json) · [Focused tests](../../../tests/phase-11c-assets.test.mjs)

```powershell
$blender = if ($env:BLENDER_EXECUTABLE) { $env:BLENDER_EXECUTABLE } else {
  (Resolve-Path .review-output/phase-4-toolchain/blender-4.5.17-windows-x64/blender.exe).Path
}
$env:BLENDER_USER_RESOURCES = Join-Path $PWD '.review-output/phase-11c/blender-settings'
$calibration = '.review-output/phase-11c/calibration/new-fixture.glb'
& $blender --background --factory-startup --python-exit-code 1 `
  --python blender/worlds/qingming-riverside/scripts/calibrate.py -- $calibration
node scripts/architecture/verify-qingming-asset.mjs $calibration `
  --spec tests/fixtures/phase-11c-calibration.json --asset qingming-coordinate-fixture
node --test tests/phase-11c-assets.test.mjs
```
