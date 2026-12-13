# Phase 12B.2 production evidence

[Results](../../../phase-12b-results.md) · [Instructor review](../../../phase-12b-production-instructor-review.md) · [Inventory](../../../asset-specifications/qingming-riverside/asset-inventory.json)

## Matched, fixed camera comparisons

[94 Chrome frames with poses, active levels, draw counts and hashes](chrome-capture.json). For every row the camera, field of view, time, quality and Rainbow Bridge LOD are held constant. Proxy mode hides all production landmarks. In the three forced views automatic neighbours can also appear. The additional fallback and Q05 frames come from independent fault and real-input tests. These are browser captures from local static builds.

| Placement | Proxy | Near | Middle | Far |
| --- | --- | --- | --- | --- |
| timber | [proxy](captures/timber-proxy.jpg) | [lod0](captures/timber-lod0.jpg) | [lod1](captures/timber-lod1.jpg) | [lod2](captures/timber-lod2.jpg) |
| gate | [proxy](captures/gate-proxy.jpg) | [lod0](captures/gate-lod0.jpg) | [lod1](captures/gate-lod1.jpg) | [lod2](captures/gate-lod2.jpg) |
| north | [proxy](captures/north-proxy.jpg) | [lod0](captures/north-lod0.jpg) | [lod1](captures/north-lod1.jpg) | [lod2](captures/north-lod2.jpg) |
| wall | [proxy](captures/wall-proxy.jpg) | [lod0](captures/wall-lod0.jpg) | [lod1](captures/wall-lod1.jpg) | [lod2](captures/wall-lod2.jpg) |
| gateway | [proxy](captures/gateway-proxy.jpg) | [lod0](captures/gateway-lod0.jpg) | [lod1](captures/gateway-lod1.jpg) | [lod2](captures/gateway-lod2.jpg) |
| island | [proxy](captures/island-proxy.jpg) | [lod0](captures/island-lod0.jpg) | [lod1](captures/island-lod1.jpg) | [lod2](captures/island-lod2.jpg) |
| outlook | [proxy](captures/outlook-proxy.jpg) | [lod0](captures/outlook-lod0.jpg) | [lod1](captures/outlook-lod1.jpg) | [lod2](captures/outlook-lod2.jpg) |
| palace | [proxy](captures/palace-proxy.jpg) | [lod0](captures/palace-lod0.jpg) | [lod1](captures/palace-lod1.jpg) | [lod2](captures/palace-lod2.jpg) |
| wing | [proxy](captures/wing-proxy.jpg) | [lod0](captures/wing-lod0.jpg) | [lod1](captures/wing-lod1.jpg) | [lod2](captures/wing-lod2.jpg) |
| south | [proxy](captures/south-proxy.jpg) | [lod0](captures/south-lod0.jpg) | [lod1](captures/south-lod1.jpg) | [lod2](captures/south-lod2.jpg) |
| songzhu | [proxy](captures/songzhu-proxy.jpg) | [lod0](captures/songzhu-lod0.jpg) | [lod1](captures/songzhu-lod1.jpg) | [lod2](captures/songzhu-lod2.jpg) |

## Composition and routes

- [c2-proxy-1250x1000](captures/c2-proxy-1250x1000.jpg) · [c2-production-1250x1000](captures/c2-production-1250x1000.jpg) · [c2-proxy-1920x1080](captures/c2-proxy-1920x1080.jpg) · [c2-production-1920x1080](captures/c2-production-1920x1080.jpg)
- [gate-auto-x87](captures/gate-auto-x87.jpg) · [gate-auto-x64](captures/gate-auto-x64.jpg) · [gate-auto-x19](captures/gate-auto-x19.jpg) · [gate-auto-x48](captures/gate-auto-x48.jpg) · [gate-auto-x85](captures/gate-auto-x85.jpg) · [gate-from-rainbow](captures/gate-from-rainbow.jpg)
- [review-water-b](captures/review-water-b.jpg) · [low-water-a](captures/low-water-a.jpg) · [clean-view](captures/clean-view.jpg) · [chrome-fallback](captures/chrome-fallback.jpg) · [msedge-fallback](captures/msedge-fallback.jpg)
- [chrome-q05](captures/chrome-q05.jpg) · [msedge-q05](captures/msedge-q05.jpg)

- [timber-side](captures/timber-side.jpg) · [timber-bay](captures/timber-bay.jpg) · [timber-deck](captures/timber-deck.jpg) · [timber-near-trestle](captures/timber-near-trestle.jpg) · [timber-far-trestle](captures/timber-far-trestle.jpg) · [timber-near-approach](captures/timber-near-approach.jpg) · [timber-far-approach](captures/timber-far-approach.jpg) · [timber-rail](captures/timber-rail.jpg) · [timber-transition](captures/timber-transition.jpg) · [timber-reflection](captures/timber-reflection.jpg)
- [gate-street](captures/gate-street.jpg) · [gate-reverse](captures/gate-reverse.jpg) · [gate-through](captures/gate-through.jpg) · [gate-leaf-left](captures/gate-leaf-left.jpg) · [gate-leaf-right](captures/gate-leaf-right.jpg) · [gate-eaves](captures/gate-eaves.jpg)
- [north-joint](captures/north-joint.jpg) · [north-end-cap](captures/north-end-cap.jpg) · [north-both-flanks](captures/north-both-flanks.jpg)
- [wall-joint](captures/wall-joint.jpg) · [wall-courses](captures/wall-courses.jpg)
- [gateway-passage](captures/gateway-passage.jpg) · [gateway-paint](captures/gateway-paint.jpg) · [gateway-braces](captures/gateway-braces.jpg)
- [island-shore](captures/island-shore.jpg) · [island-ceiling](captures/island-ceiling.jpg)
- [outlook-q05-approach](captures/outlook-q05-approach.jpg) · [outlook-q05-pool](captures/outlook-q05-pool.jpg) · [outlook-roof](captures/outlook-roof.jpg)
- [palace-podium](captures/palace-podium.jpg) · [palace-eave](captures/palace-eave.jpg) · [palace-court](captures/palace-court.jpg) · [palace-wing-joint](captures/palace-wing-joint.jpg) · [palace-south-joint](captures/palace-south-joint.jpg)
- [songzhu-frame](captures/songzhu-frame.jpg) · [songzhu-quay](captures/songzhu-quay.jpg) · [songzhu-waterfront](captures/songzhu-waterfront.jpg)

## Receipts

- [Blender reopen and repeated export](source-check.json) · [Full engineering reports, materials, bounding boxes, budgets and binary digests](validation.json) · [World-space adjacency](adjacency.json)
- [Chrome movement and collisions](chrome-collisions.json) · [Edge movement and collisions](msedge-collisions.json)
- [Chrome cold entry, reload and controls](chrome-entry.json) · [Edge cold entry, reload and controls](msedge-entry.json)
- [Chrome lifecycle and fallback](chrome-lifecycle.json) · [Edge lifecycle and fallback](msedge-lifecycle.json)
- [Chrome endurance](chrome-session.json) · [Forward trace](traversed-forward.csv) · [Reverse trace](traversed-reverse.csv)
- [Comparison with the accepted archive](geometry.json) · [Regression summary](regression.json) · [Cumulative measurements](../../../phase-12b-production-performance.md)
- [Static inventory](runtime-inventory.json) · [ZIP SHA-256](SHA256SUMS.txt)
