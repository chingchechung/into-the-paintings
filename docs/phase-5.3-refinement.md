# Phase 5.3 foreground cypress correction

The instructor passed eleven of twelve Phase 5.3 checks on `e2cb9ce2956a01103fcd7ead8fb5b72b04874004`. The foreground cypress remained open for review because its low crown exposed a long trunk in Original Painting View. The approved P3 frame and the artwork guide the dark foreground mass. The other vegetation and the five architecture models carry forward from the accepted checks. [Decision log](decision-log.md) · [P3 comparison](phase-3-composition-analysis.md) · [MoMA collection reference](https://www.moma.org/collection/works/79802)

## Lower crown candidates

- **Tapered** extends all four original crown leaders toward the ground and adds four rising branch fans. Its basal shoulders flare later, keeping a narrower opening around the trunk.
- **Full** starts lower, flares earlier and adds two additional fans toward the sides and rear. The fans have separate curved paths and staggered starts to keep the dense lower silhouette irregular at eye height.

Both variants use the original trunk and four leading axes. Crown triangles above local 3.35 m are preserved, as are the 12.25 m apex and original dark green and blue-green albedo and vertex colours in the upper canopy. Two opaque batches still share the bark and foliage materials. The pivot stays at X −4.95 m, Z 68 m, at terrain height. The geometry is three-dimensional around the established ground pivot. [Blender generator](../blender/scripts/generate_foreground_cypress.py)

## Selected full crown

The full crown is the recommended review asset. In the actual matched render its lower sprays reach nearly to the foot of the tree, leaving a short natural trunk and restoring the left foreground mass. The upper pointed leaders, church and major celestial marks retain their established relationships. [Painting-frame candidate sheet](evidence/phase-5.4/cypress-candidates-painting.webp) · [Walking and side candidates](evidence/phase-5.4/cypress-candidates-walking.webp) · [Selected model at additional angles](evidence/phase-5.4/selected-cypress-before-after.webp)

| 1250 × 1000 / 1920 × 1080 projected masks | Phase 4 proxy | Submitted Phase 5.3 | Tapered | Full |
| --- | ---: | ---: | ---: | ---: |
| Full tree silhouette IoU against proxy | 100% / 100% | 82.84% / 82.82% | 95.32% / 95.29% | **97.55% / 97.52%** |
| Foliage pixels in lowest fifth | 42,244 / 49,273 | 9,419 / 10,980 | 35,974 / 41,980 | **42,554 / 49,628** |
| Visible bark pixels | 439 / 514 | 5,172 / 6,022 | 1,332 / 1,525 | **225 / 257** |
| Visible bark extent, pixels vertically | 35 / 38 | 113 / 123 | 34 / 37 | **16 / 17** |
| Village pixels covered | 13,186 / 15,382 | 10,930 / 12,749 | 12,836 / 14,968 | 12,839 / 14,971 |

The selected apex retains normalized coordinates **(0.199947, 0.072423)** and **(0.289025, 0.072423)**. No church pixels are covered and no additional celestial centre is covered in either frame. The original overlap with the outer village stays below the Phase 4 proxy. The independent browser mask, which includes scene occlusion, found **97.35%** full silhouette overlap against the proxy at both proportions and **95.91%** in the lowest 30% of the frame. Rendered visible bark fell from 5,253 to 234 pixels at 5:4, and from 6,132 to 285 pixels at 16:9. [Geometry and overlap metrics](evidence/phase-5.4/cypress-model-comparison.json) · [In-world browser masks](evidence/phase-5.4/cypress-candidate-render-metrics.json)

### Asset and walking clearance

The full GLB has **9,314 triangles, two draw primitives and 347,980 bytes**. The tapered candidate has 8,918 triangles and 335,528 bytes. The two 128² images are unchanged and need about 171 KiB in RGBA8 with mipmaps. Both candidates passed Khronos validation with no diagnostics. Independently regenerated full GLBs are byte-identical, and reopened Blender sources have matching geometry and packed images. The shipped editable scene contains 75 named meshes and both packed maps. [GLB validation and texture hashes](evidence/phase-5.4/cypress-model-comparison.json) · [Editable source and replay audit](evidence/phase-5.4/cypress-source-audit.json)

The sampled lower envelope in the ground-relative 0.22–1.96 m band reaches 1.887 m from the trunk centre. Three circular footprints cover the occupied crown alongside the original 0.3925 m trunk collider. Local X/Z offsets and radii in metres are `(−1.07, 0.28, 1.19)`, `(−0.01, 0.30, 1.23)` and `(1.11, 0.30, 1.28)`. The most extended sampled leaf edge lies 0.100 m beyond their union. With the actor's 0.32 m radius this leaves about 0.221 m sampled clearance to the camera centre. The closest added circle is 4.717 m from the edge of the downhill road before including the player radius. [Ground-relative measurement](evidence/phase-5.4/cypress-model-comparison.json) · [Placement and collision code](../src/world/landscape-layout.js)

## Vegetation coverage correction

The teacher's second request was greater grass and flower coverage. The existing placements replay unchanged. The seasonal ground materials now provide broad cover across both quality presets. The layout adds 168 small decorative instances around seven zones, concentrated in gaps along the descent, village approach and orchard edges. None introduces a new plant archetype or collision obstacle. The closest added model envelope stays at least 0.425 m outside the pavement and the existing building and open-area checks apply to each addition. [Matched surfaces and detail views](phase-5.4-results.md) · [Map and inventory](evidence/phase-5.4/surface-coverage.svg)

## Reproduce

Use the verified Blender 4.5.17 LTS executable on PATH or set `BLENDER_EXECUTABLE`. From the repository root, generate the variants under the ignored review directory. Omit `--output-root` when intentionally regenerating the shipped full variant. [Blender toolchain](phase-4-toolchain.md)

```powershell
$blender = if ($env:BLENDER_EXECUTABLE) { $env:BLENDER_EXECUTABLE } else { (Get-Command blender).Source }
& $blender --background --factory-startup --python-exit-code 1 --python blender/scripts/generate_foreground_cypress.py -- --variant tapered --output-root .review-output/phase-5.4-cypress-candidates/tapered
& $blender --background --factory-startup --python-exit-code 1 --python blender/scripts/generate_foreground_cypress.py -- --variant full --output-root .review-output/phase-5.4-cypress-candidates/full
node scripts/cypress-refinement.mjs --proxy-root .review-output/phase-5-baseline-dist --baseline-root .review-output/phase-5.4-baseline-dist
node tests/phase-5.4-review.mjs --trees --selected full
```

The comparison expects independent static snapshots built from the merged Phase 4 proxy revision `6148c128a5a958ba78b14d851c4dbb3f7ee7c66c` and the submitted Phase 5.3 revision `e2cb9ce2956a01103fcd7ead8fb5b72b04874004`. `--validator` can select a local copy of Khronos glTF Validator 2.0.0-dev.3.10. The script projects the actual triangles for the proxy, submitted cypress and both candidates at the two original viewport sizes, with depth separating bark and foliage. Its isolated tree mask excludes terrain occlusion. Architectural overlaps use the five GLBs and the 26 simplified-house instance meshes at their original positions. [Silhouette comparison script](../scripts/cypress-refinement.mjs)
