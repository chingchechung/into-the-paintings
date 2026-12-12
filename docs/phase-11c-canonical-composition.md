# Phase 11C Rainbow Bridge composition

The local Qing Court tile 08 shows the bridge spanning diagonally, a single stone opening, two market rows, a passing cargo craft and waterside willows. Tile 09 shows the cityward landing and crowd. The current scene interprets the geometry from a grounded eye point. Preserving the bridge's actual crossings and its river position limits how closely that view can reproduce the elevated painted diagonal. [Local artwork analysis and source limits](research/qingming-riverside/12-direct-artwork-image-analysis.md)

| Setting | Original C2 | Review-only refinement |
| --- | --- | --- |
| Eye position X/Y/Z, m | −23.0 / 4.810 / 21.4 | −22.6 / 4.521 / 23.4 |
| Gaze target X/Y/Z, m | 1.1 / 3.75 / 1.7 | 0.2 / 2.35 / 1.4 |
| Near-bank support and lens | `near-bank`, 50° vertical | `near-bank`, 50° vertical |
| Fixed comparison | L2, Review Water B, Medium Batched, 6 s | Same lighting, water, population and time |

The refinement puts the camera 2 m farther from the water in Z, lowers its gaze, and shifts one opening-time porter half a lap along the same west-quay track. It also adds two quiet roof masses and four foliage groups off the far bank, outside the playable support. At 6 s the porter occupies less of the frame, the market ramp and arch have clearer separation, and the extra bank foreground trades some open sky for ground. The left-to-right bridge diagonal remains an interpretation of the same physical bridge. The city gate can still appear as a faint distant silhouette. These are review choices.

The capture harness recorded both in actual Chrome at 1250 × 1000 and 1920 × 1080, with identical renderer settings at 6 s. It also held W to prove real walking departures and captured motion samples around 8 s. The metadata records exact poses, frame sizes, support, quality and capture times. The ordinary entry initializes C2 with its original pose and lens. [Runtime frames](evidence/phase-11c/README.md) · [Camera settings](evidence/phase-11c/screenshots/chrome-comparison.json)
