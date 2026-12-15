# Reusable objects for daily life · Phase 12C.4A

**Future proposal.** Start with a paired comparison of a quay load and a shop counter. Each should read differently at walking distance with the same basket, container and fabric resources. This phase creates no new objects or crowd assets.

## Evidence and proposed families

Source numbers point to the owner's [local exhibition images](research/qingming-riverside/phase-12c4a-tiles.json). Observations in the second column establish the setting and broad shapes. Specific wares, ingredients, materials, functions and construction below are art proposals. Confirm ambiguous objects from larger local crops before production. Keep the original imagery out of textures and packages.

| Family | Visible cue and local image ID | Proposed modular units and placement |
| --- | --- | --- |
| Ceramics and wine jars | Containers on market stands, 08 and 15 | Shared wheel-shaped profiles with open lip, lid or cloth tie. Group glazed cups by an inn and larger sealed jars by a store. Contents unspecified |
| Fabric and dyeing | Long blue hanging lengths, 13. Fabric covers along the bridge, 08 | Folded bolts and draped strips with woven edges. Test a rack and dye vessel only after confirming the activity |
| Vegetables and fruit | Small colourful piles at the foot of the bridge, 08 | Cluster several shapes as one tray insert. Vary round, long and leafy silhouettes by stall without identifying a crop |
| Bamboo baskets and wooden buckets | Balanced paired loads, 05, 12 and 15 | Open basket, stave bucket, handles and removable fill. Provide separate ground and carrying attachment points |
| Wooden cases and sacks | Rectangular loads and tied bulk cargo, 05 and 08 | Slatted crate, tied sack, wrapped bale and flat lid. Alternate compression and stacking, keep believable support |
| Tables, chairs and tea service | Furniture under open shop fronts, 12 and 15 | Table, bench, stool, pot and nested cups. Snap seats to a common sitting height and fit the gesture envelope |
| Prepared food and utensils | Counter activity and small dishes, 08 and 15 | Tray, shallow bowl, serving vessel and ladle. Bake the smallest details into a single serving set |
| Shop goods | Objects laid out on counters and leaning displays, 13–15 | Shallow shelf insert, bundles and sample boards. Choose one dominant trade per frontage. Keep existing signboards blank |
| Cargo and handling | Landing, large wheeled loads and poles, 05, 08 and 13 | Tie-downs, paired carrying loads, bundled stacks and an idle cart study. Moving carts and animals require a separate brief |
| Canopies and flags | Repeating sheltered bays, 08. Tall hanging cloth, 13 | Reuse bay spacing. Vary end cloth, valance and pennant in muted colours. Keep posts, headroom and approved sightlines unchanged |
| Other street objects | Parasols near the bridge, 08. Enclosed carried seats, 12 and 15. Waterfront rails, 16–17 | Prioritize a folded parasol, mooring rope or removable rail detail. A sedan chair is a separate large silhouette and access study |

## Reuse the existing work

The [market builder](../src/worlds/qingming-riverside/architecture-prototype.js) already defines canopy solids, crate and lid, small vessels, banner posts and stall footprints, including five near and four far bank positions. The [current porters](../src/worlds/qingming-riverside/population-prototype.js) have attached loads. First inventory occupied shelf surfaces, stall posts and dock stacks. Keep these authored arrangements and deck interactions intact. Use local placement offsets only on verified free surfaces.

- In R1 keep the sightline from the theater loop open. Reserve household baskets for the farmhouse end. In R2a test bulk handling off the X −113 landing spur.
- In R2b concentrate eye-level variation at a few stalls without affecting C2 or the Q01 approach. In R3 differentiate a cloth shop, inn and general display from both ends of the street. Keep the Q03 corridor clear.
- In R4 contrast an active cargo edge with seating behind the waterfront. Leave the X 300 access and both bridge landings open. In R5 a sparse table setting suits a gallery. Preserve the uncluttered island view.

For each future item record a stable family and variant ID, original Blender source and export, metric dimensions, local +Y up, bottom-centre pivot, visible face, contact plane, grip or seat sockets, material slots, clearance envelope, reference IDs, confidence, author, rights and hashes. A placement also needs a host, transform, cell, deterministic variation seed and collision decision. Validate support heights against the walking model, clear camera and actor sweeps, avoid floating stacks, and reject placements that obstruct an accepted lane. Seek specific approval for new collidable objects.

## Production choices to test

| Method | Good fit | Cost to check |
| --- | --- | --- |
| Static batching within cell and material | Unique rigid countertop arrangements, mixed shelf and cargo fragments | One draw per compatible merged group, with repeated vertex storage. Keep separate bounds for opposite sides of walls |
| Instancing within compact visible groups | Repeated jars, bucket pairs, loaded trays, benches and sacks | One submission per visible geometry/material group. Each new shape splits a batch. Set fixed matrices once, then measure memory and culling |
| Shared resources | Small palette atlas, vertex tint and shared wood, ceramic, fibre and cloth surfaces | Keep opaque cut silhouettes where practical. Transparent overlaps and extra material slots increase cost. Reuse maps and release them once after the last owner |
| Movable or carried exceptions | Removable porter load or a future moving cloth | Keep attached meshes separate from static geometry. Measure animation cost and avoid individual frame callbacks |

**Illustrative pilot budget, pending review.** For one visible market cell try two merged groups at 2,000 triangles each plus four repeated meshes at 200 triangles each, 20 copies per mesh. This gives six extra main-pass draws and 20,000 submitted triangles if all are visible. The repeated items need 6,080 bytes for 80 Float32 transforms plus RGB tints. Estimate one 1024² RGBA8 atlas at 4 MiB before mipmaps or about 5.33 MiB with a complete chain, shared across cells. A second equal map doubles that texture estimate. Test a vertex-colour-only variant first. Keep a provisional 1 MiB additional compressed transfer allowance for the pilot and record actual mesh, texture and archive bytes separately. These calculations exclude driver allocations, additional passes, CPU data, and other visible cells.

Compare empty, merged and instanced pilots with identical placements and camera paths, then combine the better pilot with [crowd trials](phase-12c4a-population-strategy.md). Measure main and reflection submissions, frame intervals, GPU time, CPU submission, upload bytes, start-up and disposal in Review and Low. Check nested loading, failed resource fallback, side street occlusion, rapid turns, recipe variation, clipping, marker accessibility and world-switch cleanup. Preserve Fixed LOD0, the independent landmark policies and the existing population throughout.
