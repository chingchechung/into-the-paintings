# Gate 12B.1 evidence

The 58 Chrome frames and eight Blender Cycles renders below show the authored models. The isolated views keep the same pose as the scene comparisons. The ordinary website never requests these samples. The local 1736 museum references remain outside this evidence tree.

[Gallery startup and instructor review](../../../phase-12b-sample-instructor-review.md) · [Reproduce](../../../phase-12b-sample-validation.md) · [Costs](../../../phase-12b-sample-performance.md)

![Gallery with the timber crossing](captures/gallery.jpg)

| Sample | Blender | Three.js in context | Original proxy | Isolated | Detail views |
| --- | --- | --- | --- | --- | --- |
| timber | [Cycles](captures/blender-timber.jpg) | [Sample](captures/timber-overview.jpg) | [Proxy](captures/timber-proxy.jpg) | [Solo](captures/timber-solo.jpg) | [side](captures/timber-side.jpg) · [bay](captures/timber-bay.jpg) · [trestle](captures/timber-trestle.jpg) · [deck](captures/timber-deck.jpg) · [transition](captures/timber-transition.jpg) · [rail](captures/timber-rail.jpg) · [low](captures/timber-low.jpg) |
| gate | [Cycles](captures/blender-gate.jpg) | [Sample](captures/gate-overview.jpg) | [Proxy](captures/gate-proxy.jpg) | [Solo](captures/gate-solo.jpg) | [street](captures/gate-street.jpg) · [reverse](captures/gate-reverse.jpg) · [through](captures/gate-through.jpg) · [leaf](captures/gate-leaf.jpg) · [eaves](captures/gate-eaves.jpg) · [river](captures/gate-river.jpg) |
| wall | [Cycles](captures/blender-wall.jpg) | [Sample](captures/wall-overview.jpg) | [Proxy](captures/wall-proxy.jpg) | [Solo](captures/wall-solo.jpg) | [coping](captures/wall-coping.jpg) · [courses](captures/wall-courses.jpg) |
| gateway | [Cycles](captures/blender-gateway.jpg) | [Sample](captures/gateway-overview.jpg) | [Proxy](captures/gateway-proxy.jpg) | [Solo](captures/gateway-solo.jpg) | [passage](captures/gateway-passage.jpg) · [paint](captures/gateway-paint.jpg) · [braces](captures/gateway-braces.jpg) |
| island | [Cycles](captures/blender-island.jpg) | [Sample](captures/island-overview.jpg) | [Proxy](captures/island-proxy.jpg) | [Solo](captures/island-solo.jpg) | [shore](captures/island-shore.jpg) · [ceiling](captures/island-ceiling.jpg) · [ridge](captures/island-ridge.jpg) |
| outlook | [Cycles](captures/blender-outlook.jpg) | [Sample](captures/outlook-overview.jpg) | [Proxy](captures/outlook-proxy.jpg) | [Solo](captures/outlook-solo.jpg) | [walk](captures/outlook-walk.jpg) · [pool](captures/outlook-pool.jpg) · [roof](captures/outlook-roof.jpg) |
| palace | [Cycles](captures/blender-palace.jpg) | [Sample](captures/palace-overview.jpg) | [Proxy](captures/palace-proxy.jpg) | [Solo](captures/palace-solo.jpg) | [podium](captures/palace-podium.jpg) · [bay](captures/palace-bay.jpg) · [eave](captures/palace-eave.jpg) · [garden](captures/palace-garden.jpg) |
| songzhu | [Cycles](captures/blender-songzhu.jpg) | [Sample](captures/songzhu-overview.jpg) | [Proxy](captures/songzhu-proxy.jpg) | [Solo](captures/songzhu-solo.jpg) | [frame](captures/songzhu-frame.jpg) · [quay](captures/songzhu-quay.jpg) · [waterfront](captures/songzhu-waterfront.jpg) |

The local camera set also includes the accepted bridge at [C2 Refined](captures/reference-overview.jpg) and [stonework detail](captures/reference-stone.jpg). [View definitions](../../../../review/phase-12b/views.js) and [recorded camera poses](chrome-capture.json) include the reviewed position, direction, FOV, quality, paused time, water and per-object submissions. The alternate views isolate close work such as the palace facade from surrounding proxy structures.

## Receipts

- [Editable files, material roles, image digests, validation, geometry and GLB hashes](validation.json) · [Reopened packed sources and second GLB export](source-check.json)
- [Verified ordinary ZIP](baseline.json) · [Browser and regression summary](regression.json)
- [Chrome GPU and pass counts](chrome-measure.json) · [Edge GPU and pass counts](msedge-measure.json)

Full local sources are under `.review-output/phase-12b/review-assets/<sample>/`. Each contains the .blend and .glb with the sample name, its textures folder, Blender render and authoring receipt. Only the reproducible generators, local review tools, documentation and evidence are tracked. No raw artwork, GLB or editable sample binaries are part of the static distribution.
