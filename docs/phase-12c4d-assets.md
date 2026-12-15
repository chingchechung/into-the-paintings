# R2b · Shared actors, stock and market assembly

[Artwork to placement](phase-12c4d-artwork.md) · [Density comparison](phase-12c4d-density.md) · [Costs](phase-12c4d-performance.md) · [R2a library](phase-12c4c-assets.md)

## How the groups are made

The original procedural meshes use the existing village palette, shaded vertex colours and the same two materials. [Market layout](../src/worlds/qingming-riverside/market-layout.js) contains the placements. Sizes are metres. Yaw zero faces +Z. Two boat groups have hull-local coordinates. Both experiments share the same 31 ground arrangements, 27 counter additions and two sets of deck supplies.

* [Village actors](../src/worlds/qingming-riverside/village-actors.js) exposes its existing costume and head builders as pose groups. The market adds offering a bowl, reaching to receive, eating seated, holding a pole and carrying paired boxes. Existing seated, shorter, hat, bun, cart, sack, basket, flag and porter figures complete the groups. Local scale, width, direction, dye and gesture vary independently of camera distance.
* [Market goods](../src/worlds/qingming-riverside/market-goods.js) reuses quay and village cargo including baskets, mats, animal, tied loads, rolls, sacks, rope and pushcarts. New pieces include a high spoked flower cart, two ribbed parasols, a curved canvas awning, table settings, vessels and a blank hanging panel. Five small display combinations occupy the back strip of the actual counters while retaining the original front row. Blank surfaces carry no inferred text.
* [Assembly](../src/worlds/qingming-riverside/market-scene.js) uses the shared west library. It stamps reusable indexed poses and goods into fixed meshes by bank, by 17 m along the street and separately for the water's edge. The bridge has four 10.5 m segments. Each hull has its own sector. Ordinary frustum and existing cell rules apply. Only wholly inland batches beyond ±14.5 m receive the existing same-bank reflection exclusion. Bridge centre and waterline batches stay eligible. Hull children inherit boat motion and participate in reflection layer 2.
* [Stamping](../src/worlds/qingming-riverside/village-craft.js) keeps float positions and packs the market solids' normals and dyes to normalized signed and unsigned bytes. Static vertices duplicate some template data to keep unrelated poses within one local draw. The temporary templates are disposed after assembly. The head of each semi-static figure remains an instance updated at 7 Hz in staggered groups. No per-actor navigation, billboard, distance rule or per-frame rebuilding is added. Releasing the shared library removes attached batches including boat children.

| Increment beyond PR #22 | A | B |
| --- | ---: | ---: |
| Sectors | 21 | 21 |
| Temporary templates | 45 | 49 |
| Resident geometries | 57 | 58 |
| Additional materials / textures | 0 / 0 | 0 / 0 |
| Meshes including contact marks | 64 | 67 |
| Instanced meshes / head instances | 7 / 10 | 9 / 12 |
| Geometry and instance arrays, bytes | 2,123,540 | 3,762,822 |
| Triangles with every copy submitted once | 124,208 | 217,098 |

These are library deltas from the running world. The semi-static heads already have shared geometry. Buffer totals omit object overhead, temporary arrays, driver allocation and textures. See the performance report for actual visible submissions and reflections.

## Contact, clearance and navigation

Counter displays read the host top height. The lowest 12 cm of grounded geometry follow the support at each vertex. Correction fades by 51 cm to keep torsos rigid. The slope uses the existing bridge function, the bank follows its paving lift, and the two landings use the planks at 1.2 m. Deck support interpolates the original hull strip's 17 stations. The boat meshes add no walkable or solid surface to the channel.

The [boundary tests](../tests/phase-12c4d.test.mjs) check the 3.6 m central aisle, working shoulders, road centre lines, existing counter tops, track envelopes, old vendors, new footprints, both dock axes and approach to Q01. Bulky goods and long shoulder loads use oriented boxes. People have small body discs and the outer cloth posts have separate stops. Upper fabric and countertop stock use their underlying supports. The tests cover conservative body footprints and bridge vertices. They do not guarantee every moving sleeve clears every prop at every instant. Check that from the lane and below the canopy during manual review.

No new GLB, image, borrowed mesh, font, external service or package dependency is used. All new models are project-authored procedural interpretations. The previously accepted building and landmark sources, course files, scroll art and Starry Night resources remain separate.
