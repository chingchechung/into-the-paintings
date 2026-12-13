# Phase 12B.1 · Landmark cost

The [Chrome](evidence/phase-12b/samples/chrome-measure.json) and [Edge](evidence/phase-12b/samples/msedge-measure.json) headless runs used Windows 10.0.26300, i7-12700, Intel UHD Graphics 770 via ANGLE D3D11, WebGL 2, 1920 × 1080, DPR 1. Browser versions were 159.0.8154.58 and 159.0.4402.55. Each fresh page sequentially fetched and decoded eight embedded GLBs from localhost. Each overview used L2, Review, Water B, 50°, time 6 s and original scheduling. One 4 s warm scene run after 500 ms settling yielded 126–129 GPU samples per view. Loading includes fetch and GLTFLoader decode, excluding first GPU upload. Timing reflects the entire visible scene. The draw/triangle pairs below count only the named sample's actual render callbacks in that view. Other visible geometry and pass totals are in the receipts.

| Sample | GLB bytes | Slots / meshes | Main draws / triangles | Reflection draws / triangles | Load ms Chrome / Edge | GPU p50 ms Chrome / Edge |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Timber | 976,536 | 4 / 4 | 4 / 6,348 | 4 / 6,348 | 18.1 / 18.1 | 7.99 / 8.04 |
| City gate | 2,416,728 | 6 / 6 | 6 / 17,484 | 4 / 11,480 | 15.9 / 16.5 | 12.43 / 11.48 |
| Wall | 310,260 | 3 / 3 | 3 / 1,452 | 2 / 1,320 | 6.3 / 6.6 | 14.90 / 11.94 |
| Gateway | 1,203,880 | 4 / 4 | 4 / 7,612 | 4 / 7,612 | 12.0 / 11.6 | 6.78 / 6.78 |
| Island | 617,640 | 4 / 4 | 4 / 3,200 | 3 / 3,132 | 12.5 / 11.3 | 5.76 / 5.75 |
| Outlook | 977,844 | 4 / 4 | 4 / 6,060 | 3 / 4,772 | 10.7 / 10.9 | 4.50 / 4.44 |
| Palace | 1,693,920 | 5 / 5 | 5 / 12,268 | 5 / 12,268 | 12.5 / 12.6 | 12.87 / 12.60 |
| Songzhu candidate | 1,178,788 | 4 / 4 | 4 / 7,892 | 4 / 7,892 | 11.1 / 10.8 | 14.54 / 13.98 |

The studies total **62,316 triangles, 34 render meshes and 9,375,596 encoded bytes**. The wall has 3 embedded images, 119,883 encoded bytes, 0.75 MiB RGBA8 and about 1 MiB with mips. Each other sample has 6 images, 219,911 encoded bytes, 1.5 MiB RGBA8 and about 2 MiB with mips. Separate decodes total 11.25 MiB raw and about 15 MiB with mips. Image hashes reduce to six unique 256² maps, about 2 MiB with mips if shared. These estimates exclude geometry, staging copies, frame buffers and driver overhead. [Source, roles and images](evidence/phase-12b/samples/validation.json)

## Cumulative risk and proposal

The ordinary [accepted baseline](phase-12a-production-performance.md) remains 195 submissions / 309,566 triangles with a 21,966-triangle Rainbow Bridge. Its GPU p50 was 12.63–12.64 ms in Chrome and 12.80–12.83 ms in Edge. The gallery's [reference-overview frame](evidence/phase-12b/samples/chrome-capture.json) reached **213 submissions / 342,206 triangles** at C2. The distant gate and short wall alone submit 18,936 triangles twice in that frame. The difference includes removal of matching proxies and review batch separation. The original 300,000 typical target is already exceeded. Keep the existing Water B and scheduling. Prioritize distant gate LOD, then long wall coursing and roof repetition before broad integration.

| Family | Eventual placements | Proposed LOD0 / LOD1 / LOD2 aggregate triangles per pass |
| --- | ---: | ---: |
| Timber bridge | 1 | 19,000 / 7,980 / 3,040 |
| City gate | 1 | 21,000 / 8,820 / 3,360 |
| Wall flanks | 2 | 6,800 / 2,856 / 1,088 |
| Garden threshold | 1 | 10,800 / 4,536 / 1,728 |
| Island and outlook | 2 | 18,600 / 7,812 / 2,976 |
| Palace central, wing, south gate | 3 | 43,500 / 18,270 / 6,960 |
| Songzhu candidate | 1 | 13,000 / 5,460 / 2,080 |
| **Total** | **11** | **132,700 / 55,734 / 21,232** |

These are ceilings based on the [working inventory](asset-specifications/qingming-riverside/asset-inventory.json). Under the same slot layout the eleven structures would cost at most 47 draws per pass with a single batch per role per instance. A second complete reflection could double both totals. Spatial cells, frustum culling, smaller wing and gate variants, atlas reuse and reduced roof rolls, brackets, masonry joints and latticework should limit actual work. A four-second stationary GPU trial cannot establish sustained frame rates, long-session pacing, physical display latency or the final combined world cost.
