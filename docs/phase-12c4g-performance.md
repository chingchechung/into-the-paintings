# R5 · Measured rendering cost

The widest view along the rear shore (X 465, Z 67) was the heaviest palace view sampled. In Review the median rose from 305 to 429 draws and 546,356 to 1,156,780 triangles including the reflection. GPU time rose from 5.42 to 10.75 ms. In Low the same camera changed from 141 to 203 draws and 286,656 to 592,330 triangles, with GPU time rising from 2.62 to 10.51 ms. Low has no mirror pass. The inner court contains substantial geometry where the previous camera saw an empty backdrop. This is a real additional cost. Compare **wide**, **entry** and **court** in [manual review](phase-12c4g-instructor-review.md).

In the two pilot builds, foliage dominated repeated geometry. Replacing five-ring blossom and pine clusters with simpler two- and three-ring crowns brought the final expanded R5 count to 366,350 triangles from about 412,000. Only new geometry was adjusted. All new groups stay at one level of detail. C2 and the riders submitted identical median draws and triangles across builds within each preset. The animated R4 landing shows a small triangle variation with unchanged draw counts. No reduction to earlier art, cell range, water or resolution was made.

## Conditions and limitations

Windows 11 Education, Intel Core i7-12700, Intel UHD Graphics 770 via ANGLE D3D11. Headed Chrome 159.0.8154.58, 1920 × 1080, DPR 1. Nested localhost sites extracted from verification ZIPs. UTC on 2026-12-16 (2026-12-17 Asia/Taipei). The first PR #25 session began at 22:50:59. A second PR #25 session at 23:04:18 supplied shore, tier, wide and panorama. R5 began at 23:05:19. Review and then Low in separate private contexts. No concurrent browser tests during timing. OS and shader caches were left intact.

Compare the [poses](../tests/garden-probes.mjs) using the [test harness](../tests/phase-12c4b-browser.mjs). Each preset has 15 stationary 3.5 s samples, four rotations in 5.76 s on the island, W for 96 s and Shift+W for 65 s. The movers follow Z 24 from X 365 to 487, turn and repeat. All eight walks visited R4 → R5 → R4 → R5. R5 reached the third waypoint on each run. PR #25 reached three in Review and two in Low. Timed routes can end at different positions. PR #25 cameras over new ground use the proposed eye height with no claim of prior access.

The host callback cadence changed during the control sessions. Review started near 31 ms per frame on the original control and near 19 ms on the extra control and R5. The original Low Shift p99 was 428 ms. The second control also had Low spikes above 400 ms. Low intentionally skips callbacks. Do not interpret the difference as a speedup or attribute it to one setting. The R5 candidate recorded 18,182 submitted intervals, with no hidden callbacks. The [instructor](phase-12c4g-instructor-review.md) determines perceived responsiveness.

## Measurements

Draws and triangles are whole-frame medians. Reflected counts are a subset. GPU is renderer timer median. CPU measures elapsed update and submission in rendered callbacks. Actor time covers all groups. Intervals use submitted frames. All times are ms. N counts intervals and Skip counts intentional non-rendered callbacks.

### Review · Water B

