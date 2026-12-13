# Phase 12B.1 · Reproduction and validation

Run in PowerShell from the repository root. The delivered local tree uses `.review-output/phase-12b/`. Open the [gallery](phase-12b-sample-instructor-review.md) directly if it already exists. For a repeat use a new set of sibling directory names under the same ignored root. The generator and gallery require fresh outputs. Keep all accepted archives, coursework and research outside the copy.

## Ordinary build

```powershell
$r = '.review-output/phase-12b'
New-Item -ItemType Directory -Force $r | Out-Null
npm.cmd ci --cache .npm-cache --no-audit --no-fund
npm.cmd run build -- --output "$r/ordinary"
python -B scripts/architecture/landmark-build-inputs.py "$r/inputs"
npm.cmd --prefix "$r/inputs" run build -- --output ../verified
$base = '.review-output/phase-12a/production-final/zip'
python -B scripts/architecture/check-landmark-baseline.py "$base/into-the-paintings-phase-12a2-verification-web.zip" "$r/verified" "$r/byte-check"
$env:PAINTINGS_BUILD_OUTPUT = "$r/verified"
npm.cmd test
npm.cmd run test:geography
```

The original ZIP was independently checked for 113 entries, 6,165,877 bytes, expected SHA-256 and valid CRCs before use. The first direct Windows build matched 112 files exactly. Git's automatic CRLF checkout added 193 carriage returns to the LF-only `src/worlds/qingming-riverside/bridge-asset.js`. Removing only those carriage returns yields the identical file. The isolated [input helper](../scripts/architecture/landmark-build-inputs.py) verifies that equivalence and supplies the unchanged Git blob for this one path, leaving the checkout, configuration, allowlist and ordinary build script alone. It copies current inputs and the installed Three.js package, without reading any coursework backup. The normal npm build then reproduced all 113 files. The [archive audit](../scripts/architecture/check-landmark-baseline.py) uses the existing deterministic ZIP writer and verifies exact bytes. [Receipt](evidence/phase-12b/samples/baseline.json)

## Editable Blender files and gallery

```powershell
$blender = $env:BLENDER_EXECUTABLE
if (-not $blender) {
    $blender = '.review-output/phase-4-toolchain/blender-4.5.17-windows-x64/blender.exe'
}
$env:BLENDER_USER_RESOURCES = Join-Path $PWD "$r/blender-settings"
$src = 'blender/worlds/qingming-riverside/scripts'
node scripts/architecture/landmark-profile.mjs "$r/profile.json"
& $blender --background --factory-startup --threads 6 --python-exit-code 1 --python "$src/landmark_samples.py" -- "$r/profile.json" "$r/review-assets" --renders
node scripts/architecture/verify-landmarks.mjs "$r/review-assets" .review-output/phase-4-validator/package/index.js
& $blender --background --factory-startup --threads 6 --python-exit-code 1 --python "$src/landmark_samples.py" -- "$r/profile.json" "$r/repeat"
& $blender --background --factory-startup --threads 4 --python-exit-code 1 --python "$src/landmark_sources.py" -- "$r/review-assets" "$r/repeat"
node scripts/architecture/build-landmark-review.mjs "$r/verified" "$r/review-assets" "$r/gallery"
npm.cmd run serve -- 8080 /review/phase-12b/ "$r/gallery"
```

The generator supports `--only timber` or a list of study IDs. During iteration the seven other verified sample folders were retained from the `landmarks` pass and the final timber assembly was regenerated separately in `review-assets`. The clean independent eight-asset export to `repeat` matched every GLB byte for byte. All eight editable files were reopened with Blender 4.5.17 LTS. Their 4,158 separate meshes, packed map digests, image color spaces, collection membership and identity roots passed. The exporter was Khronos glTF Blender I/O v4.5.51. Source .blend files have individual SHA-256 receipts. Their internal Blender metadata may vary across saves. [Source checks](evidence/phase-12b/samples/source-check.json)

## Geometry

The [sample specification](../scripts/architecture/landmark-profile.mjs) narrows the [working inventory](asset-specifications/qingming-riverside/asset-inventory.json) to individual placements, including the short wall, two pavilion sizes and central palace. The [verifier](../scripts/architecture/verify-landmarks.mjs) runs the existing Qingming checker, r187 GLTFLoader and local Khronos validator 2.0.0-dev.3.10. The Node pass checks embedded bytes with placeholder textures. The gallery exercises actual image decoding. All eight GLBs passed with zero Khronos errors, warnings, infos and hints. Checks include finite normals, positions and UVs, index ranges, nonzero triangle area, one identity root, +Z marker, pivot, yaw, bounds, role batches, nonmetallic maps, triangle limits and no external dependencies. [Measurements and hashes](evidence/phase-12b/samples/validation.json)

