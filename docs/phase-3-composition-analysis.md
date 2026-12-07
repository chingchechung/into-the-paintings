# Phase 3 composition analysis

The opening is a perspective view of the walkable world. The 5:4 proof frame sets the composition review, and the ordinary desktop view keeps vertical FOV and reveals more on either side. The sky uses the authored world directions from Phase 1. Moving the player changes the foreground and village sightlines. [Camera transition and framing](phase-3-camera-transition.md)

## Artwork reference

Vincent van Gogh's *The Starry Night*, Saint Rémy, June 1889, is oil on canvas, 73.7 × 92.1 cm, MoMA object 472.1941. MoMA describes the village as composed from other views and the cypress as depicted close to the viewer. Its description of sky occupying about three quarters of the picture expresses visual weight. The percentage of visible sky in a rendered depth mask is a different quantity. [MoMA object and uncropped artwork viewer](https://www.moma.org/collection/works/79802) · [Phase 0 composition research](research/01-artwork-and-composition.md)

I used the full canvas displayed from the museum's collection viewer. Locations are approximate visual estimates from the top-left canvas edge and rounded to a sensible precision for brushwork. The tip of the cypress is near **(0.20, 0.06)**, steeple needle **(0.565, 0.63)**, principal swirl **(0.46, 0.32)**, Venus **(0.355, 0.53)** and the centre of the bright lunar motif **(0.905, 0.185)**. These are close to the Phase 0 estimates. The visible village roofs and buildings largely occupy about **x 0.40–0.98, y 0.78–1.00**, with boundaries obscured by near foliage. A dark ridge rises markedly on the right, to roughly y 0.51 near x 0.95, against lower terrain near the centre. The cypress is narrow near the tip and flares much wider near the bottom. The bright Venus halo is distinct from the dense roof band and the steeple sits near the break in the midground. Those relationships guide the prototype. The evidence images depict the project renders. [MoMA publication, Fig. 1](https://www.moma.org/momaorg/shared/pdfs/docs/learn/courses/Thomson_Van_Gogh_The_Starry_Night.pdf#page=2)

## Measurement method

Project coordinates use (0, 0) at the upper left of the frame and (1, 1) at the lower right. The measurement script draws the real world geometry with flat material IDs in independent 500 × 400 and 640 × 360 depth-tested passes. It retains actual triangle positions, instancing, perspective and occlusion. Visible bounding boxes span the opaque pixel extents of the village, its roofs, the church spire and the foreground cypress. The spire measure covers the tapered point above the tower. Its screen position and the cypress tip project the highest mesh vertices. The swirl, Venus and moon project the authored direction vectors using the same view rotation. Sky fraction counts pixels unoccluded by world geometry, and ridge samples give the first visible ridge pixel in each marked column. Road area counts the road mesh, including blended shoulders, and gives an upper bound for perceptually distinct road. The lower-quarter measure divides by the size of that region.

Capture images use Hybrid C at sky time 8 s, identical renderer quality and a fixed 1250 × 1000 frame for the candidate studies. The 1920 × 1080 views show normal desktop framing. Compared values are approximate at the mask sampling resolution. Outlines and position guides express visual intent and carry no claim of a historical scene reconstruction. [Analysis script](../scripts/composition-analysis.mjs) · [Geographic basis](phase-2-geographic-data.md)

## Three rendered studies

| Candidate | Main changes | Visual observation |
| --- | --- | --- |
| [P1 · camera framing](evidence/phase-3/candidate-p1.jpg) | X 0, Z 116, 46.5° vertical FOV, yaw 0 and pitch 0.205 rad. Baseline geometry. | Greater magnification alone leaves the village low. The cypress crowds the left frame and the moon halo approaches the right edge. |
| [P2 · nearer village and pointed tower](evidence/phase-3/candidate-p2.jpg) | X 0, Z 93, 49.5°, yaw −0.012 and pitch 0.18 rad. Two entrance houses advance, their roofs gain rise and the church spire becomes taller. | The village reads more clearly and the church silhouette gains height. The original foreground cypress sits behind this camera, so the near-left vertical mass is missing. |
| [P3 · coordinated hillside and village](evidence/phase-3/candidate-p3.jpg) | X 0, Z 82 with the P2 lens and orientation. Move and narrow the foreground cypress, extend two east houses, raise and lower parts of the closest authored ridge, and curve the opening road right. | The roofs and church read as a wider group between the cypress and the ridge. The cypress frames the scene from within the left edge and the nearest road is visible at lower right. |

P3 is the proposed Gate 3 composition. P2 demonstrates how the shorter view distance helps the rooflines and explains why the foreground must be considered at the same time. P3 keeps the celestial accents and the road accessible while making the village more prominent. The wider walking view and the artistically adjusted skyline invite review in person, especially the cypress overlap, brightness of the village and strength of the right ridge. [Exact candidate data](evidence/phase-3/candidate-parameters.json) · [World adjustments and replacement anchors](phase-3-world-layout.md)

## Phase 2.1 and selected P3

![Project-only diagram of normalized anchors, foreground and village bounds](evidence/phase-3/composition-anchors.svg)

| Matched 5:4 measure | Phase 2.1 | Phase 3 P3 |
| --- | --- | --- |
| Canonical eye, metres | (0, 17.858, 116) | (0, 14.329, 82) |
| Yaw / pitch / vertical FOV | 0 rad / 0.18 rad / 50° | −0.012 rad / 0.18 rad / 49.5° |
| Apparent village width × height, with steeple | 50.0% × 16.0% | 62.2% × 22.25% |
| Visible roof bounding width × height | 48.0% × 6.75% | 61.6% × 8.50% |
| Projected steeple tip and visible spire height | (0.559, 0.690), 3.50% H | (0.563, 0.651), 5.50% H |
| Projected cypress tip and visible cypress extent | (0.188, 0.027), 27.0% W × 87.0% H | (0.200, 0.072), 24.4% W × 92.5% H |
| Principal swirl | (0.460, 0.330) | (0.450, 0.328) |
| Bright Venus | (0.350, 0.530) | (0.338, 0.530) |
| Lunar motif | (0.910, 0.190) | (0.903, 0.189) |
| Visible sky | 53.13% | 54.08% |
| Visible road geometry, full frame / lower quarter only | 4.29% / 17.18% | 1.96% / 7.82% |
| First visible ridge at x 0.85 / 0.95 | y 0.630 / 0.630 | y 0.580 / 0.593 |

The 16:9 view preserves vertical proportions and shows a larger horizontal setting. P3's visible village covers **43.75% W × 21.94% H** at 16:9. The cypress tip moves inward to x 0.289, the moon to x 0.783. Both retain their 5:4 vertical positions. The celestial changes in the comparison come from projection and yaw. The sky orientation remains zero. [Raw metrics at both aspects](evidence/phase-3/composition-metrics.json) · [Baseline and proposed frame](evidence/phase-3/before-after.webp)

## Reproducing the anchor diagram

Build the Phase 3 branch. Supply an independent static build of the merged Phase 2.1 revision `8837b8c74a46511ca316a332877567641bc99697` as the baseline root. The argument is a project-relative path or an explicitly supplied path to the baseline build. The script defaults to the local selected `dist/` and writes the project-only diagram and normalized JSON. [Capture and benchmark commands](phase-3-results.md)

```powershell
npm.cmd run build
node scripts/composition-analysis.mjs --baseline-root .review-output/phase-3-baseline-dist
```