| Probe | Build | Draws | Triangles | Reflected draws / triangles | GPU | CPU p50 / p95 | Actor p50 / p95 | Interval p50 / p95 / p99 | N | Skip |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| C2 | #25 | 399 | 931,758 | 163 / 351,840 | 17.70 | 6.1 / 7.8 | 1.0 / 2.0 | 31.2 / 31.7 / 31.8 | 112 | 0 |
| C2 | R5 | 399 | 931,758 | 163 / 351,840 | 13.11 | 2.7 / 2.9 | 0.3 / 0.4 | 18.0 / 18.7 / 36.2 | 192 | 0 |
| landing | #25 | 317 | 786,824 | 156 / 377,458 | 13.66 | 5.1 / 7.0 | 0.5 / 0.8 | 31.3 / 31.8 / 31.9 | 112 | 0 |
| landing | R5 | 317 | 785,288 | 156 / 376,690 | 10.18 | 2.9 / 4.4 | 0.2 / 0.4 | 18.6 / 19.9 / 20.4 | 188 | 0 |
| riders | #25 | 143 | 332,482 | 44 / 48,486 | 11.41 | 4.8 / 6.5 | 0.2 / 0.5 | 31.2 / 31.8 / 32.0 | 112 | 0 |
| riders | R5 | 143 | 332,482 | 44 / 48,486 | 10.79 | 3.3 / 4.3 | 0.1 / 0.3 | 19.1 / 20.7 / 21.3 | 184 | 0 |
| gateway | #25 | 185 | 97,364 | 87 / 44,522 | 7.15 | 5.3 / 7.0 | 0.5 / 0.8 | 31.2 / 32.0 / 32.1 | 112 | 0 |
| gateway | R5 | 310 | 749,300 | 149 / 352,946 | 9.23 | 3.4 / 4.7 | 0.2 / 0.3 | 18.6 / 19.7 / 20.6 | 188 | 0 |
| deer | #25 | 257 | 497,922 | 125 / 173,742 | 6.05 | 5.1 / 7.0 | 0.4 / 0.8 | 31.3 / 31.9 / 32.1 | 112 | 0 |
| deer | R5 | 290 | 643,162 | 141 / 246,114 | 10.37 | 3.4 / 4.5 | 0.2 / 0.4 | 18.7 / 20.1 / 22.5 | 187 | 0 |
| island | #25 | 50 | 19,052 | 22 / 8,002 | 6.62 | 3.9 / 5.0 | 0.1 / 0.3 | 31.2 / 32.0 / 32.2 | 112 | 0 |
| island | R5 | 127 | 502,162 | 60 / 249,556 | 10.81 | 2.8 / 4.0 | 0.1 / 0.2 | 18.9 / 20.3 / 22.4 | 186 | 0 |
| entry | #25 | 26 | 11,114 | 12 / 5,364 | 1.83 | 3.0 / 4.3 | 0.1 / 0.3 | 31.2 / 32.0 / 32.1 | 112 | 0 |
| entry | R5 | 80 | 354,030 | 39 / 176,014 | 11.03 | 2.3 / 3.7 | 0.1 / 0.2 | 18.8 / 20.6 / 21.3 | 185 | 0 |
| court | #25 | 19 | 7,462 | 8 / 2,458 | 1.65 | 3.2 / 4.2 | 0.1 / 0.3 | 31.2 / 31.8 / 32.2 | 112 | 0 |
| court | R5 | 48 | 223,110 | 22 / 107,534 | 9.13 | 2.2 / 3.8 | 0.1 / 0.2 | 18.9 / 20.9 / 21.5 | 184 | 0 |
| terrace | #25 | 76 | 45,548 | 37 / 22,772 | 5.93 | 4.1 / 5.3 | 0.1 / 0.3 | 31.3 / 31.8 / 32.1 | 113 | 0 |
| terrace | R5 | 156 | 488,484 | 77 / 244,240 | 9.93 | 3.3 / 4.6 | 0.1 / 0.2 | 19.1 / 20.6 / 22.1 | 183 | 0 |
| palace | #25 | 59 | 65,498 | 29 / 32,748 | 14.03 | 2.0 / 5.4 | 0.1 / 0.3 | 31.2 / 31.8 / 32.0 | 113 | 0 |
| palace | R5 | 84 | 248,722 | 41 / 122,928 | 12.34 | 3.1 / 4.5 | 0.1 / 0.2 | 19.3 / 21.1 / 22.0 | 181 | 0 |
| end | #25 | 23 | 18,136 | 11 / 7,578 | 1.71 | 2.5 / 4.2 | 0.1 / 0.2 | 31.2 / 32.0 / 32.2 | 112 | 0 |
| end | R5 | 31 | 97,856 | 16 / 48,206 | 10.05 | 2.8 / 3.7 | 0.1 / 0.2 | 19.6 / 20.9 / 21.9 | 180 | 0 |
| turn | #25 | 113 | 33,770 | 50 / 16,200 | 6.20 | 3.3 / 7.1 | 0.1 / 0.6 | 31.3 / 31.8 / 32.1 | 185 | 0 |
| turn | R5 | 142 | 438,080 | 69 / 218,390 | 9.99 | 3.4 / 4.5 | 0.1 / 0.3 | 19.0 / 20.2 / 20.5 | 304 | 0 |
| shore | #25 | 138 | 27,394 | 64 / 11,848 | 3.64 | 2.4 / 4.5 | 0.2 / 0.4 | 19.0 / 20.8 / 21.8 | 184 | 0 |
| shore | R5 | 236 | 534,166 | 113 / 264,310 | 11.30 | 3.6 / 4.7 | 0.2 / 0.3 | 18.9 / 20.2 / 21.9 | 185 | 0 |
| tier | #25 | 22 | 12,956 | 10 / 5,326 | 1.40 | 2.0 / 3.3 | 0.1 / 0.2 | 19.5 / 21.6 / 22.3 | 180 | 0 |
| tier | R5 | 44 | 210,026 | 19 / 83,016 | 9.14 | 2.7 / 3.9 | 0.1 / 0.2 | 19.4 / 20.9 / 22.3 | 180 | 0 |
| wide | #25 | 305 | 546,356 | 155 / 255,080 | 5.42 | 3.1 / 4.3 | 0.2 / 0.3 | 18.7 / 19.7 / 21.0 | 187 | 0 |
| wide | R5 | 429 | 1,156,780 | 217 / 560,754 | 10.75 | 3.5 / 4.4 | 0.1 / 0.2 | 18.5 / 19.5 / 20.2 | 189 | 0 |
| panorama | #25 | 101 | 26,174 | 50 / 13,086 | 3.27 | 2.7 / 3.8 | 0.1 / 0.2 | 19.3 / 20.7 / 21.4 | 182 | 0 |
| panorama | R5 | 201 | 600,750 | 100 / 300,374 | 9.83 | 3.0 / 4.2 | 0.1 / 0.2 | 18.7 / 19.9 / 20.3 | 187 | 0 |
| walk | #25 | 144 | 46,336 | 67 / 16,942 | 4.76 | 4.7 / 10.7 | 0.3 / 0.7 | 31.2 / 31.9 / 32.1 | 3066 | 0 |
| walk | R5 | 236 | 533,502 | 113 / 262,592 | 8.34 | 3.2 / 4.4 | 0.1 / 0.3 | 18.8 / 20.4 / 21.2 | 5082 | 0 |
| shift | #25 | 146 | 46,338 | 68 / 16,946 | 4.79 | 7.6 / 15.4 | 0.4 / 1.2 | 31.2 / 31.9 / 32.2 | 2080 | 0 |
| shift | R5 | 241 | 540,062 | 114 / 262,610 | 8.55 | 3.4 / 4.4 | 0.2 / 0.3 | 18.9 / 20.4 / 21.3 | 3428 | 0 |

