# Phase 12A timber railing samples

The Qing Court handscroll's `tile-08-deck-stalls-and-railing` crop shows low upright posts, two long rails and occasional diagonal bracing against the outer edges of the market deck. The broader `tile-08-whole-bridge-and-channel` crop shows open railing silhouettes against the river. `tile-09-cityward-outer-landing` helps establish the change from the deck market to bank activity. The samples use that open rhythm. The caps, collars, through-pegs, chamfers and timber treatment are authored details. The crops provide limited evidence of individual joints and timber species. [Artwork analysis](research/qingming-riverside/12-direct-artwork-image-analysis.md)

| Sample | Modeled treatment | Geometry before GLB export |
| --- | --- | ---: |
| R1 Simple Traditional Timber | Four square-section chamfered posts, two restrained sloping rails per bay and one middle-bay diagonal brace. The post tops have a small end chamfer. | 11 editable mesh objects, 708 triangles |
| R2 Detailed Traditional Timber | Four modeled post collars and cap transitions, shaped top beams, lighter lower beams, the same diagonal rhythm and dark exposed ends of wooden through-pegs. | 27 editable mesh objects, 1,412 triangles |

Both variants follow the accepted deck on the river-facing side at X = −4.22 m. Posts remain on Z = 10, 12, 14 and 16 m, with the center of the lower and upper rails respectively 0.320 and 0.887 m over the deck. Each beam is broken at the applicable runtime deck stations so its visible slope follows the triangulated deck. The base of each post seats 15 mm into the local deck. Its top is at most 1.038 m over that surface. The body-width limits, optional brace and peg placements leave the existing 3.6 m central aisle intact.

| Sample | Verified world X span | Verified world Y span | Verified world Z span |
| --- | ---: | ---: | ---: |
| R1 | −4.291 to −4.149 m | 1.868 to 5.084 m | 9.929 to 16.071 m |
| R2 | −4.298 to −4.142 m | 1.866 to 5.084 m | 9.922 to 16.078 m |

The geometry audit used deck stations extracted from the accepted runtime mesh, with heights evaluated by `deckHeight`. All authoring solids had finite vertices, consistent outward winding and two faces per edge. All triangulated faces had positive area. The sample front lies on the negative X side and uses the project bridge pivot at world `[0, 1.2, 0]` under the authoring and export workflow. [Railing generator](../blender/worlds/qingming-riverside/scripts/rainbow_bridge_railing.py) · [Bridge source](../src/worlds/qingming-riverside/bridge-prototype.js)

The editable `RAIL_POSTS` and `RAIL_BEAMS` collections share `timber_rail`. Side UVs use the member's longitudinal axis for U and the perimeter for V, so procedural grain follows the individual beams, posts and pins. Small per-member tones provide restrained color differences. The exposed peg ends and detailed profiles are geometry. Fine surface grain uses the original texture maps. Paving, stalls and the surrounding proxy can remain independent of the railing assets. [Blender workflow](phase-12a-blender-workflow.md) · [Material and export validation](phase-12a-sample-validation.md)

As an initial scale estimate, a straight repeat of six-metre samples along both sides of the 42 m bridge would use roughly 9,900 R1 or 19,800 R2 triangles before shared terminal posts, merge or LOD treatment. This repeat estimate assumes the same density at every bay. A future asset can reduce the R2 cost by removing peg geometry and simplifying cap and collar profiles at distance. Use the matched bank, river-side and walking-height comparisons to judge where the detail improves the bridge's appearance. [Sample performance](phase-12a-sample-performance.md) · [Instructor comparison](phase-12a-sample-instructor-review.md)
