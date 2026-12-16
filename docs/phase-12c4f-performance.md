# R4 · Timing and resource comparison

The clearest cost is at the freight landing. In Review the total median rose from 215 to 317 draws and 356,816 to 787,748 triangles. The reflected view alone rose from 111 to 156 draws. The measured GPU median there rose from 8.61 to 13.36 ms. Low renders no reflection pass. Its landing GPU time rose from 3.85 to 9.94 ms. Look across the water and back toward the bridge in both modes during [manual review](phase-12c4f-instructor-review.md).

The two runs submitted identical geometry at C2 within each preset. The Low C2 GPU medians varied by 3.26 ms even there. The wall-clock CPU samples likewise vary, especially PR #24 Review Shift. These single sequential runs show observed costs. They cannot establish a speedup or isolate GPU changes from scheduling. No approved model, resolution, culling policy, timing limit or water mode was reduced.

## Conditions

Local PC, Microsoft Windows 11 Education 10.0.26300, Intel Core i7-12700, Intel UHD Graphics 770 driver 30.0.101.1002, ANGLE Direct3D 11. Headed Chrome 159.0.8154.58, 1920 × 1080, DPR 1. Control from PR #24 at 11:44:19 UTC and R4 at 11:56:17 UTC on 2026-12-16. Separate local browser sessions, private contexts for Review then Low. No other browser test ran alongside these timings. OS file and shader caches were not cleared. The later image, ID and regression checks were separate.

Each [probe](../tests/waterfront-probes.mjs) used the extracted site under a nested localhost path. Six settled views for 3.5 s each, four rotations on the deck in 5.76 s, W for 110 s and Shift+W for 75 s. From (271, −24) proceed via (320, −24), (320, 24), (369, 24), return and repeat. Both builds logged eight reached waypoints on each run, visiting R3 → R4 → R5 → R4 → R3 → R4. All four R4 runs used the profiled ramps, timber deck and low crossing. No background callbacks. These are repeated traversals, with R5 used only as the turnaround.

## Frame data

Every pair below gives PR #24 first, then R4. The view keys match the [launch guide](phase-12c4f-instructor-review.md). Draws and triangles are whole-frame medians. Reflected draws and triangles are a subset. GPU is the renderer timer median. CPU is elapsed update and submission time inside rendered animation callbacks. Actor time includes all groups. Interval percentiles use submitted frames. All times are in ms. N counts measured intervals, skip counts intentional non-rendered callbacks.

### Review · Water B

