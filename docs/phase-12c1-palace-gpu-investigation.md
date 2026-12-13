# Palace GPU cost · Phase 12C.1

2026-12-13 (Asia/Taipei) · Package A · baseline `400b0586a9edeaba29dfe5283d68b83770dcfb22`

**Most of the measured time is in the main pass.** The full palace view took about 15 ms on the GPU. Timing the reflection alone gave 0.76–0.77 ms. Reverting only these three placements to their proxies for a diagnostic gave 4.00–4.03 ms. The central hall had the largest individual effect. Scale, coverage and submission order mattered even with identical submitted triangle counts. Nothing here warrants changing an accepted landmark.

## Reproduction before instrumentation

The [accepted comparison](phase-12b-production-performance.md) measured 4.39 / 4.37 ms at the palace in Phase 12A.2, then 15.28 / 15.43 ms in Phase 12B.2. Low also rose from 2.17 to 14.70 ms. The new [untouched 12B.2 runs](evidence/phase-12c1/investigation/baseline.json) reproduce the expensive view and exactly match the recorded camera, buffers, population count, active landmark levels, draws and triangles. We used the historical 12A.2 results for context. The three-proxy diagnostic below keeps the other 12B.2 landmarks active, so its workload differs from 12A.2.

| Untouched view | Draws, main + reflection | Triangles, main + reflection | GPU p50 / p95 / p99 ms, first run | GPU p50 / p95 / p99 ms, second run | CPU submit p50 ms, both runs |
|---|---:|---:|---:|---:|---:|
| Review C2 | 132 + 85 | 196,892 + 112,906 | 14.80 / 19.12 / 20.34 | 14.77 / 18.92 / 21.29 | 3.5 / 5.7 |
| Review palace | 79 + 64 | 42,218 + 32,774 | 14.83 / 16.92 / 17.95 | 15.11 / 17.27 / 18.24 | 3.9 / 3.4 |
| Low C2 | 132 + 0 | 189,904 + 0 | 11.51 / 12.58 / 12.89 | 13.56 / 13.90 / 14.02 | 2.7 / 2.4 |
| Low palace | 70 + 0 | 37,598 + 0 | 13.46 / 14.53 / 14.81 | 14.10 / 15.29 / 15.64 | 2.0 / 0.7 |

- Core i7-12700, Windows 11 build 10.0.26300, headless Chrome 159.0.8154.58, Intel UHD 770 / ANGLE D3D11 driver 30.0.101.1002, Three.js r187 WebGL 2. Viewport 1920 × 1080, DPR 1. Review B used a 1920 × 1080 buffer and 640 × 360 reflection. Low A used 1382 × 777 without reflection. Treat Low as a separate preset since resolution, pass count and submitted work all change.
- Fixed L2 at time 6 with environment motion off, medium batched population, 50° FOV and auto LOD. Start at C2 and visit the street pose before the palace pose `[481, 9, 67]` looking at `[476, 5, 49]`. This reproduces hysteresis at the palace, wing and south gate (0 / 0 / 1). Repeat the route in Low. Two warmed 30 s samples per Review view and two 6 s checks per Low view.
- First submission on the fresh baseline page took 152.2 ms of CPU time. First render returned 373.1 ms after world entry. C2 resource transfers through readiness and settling totaled 6,052,880 bytes excluding the document. All 17 GLBs visited on this shorter route totaled 10,589,836 encoded bytes including the bridge. Renderer geometry / texture counts were 126 / 14 at C2, 205 / 14 at the palace and 205 / 13 in Low. The shorter route retains fewer geometries than the original nine-view study. No OS or driver cache flush.

## Isolated palace experiments

All rows use the same Review camera, time, lighting, population, visible cells and Water B. Both passes render even when the timer covers only one. Times are in milliseconds. The first sequence ran the control, 25 short checks at 2.4 s each, then the roof-and-wall candidate. The second sequence ran the reverse order. Control and candidate each have two 30 s runs.

