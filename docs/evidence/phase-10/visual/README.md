# Phase 10 Qingming browser captures

The 36 original JPEGs come from the isolated Chrome 158.0.8127.108 capture run on Windows, WebGL 2 on Intel UHD Graphics 770, DPR 1. Scene comparisons are frozen at 6 seconds unless indicated. The 11 labeled comparison boards resize and arrange those same runtime screenshots without cropping. The original files are available at full viewport size. The images show only the procedural scene and synthetic review interfaces. [Capture settings and original file hashes](capture-settings.json)

## Reproduce the browser captures

Run from the project root in PowerShell. This uses a fresh ignored site directory, the empty bootstrap manifest and the local nested test mount.

~~~powershell
npm.cmd ci
New-Item -ItemType Directory -Force -Path '.review-output/phase-10' | Out-Null
npm.cmd run build -- --output .review-output/phase-10/evidence-web
node tests/phase-10-visual.mjs --root .review-output/phase-10/evidence-web --output .review-output/phase-10/evidence-captures --browser chrome
~~~

The recorded run used `node tests/phase-10-visual.mjs --root .review-output/phase-10/verified-web --output .review-output/phase-10/captures --browser chrome`.

The capture runner opens `/course/digital-electronics/into-the-paintings/?painting=qingming-riverside&review=1&environment-motion=off` on a loopback server. It holds geometry, population placement, rendering profile and time constant for each daylight or water pair. The [settings inventory](capture-settings.json) records the actual camera position, yaw and pitch in radians, vertical FOV, renderer buffer, active water mode and reflection target. The two interactive screenshots have capture sequences in the inventory. The runner does not emit exact pose snapshots for those two steps. [Capture runner](../../../../tests/phase-10-visual.mjs) · [Teacher review](../../../phase-10-instructor-review.md)

## Composition and walking views

| Comparison | Original screenshots |
| --- | --- |
| [C1, C2 and C3 at 50°](compare-composition.jpg) | [C1 lower bank](composition-c1.jpg) · [C2 raised terrace](composition-c2.jpg) · [C3 alternative near-bank angle](composition-c3.jpg) |
| [C2 lens comparison](compare-lenses.jpg) | [44°](composition-c2-44-degrees.jpg) · [50°](composition-c2.jpg) · [56°](composition-c2-56-degrees.jpg) |
| Recommended C2 at both sizes | [1250 × 1000](composition-c2.jpg) · [1920 × 1080](canonical-desktop.jpg) |
| Viewpoint on the walking route | [Near-bank path](near-bank-walking.jpg) · [Bridge approach](bridge-approach.jpg) · [Market close view](market-close.jpg) · [Oblique river](oblique-river.jpg) |

C1 gives the arch a strong silhouette and crops the cargo stern at the far left. C2 retains the boat, arch, stalls and an immediate path on the right. The near porter occupies part of C2's right edge in the fixed snapshot. C3 shows the opposite bridge approach and hides the main cargo boat behind the bridge at the matched scene time. C2 at 44° puts the hull near the left edge. The 56° lens leaves more bank and market context at a smaller projected bridge scale. [Composition report](../../../phase-10-rainbow-bridge-composition.md)

## Daylight and water

| Matched comparison | Original screenshots |
| --- | --- |
| [L1 and L2 at C2](compare-daylight-canonical.jpg) | [L1](daylight-canonical-l1.jpg) · [L2](daylight-canonical-l2.jpg) |
| [L1 and L2 at the walking viewpoint](compare-daylight-walking.jpg) | [L1](daylight-walking-l1.jpg) · [L2](daylight-walking-l2.jpg) |
| [Close roof, timber, plaster and canvas](compare-materials.jpg) | [L1](material-close-l1.jpg) · [L2](material-close-l2.jpg) |
| [Water A and B at C2](compare-water-canonical.jpg) | [A](water-canonical-a.jpg) · [B](water-canonical-b.jpg) |
| [Water A and B at the low bank](compare-water-low-bank.jpg) | [A](water-low-bank-a.jpg) · [B](water-low-bank-b.jpg) |
| [Water A and B along the river at a grazing angle](compare-water-oblique.jpg) | [A](water-oblique-a.jpg) · [B](water-oblique-b.jpg) |
| [Water A and B near the bridge approach](compare-water-approach.jpg) | [A](water-approach-a.jpg) · [B](water-approach-b.jpg) |
| Cargo geometry and oar placement | [Boat at the arch, 15.2 s](cargo-at-the-arch.jpg) · [Boatman and lowered rig, 11 s](boatman-close.jpg) |

L2 strengthens color separation in the water, roof and timber. L1 maintains an earthier, lower-contrast foreground. B shows a readable hull and arch reflection at C2 and the low bank. The oblique view has a prominent foreground tree and shows the reflection around it. The bridge-approach camera has little visible water, so the effect of B is small there. [Daylight study](../../../phase-10-daylight-art-comparison.md) · [Water study](../../../phase-10-water-rendering-comparison.md)

## Actors, integrated scene and interaction

| Capture | Evidence |
| --- | --- |
| [Population comparison](compare-populations.jpg) | [Sparse](population-sparse.jpg) · [Medium](population-medium.jpg) · [Dense](population-dense.jpg). The comparison viewpoint recorded 10 of 20, 23 of 40 and 50 of 80 actors in its camera visibility estimate. |
| Close character samples | [Pedestrian](character-pedestrian.jpg) · [Vendor](character-vendor.jpg) · [Porter](character-porter.jpg) · [Boatman](boatman-close.jpg) |
| [Recommended Review and Low](compare-quality.jpg) | [Integrated Review](integrated-review.jpg) · [Integrated Low](integrated-low.jpg). Both viewports are 1920 × 1080. The Low render buffer is 1382 × 777. |
| UI and education | [Clean View](clean-view.jpg) · [Temporary Q01 dialog](temporary-question.jpg) |

The integrated scene uses C2 at 50°, L1, A and the medium batched population. The two quality images demonstrate preserved geometry and composition. Frame cadence and measured costs are reported separately. [Actor and population study](../../../phase-10-character-and-population-prototypes.md) · [Performance results](../../../phase-10-performance-results.md)