| Probe | Build | Draws | Triangles | Reflected draws / triangles | GPU | CPU p50 / p95 | Actor p50 / p95 | Interval p50 / p95 / p99 | N | Skip |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| C2 | #24 | 399 | 931,758 | 163 / 351,840 | 14.32 | 3.4 / 8.0 | 0.4 / 1.6 | 31.3 / 31.6 / 31.8 | 112 | 0 |
| C2 | R4 | 399 | 931,758 | 163 / 351,840 | 13.89 | 3.5 / 6.2 | 0.4 / 1.2 | 31.3 / 31.7 / 32.0 | 112 | 0 |
| approach | #24 | 138 | 94,618 | 63 / 43,602 | 10.86 | 3.6 / 6.1 | 0.3 / 0.8 | 31.2 / 31.7 / 32.0 | 112 | 0 |
| approach | R4 | 220 | 433,446 | 103 / 201,442 | 13.29 | 3.9 / 6.2 | 0.2 / 0.8 | 31.2 / 31.8 / 32.2 | 113 | 0 |
| crest | #24 | 160 | 101,806 | 71 / 46,146 | 12.67 | 4.2 / 6.2 | 0.4 / 0.7 | 31.3 / 31.7 / 31.8 | 113 | 0 |
| crest | R4 | 221 | 357,042 | 101 / 173,292 | 13.84 | 3.1 / 6.0 | 0.2 / 0.6 | 31.2 / 31.7 / 31.9 | 112 | 0 |
| scrolls | #24 | 77 | 120,438 | 37 / 39,070 | 7.19 | 4.3 / 5.6 | 0.1 / 0.3 | 31.3 / 31.8 / 32.2 | 112 | 0 |
| scrolls | R4 | 92 | 182,206 | 39 / 46,934 | 12.15 | 3.5 / 5.6 | 0.1 / 0.3 | 31.2 / 31.9 / 32.0 | 112 | 0 |
| steps | #24 | 206 | 106,108 | 88 / 48,162 | 10.88 | 4.8 / 6.8 | 0.4 / 0.8 | 31.2 / 31.8 / 32.0 | 112 | 0 |
| steps | R4 | 260 | 339,480 | 115 / 164,848 | 13.99 | 3.8 / 6.1 | 0.2 / 0.6 | 31.2 / 31.7 / 32.0 | 112 | 0 |
| landing | #24 | 215 | 356,816 | 111 / 177,950 | 8.61 | 3.8 / 6.0 | 0.3 / 0.8 | 31.2 / 31.8 / 32.0 | 112 | 0 |
| landing | R4 | 317 | 787,748 | 156 / 377,458 | 13.36 | 4.3 / 6.3 | 0.3 / 0.9 | 31.3 / 31.7 / 32.2 | 113 | 0 |
| turn | #24 | 173 | 106,100 | 77 / 48,194 | 13.42 | 3.9 / 5.9 | 0.2 / 0.7 | 31.2 / 31.8 / 32.0 | 185 | 0 |
| turn | R4 | 222 | 364,976 | 101 / 175,890 | 12.78 | 2.6 / 5.5 | 0.1 / 0.3 | 31.2 / 31.7 / 31.8 | 185 | 0 |
| walk | #24 | 186 | 98,624 | 83 / 48,098 | 10.19 | 5.3 / 15.2 | 0.3 / 1.2 | 31.3 / 31.8 / 32.6 | 3490 | 0 |
| walk | R4 | 227 | 383,206 | 97 / 149,262 | 13.54 | 2.5 / 5.2 | 0.1 / 0.5 | 31.2 / 31.7 / 31.9 | 3519 | 0 |
| shift | #24 | 187 | 98,616 | 83 / 47,380 | 10.02 | 8.4 / 15.4 | 0.5 / 1.4 | 31.2 / 31.9 / 32.2 | 2398 | 0 |
| shift | R4 | 227 | 382,034 | 97 / 148,338 | 13.09 | 2.5 / 5.0 | 0.1 / 0.5 | 31.3 / 31.7 / 31.8 | 2398 | 0 |

### Low · Water A

