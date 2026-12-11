# Phase 10 architecture and materials

The Rainbow Bridge reach uses original procedural types for a riverside timber shop, an upper-storey shop, a low rural group, street and bridge stalls, a cut-stone quay, and short wooden landing piers. The same geometry supports the two daylight comparisons. [Architecture module](../src/worlds/qingming-riverside/architecture-prototype.js) · [Daylight comparison](phase-10-daylight-art-comparison.md)

## Local artwork cues

| Directly inspected local crop | Visible feature applied in the proxy |
| --- | --- |
| `tile-08-deck-stalls-and-railing.jpg` | Two rows of tightly spaced, warm fabric-covered bays flank the central aisle. Low-profile stall roofs sit below the strongest arch silhouette. |
| `tile-09-cityward-outer-landing.jpg` | Open worktables and fabric are supported by thin poles. Flat panels and gabled shopfronts mark the transition to permanent buildings. |
| `tile-11-tower-eaves-and-columns.jpg` | Gray tile surfaces repeat fine ribs, dark roof edges lift toward their ends, and pale upper walls alternate with warm columns and cooler painted joinery. This crop supplies a roof and trim reference for the raised shop. |
| `tile-14-shops-and-street.jpg` | Modest shop widths, pale panels, warm framed thresholds and tiled side walls create varied frontage rhythm around an open earth-colored street. |
| `tile-16-wood-framing-and-walls.jpg` | Timber braces, small shaded openings and a taller waterfront plinth sit above the water-facing stonework. |

The owner-supplied National Palace Museum exhibition imagery remains a local research reference. The roof and wall colors below record the reviewed JPEG patches as observations. Real roof construction, exact material reflectance and dimensions require later references. [Phase 8.1 direct analysis](research/qingming-riverside/12-direct-artwork-image-analysis.md) · [Architectural research](research/qingming-riverside/05-architecture-and-materials.md) · [NPM collection record](https://digitalarchive.npm.gov.tw/Collection/Detail/3782?dep=P)

## Original sample types and placement

| Family | Implementation |
| --- | --- |
| Riverside fronts | Eleven shop groups on the two banks. Sheltered fronts use rhythmically spaced posts, inset openings, pale panels, framed doors, dark lattice windows and thresholds. The near bank carries four groups and five small stalls. Seven groups and four stalls build the far-bank silhouette in depth. |
| Gray tiled roof | A curved two-slope mesh rises steeply nearer the ridge and flattens at the eave, with raised edge ends, repeating tile ribs, darker caps and framed gables. Taller shops add a lower roof, balcony rails and narrowed upper bays. |
| Stalls and props | Three cloth hues share the same folded cover profile, lightweight timber frame, counter, crates and pottery. Stall placement uses metre-scale origin, heading and elevation. The bridge uses a shared batched placement recipe. |
| Quay and timber docks | Repeating stone courses form a low water-facing revetment and a capped edge. Two broad-tread wooden docks extend from the quay to about 9.3 m from the river centerline. Uprights, rail-side edging and alternating plank shades are visible in the low-angle study. |
| Vegetation and banners | Twelve small branched riverbank trees use shared canopy and bark materials. Four market banners bend gently from fixed attachment lines at a supplied scene time. Their transforms follow the review clock. |

The district uses Y-up metres with X along the river and a bank datum of 1.2 m. Thirteen near-bank footprints represent the four building bodies, five stalls and four tree trunks. The core walking range of Z=17–23 m passes between shop rows and the water facing edge, with local obstacles such as tree trunks. The smaller doorway and stall items fit within their parent footprint. The dock landings, far bank and bridge belong to the integrated traversal and boat study. [Bridge and walking study](phase-10-rainbow-bridge-composition.md)

## Materials and style separation

The sampled values below are per-channel medians from the reviewed JPEG crops. The prototype choices are authored sRGB material inputs for a shaded scene. Roof and front-wall details use color and shallow original geometry. The build uses plain mesh buffers and Three.js Lambert shading without texture files. View lighting, haze and river choices are controlled separately.

| Surface or ingredient | Direct JPEG sample | L1 material | L2 material |
| --- | --- | --- | --- |
| Gray tile body | `#A19979` from `img3_11.jpg` | `#686D64` | `#56666A` |
| Tile ribs | Same roof observation | `#828578` | `#738285` |
| Light plaster | `#CEC19A` from `img3_14.jpg` | `#D2C5A3` | `#E1D1AE` |
| Timber post and beam | Warm wood observed across `img3_9.jpg` and `img3_16.jpg` by visual inspection | `#6B5040` | `#684334` |
| Ochre and unbleached cloth | Warm stall canopy observed in `img3_8.jpg` by visual inspection | `#BE9C66`, `#C6B38D` | `#CA9F58`, `#E1C599` |
| Quay stone variation | `#93917D` city wall from `img3_11.jpg` | `#959284`, `#A9A391` | `#A39D87`, `#B4AD98` |
| Riverbank foliage | `#7E8064` from `img3_8.jpg` | `#737F5A`, `#8B916D` | `#63864B`, `#8C9F64` |

L1 keeps lower chroma and a smaller warmth difference between plaster, cloth and foliage. L2 brings a cooler roof, clearer warm timber and brighter plaster separation. Style changes update existing shared material instances. A matched composition and one eye-height front view can assess whether the plinth, roof edge, lattice and fabric are distinguishable.

## Mesh validation and reuse

The standalone Node module probe reported 18 meshes with 67,556 triangles for the district, with bounds approximately X −56.72 to +59.68 m, Y −0.10 to +10.51 m, and Z −47.01 to +38.96 m. A six-stall bridge sample with one fabric variant batched into six meshes and 2,328 triangles. The integrated study varies the fabrics and placement. These counts describe generated geometry, with complete-frame browser statistics recorded separately. Positions and normals were finite, switching style kept each position array and mesh count, and resetting banner time to zero restored its initial positions. The walking-surface probe blocked a shop body, a stall and a point in the river, and accepted the interior bank path and bridge approach. A first probe passed footprints as the second walking-surface argument and failed. The corrected probe used the established ground, bounds, footprints signature and exited successfully. [Performance study](phase-10-performance-results.md)

A component smoke test in Chrome 158.0.8127.108 rendered both palettes at 1130 × 680 from the same eye-level camera and time, with zero page errors. The first images showed that the door and window bays read as a broad dark opening. Framed door panels, a pale header, and braced side panels made the individual bays easier to read. The final prototype module passed the same Chrome smoke test after those changes. The component captures are local scratch files and use diagnostic flat banks. The integrated images record the complete scene and artwork review settings. [Integrated daylight comparison](phase-10-daylight-art-comparison.md)