| Diagnostic | Draws | Triangles | GPU p50, runs 1 / 2 | CPU submit p50, runs 1 / 2 |
|---|---:|---:|---:|---:|
| **Control, 30 s** | 143 | 74,992 | 15.03 / 15.19 | 3.60 / 3.50 |
| Main timer only | 143 | 74,992 | 13.79 / 13.82 | 3.10 / 3.70 |
| Reflection timer only | 143 | 74,992 | 0.77 / 0.76 | 3.40 / 3.20 |
| Use three proxies | 125 | 35,672 | 4.00 / 4.03 | 1.90 / 0.80 |
| Hide all three | 113 | 33,944 | 3.45 / 3.43 | 1.70 / 2.80 |
| Hide central hall | 133 | 50,456 | 11.05 / 10.21 | 3.70 / 3.70 |
| Hide wing | 133 | 60,672 | 13.07 / 13.69 | 3.90 / 1.80 |
| Hide south gate | 133 | 72,800 | 14.68 / 15.41 | 3.60 / 3.80 |
| Force LOD0 | 143 | 84,172 | 14.71 / 14.90 | 3.90 / 1.50 |
| Force LOD1 | 143 | 43,232 | 11.91 / 14.18 | 4.20 / 4.00 |
| Force LOD2 | 143 | 38,160 | 11.30 / 11.51 | 3.60 / 3.80 |
| Hide roof tiles | 137 | 64,976 | 13.00 / 13.97 | 3.60 / 4.00 |
| Hide corbel trim | 137 | 69,952 | 13.83 / 14.68 | 3.50 / 2.80 |
| Hide colored timber | 137 | 57,072 | 13.73 / 13.86 | 2.60 / 0.90 |
| Omit central screen strips | 143 | 71,440 | 14.25 / 14.79 | 3.90 / 1.00 |
| Hide warm wall | 137 | 72,616 | 14.18 / 13.99 | 1.80 / 3.70 |
| Hide stone podium | 137 | 69,296 | 13.34 / 13.87 | 4.00 / 3.60 |
| Unlit vertex color | 143 | 74,992 | 14.33 / 14.25 | 3.80 / 1.00 |
| Omit all maps | 143 | 74,992 | 14.40 / 14.82 | 3.90 / 1.00 |
| Keep base color map only | 143 | 74,992 | 14.74 / 14.71 | 3.90 / 1.00 |
| Nearest min/mag | 143 | 74,992 | 15.87 / 15.94 | 4.30 / 3.40 |
| Half scale per axis | 143 | 74,992 | 9.48 / 9.70 | 3.60 / 3.80 |
| Four groups per batch | 233 | 74,992 | 14.63 / 14.62 | 4.10 / 2.20 |
| Omit normal maps | 143 | 74,992 | 14.85 / 14.86 | 3.20 / 3.70 |
| Advance roofs | 143 | 74,992 | 11.39 / 13.33 | 2.60 / 3.00 |
| Advance walls | 143 | 74,992 | 13.51 / 14.38 | 1.10 / 1.10 |
| **Advance roofs then walls, 30 s** | 143 | 74,992 | 14.28 / 13.75 | 0.90 / 1.60 |

### Reading the controls

The initial frame inspection recorded 15 opaque palace-family draws in each pass. Each placement had five role batches ordered colored timber, corbel trim, roof tile, stone podium and warm wall. The central hall submitted 12,268 triangles per pass, the wing 7,160 and the south gate 1,096. All three together account for 41,048 triangles over the two passes.

- **Geometry and visibility.** Proxy mode uses the three registered greyboxes. Hiding the family removes the current meshes without replacing them. Removing a single placement or role can expose previously hidden surfaces. Role tests span all three placements. Corbel trim includes eave supports. Rafter tails also occur in colored timber. The lattice test omits 1,776 triangles per pass from the central hall's timber in a narrow local screen strip, a geometric approximation that can retain parts of bars. Role and visibility deltas interact and should never be summed.
- **Shading.** The GLBs use double-sided materials, linear magnification and trilinear minification. Tests use cloned materials without normal maps, with base maps alone or with all four PBR map slots removed. The unlit test keeps vertex color and material side. Nearest changes both filters using cloned textures. That also changes resource state, so it cannot isolate a sampler instruction cost. Material substitutions preserve the original geometry and are diagnostics only.
- **Submission and resolution.** Split partitions each active index buffer into four groups with the same material, raising combined calls by 90. The half-scale case changes only the main drawing buffer to 960 × 540, leaving the CSS viewport, camera and 640 × 360 reflection target fixed. Roof-only and wall-only advance the corresponding role in opaque render order. The combined case advances roof tiles to −2 and warm walls to −1 with all other orders unchanged. This can change their order relative to the entire opaque scene.