### Low · Water A

| Probe | Build | Draws | Triangles | Reflected draws / triangles | GPU | CPU p50 / p95 | Actor p50 / p95 | Interval p50 / p95 / p99 | N | Skip |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| C2 | #25 | 236 | 572,930 | 0 / 0 | 14.70 | 8.0 / 16.6 | 1.3 / 2.9 | 31.3 / 62.3 / 62.6 | 105 | 6 |
| C2 | R5 | 236 | 572,930 | 0 / 0 | 11.91 | 3.8 / 6.4 | 0.7 / 1.4 | 37.3 / 40.1 / 41.3 | 106 | 78 |
| landing | #25 | 161 | 405,670 | 0 / 0 | 10.33 | 8.8 / 12.1 | 0.9 / 1.2 | 31.3 / 62.0 / 62.4 | 105 | 6 |
| landing | R5 | 161 | 404,902 | 0 / 0 | 10.11 | 3.2 / 5.5 | 0.4 / 0.9 | 38.0 / 41.1 / 41.9 | 105 | 74 |
| riders | #25 | 99 | 283,996 | 0 / 0 | 6.73 | 8.8 / 11.5 | 0.4 / 0.8 | 31.3 / 62.4 / 62.6 | 106 | 7 |
| riders | R5 | 99 | 283,996 | 0 / 0 | 6.57 | 2.7 / 5.4 | 0.2 / 0.4 | 36.6 / 41.7 / 42.8 | 106 | 78 |
| gateway | #25 | 98 | 49,146 | 0 / 0 | 3.99 | 6.5 / 10.3 | 0.6 / 1.1 | 31.3 / 61.9 / 62.6 | 105 | 7 |
| gateway | R5 | 161 | 392,658 | 0 / 0 | 7.70 | 2.8 / 5.2 | 0.2 / 0.6 | 36.8 / 40.5 / 41.3 | 106 | 79 |
| deer | #25 | 123 | 316,788 | 0 / 0 | 3.22 | 6.5 / 9.8 | 0.2 / 0.4 | 31.3 / 61.9 / 62.6 | 105 | 7 |
| deer | R5 | 140 | 389,656 | 0 / 0 | 8.32 | 2.1 / 4.6 | 0.1 / 0.3 | 36.7 / 40.9 / 41.3 | 106 | 79 |
| island | #25 | 28 | 11,050 | 0 / 0 | 4.00 | 1.2 / 5.5 | 0.1 / 0.3 | 31.2 / 62.4 / 62.8 | 105 | 7 |
| island | R5 | 67 | 252,606 | 0 / 0 | 9.13 | 2.7 / 4.5 | 0.2 / 0.3 | 38.3 / 41.9 / 43.0 | 106 | 73 |
| entry | #25 | 14 | 5,750 | 0 / 0 | 0.76 | 2.4 / 5.4 | 0.1 / 0.3 | 31.3 / 62.3 / 62.4 | 105 | 7 |
| entry | R5 | 41 | 178,016 | 0 / 0 | 9.03 | 2.1 / 3.5 | 0.1 / 0.3 | 37.0 / 41.0 / 41.4 | 105 | 76 |
| court | #25 | 11 | 5,004 | 0 / 0 | 0.69 | 2.3 / 4.6 | 0.1 / 0.3 | 31.3 / 62.1 / 62.6 | 105 | 7 |
| court | R5 | 26 | 115,576 | 0 / 0 | 9.16 | 2.4 / 3.5 | 0.2 / 0.3 | 38.6 / 42.0 / 43.4 | 105 | 71 |
| terrace | #25 | 39 | 22,776 | 0 / 0 | 3.04 | 3.5 / 6.5 | 0.2 / 0.4 | 31.3 / 62.1 / 62.7 | 105 | 7 |
| terrace | R5 | 79 | 244,244 | 0 / 0 | 6.18 | 3.1 / 4.5 | 0.1 / 0.3 | 38.0 / 42.6 / 43.1 | 105 | 72 |
| palace | #25 | 30 | 32,750 | 0 / 0 | 13.32 | 4.4 / 6.1 | 0.2 / 0.3 | 31.3 / 62.1 / 62.3 | 105 | 7 |
| palace | R5 | 43 | 125,794 | 0 / 0 | 13.91 | 2.6 / 4.1 | 0.1 / 0.3 | 37.5 / 41.8 / 42.3 | 106 | 72 |
| end | #25 | 12 | 10,558 | 0 / 0 | 0.71 | 2.6 / 5.1 | 0.2 / 0.3 | 31.3 / 62.1 / 63.0 | 105 | 7 |
| end | R5 | 15 | 49,650 | 0 / 0 | 6.25 | 2.1 / 3.5 | 0.1 / 0.3 | 37.3 / 41.4 / 43.1 | 106 | 74 |
| turn | #25 | 62 | 19,000 | 0 / 0 | 3.40 | 5.6 / 10.4 | 0.2 / 0.9 | 31.3 / 61.8 / 62.6 | 173 | 11 |
| turn | R5 | 75 | 219,564 | 0 / 0 | 7.09 | 2.9 / 5.1 | 0.2 / 0.5 | 38.0 / 41.1 / 42.9 | 173 | 121 |
| shore | #25 | 74 | 14,622 | 0 / 0 | 1.65 | 1.3 / 4.5 | 0.1 / 0.4 | 36.4 / 40.5 / 479.1 | 82 | 58 |
| shore | R5 | 123 | 267,084 | 0 / 0 | 5.97 | 3.0 / 4.4 | 0.2 / 0.4 | 38.0 / 41.1 / 42.2 | 106 | 75 |
| tier | #25 | 12 | 7,630 | 0 / 0 | 0.54 | 1.6 / 2.9 | 0.1 / 0.2 | 37.6 / 42.5 / 442.7 | 83 | 54 |
| tier | R5 | 25 | 127,010 | 0 / 0 | 5.19 | 2.0 / 3.8 | 0.1 / 0.3 | 36.6 / 42.2 / 43.1 | 106 | 76 |
| wide | #25 | 141 | 286,656 | 0 / 0 | 2.62 | 1.1 / 4.5 | 0.0 / 0.2 | 36.4 / 41.0 / 460.8 | 81 | 60 |
| wide | R5 | 203 | 592,330 | 0 / 0 | 10.51 | 3.3 / 5.7 | 0.1 / 0.3 | 37.9 / 41.5 / 42.5 | 106 | 75 |
| panorama | #25 | 51 | 13,088 | 0 / 0 | 1.56 | 0.8 / 3.2 | 0.1 / 0.2 | 36.2 / 40.5 / 448.8 | 84 | 62 |
| panorama | R5 | 101 | 300,376 | 0 / 0 | 7.97 | 2.7 / 4.6 | 0.1 / 0.3 | 37.6 / 41.0 / 41.8 | 106 | 76 |
| walk | #25 | 83 | 27,050 | 0 / 0 | 2.70 | 4.3 / 10.6 | 0.3 / 0.8 | 31.4 / 61.5 / 62.8 | 2742 | 652 |
| walk | R5 | 121 | 269,062 | 0 / 0 | 4.68 | 2.8 / 5.0 | 0.2 / 0.5 | 37.6 / 41.2 / 42.5 | 2880 | 2038 |
| shift | #25 | 86 | 27,508 | 0 / 0 | 2.51 | 3.7 / 8.6 | 0.2 / 0.7 | 37.2 / 45.8 / 427.9 | 1712 | 1006 |
| shift | R5 | 123 | 269,358 | 0 / 0 | 4.67 | 2.2 / 4.8 | 0.2 / 0.5 | 36.6 / 40.9 / 42.2 | 1950 | 1439 |


