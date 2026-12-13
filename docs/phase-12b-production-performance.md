# Matched world performance · 2026-12-13 (Asia/Taipei)

**The most expensive local change was the palace.** In the two 30 s headless Review runs, median GPU time there rose from 4.39/4.37 to 15.28/15.43 ms. Its submitted geometry rose from 33,868 to 74,992 triangles, with overlapping roof, facade and reflection coverage. Low removed the reflection but the new close view still took 14.70 ms median GPU. A separate overdraw/material investigation is warranted before filling streets with detailed facades. These timings do not isolate a single cause.

C2 Review remains the largest submission count. It moved from 195 calls and 309,566 triangles to 217 calls and 309,798 triangles. That is +22 draws and +232 triangles, well below the sample gallery's 342,206 triangles but above its 213 draws. Three separate distant structures have multiple material batches. The count still exceeds the provisional 180 draws and 300,000 triangles. Both 30 s candidate runs gave similar GPU medians (14.28/14.36 ms, control 14.61/15.45 ms). The small difference is insufficient to claim a speedup. The main pass uses 132 calls and 196,892 triangles. Water B adds 85 calls and 112,906 triangles. Low uses 132 calls and 189,904 triangles. There are no quality, scheduler or water changes.

## Method

[Harness](../tests/phase-12b-performance.mjs) on Windows 11 Education 10.0.26300, Core i7-12700, ANGLE Intel UHD Graphics 770 D3D11 driver 30.0.101.1002, Chrome 159.0.8154.58, r187 WebGL 2. Each mode ran sequentially against the accepted 12A.2 and integrated 12B.2 ZIP extractions, with independent contexts and a cold page entry per site. The control ran first. Shader and OS caches were not flushed. The nine matched views used a 1920 × 1080 viewport, DPR 1, L2, time 6, no environment motion, medium batched population, 50° FOV and automatic LOD. The measured Review/B drawing buffer was 1920 × 1080 headless and 1919 × 1079 headed, one pixel smaller on each axis. Low/A used 1382 × 777 in both modes. The control and candidate buffers matched exactly within each mode. Warm measurements followed readiness and a 350 ms settle period. Results cover this computer and browser only.

```powershell
$p = '.review-output/phase-12b/production'
$control = '.review-output/phase-12a/production-final/zip/static'
node tests/phase-12b-performance.mjs $control "$p/verification/static" "$p/perf" chrome
node tests/phase-12b-performance.mjs $control "$p/verification/static" "$p/perf" chrome headed 5000 1500
```

Headless Review C2 and palace have two 30 s repeats per site. Other headless views use 3 s each. Headed measurements are a separate short check with two 5 s repeats at Review C2 and palace and 1.5 s per other view. Both commands exited 0. Do not pool the modes or extrapolate brief tails. The JSON includes both repeats, exact durations, active placement IDs and levels, cell lists, allocation counts, pending jobs, transfer, individual decode and completion times, GPU samples and CPU and frame percentiles.

## Headless loading and ownership

- First render from world start was 347.1 ms on control and 198.2 ms on production. A single cold entry per site does not establish a loading improvement. The last of the three C2 landmark GLBs became ready at 555 ms from navigation start, a different time origin. The three GLBs total 843,216 body bytes. Startup resource transfers excluding the top document were 5,189,625 and 6,052,880 bytes respectively.
- Across the nine poses and two qualities the production page fetched 30 of 33 landmark files, 18,008,516 body bytes or 18,017,516 transfer bytes. Median/max load including parsing was 36.95/176.50 ms. Decode was 18.00/36.70 ms. Cumulative resource transfers reached 5,854,389 bytes on control and 23,891,044 on production. New poses could request a different combination of levels.
- At C2 geometry/texture counts changed from 114/8 to 126/14. At the palace they changed from 196/8 to 304/14. Low on the later route reached 314/13 for production. The landmark cache retained six images and textures, estimated 2 MiB with mips. No measured pose had pending jobs. The request peak was two. These are renderer counters and an [image memory estimate](phase-12b-shared-texture-management.md), not measured VRAM. The [endurance route](phase-12b-long-session-performance.md) exercises more levels than the fixed poses.

## Headed cross-check

The short runs reproduced the same submitted geometry at all 18 view/quality combinations. C2 Review median GPU was 17.46/14.03 ms on control and 14.87/14.81 ms on production. Palace Review moved from 5.42/5.48 to 14.93/15.95 ms. First render took 343.9/209.6 ms. Production C2 landmarks finished by 401.7 ms from navigation. The same 30 files were visited. Median/max load was 40.95/149.10 ms and decode was 21.40/39.20 ms. Both modes reported zero hidden callbacks, GPU disjoint events or browser errors.

## Nine views in each mode

B denotes Review and A denotes Low. The full submissions for each pass and their totals, active levels, frame and GPU tails and renderer allocations for **both** sites are in the linked JSON.

