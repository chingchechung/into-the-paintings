# Phase 11B city gate and commercial streets

R3 follows the far bank from X 52 to 272 m. The primary street holds Z −24 m through the short crossing, the city gate and the market rows. The city entrance runs east along X and follows the same floor height as the approach. [Regional design study](research/qingming-riverside/03-spatial-world-layout.md)

## Artwork cues and working geometry

The local tile 11 wall/tower and portal/stonework crops show an arched opening with framed masonry, a studded wooden leaf, pale wall footings and regular battlements. The tower has layered eaves, warm timber columns and quieter blue-green fascia. Tile 13 shows a pale dome, round openings and ordered courtyards among tiled buildings. The proxy uses those visible elements to organize the route. The culvert, gate dimensions, opened leaf arrangement and streets represent working interpretations. The pale dome and circular windows indicate a visual variant whose identity and original use remain unresolved. [Direct artwork analysis](research/qingming-riverside/12-direct-artwork-image-analysis.md) · [Architecture study](research/qingming-riverside/05-architecture-and-materials.md)

| Landmark | Implemented geometry |
| --- | --- |
| Short stone crossing | X 93–99 m, Z −28 to −21 m, deck Y 1.20 m, low stone parapets on both sides. The centerline crosses the drainage cut at grade. |
| Main gate | Portal center X 111 m, Z −24 m. The 7.20 m-deep tunnel has a 5.60 m nominal masonry opening, with thin opened leaves beside the sidewalls. The spring line is 2.80 m above the street and the crown is 4.90 m above it. |
| City wall and tower | The wall extends across far-bank Z −51 to −13 m and reaches Y 9.42 m at the battlements. The two tower levels reach Y 17.75 m at the upper ridge. The wall-top, tower and enclosed building interiors are scenery at this stage. |
| Commercial street | Shop masses, columned wood frontages, curved tiled roofs, fixed awnings and a larger inn-like envelope. The density steps down toward the later waterfront. |
| Side street | The route leaves the primary road at X 142 m, follows Z −40 m and returns at X 231 m. The 121 m detour is about 32 m longer than its 89 m main-street counterpart. A short branch from X 231 m leads to the residential court at X 243 m. |
| Rear frontage | The pale dome and round-window facade are centered at X 193 m, Z −46 m. The residential courtyard at X 243 m opens toward the side street around a low tiled enclosure and rear hall. |

The two wall footprints flank the opening. A separate overhead interval follows the visible soffit's station samples and uses the lower height across the player's radius. The opened leaves and crossing parapets have narrow collision footprints. The main walking surface remains continuous through the portal, and neighboring land and the short crossing connect at explicit level seams. [R3 proxy and collision data](../src/worlds/qingming-riverside/handscroll-city.js) · [Layered walking architecture](phase-11a-walking-surface-architecture.md)

## Focused verification

An isolated Node probe used the production Phase 11A solver with R3's actual collision data and the three rectangles around the drainage cut. Both directions from X 63 to 268 m along Z −24 m reached their exact endpoints with two support transfers and zero rejected steps. The connected detour and courtyard approach also reached all intended waypoints without rejected steps. In the same probe the two wall sides and a position against the crossing parapet rejected standing. An upward ray at the center of the actual vault mesh measured 4.90 m of open height from the road.

The integrated solver also followed the 220 m city main street, 121 m side-street loop and 16 m courtyard approach in both directions. The full west-to-east and east-to-west centerlines passed the R3 thresholds in the same continuous walks. [Road-network evidence](evidence/phase-11b/road-network.json)

The R3 scenery builds 53 authored collision footprints and 22 landmark records. The three scenery cells contain 5 gate-approach batches with 3,828 triangles, 5 market batches with 3,460 triangles, and 3 east-street batches with 3,280 triangles before view culling. These counts cover the authored city scenery geometry. [Regional inventory](evidence/phase-11b/region-inventory.json)
