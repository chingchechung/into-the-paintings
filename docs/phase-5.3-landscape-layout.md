# Phase 5.3 landscape layout

The layout uses seed `188906`, metric coordinates and terrain height from the existing walkable mesh. The cypress anchor, older grove and field walls keep their Phase 4 site coordinates. New general trees and ornaments use specific placements, with smaller plants generated in irregular clusters and deliberate gaps. [Placement source](../src/world/landscape-layout.js) · [Vegetation assets](phase-5.2-vegetation-assets.md)

| Zone | Arrangement |
| --- | --- |
| A · Original Painting View | The landmark cypress, sparse grasses, touches of flowers and low stones around the uphill opening |
| B · Downhill road | Alternating verge clusters on both road sides, with grass, poppies, pale flowers, lavender-like and rosemary-like plants and occasional cypresses |
| C · Village entrance | Low flowers and stone, shrubs and open sightlines to the road fork |
| D · Village branches | Grass and low flowers near selected houses, a few terracotta pots beside entrances, gaps along the facades |
| E · Transverse streets | Paler flowers and lavender near the first cross street, poppies and rosemary nearer the second |
| F · Church clearing | A cypress to the rear, a low stone bench, scattered shrubs and room to walk around the church |
| G · Outskirts and countryside | Olive groves with irregular spacing, grass, rocky undergrowth and modest cereal groups |

![Top-down Phase 5.3 map with planting zones and solid obstacles](evidence/phase-5/landscape-placement.svg)

Candidate placements stay outside the existing pavement geometry, rotated building footprints, doorway approaches and five clear outdoor areas. The road filter accounts for the full accepted pavement width, plant footprint, 0.32 m player radius and 0.08 m margin. Collision uses circular trunks, rectangular wall and bench footprints, and the existing swept player movement. Small plants, stones and pots are decorative so walking never requires jumping over foliage. The clear areas reserve room for future question locations. [Placement statistics and actual minimum gaps](evidence/phase-5/placement-inventory.json)

Walking speeds remain 3.8 m/s and 5.7 m/s, with a maximum 0.10 m collision substep. Reused plant geometry uses 56 m spatial groups. The lower preset selects a deterministic subset of small plantings and retains all large trees, potted and solid ornaments. Collision is independent of the quality preset. [Landscape rendering](../src/world/landscape.js) · [Verification and render evidence](phase-5.3-results.md)

Reproduce this archived Phase 5.3 output from revision `e2cb9ce2956a01103fcd7ead8fb5b72b04874004` using `node scripts/environment-layout.mjs docs/evidence/phase-5`. For the current layout and terrain material diagram, use the [Phase 5.4 result](phase-5.4-results.md).
