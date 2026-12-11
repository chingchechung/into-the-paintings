# Qingming Riverside pedestrians and dynamic objects

Phase 8 proposal. Population and distance values are test inputs, pending measurements and instructor review.

## Activity comes from the selected painting

The museum records people working, travelling and operating boats, horse, donkey and cattle, human-powered and animal-powered transport, shops and open-air performances. Curator 童文娟 discusses the varied gestures, traditional Han-style dress and historically layered visual idiom in the Qing Court painting. The curator's figure count is an interpretation of the scroll’s density, separate from the 3D character budget. Use the exact figure or group in the 1736 scroll for each planned costume study. Document form, layers, hems, headwear, hairstyle, load and activity separately. Where the scale of the image prevents reading a feature, propose an unobtrusive original shape and record the uncertainty. Later historical garments may corroborate individual details with separately recorded rights. Preserve the painting’s range of occupations and attire, with supplementary depictions identified by work and period. [National Palace Museum, collection 3782](https://digitalarchive.npm.gov.tw/Collection/Detail?dep=P&id=3782) · [童文娟, 故宮文物月刊 no. 443, Qing Court discussion on printed pp. 72–75](https://www.npm.gov.tw/NewChineseArtDownload.ashx?bid=4105#page=14) · [Regional analysis](02-complete-handscroll-analysis.md)

| Approved category | Proposed decorative treatment |
| --- | --- |
| Pedestrians | Pairs and individual figures on roadside or bridge-side lanes, with occasional carrying variants. Sparse in the opening countryside and denser around the port and market. A few still observers frame busy scenes. |
| Vendors | Fixed stall bays. Reach, sort or turn loops while their feet stay planted and the trade remains scenic. |
| Boatmen and merchant boats | Boatmen ride their assigned hull transforms with rowing, poling or handling a rope as visible activities. Merchant boats follow slow channel routes with landing or turning pockets and clearance for all permitted poses. [Water and boat plan](06-water-and-boat-rendering.md) |
| Horses, donkeys and cattle | Small groups along region-appropriate edge lanes. Start with separate walk loops for two tested locomotion archetypes and a cattle locomotion sample before broad asset reuse. Head and tail motions remain restrained. |
| Horse-drawn carts and handcarts | Stable couplings between draft animal or pedestrian, load and cart. Wheel roll derives from actual travel distance. Test turns for the complete swept envelope, including shafts and pulling actor. Keep cart routes away from narrow question approaches and congested bridge segments. |
| Trees, awnings, flags, and river | Slow wind, weighted roots and fixed fabric attachment points. Water and wakes share the environment clock. The artist sets amplitude by region. |
| Environmental audio | Independent opt-in sound with water, nonverbal market/crowd and nature layers. [Motion and audio](08-environment-motion-and-audio.md) |

These elements serve as environmental motion. Education continues through floating question arrows and ground markers. Player movement, questions and answers have no dependencies on decorative actors, and roads retain a continuous usable path. Player-controlled transport, dialogue, shopping, combat and quest progression are outside this design.

Phase 8.1 identified a bovine draft team and ox-drawn cart, Bactrian camels, and garden deer-like groups. Carry these forward as candidates for later review, alongside the approved categories above. Use the bovine scene to study ox-drawn equipment and separately sourced references to study horse-drawn cart construction. [Direct image analysis](12-direct-artwork-image-analysis.md)

## Scalable rendering alternatives

| Approach | Advantages | Constraints and decision |
| --- | --- | --- |
| Independently updated `SkinnedMesh` per character | Hand motion, cloth silhouettes and gait can read close to the player. Can share source meshes, materials, compatible rigs and animation clips. | Independent skeleton pose and submission costs grow with population. Use as a reference and cap the near-character pool. `SkeletonUtils.clone` remaps cloned bones and reuses geometry and material by reference. That reuse still leaves each independently posed clone with its own animation work. |
| Capped skinned characters with instanced rigid or baked pose groups | Near figures use ordinary skeletal animation, middle-distance figures share a small number of coarse poses and use instance colors or atlas variants, and distant figures are still or pose lightly. Boats and carts share repeatable hull, wheel, prop and load meshes where they fit. | Group by mesh and material within a spatial cell. Fewer phase cohorts make grouping cheaper but repeated poses can be visible. `InstancedMesh` is for shared geometry/material with per-instance transforms and color. It does not provide a general per-instance independently animated skeleton. Recompute or conservatively bound moving batches. Start here. |
| GPU animation tables / custom vertex animation and batching | Potentially more individual animation phases and less CPU skeleton work in very busy mid-distance cells. | Adds texture or buffer storage, a shader/material path and pose authoring steps. WebGL 2 precision, shadow and culling behavior require a separate measured case. Keep as a fallback research track if the mixed approach misses the agreed density target. |

