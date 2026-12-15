# Handscroll Overview · Phase 12C.4A

Choose Qingming Riverside through Painting Selection or open `?painting=qingming-riverside`. The window follows the player, starting over the market in 08. Read from the rural right to the garden left. Five small ticks mark the six principal spans. The left and right frame edges encode the [current reading interval](phase-12c4a-world-artwork-mapping.md). The caption gives the region ID and name, plus the source type.

## Two candidates on the same canvas

The following CSS pixel measurements are from the actual regular Chrome and Edge pages at DPR 1. [Local review instructions](phase-12c4a-instructor-review.md) include the image locations. The comparison uses the same CSS and image, changing only the overview element’s `data-size` property from the default to `compact`. There is no size selector in production.

| Viewport | Wide strip | Compact strip | Why it matters |
| --- | --- | --- | --- |
| 1250 × 1000 fixed frame | 875 × 27 | 550 × 17 | The bridge and gate can be distinguished in the wider view. At 17 px the frame takes up a substantial share of the picture height. |
| 1920 × 1080 | 1120 × 35 | 760 × 24 | The wide candidate keeps both ends visible and leaves the canonical arch clear. The compact one leaves more open sky. |

**Review candidate** — 70vw capped at 1120 px. The entire strip and caption take about 54 and 62 vertical pixels respectively below the title. On narrower desktops the masthead can wrap and move the strip down. Tests include 960 × 660. No mobile layout claim is made.

| Local image | Size | Observation at the 1120 px display width |
| --- | ---: | --- |
| 2048 × 64 | 50,041 B | Readable silhouettes at DPR 1. Falls short of 2240 source pixels for a 2× display at full width. |
| 4096 × 127 | 185,023 B | Selected. Similar outlines and river continuity with room for denser displays. |
| 8192 × 254 | 698,245 B | No clear gain over 4096 at this width. About 3.8× the compressed data. |

This is visual judgment from screen comparisons. Pixel-density headroom is arithmetic. The atlas provides detail examination at a larger scale. The live strip is intended for orientation.

## Integration and teardown

- [Qingming’s module](../src/worlds/qingming-riverside/visual-prototype.js) mounts the [overview](../src/worlds/qingming-riverside/handscroll-overview.js) in the masthead inside `#stage` before the controls snapshot `data-interface`. CSS anchored to the masthead follows its actual height. Percentage edges track width on Fullscreen or resize. No viewport polling is required.
- The existing frame calls `update(x,z)` after navigation. Unchanged coordinates return immediately. A full-width cursor track translates by a percentage of the strip. A compositor hint isolates the moving layer. Only a change in window span rewrites its width. A region change writes the two text nodes. The [overlay CSS](../src/worlds/qingming-riverside/handscroll-overview.css) leaves hit testing to the canvas except on the close button. No extra render pass, texture, scene object, animation loop or global key handler was added.
- The close button clears the checkbox and focuses the canvas. Settings restores it. Clean View and engineering capture use the existing concealed/inert state independently of user choice. A document switch removes the stylesheet, image source, setting and overlay. A new Qingming document starts with the overview on. Starry Night loads none of these modules.
- The [six-region drawing](../src/worlds/qingming-riverside/handscroll-diagram.svg) uses original geometric symbols and a silk-coloured palette. Its silhouette rhythm follows the same source intervals. It contains no exhibition pixels, traces, fonts, remote services or extra runtime dependencies.

## Asset contract

The public [image selector](../src/worlds/qingming-riverside/handscroll-image.js) exports `null`. The local diagram is always available behind the optional photo. A successful decode with width-to-height ratio within 0.3 of 32.21 places a single same-directory JPEG or WebP over the diagram. Invalid names, wrong ratios, missing files or decode failures leave all positioning intact. Missing-file verification deliberately returns 404. The ordinary public page requests no museum image.

For a future owner-approved source, first [verify its provenance and license](phase-12c4a-source-rights.md). Check the original orientation, trim, seams and at least the two bridge and garden positions. Recalibrate if the image coverage differs. In a separate approved change set `panorama` to an object with `file` (a sibling basename such as `approved-scroll.webp`) and `credit` (short visible label), add the authorized file to the explicit build and package inventories, supply any required attribution, links and modification notice in the distributed site, and revise the null-source regression. Query parameters cannot supply an image. The local reviewer copy changes only that selector and adds one verified JPEG after the clean site has been packaged. Never archive the reviewer copy.

[Measurements and checks](phase-12c4a-performance-results.md) · [Source measurements](research/qingming-riverside/phase-12c4a-tiles.json) · [22 tile assessments](phase-12c4a-artwork-coverage.md)
