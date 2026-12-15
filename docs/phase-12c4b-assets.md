# Shared people and daily objects · R1

## Source and boundaries

Original procedural geometry authored for Into the Paintings on 2026-12-15 (Asia/Taipei). [Observations and interpretive choices](phase-12c4b-artwork.md) refer to the owner's private 1736 Qing court scroll reproductions. Geometry, color palettes and transforms are hand-authored in repository code. No traced image, image-derived texture, font, service, commercial asset, downloaded geometry, external actor library or new dependency is used. Existing Three.js r187 and notices remain in place. No license decision is made here.

## Placement and reuse

[Placement ledger](../src/worlds/qingming-riverside/rural-layout.js) uses metres, Y up, +Z as a figure's forward direction, yaw in radians. A stable numeric ID associates a head and costume across the independent visibility pass. Tile identifies the motif’s source. Positions are interpretive. The [scene builder](../src/worlds/qingming-riverside/rural-scene.js) attaches only to the existing two R1 cells before mesh registration. Original ground elevation here is 1.2 m. Two leads and two seated accompanists use the existing raised 1.18 m deck. No new walking layer.

| Group | Figures | Reading |
|---|---:|---|
| 01 | 3 | Two mounted figures and one worker |
| 02 | 4 | Three at the kites, one at rest by the carrying pole |
| 03 | 9 | Four bearers, three leading or following with music or standard, two residents |
| 04 | 32 | 8 seated and 18 standing spectators, 4 on stage and 2 vendors |

[Costumes and movement](../src/worlds/qingming-riverside/village-actors.js) combine flared hems, capped or tied hair, wrapped collars, tapered sleeves, bent limbs, shoes and hand-held objects. Robes, headwear, arm positions, tints, height, build and yaw vary. Bench legs, bent knees, spread riding posture, instruments and distinct stage headdresses are geometry. The 31 static figures have fixed body and head matrices. The other 17 have stationary bodies and small head rotations sampled at seven ticks per second with phase offsets. The review clock and environment pause also control these turns. No per-figure path finding, locomotion or physics update. No camera-facing sprites. The original 117 moving people still use the accepted population code.

[Craft helpers](../src/worlds/qingming-riverside/village-craft.js) build indexed color geometry once per key, merge rigid parts and reuse matching silhouettes with InstancedMesh. Heads are grouped by headdress and movement class. Static verge geometry is batched per cell. Only the moving head matrices can require a new upload. Conservative bounds cover the turns. One Lambert vertex-color material and one soft vertex-alpha ground contact material serve the two cells. Existing cell, frustum and reflection rules remain in effect. The extra group is skipped past the far edge of the fog. The normal per-frame path neither replaces the models nor builds new batches. Teardown removes instances and releases both materials and geometry.

Measured allocations for these additions are 47 geometries, 57 batches and 119,390 triangles with every instance submitted once. Typed geometry/index/instance arrays total 1,908,640 bytes. This excludes driver overhead, object graphs and existing assets. [Actual frame costs](phase-12c4b-performance.md) include camera visibility and reflections.

## Objects and collision

The [prop recipes](../src/worlds/qingming-riverside/village-props.js) cover only the 19 placements in the ledger. The same basket construction appears alone, in the carrying pair and on the wares table. Ten added willow instances reuse one silhouette. The crossing, roofs, houses, stage and original trees retain their assets.

| Object | Body policy |
|---|---|
| Buffalo and riders, red chair with bearers | One oriented solid per group. No duplicate obstacles for people mounted or inside the envelope. |
| Cart, sheaves, baskets and loads, logs, crock, table, fences | Oriented horizontal rectangles. Raised and low parts are visually grouped. |
| Stall parasols and standards | Stop at the post. Canopies are above head clearance. |
| Spectators, workers, vendors, musicians off stage | Fixed circles. Additional clearance around seating and drum. Stage roles share its original solid deck. |
| Willow | Circle at trunk. Foliage, grass, worn paths, stepping stones, overhead kite lines and contact shading are permeable. |

The collision solver still uses the existing 0.32 m player radius and 0.10 m substeps. Individual hands, horns, textiles, leaves and instrument tips have no articulated collision. Check close passes visually. [Layout and verification](phase-12c4b-results.md)
