# Export and clearance validation · 2026-12-13 (Asia/Taipei)

The baseline is the accepted [eight studies](phase-12b-sample-results.md) at `8f586aef301b2391a4b0da9d40e4ac92fc4c2886`. The integration lead defined placement, unit, kit, export and test contracts. Three parallel assignments covered A+C, B and D respectively. The lead integrated all four, generated the final assets and ran the combined checks. The only source images are the existing original procedural textures. No museum images enter the models.

## Reproduction

From the repository root with the project-local Blender 4.5.17 LTS, its 4.5.51 exporter, Node dependencies and the existing local Khronos package, these commands produced the final receipts with exit 0. Use fresh output names for another run. The Blender source check compares regenerated GLB hashes. Editable file digests identify the exact saved sources. Blender saves themselves need not be byte reproducible.

```powershell
$p = '.review-output/phase-12b/production'
$b = 'blender/worlds/qingming-riverside/scripts'
$env:BLENDER_USER_RESOURCES = Join-Path $PWD "$p/settings"
$blender = '.review-output/phase-4-toolchain/blender-4.5.17-windows-x64/blender.exe'
node scripts/architecture/production-profile.mjs "$p/profile.json"
foreach ($out in 'models','repeat') {
  & $blender --background --factory-startup --threads 6 --python-exit-code 1 --python "$b/landmark_production.py" -- "$p/profile.json" "$p/$out"
}
node scripts/architecture/verify-landmarks.mjs "$p/models" .review-output/phase-4-validator/package/index.js --production
& $blender --background --factory-startup --threads 6 --python-exit-code 1 --python "$b/landmark_sources.py" -- "$p/models" "$p/repeat"
node scripts/architecture/verify-palace-adjacency.mjs "$p/models"
```

Production uses metric Z-up Blender, −Y front, Y-up GLB, +Z front, an identity root and one world transform. Named components remain editable in [33 source files](../blender/worlds/qingming-riverside/landmarks/). The matching [33 runtime files](../assets/worlds/qingming-riverside/landmarks/) are material batches. The ID and suffix are identical across source and export. Packed maps can also be regenerated in each output's textures directory. [All 33 sources reopened](evidence/phase-12b/production/source-check.json) and all 33 repeat GLBs matched. The original eight sample hashes also reproduced independently. The previous gallery and archives remain isolated.

[Validation](evidence/phase-12b/production/validation.json) records per-file hashes, material slots, bounds, budgets, pivots, mesh and triangle counts and engineering results. The common validator checks finite data, indices, degenerate triangles, embedded resources, roots and protected volumes. The Three.js r187 offline loader uses placeholder texture objects for geometric probes. Actual PNG decoding and cache ownership were checked separately in both browsers. Khronos reported zero errors and warnings in all 33 files. All levels stayed within the proposed ceilings. Bounds tolerance is 2 mm, typical ray equality tolerance 0.02 mm.

## Every level

- [Large wooden bridge](phase-12b-production-timber-bridge.md) — 35,890 deck rays across 37 lanes including edges, joints and ramp breaks, maximum residual below 0.001 mm. Both rails start at |X| 4.275 m. All 5,217 underside rays across the 14 m open bay find world Y 3.64 m. Conservative X gaps to dock and hulls are 13.50, 24.55 and 17.80 m.
- [City](phase-12b-production-city-gate-and-walls.md) — the combined validator independently tests 121 depth stations, 12,100 vault and 9,922 lateral rays plus 48 stud rays. It checks triangle edges at the piecewise arch breakpoints (0.03 mm sampling tolerance). The 7.2 m barrel retains 2.8 m spring, 4.9 m crown and 5.22 m minimum stud gap. Flanks meet at Z −31.25 and −16.75. The separate authoring probe in the city note uses a different grid.
- [Garden](phase-12b-production-garden-landmarks.md) — gateway 5.26 × 4.44 m. Island and outlook clear bays measure 4.356 × 2.855 m and 7.788 × 3.655 m. Low posts, plinths, protected passages, canopy heights and accessible causeway/terrace are checked separately.
- [Court and waterfront](phase-12b-production-palace-and-songzhu.md) — production vertices up to 2.1 m above ground remain within the existing exterior solids. The original rear podium overlap required a local visual setback even for the central fallback. The rear edge now ends at Z 44.05 and the rear wall is inset 0.45 m. Pivots, street and collision envelopes stay fixed. The [adjacency test](evidence/phase-12b/production/adjacency.json) checks 27 production pairs plus 21 proxy combinations at 1,125 elevations. The minimum production podium gap is 0.11 m. Adjacent eaves leave 0.08 m in plan and at least 1.0969 m at equal elevations. The smallest gap including proxies is 0.065 m. Existing proxy coping can extend about 20 mm beyond the nominal solid. The narrow joints do not offer a traversable corridor.

[Actual browser routes and fault tests](phase-12b-regression-results.md) complement mesh tests. The geometry is an interpretation of the scroll. No historical identity is asserted for the Songzhu candidate.