### Headed Chrome

[Full measurements](evidence/phase-12b/production/chrome-headed.json). Rows show the first repeat. Each GPU column gives p50/p95/p99 in ms. Draw and triangle columns split main plus reflection. Frame intervals give p50/p95/p99/max in ms. CPU is median submission in ms. Active counts include eligible landmarks outside the camera frustum.

| View | 12A.2 calls / triangles | 12A.2 GPU | 12B.2 calls | 12B.2 triangles | Active / cells | 12B.2 GPU | CPU | Frame intervals |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| C2 B | 195 / 309,566 | 17.46/21.03/22.22 | 132 + 85 | 196,892 + 112,906 | 3 / 9 | 14.87/19.07/22.30 | 5.00 | 31.3/31.8/32.3/32.6 |
| gate B | 115 / 80,560 | 5.03/6.05/6.42 | 81 + 53 | 79,528 + 31,838 | 3 / 8 | 13.26/14.61/16.61 | 6.90 | 31.2/31.8/32.0/32.0 |
| street B | 103 / 50,200 | 6.94/8.61/9.08 | 65 + 44 | 36,412 + 13,940 | 5 / 8 | 5.71/6.62/8.33 | 6.10 | 31.2/31.8/31.9/31.9 |
| timber B | 135 / 47,576 | 5.79/6.06/7.57 | 92 + 65 | 33,582 + 19,030 | 5 / 10 | 7.96/8.72/9.72 | 7.70 | 31.2/31.8/32.3/32.3 |
| waterfront B | 120 / 52,752 | 5.82/7.04/7.83 | 78 + 54 | 39,024 + 29,216 | 8 / 11 | 6.07/8.08/8.34 | 6.10 | 31.2/31.8/32.0/32.0 |
| gateway B | 121 / 44,856 | 4.49/6.31/6.59 | 92 + 81 | 35,088 + 26,768 | 8 / 9 | 9.00/10.39/10.90 | 5.50 | 31.2/32.0/32.3/32.3 |
| pool B | 65 / 21,716 | 5.49/7.45/8.01 | 54 + 57 | 13,856 + 16,220 | 8 / 8 | 8.28/9.58/10.40 | 8.40 | 31.2/31.9/32.4/32.4 |
| palace B | 107 / 33,868 | 5.42/7.13/7.60 | 79 + 64 | 42,218 + 32,774 | 7 / 6 | 14.93/17.03/17.91 | 6.10 | 31.2/31.8/32.1/32.2 |
| outlook B | 81 / 28,926 | 6.42/8.16/8.40 | 72 + 53 | 41,866 + 31,740 | 7 / 6 | 9.93/11.02/13.64 | 3.90 | 31.3/31.8/32.4/32.4 |
| C2 A | 121 / 189,788 | 14.33/16.58/16.93 | 132 + 0 | 189,904 + 0 | 3 / 9 | 10.19/12.64/13.67 | 4.40 | 31.3/62.1/62.4/62.4 |
| gate A | 70 / 54,580 | 5.93/6.42/6.52 | 81 + 0 | 73,060 + 0 | 3 / 8 | 10.64/12.46/12.89 | 4.00 | 31.3/61.9/62.4/62.4 |
| street A | 59 / 30,716 | 5.64/6.39/6.70 | 65 + 0 | 30,868 + 0 | 5 / 8 | 3.15/4.38/6.15 | 2.10 | 31.3/62.2/63.1/63.1 |
| timber A | 75 / 27,342 | 4.72/5.46/6.11 | 92 + 0 | 29,886 + 0 | 5 / 10 | 4.01/6.46/6.80 | 4.20 | 31.2/61.8/62.4/62.4 |
| waterfront A | 72 / 29,432 | 4.63/5.21/5.46 | 78 + 0 | 37,176 + 0 | 8 / 11 | 2.66/4.79/6.04 | 3.00 | 31.3/61.5/62.7/62.7 |
| gateway A | 66 / 22,892 | 4.17/4.81/5.10 | 92 + 0 | 31,392 + 0 | 8 / 9 | 4.99/7.96/8.53 | 4.70 | 31.3/62.1/63.0/63.0 |
| pool A | 31 / 9,676 | 4.02/4.69/4.90 | 54 + 0 | 13,856 + 0 | 8 / 8 | 4.34/6.94/7.55 | 4.00 | 31.3/62.4/63.0/63.0 |
| palace A | 52 / 17,150 | 4.52/5.26/5.58 | 70 + 0 | 37,598 + 0 | 7 / 6 | 14.46/17.66/18.07 | 2.20 | 31.3/61.8/62.2/62.2 |
| outlook A | 49 / 18,196 | 5.31/5.95/6.10 | 72 + 0 | 41,866 + 0 | 7 / 6 | 10.09/11.51/13.34 | 4.00 | 31.2/62.1/63.3/63.3 |