- Timber passed 5,887 downward rays across seven lanes, including the ±21 m seams and ±13 m transitions. The largest absolute difference was 12.001 mm or less at the recessed joints. The structural underside returned 3.6400 m on 145 rays across the protected 14 m middle. Rail geometry begins at local |X| 4.275 m, matching the collision strip. The existing player limit at X 323.90 remains unchanged.
- The city vault passed 3,300 upward rays over 33 sections, 396 horizontal rays and 64,000 edge/station evaluations against the piecewise-linear profile. The minimum signed residual was approximately −0.001 mm. The 5.60 m opening has a 2.80 m spring and 4.90 m crown over 7.20 m depth. The sampled side rays saw a minimum of 5.2253 m. Vertex extrema at opposing stud tips give the tighter 5.22 m. Both leaf assemblies fit the independent collision strips. The 3.75 m wall segment fits its flank from Z −16.75 to −13.
- The garden threshold's protected box and rays preserve 5.26 m width and 4.44 m height. Each pavilion retains all four post footprints, with clear canopy heights of 2.855 and 3.655 m. Both orthogonal accessible bays were checked. The outlook box includes Q05's approach.
- All 5,628 central palace and 5,616 candidate vertices at or below 2.10 m stayed inside their exterior-only footprints. The other palace variants remain proxies.

## Browser runs

Use a separate console for the test commands. The scripts mount their own local HTTP servers. Run timing scripts sequentially.

```powershell
$r = '.review-output/phase-12b'
node tests/phase-12b-gallery.mjs "$r/gallery" "$r/screens" chrome capture
node tests/phase-12b-gallery.mjs "$r/gallery" "$r/proof" chrome measure
node tests/phase-12b-gallery.mjs "$r/gallery" "$r/proof" msedge measure
node tests/phase-12a-production.mjs --root "$r/verified" --output "$r/verified-bridge"
node tests/phase-9-multiworld.mjs --root "$r/verified" --output "$r/verified-worlds"
node tests/phase-6-review.mjs --root "$r/verified" --output "$r/verified-education" --painting-baseline .review-output/phase-12a/production-final/zip/static
# Independent reruns with the original timeout and assertions
node tests/phase-6-review.mjs --root "$r/verified" --output "$r/verified-per-browser" --painting-baseline .review-output/phase-12a/production-final/zip/static --browser msedge
node tests/phase-6-review.mjs --root "$r/verified" --output "$r/verified-per-browser" --painting-baseline .review-output/phase-12a/production-final/zip/static --browser chrome
# Additional attempts and accepted control
node tests/phase-6-review.mjs --root "$r/verified" --output "$r/verified-education-repeat" --painting-baseline .review-output/phase-12a/production-final/zip/static
node tests/phase-6-review.mjs --root "$r/verified" --output "$r/verified-education-only"
node tests/phase-6-review.mjs --root "$r/verified" --output "$r/verified-education-only" --browser chrome
node tests/phase-6-review.mjs --root .review-output/phase-12a/production-final/zip/static --output "$r/accepted-control" --browser chrome
```

The direct build also ran the three ordinary suites under `ordinary` with outputs `bridge`, `worlds` and `education`. Its Chrome 1920 × 1080 painting comparison differed at eight pixels by at most six channel values. The fixed painting comparison and both Edge frames were exact. See the [results](phase-12b-sample-results.md) for the verified build and the reproduced Chrome experimental startup timeout.

## Iteration record

Initial Blender checks caught excessive roof roll width, coplanar joints and an oversized podium face. Adjusted profiles and member setbacks fixed these. A trial timber shoulder extended 2.5 mm past the endpoint. Its reduced depth restored 42 m. The first revetment reached 1.62 m below the landing and exceeded the sample height allowance. Its base now matches the pile shoes at −1.42 m. Initial review staging failed on copying into a newly created directory with Node's error-on-exist flag. The builder now requires a fresh directory before copying. The first screenshot test waited for Rainbow Bridge in a culled region. It now checks LOD0 on reaching C2. The initial palace sightline was blocked by a proxy roof. The final camera looks from the other side and the same-pose isolated capture exposes the whole facade. Production LODs, final traversal, other variants and cumulative testing remain for separate authorization.