## Initial load and resources

| Site | Preset | First render ms | Ready ms | Requests | Decoded bytes | Last response ms | Initial / subsequent cell builds |
|---|---|---:|---:|---:|---:|---:|---:|
| #25 | review | 982.6 | 676.6 | 146 | 27,830,802 | 2342.2 | 9 / 0 |
| #25 | low | 452.7 | 296.8 | 146 | 27,830,802 | 1661.8 | 9 / 0 |
| #25 extra | review | 3016.5 | 1700.6 | 146 | 27,830,802 | 4127.2 | 9 / 0 |
| #25 extra | low | 385.5 | 287.2 | 146 | 27,830,802 | 1543.4 | 9 / 0 |
| R5 | review | 2083.8 | 1265.2 | 151 | 27,869,739 | 3182.2 | 9 / 0 |
| R5 | low | 521.4 | 375.2 | 151 | 27,869,739 | 1619.9 | 9 / 0 |

First render and ready are the application's separate clocks. Response end is relative to browser navigation. The Review startup measurement lies between the two PR #25 readings. These are individual sessions with no cache reset. All runs retained the same 20 cells and 56 Fixed LOD0 placements with nine initial builds and zero post-ready rebuilds.

| Resource | PR #25 | R5 |
|---|---:|---:|
| People · dynamic / semi / static | 123 / 45 / 441 | 123 / 52 / 525 |
| Total / within R5 | 609 / 9 | 700 / 100 |
| C2 scene graph · geometries / materials / textures | 664 / 83 / 18 | 706 / 83 / 18 |
| Instanced meshes / instances | 297 / 3,395 | 348 / 3,500 |
| ZIP bytes | 20,163,992 | 20,180,666 |
| Unpacked bytes | 64,952,192 | 64,991,129 |
| Files | 316 | 321 |