### Headless Chrome

[Full measurements](evidence/phase-12b/production/chrome-headless.json). Rows show the first repeat. Each GPU column gives p50/p95/p99 in ms. Draw and triangle columns split main plus reflection. Frame intervals give p50/p95/p99/max in ms. CPU is median submission in ms. Active counts include eligible landmarks outside the camera frustum.

| View | 12A.2 calls / triangles | 12A.2 GPU | 12B.2 calls | 12B.2 triangles | Active / cells | 12B.2 GPU | CPU | Frame intervals |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| C2 B | 195 / 309,566 | 14.61/17.44/18.90 | 132 + 85 | 196,892 + 112,906 | 3 / 9 | 14.28/17.35/18.63 | 5.20 | 31.2/31.9/32.1/32.7 |
| gate B | 115 / 80,560 | 6.25/6.32/6.45 | 81 + 53 | 79,528 + 31,838 | 3 / 8 | 11.67/13.23/17.08 | 4.00 | 31.3/32.1/62.2/62.2 |
| street B | 103 / 50,200 | 6.03/6.09/6.13 | 65 + 44 | 36,412 + 13,940 | 5 / 8 | 6.04/6.10/9.99 | 3.80 | 31.3/31.8/32.3/32.3 |
| timber B | 135 / 47,576 | 4.84/4.90/4.94 | 92 + 65 | 33,582 + 19,030 | 5 / 10 | 8.01/8.13/8.52 | 4.20 | 31.3/32.0/32.2/32.2 |
| waterfront B | 120 / 52,752 | 4.27/4.31/4.45 | 78 + 54 | 39,024 + 29,216 | 8 / 11 | 5.31/5.39/6.31 | 3.80 | 31.2/32.1/32.6/32.6 |
| gateway B | 121 / 44,856 | 3.53/3.57/3.60 | 92 + 81 | 35,088 + 26,768 | 8 / 9 | 9.01/9.12/9.27 | 4.80 | 31.3/32.2/32.7/32.7 |
| pool B | 65 / 21,716 | 4.32/4.36/4.38 | 54 + 57 | 13,856 + 16,220 | 8 / 8 | 8.39/8.54/16.12 | 4.70 | 31.2/32.0/32.1/32.1 |
| palace B | 107 / 33,868 | 4.39/4.42/4.46 | 79 + 64 | 42,218 + 32,774 | 7 / 6 | 15.28/17.68/18.87 | 4.00 | 31.2/31.8/32.1/32.8 |
| outlook B | 81 / 28,926 | 5.10/5.15/5.85 | 72 + 53 | 41,866 + 31,740 | 7 / 6 | 13.97/19.60/19.88 | 6.10 | 31.3/31.7/32.2/32.2 |
| C2 A | 121 / 189,788 | 11.45/14.92/17.43 | 132 + 0 | 189,904 + 0 | 3 / 9 | 12.19/13.86/14.28 | 3.90 | 31.3/62.5/63.1/63.1 |
| gate A | 70 / 54,580 | 3.34/5.85/9.76 | 81 + 0 | 73,060 + 0 | 3 / 8 | 11.34/11.40/11.50 | 4.10 | 31.3/62.4/62.7/62.7 |
| street A | 59 / 30,716 | 3.13/3.17/4.02 | 65 + 0 | 30,868 + 0 | 5 / 8 | 3.14/3.15/3.16 | 2.30 | 31.3/61.5/62.9/62.9 |
| timber A | 75 / 27,342 | 2.36/2.38/2.44 | 92 + 0 | 29,886 + 0 | 5 / 10 | 4.00/4.03/4.04 | 3.80 | 31.3/62.2/62.7/62.7 |
| waterfront A | 72 / 29,432 | 2.17/5.15/8.93 | 78 + 0 | 37,176 + 0 | 8 / 11 | 2.68/2.69/2.70 | 2.50 | 31.2/62.2/62.9/62.9 |
| gateway A | 66 / 22,892 | 1.78/1.84/4.94 | 92 + 0 | 31,392 + 0 | 8 / 9 | 4.97/5.02/5.28 | 4.80 | 31.3/62.2/62.7/62.7 |
| pool A | 31 / 9,676 | 2.15/2.16/2.18 | 54 + 0 | 13,856 + 0 | 8 / 8 | 4.38/4.41/4.46 | 2.40 | 31.2/62.6/63.2/63.2 |
| palace A | 52 / 17,150 | 2.17/4.85/8.11 | 70 + 0 | 37,598 + 0 | 7 / 6 | 14.70/15.49/15.55 | 2.90 | 31.3/62.2/62.9/62.9 |
| outlook A | 49 / 18,196 | 2.67/4.89/9.22 | 72 + 0 | 41,866 + 0 | 7 / 6 | 11.04/11.14/11.26 | 4.10 | 31.2/62.1/63.0/63.0 |
