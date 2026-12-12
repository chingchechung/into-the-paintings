# Phase 10 river rendering comparison

The Qing Court handscroll shows irregular, largely horizontal strokes in open water, denser marks beside stepped quays, and muted river color beneath the bridge and working boats. Review used the local t8 bridge channel and cargo crop and the t18 revetment detail. The roof and boat silhouettes carry much of the contrast. The Phase 8.1 decoded t5 and t18 sample medians, #B2A987 and #ABA282, include the aged reproduction. The prototype uses separate blue-green/ochre material values. [Direct image analysis](research/qingming-riverside/12-direct-artwork-image-analysis.md) · [Water research](research/qingming-riverside/06-water-and-boat-rendering.md)

## What the browser modes render

| Mode | Implemented behavior |
| --- | --- |
| A · Procedural river | One opaque, depth-tested surface across the 26 m channel. Broad drifting color bands, finer broken strokes, bounded grazing highlights, warm shallows, dark quay contact, arch contact and hull wake strokes are generated in the shader. Spatial frequencies and offsets use world coordinates. Fine strokes fade away from the eye. |
| B · Selective reflection | One mirrored camera draws the bridge, selected bank meshes, facade proxies and boats to a reused render target. A separate camera layer excludes other actors, question markers and the water itself. An oblique near plane clips fragments below the water. Small displacement breaks up the projected image. Alpha limits the added color to reflected geometry, and horizontal and target-edge fades blend the result into A. |
| Low / fallback | Both modes draw the procedural river with fewer small ripples and a shorter cargo wake. Low does not retain a reflection target. An unavailable framebuffer falls back to A for the session. Review exposes a test hook that can force the target-unavailable path. |

The width is 640 pixels. Height follows viewport aspect ratio up to 640 pixels. At 1250 × 1000 the target is 640 × 512, at 1920 × 1080 it is 640 × 360. Color is RGBA8 and the depth estimate uses four bytes per pixel. The nominal totals are 2.50 MiB and 1.76 MiB before driver overhead, with zero MSAA, no mip chain and no stencil. The selected camera renders on each Review frame in B. Matching A and B with frozen animation still exercises the extra pass. The main frame counts reset before both passes so the measured draws and triangles include reflected geometry. [River implementation](../src/worlds/qingming-riverside/river-prototype.js) · [Performance measurements](phase-10-performance-results.md)

| Proposed material values | Middle water | Shoal | Stroke accent |
| --- | --- | --- | --- |
| L1 | `#858E75` | `#9A9D78` | `#D3C9A4` |
| L2 | `#668880` | `#859979` | `#C0D2B1` |

These are sRGB material inputs. Distance, bank masks, procedural strokes and the selected alpha-covered reflection change the rendered values. Shadows are not regenerated in the reflection pass. Standard depth testing handles occlusion by the arch, piers and hulls in the complete frame.

## Review evidence and recommendation

A retains the painting's restrained water rhythm and keeps the wake and bridge contacts discernible. B makes the hull and arch more readable in the water, especially from the near bank and at grazing angles. It can exaggerate coherent highlights if the reflection receives too much weight. Early browser frames exposed a broad reflected background at the arch. The selective target now clears to transparent and leaves the procedural color visible wherever the reflected pass contains no selected geometry.

An isolated WebGL 2 Chrome 158.0.8127.108 run cycled A, B, the injected unavailable-target case, and Low. It verified one reflection pass in B at both dimensions, release when unavailable or Low, recovery on return to Review, and no browser console errors. The focused check establishes rendering and fallback behavior. The repeated performance matrix is reported separately. [Performance results](phase-10-performance-results.md)

The initial submission recommended A and kept B available at the same camera, daylight, population, time and quality. The provisional comparison used the Phase 8 +2 ms median and +4 ms p95 GPU allowances. [Original runtime evidence](evidence/phase-10/)

On 2026-12-12 (Asia/Taipei) the instructor selected **Water B** after seeing it in the browser. Review requests one selective reflection pass. Low releases the target and uses Water A, and target unavailability also uses Water A. Water A remains available in the review panel. Any later change to the selected Review behavior requires full-world measurements and instructor approval. [L2 quality comparison and timing](evidence/phase-10/refinement/README.md) · [Instructor checklist](phase-10-instructor-review.md)

All water color, ripples, contact masks and wakes are original procedural shader work. The perspective near-plane equation follows the published oblique clipping method and was cross-checked against the pinned r187 reflector. The bounded surface and its presentation have no museum image textures, generated images or mandatory network assets. [Oblique view-frustum clipping](https://terathon.com/lengyel/Lengyel-Oblique.pdf) · [Pinned r187 Reflector](https://github.com/mrdoob/three.js/blob/r187/examples/jsm/objects/Reflector.js)
