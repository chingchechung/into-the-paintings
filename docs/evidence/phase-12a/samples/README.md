# Gate 12A.1 Rainbow Bridge evidence

Start with the WebGL 2 comparisons. Chrome captured the actual sample stage at 1920 × 1080 with L2, Water B and the environment fixed at six seconds. Edge ran the same views, material loading and control checks. The Blender Cycles renders use a supplementary neutral daylight setup. [Launch and regeneration](../../../phase-12a-blender-workflow.md) · [Instructor checklist](../../../phase-12a-sample-instructor-review.md) · [Design findings](../../../phase-12a-sample-results.md)

| Sample | Matched browser views | Blender |
| --- | --- | --- |
| M1 Refined Smooth Stone | [Face and arch](captures/m1-overview.jpg) · [Joint and band close-up](captures/m1-close.jpg) · [Intrados](captures/m1-intrados.jpg) | [Render](captures/blender-m1.jpg) |
| M2 Textured Traditional Masonry | [Face and arch](captures/m2-overview.jpg) · [Joint and band close-up](captures/m2-close.jpg) · [Intrados](captures/m2-intrados.jpg) | [Render](captures/blender-m2.jpg) |
| P1 Regular Stone Slabs | [Slope overview](captures/p1-overview.jpg) · [Walking height](captures/p1-walking.jpg) | [Render](captures/blender-p1.jpg) |
| P2 Varied Traditional Stone Slabs | [Slope overview](captures/p2-overview.jpg) · [Walking height](captures/p2-walking.jpg) | [Render](captures/blender-p2.jpg) |
| R1 Simple Traditional Timber | [Elevation](captures/r1-overview.jpg) · [Walking height](captures/r1-walking.jpg) · [River side](captures/r1-river.jpg) · [Market envelope](captures/r1-market.jpg) | [Render](captures/blender-r1.jpg) |
| R2 Detailed Traditional Timber | [Elevation](captures/r2-overview.jpg) · [Walking height](captures/r2-walking.jpg) · [River side](captures/r2-river.jpg) · [Market envelope](captures/r2-market.jpg) | [Render](captures/blender-r2.jpg) |
| Approach | [Bridge-to-bank transition](captures/approach-overview.jpg) · [Masonry and rail terminal](captures/approach-close.jpg) · [Walking height](captures/approach-walking.jpg) | [Render](captures/blender-approach.jpg) |

## C2 Refined

Every frame uses eye `[-22.6, 4.521078860522236, 23.4]` m, target `[0.2, 2.35, 1.4]` m, 50° vertical FOV, near-bank support, 117 configured Medium Batched actors, L2, Water B and environment time fixed at six seconds. M1 and M2 replace the central Z −6 to +6 m section of the stonework only. The original wings and rails are visible. The join between the sample and the proxy wings is visible in these comparison frames. [Exact camera, render and timings](chrome-samples.json)

| Treatment | Fixed 1250 × 1000 | Widescreen 1920 × 1080 |
| --- | --- | --- |
| Accepted greybox | [Fixed](captures/context-baseline-1250x1000.jpg) | [Wide](captures/context-baseline-1920x1080.jpg) |
| M1 centre strip | [Fixed](captures/context-m1-1250x1000.jpg) | [Wide](captures/context-m1-1920x1080.jpg) |
| M2 centre strip | [Fixed](captures/context-m2-1250x1000.jpg) | [Wide](captures/context-m2-1920x1080.jpg) |

## Machine receipts

| Evidence | File |
| --- | --- |
| Accepted profile and component gates | [Profile stations](bridge-profile.json) · [Sample specification](sample-specification.json) |
| Per-asset bounds, triangle counts, image bytes, materials and SHA-256 | [Sample inventory](sample-inventory.json) |
| Seven original editable files reopened in Blender | [Identity, objects and packed maps](blender-reopen.json) |
| Seven GLBs checked by the Khronos validator | [Validator report](khronos.json) |
| Both browsers' sample controls, Water B / Low Water A, requests and timing | [Chrome](chrome-samples.json) · [Edge](msedge-samples.json) · [Performance interpretation](../../../phase-12a-sample-performance.md) |
| Ordinary runtime, archive, coursework and local research integrity | [Runtime audit](runtime-audit.json) · [Regression commands and results](regression-results.json) |
