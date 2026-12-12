# Phase 10D decorative characters and population

## Reference and original samples

The Phase 8.1 crops for the bridge market, city vendors, quay workers and bridge cargo crew show a mix of long outer garments and shorter tunics over narrow or tied trousers. Ivory and brown garments sit beside small groups in muted blue, olive, and rust. Dark cloth caps and wider straw profiles vary the heads. The market figures occupy stalls, carry loads, turn toward other people, and move through a clear central lane. In the quay crop a worker carries a shoulder pole with two suspended baskets. Boat crews lean into long poles. These observations come from `img3_8.jpg`, `img3_14.jpg` and `img3_18.jpg` in the local reference set. Garment construction and facial detail remain open for a later asset study. [Direct artwork image analysis](research/qingming-riverside/12-direct-artwork-image-analysis.md) · [Dynamic-object research](research/qingming-riverside/07-pedestrians-and-dynamic-objects.md)

| Prototype | Visible treatment | Motion |
| --- | --- | --- |
| Pedestrian | Shared tapered clothing, trousers, low shoes and cloth cap. Seeded proportions and long or short hems vary the silhouette. | Opposed steps, alternating sleeves and subtle torso bob. Routes run at 0.90–1.02 m/s. |
| Standing vendor | A longer coat, contrasting neck facing, belt and dark cap. Faces the route outside a stall. | Small turns and alternating arm gestures with planted feet. |
| Porter | Short jacket, pale trousers, a shoulder pole, two basket silhouettes and often a straw hat. | Forward lean, walking, and a small load sway. |
| Boatman | Original simplified hull-attached representation in the boat experiment. | See the boat prototype for its local pose and pole motion. [Boat prototypes](phase-10-boat-prototypes.md) |

All meshes and color choices are procedural source assets. The material values are authored palette choices for the browser scene. The image pixels, generated reference crops, and museum fonts or textures remain outside the runtime. [Population implementation](../src/worlds/qingming-riverside/population-prototype.js)

## Routes and renderer comparison

Sparse, Medium and Dense enable 20, 40 and 80 actors from the same repeatable roster. The in-frustum count depends on the camera and quality setting. Each moving agent starts at a seeded offset on a rounded lane loop. Spacing is stable because all walkers on a shared loop use the same route speed. The loops use separate shoulders on each bank, and the narrow deck aisle has walking decoration only. Fixed vendors face the aisle from the outer stalls. Porters use the bank lanes so their pole envelopes stay clear of the bridge aisle. The visible deck decoration follows the deck's surface function. It is separate from the player collision system.

Two techniques share the same costume parts, colors, actors, poses and whole-actor frustum bounds.

- **Independent objects** render each clothed figure as an articulated hierarchy of part meshes with a shared geometry and material cache. This is the draw-heavy comparison path.
- **Batched parts** render the same geometry with up to 13 instanced groups. Each visible figure supplies a matrix and tint for each occupied clothing or accessory part. The pool allocates 31,248 bytes of reusable geometry arrays and 84,360 bytes of instance matrices and colors. The numbers estimate raw arrays and leave GPU driver overhead and scene object memory to later diagnostics.

Review uses full-rate pose evaluation inside 19 m, 10 Hz pose sampling outside it and distance filtering at 76 m. Low uses 13 m, 6 Hz and 47 m. Route position uses the same analytical playback at all distances. A fixed timestamp keeps the roster, gait and load pose repeatable. Identical camera, time, quality and population settings reuse previous transforms. The world controls own animation time, pause, visibility and reduced-motion handling.

## Verification and recommendation

An isolated Chrome 158.0.8127.108 WebGL 2 smoke at 1100 × 760 checked identical submitted triangle counts and actor transforms for both techniques. The module was rendered on a flat test plane at time 12 s with a 50° vertical FOV from `[0, 4, 39]` toward `[0, 2, -8]`. Reported draws include the plane. These figures describe the actor experiment under isolated conditions. [Integrated browser performance](phase-10-performance-results.md)

| Density | Active | In frustum | Batched draws | Individual draws | Submitted triangles |
| --- | ---: | ---: | ---: | ---: | ---: |
| Sparse | 20 | 15 | 10 | 196 | 13,872 |
| Medium | 40 | 30 | 14 | 412 | 29,292 |
| Dense | 80 | 61 | 14 | 843 | 59,976 |

The first comparison allowed each independent part to cull itself at the frame edge, which made its triangle total differ slightly. Both paths now apply the same conservative visibility test per actor before rendering. The near western loop was also moved clear of the tree trunk and the raised canonical pose after checking the integrated layout.

A separate 120-second dense-route check sampled every 0.25 seconds against the integrated walking surface. It verified 15,873 visible near-bank actor centers against the shop, stall, tree, and bridge approach footprints. The same run checked bank elevation and deck lane bounds. This check measures sampled centers. A later population system can test detailed actor-to-actor clearance and load envelopes.

Batched Medium is the starting recommendation for the integrated prototype. The independent path provides a reference for measuring the cost of separate animated hierarchies. Soft foot contact, pedestrian yielding, articulated hand grasps, varied routing, final garments, skinned characters, and the approved animal and cart categories remain for later asset and population work. [Integrated prototype review](phase-10-results.md)