The graph includes hidden groups. The [garden asset register](phase-12c4g-assets.md) counts additions separately from net change, including 123 new instance slots before the removal of overlapping background planting.

## Depth-tested people

Separate fixed-time ID passes count people surviving depth tests in the main camera. Each cell lists all IDs with at least one visible pixel / IDs with at least 16 pixels. Last column counts only new people in Review. Counts include distant silhouettes, overlap across cameras and exclude deer. At the arch the camera faces the park. The seam looks forward out of R4. Compare the landing looking back toward the bridge.

| View | Review #25 | Review R5 | Low #25 | Low R5 | New visible |
|---|---:|---:|---:|---:|---:|
| C2 | 101 / 91 | 101 / 91 | 96 / 82 | 96 / 82 | 0 |
| landing | 50 / 45 | 50 / 45 | 48 / 43 | 48 / 43 | 0 |
| riders | 14 / 14 | 14 / 14 | 14 / 14 | 14 / 14 | 0 |
| gateway | 9 / 8 | 29 / 23 | 5 / 5 | 25 / 19 | 20 |
| deer | 24 / 19 | 25 / 19 | 23 / 13 | 24 / 14 | 3 |
| island | 0 / 0 | 6 / 5 | 0 / 0 | 6 / 5 | 6 |
| entry | 0 / 0 | 5 / 5 | 0 / 0 | 5 / 5 | 5 |
| court | 0 / 0 | 8 / 8 | 0 / 0 | 8 / 8 | 8 |
| terrace | 0 / 0 | 31 / 29 | 0 / 0 | 31 / 29 | 31 |
| palace | 0 / 0 | 4 / 4 | 0 / 0 | 4 / 4 | 4 |
| end | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 | 0 |
| turn | 0 / 0 | 13 / 13 | 0 / 0 | 13 / 13 | 13 |
| seam | 8 / 7 | 47 / 40 | 4 / 3 | 43 / 31 | 39 |
| wicket | 0 / 0 | 13 / 13 | 0 / 0 | 13 / 13 | 13 |
| port | 60 / 51 | 41 / 36 | 59 / 46 | 41 / 32 | 4 |
| reverse | 71 / 53 | 62 / 47 | 63 / 42 | 52 / 38 | 13 |
| garden | 0 / 0 | 10 / 9 | 0 / 0 | 9 / 8 | 10 |
| fawn | 0 / 0 | 2 / 2 | 0 / 0 | 2 / 2 | 2 |
| stags | 18 / 14 | 18 / 14 | 17 / 11 | 17 / 11 | 0 |
| twins | 4 / 4 | 29 / 26 | 3 / 3 | 27 / 23 | 25 |
| dam | 3 / 3 | 27 / 26 | 3 / 3 | 26 / 25 | 25 |
| shore | 4 / 4 | 21 / 20 | 2 / 2 | 20 / 20 | 19 |
| pool | 0 / 0 | 26 / 26 | 0 / 0 | 26 / 26 | 26 |
| return | 48 / 28 | 44 / 26 | 47 / 19 | 43 / 22 | 23 |
| lane | 0 / 0 | 13 / 13 | 0 / 0 | 13 / 12 | 13 |
| lintel | 0 / 0 | 7 / 7 | 0 / 0 | 7 / 7 | 7 |
| gallery | 0 / 0 | 6 / 5 | 0 / 0 | 6 / 5 | 6 |
| screen | 37 / 16 | 9 / 9 | 32 / 11 | 9 / 9 | 9 |
| passage | 0 / 0 | 9 / 9 | 0 / 0 | 9 / 9 | 9 |
| tier | 0 / 0 | 6 / 6 | 0 / 0 | 6 / 6 | 6 |
| colonnade | 0 / 0 | 5 / 5 | 0 / 0 | 5 / 5 | 5 |
| pier | 52 / 30 | 16 / 15 | 45 / 16 | 15 / 14 | 12 |
| ship | 50 / 25 | 30 / 20 | 42 / 10 | 23 / 15 | 23 |
| pines | 0 / 0 | 8 / 8 | 0 / 0 | 8 / 8 | 8 |
| gate | 0 / 0 | 2 / 2 | 0 / 0 | 2 / 2 | 2 |
| vista | 0 / 0 | 23 / 20 | 0 / 0 | 23 / 18 | 23 |
| summit | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 | 0 |
| wide | 43 / 21 | 31 / 24 | 41 / 10 | 29 / 23 | 27 |
| panorama | 0 / 0 | 21 / 20 | 0 / 0 | 21 / 19 | 21 |
| lookback | 48 / 26 | 48 / 29 | 42 / 5 | 39 / 16 | 27 |