### Screen coverage and overlap

The isolated controller projects only the three active placements through the real camera into a 1920 × 1080 single-sample additive mask. Each front-facing fragment contributes one red unit. The maximum recorded sum was 16, below byte saturation. This probe ignores depth, the rest of the world, back faces and MSAA. Production materials are double-sided. The result estimates potential overlap before occlusion. It provides no direct count of fragments shaded by the production GPU.

| Mask | Frame covered | Mean layers on covered pixels |
|---|---:|---:|
| Union | 49.41% | 4.19 |
| Central hall | 38.06% | 3.86 |
| Wing | 12.32% | 3.80 |
| South gate | 5.78% | 2.32 |
| Roof tile | 20.78% | 1.38 |
| Colored timber | 21.40% | 2.11 |
| Warm wall | 30.12% | 1.69 |
| Corbel trim | 10.16% | 1.38 |
| Stone podium | 23.68% | 2.89 |

Each mask includes geometry hidden by other roles or placements. Percentages overlap. The union covers 1,024,635 pixels with 4,298,093 accumulated intersections.

## What the tests support

1. **Main-pass work dominates at this camera.** The baseline persists with Low A. At fixed Review settings, timing the main pass alone gave 13.79 / 13.82 ms. Reducing main buffer area by 75% lowered whole-frame GPU time by about 36%. The latter affects the entire scene. The strong sensitivity to pixel count, dense surface overlap and order dependence are consistent with rasterization, visibility and depth costs. They leave the mix of depth rejection, bandwidth, driver scheduling and shading unresolved.
2. **Geometry contributes but counts alone predict poorly.** All three at LOD2 still took 11.30 / 11.51 ms compared with three proxies at 4.00 / 4.03 ms. Their full-scene triangle counts differed by only 2,488. Hiding the central hall had a stronger effect than hiding either neighbor. No single role or removal of narrow screen geometry explains the full gap. Hiding one component also changes what lies behind it.
3. **These diagnostics give little support for reducing material quality.** Fixed-geometry unlit, no-map and no-normal tests all stayed above 14 ms. Nearest filtering was slower in both short checks. Splitting into 90 extra draws did not reproduce the measured gap. CPU medians varied enough that the split test cannot assign a reliable per-draw cost. Real streets with many materials and placements still require matched strategy comparisons.
4. **A candidate for further review is to submit large opaque occluders early.** The two 30 s control GPU p50 / p95 / p99 results were 15.03 / 17.26 / 18.31 and 15.19 / 20.23 / 21.02 ms. Advancing roofs then walls gave 14.28 / 16.57 / 18.00 and 13.75 / 16.25 / 17.21 ms with identical calls and geometry. Median submitted frame intervals remained 31.2 ms in all four samples. The two short roof-only results differed by 1.94 ms. The sustained gain remains uncertain on other devices, poses and render paths.
5. **Production remains unchanged.** The [control](evidence/phase-12c1/investigation/full.png) and a repeated control had identical PNG SHA-256 values. Comparing the [reordered frame](evidence/phase-12c1/investigation/roof-first.png) with the control changed 193 of 2,073,600 pixels (0.0093%), maximum channel difference 38/255. Investigate depth ties, inspect both land and reflection views across camera angles and seek instructor review before any adoption. Keep this change experimental.

For ordinary buildings, keep broad opaque faces simple, avoid layering hidden panels under other closed surfaces, reserve small lattice and roof detail for close views, reuse the approved material maps and retain spatially bounded batches. Profile worst-case near facades alongside distant C2. Aim to keep the accepted C2 total at 217 draws and 309,798 triangles or lower through visibility and representation choices, with all accepted scenery preserved.

### Compilation and trace limits

The isolated page's first render returned at 306.2 ms, including 158.0 ms for first CPU submission. Across startup and all tests the wrapper observed 72 `compileShader` and 36 `linkProgram` calls. Their CPU call times totaled about 0.1 and 0.3 ms respectively at browser timer precision. Asynchronous driver compilation can continue after those calls. During warm-up the no-normal variant increased live programs from 11 to 13 with 95.7 ms to the next callback. The no-map and base-only variants reached 13 programs with 72.8 and 64.2 ms to callback. These intervals include scheduling and setup, so they cannot establish compiler duration.