| Probe | Build | Draws | Triangles | Reflected draws / triangles | GPU | CPU p50 / p95 | Actor p50 / p95 | Interval p50 / p95 / p99 | N | Skip |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| C2 | #24 | 236 | 572,930 | 0 / 0 | 12.15 | 2.3 / 5.1 | 0.4 / 1.1 | 31.3 / 62.5 / 62.8 | 106 | 7 |
| C2 | R4 | 236 | 572,930 | 0 / 0 | 15.41 | 2.4 / 4.1 | 0.4 / 0.7 | 31.3 / 62.4 / 62.7 | 105 | 7 |
| approach | #24 | 66 | 43,624 | 0 / 0 | 8.19 | 1.9 / 3.9 | 0.1 / 0.2 | 31.3 / 62.3 / 62.6 | 106 | 7 |
| approach | R4 | 108 | 224,612 | 0 / 0 | 8.76 | 2.0 / 3.7 | 0.1 / 0.2 | 31.3 / 62.2 / 62.7 | 105 | 7 |
| crest | #24 | 89 | 55,660 | 0 / 0 | 9.85 | 2.7 / 4.9 | 0.3 / 0.7 | 31.3 / 62.0 / 62.6 | 105 | 7 |
| crest | R4 | 120 | 183,750 | 0 / 0 | 11.68 | 2.0 / 3.1 | 0.2 / 0.5 | 31.3 / 62.3 / 62.8 | 106 | 7 |
| scrolls | #24 | 40 | 81,368 | 0 / 0 | 4.83 | 1.7 / 3.0 | 0.1 / 0.1 | 31.3 / 62.3 / 62.6 | 106 | 7 |
| scrolls | R4 | 53 | 135,272 | 0 / 0 | 6.93 | 1.8 / 4.0 | 0.1 / 0.2 | 31.3 / 62.2 / 62.6 | 105 | 7 |
| steps | #24 | 118 | 57,946 | 0 / 0 | 7.87 | 2.0 / 4.7 | 0.2 / 0.6 | 31.2 / 62.4 / 62.9 | 105 | 6 |
| steps | R4 | 145 | 174,632 | 0 / 0 | 10.01 | 1.9 / 3.3 | 0.2 / 0.5 | 31.3 / 62.3 / 62.5 | 106 | 8 |
| landing | #24 | 104 | 174,246 | 0 / 0 | 3.85 | 1.5 / 2.8 | 0.1 / 0.3 | 31.3 / 62.3 / 62.7 | 105 | 7 |
| landing | R4 | 161 | 405,670 | 0 / 0 | 9.94 | 1.6 / 2.7 | 0.1 / 0.5 | 31.3 / 62.3 / 62.7 | 105 | 7 |
| turn | #24 | 95 | 57,936 | 0 / 0 | 8.52 | 1.4 / 3.7 | 0.1 / 0.4 | 31.3 / 62.5 / 62.8 | 173 | 12 |
| turn | R4 | 120 | 188,502 | 0 / 0 | 10.77 | 1.1 / 1.9 | 0.1 / 0.2 | 31.2 / 62.6 / 62.8 | 173 | 12 |
| walk | #24 | 100 | 50,514 | 0 / 0 | 6.07 | 1.5 / 3.2 | 0.1 / 0.4 | 31.3 / 62.4 / 62.9 | 3298 | 220 |
| walk | R4 | 126 | 195,550 | 0 / 0 | 10.26 | 1.4 / 3.5 | 0.1 / 0.3 | 31.3 / 62.4 / 62.8 | 3298 | 218 |
| shift | #24 | 99 | 50,510 | 0 / 0 | 5.47 | 1.3 / 2.8 | 0.1 / 0.3 | 31.3 / 62.4 / 62.9 | 2250 | 150 |
| shift | R4 | 125 | 192,876 | 0 / 0 | 10.52 | 1.4 / 3.6 | 0.1 / 0.4 | 31.3 / 62.3 / 62.8 | 2250 | 150 |

Across the 13,129 measured R4 intervals, the long walks and sprints stayed close to the cadence of the accepted build. Review normally delivered one frame per roughly 31 ms callback on this machine. Low has intentional skips in both versions, with p95 around 62 ms at a similar callback cadence. This is not a 60 fps measurement or a human responsiveness verdict.

## Load and resident resources

| Site | Preset | First render ms | Asset ready ms | Requests | Decoded bytes | Last response ms | Initial / subsequent cell builds |
|---|---|---:|---:|---:|---:|---:|---:|
| #24 | review | 964.9 | 662.7 | 142 | 27,803,657 | 2323.0 | 9 / 0 |
| #24 | low | 334.0 | 235.6 | 142 | 27,803,657 | 1435.7 | 9 / 0 |
| R4 | review | 960.7 | 658.6 | 146 | 27,830,802 | 2306.1 | 9 / 0 |
| R4 | low | 388.2 | 286.9 | 146 | 27,830,802 | 1553.0 | 9 / 0 |

The first-render and ready values come from the application clocks. Response end is relative to browser navigation. Both sites created 20 cells and retained 56 Fixed LOD0 placements. Nine ordinary batch builds during initialization are present in both. Every settled sample ended at that same count.

| Resource | PR #24 | R4 |
|---|---:|---:|
| People · dynamic / semi / static | 123 / 39 / 333 | 123 / 45 / 441 |
| Total / within R4 | 495 / 16 | 609 / 130 |
| C2 scene graph · geometries / materials / textures | 625 / 83 / 18 | 664 / 83 / 18 |
| Instanced meshes / instances | 275 / 3,363 | 297 / 3,395 |
| ZIP bytes | 20,152,314 | 20,163,992 |
| Unpacked bytes | 64,925,047 | 64,952,192 |
| Files | 312 | 316 |