Pinned source: local `0.187.0`; upstream `r187` commit `7e89746a687bb88271253698fa108b1dd59825d0`. `BatchedMesh` can combine different compatible geometries with a common material and can cull per object. Its WebGL path submits a loop when `WEBGL_multi_draw` is unavailable, so count actual submissions on the target browsers rather than treating it as a guaranteed single call. First use existing `InstancedMesh` patterns for repeated rigid pieces. Scope any new addon or source reuse to the explicit allowlist and upstream MIT notice. [Pinned InstancedMesh](https://github.com/mrdoob/three.js/blob/r187/src/objects/InstancedMesh.js) · [Pinned SkinnedMesh](https://github.com/mrdoob/three.js/blob/r187/src/objects/SkinnedMesh.js) · [Pinned SkeletonUtils](https://github.com/mrdoob/three.js/blob/r187/examples/jsm/utils/SkeletonUtils.js) · [Pinned BatchedMesh](https://github.com/mrdoob/three.js/blob/r187/src/objects/BatchedMesh.js) · [Pinned WebGLRenderer](https://github.com/mrdoob/three.js/blob/r187/src/renderers/WebGLRenderer.js) · [MIT notice](https://github.com/mrdoob/three.js/blob/r187/LICENSE)

### Conceptual runtime arrangement

```text
Authored region lanes / stalls / boat channels     World-owned support layers
                       |                           and bridge openings
                       +----------+------------------------+
                                  v
             Seeded slot, phase and support for each actor
                                  |
      Environment time ------> route transform <------ Keep-clear areas
                                  |
               Camera interest + position + quality tier
                       /                |            \
          near shared rig        middle pose groups   far static / culled
```

- Define position and heading by path distance, direction and a repeatable start offset from the world seed. Each lane carries its correct land support ID or water level. Keep lanes separate where a bank path lies under a deck. A bridge lane follows the authored deck slope. Boatmen use the hull transform and do not query player walkable ground.
- Set minimum spacing per lane from the widest footprint on it and leave pinched stretches one-way or free of groups. Bands at bridge heads, dock ends, steps and approved question anchors stay open. Put vendors in side bays; keep a continuous central clear path at both bridge approaches. Direct oncoming props and pedestrians along compatible shoulder lanes and use bounded early yielding where a shared crossing warrants it. Keep wide loads out of an interaction point’s approach and line of sight. Reject paths whose turning envelope passes through walls, stalls, rails, adjacent lanes or player keep-clear space. Do not add decorative dynamics to player collision in the first experiment.
- Track distance and frustum visibility with a small hysteresis band. Suggested initial thresholds are about 15–20 m for visible near figures and 45–60 m for middle figures. Near animation updates on submitted frames. Middle figures try coarse animation pose updates at 8–12 Hz with interpolation of route translation at render time. Far figures use held poses or cull. Derive elapsed motion analytically from the same absolute environment time to prevent a burst of updates or a route jump when a cell returns. Carry the pose phase across tier transitions. Avoid runtime allocation per frame and offscreen catch-up stepping. Bake conservative bounds for poses, wheels and fabric displacement.
- Test starting with up to 12 independently skinned figures in Review and five in Low, then add middle groups and far static silhouettes inside the scene budget. Route and geometry budgets are separate. Consider a close view at the bridge crowd, a curbside stall, a cart corner and a hull under a bridge. Adjust mix before increasing actor counts. Document the geometry and material cost per archetype, clip sharing, instance group count and pose update frequency. [Proposed budgets and measurement matrix](10-performance-and-rendering-strategy.md)

### Bounded experiments

1. Fix a scene with a short street, two vendor bays, a freestanding bridge deck above a path and two boat routes. Compare 12/24 skinned figures against the mixed representation at equal visible counts. Test roughly 40/80 visible actors with the mixed representation and record draw calls, triangles, GPU duration, CPU pose updates and frame p95 with motion enabled and stopped. Run Review and Low with the same camera and same route data.
2. Walk through both bridge approaches with Q01–Q05 fixture positions represented by no-entry buffers. Pause and resume mid-walk, return after a long absence, and start a fresh load from the fixed camera. Verify stable phases, correct foot support, boatman coupling, believable wheel turns, depth and occlusion of the educational marker, no paths into other walkable levels, and no distraction or obstruction of the player. Compare mounted and unmounted versions to expose the additional pose cost without assuming hardware throughput.
3. Review a small human silhouette and load set, one draft-animal-and-cart pairing and one boatman gesture before authorizing variants. If stable movement and legibility survive, expand only the asset/pose tiers needed by each region. Input, sessions and marking stay outside the decorative simulation.