A separate 1.6 s Chrome DevTools Protocol trace after restoring the full scene recorded 52 timed `FireAnimationFrame` events totaling 385.1 ms, maximum 12.44 ms. The filtered trace yielded no separate GPU-task durations. Baseline and ablation collected 4,560 and 7,691 valid GPU samples respectively, with no disjoint events, hidden callbacks, browser errors or context losses.

## How to repeat the experiment

Run these commands from the repository root with the accepted extraction in `.review-output/phase-12b/production/verification/static/`. Verify the archive before serving that extraction. The [harness](../tests/phase-12c1-palace.mjs) checks each runtime SHA-256 against the tracked 149-file inventory before each pass. The ordinary page uses its existing review API. The [diagnostic controller](../review/phase-12c1/palace.js) loads only in a separate copy under `.review-output/phase-12c1/investigation/`.

```powershell
Get-FileHash -Algorithm SHA256 '.review-output/phase-12b/production/verification/into-the-paintings-phase-12b2-verification-web.zip'
node tests/phase-12c1-palace.mjs baseline
node tests/phase-12c1-palace.mjs preflight
node tests/phase-12c1-palace.mjs ablation
```

Archive digest `9f601c3b95229c44409b9153d5d3b4b40549842229bc8643266f0d912e7bb29b`. Each command exited 0. The initial 0.7 s preflight suggested testing submission order at length. The final harness also screens roof and wall order independently. Only baseline and ablation results enter these tables.

- Warm states require a ready bridge, settled landmark requests and frame callbacks followed by 450 ms of settling. Explicit shader warm-up, coverage rendering, readbacks, browser tracing and screenshots are outside timed intervals. The shader variants are exercised before timing. New program or texture bindings can incur additional work during settling.
- GPU time comes from the existing asynchronous `EXT_disjoint_timer_query_webgl2` elapsed queries. Separate main and reflection queries bracket one pass while both are rendered. They sample different frames, so summing their medians cannot reconstruct an exact total. CPU submit includes both passes in every case. The [measurement JSON](evidence/phase-12c1/investigation/ablation.json) preserves exact order, durations, pass counts, GPU samples and tails, submitted frame interval and CPU percentiles, active levels, renderer allocations, browser trace summary and GLB resource timings.
- The diagnostic variants cover one palace view. Browser and WebGL APIs gave no trustworthy GPU clock, temperature, fragment or early-depth counters. CPU work elsewhere on the machine, shared memory, driver state, frequency scaling and trial order remain possible confounders. Compare repeated effects and treat small differences and short-sample tails as uncertain. GPU time alone cannot predict delivered frame rate under the existing scheduler.

The PowerShell check below compares the captured frames on Windows. Local Pillow was unavailable. The built-in bitmap decoder gave 193 changed pixels and maximum difference 38, exit 0.

```powershell
Add-Type -AssemblyName System.Drawing
function Read-PalaceFrame([string]$name) {
  $file = Resolve-Path -LiteralPath "docs/evidence/phase-12c1/investigation/$name.png"
  $image = [Drawing.Bitmap]::new($file.Path)
  try {
    $rect = [Drawing.Rectangle]::new(0,0,1920,1080)
    $pixels = [byte[]]::new(1920*1080*4)
    $data = $image.LockBits($rect,'ReadOnly','Format32bppArgb')
    [Runtime.InteropServices.Marshal]::Copy($data.Scan0,$pixels,0,$pixels.Length)
    $image.UnlockBits($data)
    return ,$pixels
  } finally { $image.Dispose() }
}
$a = Read-PalaceFrame full
$b = Read-PalaceFrame roof-first
$differences = [Collections.Generic.HashSet[int]]::new()
$maximum = 0
for ($i=0; $i -lt $a.Length; $i++) {
  if ($a[$i] -ne $b[$i]) {
    [void]$differences.Add($i -shr 2)
    $maximum = [Math]::Max($maximum,[Math]::Abs([int]$a[$i]-[int]$b[$i]))
  }
}
$differences.Count
$maximum
```