The scene graph count includes hidden groups. It is distinct from driver allocations and from visible submissions. [Asset register](phase-12c4f-assets.md) includes per-sector batches, architecture and 4,193,016 additional typed buffer bytes. See [verification commands](phase-12c4f-results.md) for the full reports.

## Depth-tested people

A separate fixed-time ID pass at the same pose counts actors surviving occlusion in the main view. Each entry gives all IDs with at least one pixel / IDs with at least 16 pixels. This includes distant and partly occluded silhouettes. Do not sum overlapping views. Last column counts only new people in Review. The gallery uses Review, eye height 1.66 m and 62° walking FOV. C2 retains the canonical composition.

| View | Review #24 | Review R4 | Low #24 | Low R4 | New visible |
|---|---:|---:|---:|---:|---:|
| C2 | 101 / 91 | 101 / 91 | 96 / 82 | 96 / 82 | 0 |
| approach | 0 / 0 | 24 / 23 | 0 / 0 | 24 / 21 | 24 |
| crest | 8 / 7 | 30 / 29 | 7 / 6 | 30 / 28 | 28 |
| scrolls | 0 / 0 | 10 / 10 | 0 / 0 | 10 / 10 | 10 |
| steps | 9 / 9 | 18 / 18 | 8 / 8 | 18 / 17 | 12 |
| landing | 12 / 10 | 50 / 45 | 10 / 9 | 48 / 43 | 41 |
| turn | 8 / 7 | 15 / 13 | 8 / 5 | 15 / 11 | 12 |
| fromcity | 8 / 8 | 43 / 34 | 8 / 8 | 42 / 34 | 35 |
| hall | 0 / 0 | 16 / 16 | 0 / 0 | 16 / 15 | 16 |
| camels | 6 / 6 | 35 / 30 | 6 / 6 | 35 / 27 | 29 |
| courtyard | 0 / 0 | 14 / 14 | 0 / 0 | 14 / 13 | 14 |
| net | 0 / 0 | 8 / 8 | 0 / 0 | 8 / 8 | 8 |
| span | 4 / 4 | 45 / 40 | 4 / 4 | 44 / 40 | 41 |
| reverse | 1 / 1 | 27 / 23 | 0 / 0 | 25 / 22 | 26 |
| dock | 0 / 0 | 40 / 34 | 0 / 0 | 39 / 31 | 40 |
| moon | 8 / 8 | 29 / 28 | 7 / 7 | 28 / 27 | 26 |
| house | 5 / 5 | 24 / 22 | 4 / 4 | 23 / 22 | 19 |
| boat | 0 / 0 | 13 / 13 | 0 / 0 | 13 / 13 | 13 |
| shutters | 0 / 0 | 3 / 3 | 0 / 0 | 3 / 3 | 3 |
| arch | 6 / 5 | 25 / 23 | 2 / 2 | 21 / 19 | 19 |
| gallery | 2 / 1 | 36 / 32 | 0 / 0 | 34 / 29 | 34 |
| piles | 0 / 0 | 11 / 11 | 0 / 0 | 11 / 11 | 11 |
| meal | 2 / 2 | 40 / 39 | 0 / 0 | 38 / 30 | 38 |
| hold | 3 / 3 | 35 / 34 | 1 / 0 | 33 / 30 | 32 |
| yard | 0 / 0 | 5 / 5 | 0 / 0 | 5 / 5 | 5 |
| exit | 8 / 7 | 8 / 7 | 4 / 3 | 4 / 3 | 0 |
| opening | 8 / 8 | 34 / 32 | 8 / 8 | 34 / 30 | 31 |
| inside | 8 / 8 | 35 / 35 | 8 / 8 | 36 / 33 | 34 |
| treads | 0 / 0 | 18 / 18 | 0 / 0 | 18 / 18 | 18 |
