# Rainbow Bridge market · Direct and cumulative measurements

**The bridge adds rendering work.** In C2, Review rose from 233 calls and 311,986 triangles on PR #22 to 328 and 642,688 in B. The main pass added 52 calls and 195,440 triangles. Water B added 43 and 135,262. GPU time rose from 12.78 to 14.05 ms. A used 325 calls and 496,052 triangles. Examine the opposite bank too, where B reached 527 calls including the mirror.

**Watch Low walking and nearby water.** B’s Review normal and Shift walks each reached 33.3 ms p95 against 16.9 and 16.8 on #22. The same routes in the first B pass had been 16.9 and 16.8. In Low, p95 was 33.6 and 34.0 ms against 49.8 and 33.5 on #22. Low Shift crossed 50 ms 17 times, including once over 100. A stationary Low uphill view in B reached **100.0 ms p95**, with three intervals over 100. This warrants special attention despite the absence of recorded long tasks. Low deliberately skips submissions. The historical [raft and Low costs](phase-12c4c-performance.md) used a different route. Here #22 was measured anew before adding the crowd. The [density decision](phase-12c4d-density.md) remains subject to manual review on the instructor's system.

## Protocol

2026-12-15 Asia/Taipei. Desktop Windows, Chrome 159.0.8154.58, Intel UHD Graphics 770 via ANGLE D3D11. All five sites were extracted ZIPs. Same viewport 1920 × 1080, DPR 1. Review draws at 1920 × 1080 with Water B and a 640 × 360 mirror. Low uses 1382 × 777 with Water A. The browser used a fresh context for each quality, Review then Low, with loopback HTTP at `/teaching/r1/`. OS, driver and shader caches may be warm. The [timing harness](../tests/phase-12c4b-browser.mjs) ran one site at a time with visible windows and motion enabled. No parallel browser tests in these sessions. The baseline order was #22, #21, #20. The initial pass used B then A. The final pass reversed the order to A then B after correcting two spectator positions. Clock speeds and background load were uncontrolled. Absolute values can vary even when draw counts match. A short #22 repeat provides a same-pose downstream control.

* [Poses and steering](../tests/market-probes.mjs) hold C2, near, far, foot, crown, uphill, downhill and river-facing views for 3.5 s each. Turn rotates four revolutions over 5.76 s with changing pitch. Views use the same starting pose and FOV across builds. Motion during a timed sample follows elapsed time.
* Normal W starts in R2a at (−66, 24) for 46.2 s. Shift+W starts at the R1 end by the theater (−164, 24) for 48.2 s. Steering follows six intermediate points along both banks and the bridge. The walking solver moves the player to R3 beyond X 52 at Z −24. The instrumented route reads state to steer each frame. Timing includes any resulting scheduling effects.
* CPU frame measures elapsed time in the animation callback that performs a WebGL clear, including update, render submission and possible driver stalls. Intervals are between submitted frames, including intentional skips. GPU uses the asynchronous elapsed timer around both render passes. Actor time includes the existing population and both earlier regional updates plus the market in A/B. Per-pass costs are calls and triangles. The timer provides a combined GPU value.
* All 110 primary samples kept 56/56 at Fixed LOD0 without visible proxies. Nine initial ordinary cell builds, zero post-ready rebuilds, zero hidden callbacks. The 20 existing spatial cells and independent landmark policy remain. The table uses independent medians, so main and mirror need not add to total on changing views.

## Resources and initial load

Fixed-time C2 inspection traverses all scene meshes, including hidden ones, counting unique resources by identity. The instance count is the current mesh count in that quality. Shared heads already in use elsewhere add instances to the scene without creating another geometry. [Local allocation breakdown](phase-12c4d-assets.md)

| Build | Configured dynamic / semi / static | Geometry | Materials | Textures | Instanced meshes | Instances Review / Low |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| #22 | 117 / 27 / 69 | 515 | 83 | 18 | 253 | 3,207 / 3,109 |
| A | 117 / 37 / 125 | 572 | 83 | 18 | 260 | 3,217 / 3,119 |
| B | 117 / 39 / 193 | 573 | 83 | 18 | 262 | 3,219 / 3,121 |

Assets and first render report world-relative milliseconds. Last is the last observed browser resource response in milliseconds from navigation at the settling check. Bytes are decoded body bytes at that check. The entire ZIP also includes resources unused by this start.

| Build | Quality | Files / ZIP B / unpacked B | Requests | Decoded B | Assets | First | Last |
| --- | --- | --- | --- | --- | --- | --- | --- |
| #20 | review | 294 / 20,100,232 / 64,807,535 | 124 | 27,686,145 | 460 | 655 | 1679 |
| #20 | low | 294 / 20,100,232 / 64,807,535 | 124 | 27,686,145 | 92 | 199 | 1372 |
| #21 | review | 299 / 20,112,963 / 64,835,821 | 129 | 27,714,431 | 468 | 652 | 1623 |
| #21 | low | 299 / 20,112,963 / 64,835,821 | 129 | 27,714,431 | 114 | 185 | 1323 |
| #22 | review | 303 / 20,125,974 / 64,865,524 | 133 | 27,744,134 | 457 | 642 | 1662 |
| #22 | low | 303 / 20,125,974 / 64,865,524 | 133 | 27,744,134 | 131 | 206 | 1325 |
| A | review | 306 / 20,136,249 / 64,889,421 | 136 | 27,768,031 | 531 | 783 | 1765 |
| A | low | 306 / 20,136,249 / 64,889,421 | 136 | 27,768,031 | 168 | 244 | 1379 |
| B | review | 306 / 20,136,250 / 64,889,421 | 136 | 27,768,031 | 544 | 813 | 1861 |
| B | low | 306 / 20,136,250 / 64,889,421 | 136 | 27,768,031 | 181 | 324 | 1555 |

## Full comparison

Total, main and mirror give median draw calls / triangles. CPU, interval and actor columns give p50/p95 in ms. GPU is median ms. The final two columns count intervals strictly over 33/50/100 ms and total sampled intervals. Since timing windows have fixed durations, n varies with frame rate. The [visibility tables](phase-12c4d-density.md) cover both qualities separately.

### Review · Water B

| View | Build | Total | Main | Mirror | CPU | Interval | GPU | Actors | >33/50/100 | n |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| C2 | #20 | 233/311986 | 144/213366 | 89/98620 | 2.0/2.9 | 16.7/33.4 | 16.48 | 0.3/0.5 | 22/0/0 | 189 |
| C2 | #21 | 233/311986 | 144/213366 | 89/98620 | 2.2/2.9 | 16.7/33.3 | 13.79 | 0.3/0.7 | 17/0/0 | 193 |
| C2 | #22 | 233/311986 | 144/213366 | 89/98620 | 2.3/3.2 | 16.7/33.4 | 12.78 | 0.4/0.9 | 16/0/0 | 195 |
| C2 | A | 325/496052 | 195/324874 | 130/171178 | 2.7/4.0 | 16.7/16.8 | 12.84 | 0.4/0.8 | 2/0/0 | 209 |
| C2 | B | 328/642688 | 196/408806 | 132/233882 | 2.2/3.0 | 16.7/16.8 | 14.05 | 0.3/0.5 | 5/0/0 | 205 |
| near | #20 | 170/282840 | 101/188528 | 69/94312 | 1.9/2.6 | 16.7/16.8 | 11.56 | 0.2/0.4 | 0/0/0 | 210 |
| near | #21 | 170/282840 | 101/188528 | 69/94312 | 2.0/2.9 | 16.7/16.8 | 12.62 | 0.2/0.4 | 0/0/0 | 210 |
| near | #22 | 170/282840 | 101/188528 | 69/94312 | 2.0/2.8 | 16.7/16.8 | 12.87 | 0.2/0.4 | 0/0/0 | 211 |
| near | A | 195/332272 | 120/229756 | 75/102516 | 1.9/2.7 | 16.7/50.0 | 11.01 | 0.2/0.3 | 25/3/0 | 172 |
| near | B | 197/377832 | 120/260588 | 77/117244 | 2.2/3.0 | 16.7/33.3 | 12.15 | 0.2/0.3 | 14/0/0 | 197 |
| far | #20 | 245/332056 | 144/207714 | 101/124342 | 1.9/2.8 | 16.7/33.3 | 16.42 | 0.3/0.6 | 21/0/0 | 190 |
| far | #21 | 245/332056 | 144/207714 | 101/124342 | 2.2/2.8 | 16.7/33.3 | 12.42 | 0.3/0.6 | 12/0/0 | 198 |
| far | #22 | 445/571404 | 246/329842 | 199/241562 | 2.4/4.3 | 16.7/33.4 | 14.50 | 0.3/0.9 | 21/0/0 | 190 |
| far | A | 523/739916 | 290/422428 | 233/317488 | 2.3/2.7 | 16.7/33.3 | 13.66 | 0.2/0.3 | 19/0/0 | 192 |
| far | B | 527/868512 | 292/492430 | 235/376082 | 2.3/2.6 | 16.7/33.3 | 13.91 | 0.2/0.4 | 28/0/0 | 182 |
| foot | #20 | 188/262314 | 110/165874 | 78/96440 | 2.0/2.7 | 16.7/33.3 | 12.55 | 0.3/0.7 | 13/0/0 | 197 |
| foot | #21 | 188/262314 | 110/165874 | 78/96440 | 1.8/2.7 | 16.7/33.3 | 16.52 | 0.3/0.7 | 21/0/0 | 189 |
| foot | #22 | 188/262314 | 110/165874 | 78/96440 | 1.8/2.7 | 16.7/33.4 | 15.87 | 0.3/0.5 | 17/0/0 | 193 |
| foot | A | 270/401250 | 153/237724 | 117/163526 | 2.0/2.8 | 16.7/16.9 | 13.65 | 0.2/0.4 | 8/0/0 | 202 |
| foot | B | 278/535542 | 156/302960 | 122/232582 | 2.0/2.7 | 16.7/33.3 | 14.07 | 0.2/0.5 | 18/0/0 | 192 |
| crown | #20 | 119/237920 | 74/149444 | 45/88476 | 1.4/1.7 | 16.7/33.4 | 16.85 | 0.2/0.3 | 27/0/0 | 184 |
| crown | #21 | 119/237920 | 74/149444 | 45/88476 | 1.4/1.8 | 16.7/33.4 | 16.77 | 0.2/0.3 | 26/0/0 | 184 |
| crown | #22 | 119/237920 | 74/149444 | 45/88476 | 1.5/2.0 | 16.7/33.4 | 16.96 | 0.2/0.3 | 26/0/0 | 184 |
| crown | A | 158/315554 | 96/193780 | 62/121774 | 1.6/1.9 | 16.7/33.4 | 18.45 | 0.2/0.3 | 39/0/0 | 172 |
| crown | B | 161/389740 | 98/241494 | 63/148246 | 1.6/2.2 | 16.7/33.4 | 18.44 | 0.2/0.3 | 40/0/0 | 171 |
| up | #20 | 135/253232 | 83/161276 | 52/92352 | 1.4/1.7 | 16.7/16.8 | 15.06 | 0.2/0.3 | 5/0/0 | 206 |
| up | #21 | 135/253232 | 83/161276 | 52/92352 | 1.5/1.8 | 16.7/33.4 | 16.90 | 0.2/0.3 | 26/0/0 | 185 |
| up | #22 | 135/253232 | 83/161276 | 52/92352 | 1.6/2.5 | 16.7/33.4 | 17.72 | 0.3/0.5 | 35/1/0 | 174 |
| up | A | 194/362930 | 115/222030 | 79/141296 | 1.9/2.5 | 16.7/33.4 | 18.38 | 0.3/0.4 | 43/0/0 | 168 |
| up | B | 202/466090 | 120/282750 | 82/183736 | 1.7/2.1 | 16.7/33.4 | 18.77 | 0.2/0.3 | 42/0/0 | 168 |
| down | #20 | 113/231776 | 70/143304 | 43/88472 | 1.8/2.9 | 16.7/16.8 | 13.85 | 0.1/0.4 | 0/0/0 | 211 |
| down | #21 | 113/231776 | 70/143304 | 43/88472 | 1.9/2.8 | 16.7/16.8 | 13.70 | 0.2/0.4 | 0/0/0 | 210 |
| down | #22 | 113/231776 | 70/143304 | 43/88472 | 1.9/2.7 | 16.7/16.8 | 13.26 | 0.2/0.4 | 0/0/0 | 210 |
| down | A | 142/297656 | 84/177280 | 58/120376 | 1.7/2.2 | 16.7/16.8 | 14.31 | 0.1/0.2 | 2/0/0 | 209 |
| down | B | 145/362886 | 87/216158 | 58/146728 | 1.5/2.1 | 16.7/16.9 | 15.46 | 0.1/0.2 | 10/0/0 | 201 |
| water | #20 | 249/306684 | 146/205784 | 103/100900 | 1.8/2.5 | 16.7/33.4 | 16.17 | 0.2/0.4 | 20/0/0 | 190 |
| water | #21 | 249/306684 | 146/205784 | 103/100900 | 2.2/2.9 | 16.7/33.3 | 12.44 | 0.3/0.6 | 13/0/0 | 197 |
| water | #22 | 249/306684 | 146/205784 | 103/100900 | 2.1/2.6 | 16.7/16.8 | 12.44 | 0.3/0.5 | 0/0/0 | 211 |
| water | A | 321/442584 | 183/274378 | 138/168206 | 2.2/2.8 | 16.7/33.4 | 14.44 | 0.2/0.4 | 24/0/0 | 187 |
| water | B | 332/572920 | 189/341046 | 143/231874 | 2.2/3.2 | 16.7/33.3 | 13.52 | 0.2/0.4 | 15/0/0 | 197 |
| turn | #20 | 207/294318 | 126/190922 | 80/100820 | 1.8/2.7 | 16.7/33.3 | 14.29 | 0.2/0.3 | 31/0/0 | 315 |
| turn | #21 | 203/294318 | 123/190770 | 79/100850 | 1.8/2.8 | 16.7/33.3 | 14.22 | 0.2/0.3 | 32/0/0 | 315 |
| turn | #22 | 248/296260 | 148/193498 | 98/100850 | 2.1/2.7 | 16.7/16.8 | 11.80 | 0.2/0.4 | 4/0/0 | 342 |
| turn | A | 292/375882 | 173/239182 | 118/136840 | 2.0/2.7 | 16.7/50.0 | 14.23 | 0.2/0.3 | 56/4/0 | 272 |
| turn | B | 298/451290 | 176/284218 | 119/167880 | 2.1/2.7 | 16.7/33.4 | 15.83 | 0.2/0.3 | 51/0/0 | 296 |
| normal | #20 | 217/258198 | 126/164030 | 88/93866 | 2.0/2.8 | 16.7/33.3 | 12.66 | 0.2/0.4 | 146/0/0 | 2627 |
| normal | #21 | 217/258198 | 125/163922 | 88/93593 | 2.0/3.0 | 16.7/16.9 | 12.27 | 0.2/0.5 | 103/0/0 | 2670 |
| normal | #22 | 218/258198 | 126/164030 | 89/94539 | 2.1/2.9 | 16.7/16.9 | 11.65 | 0.2/0.4 | 35/0/0 | 2738 |
| normal | A | 231/315486 | 135/204304 | 96/117340 | 2.2/3.9 | 16.7/33.3 | 10.61 | 0.2/0.4 | 178/32/1 | 2518 |
| normal | B | 233/387736 | 136/240082 | 96/147650 | 2.1/3.0 | 16.7/33.3 | 12.56 | 0.2/0.4 | 197/0/0 | 2576 |
| shift | #20 | 225/265660 | 127/165647 | 91/99755 | 2.1/3.9 | 16.7/16.9 | 11.72 | 0.2/0.4 | 77/0/0 | 2816 |
| shift | #21 | 225/265954 | 128/166391 | 91/99731 | 2.1/3.0 | 16.7/16.9 | 11.74 | 0.2/0.4 | 99/0/0 | 2794 |
| shift | #22 | 230/284824 | 137/183121 | 91/100883 | 2.2/2.8 | 16.7/16.8 | 11.57 | 0.2/0.4 | 22/0/0 | 2871 |
| shift | A | 302/423400 | 178/276803 | 127/147779 | 2.3/3.3 | 16.7/33.3 | 12.26 | 0.1/0.4 | 150/0/0 | 2742 |
| shift | B | 307/561592 | 181/359999 | 129/208099 | 2.3/3.6 | 16.7/33.3 | 11.88 | 0.1/0.4 | 147/4/0 | 2737 |

### Low · Water A

| View | Build | Total | Main | Mirror | CPU | Interval | GPU | Actors | >33/50/100 | n |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| C2 | #20 | 144/206378 | 144/206378 | 0/0 | 5.7/14.1 | 33.3/33.6 | 13.48 | 0.8/2.5 | 99/0/0 | 105 |
| C2 | #21 | 144/206378 | 144/206378 | 0/0 | 2.7/4.3 | 33.3/33.5 | 6.85 | 0.5/0.8 | 103/0/0 | 105 |
| C2 | #22 | 144/206378 | 144/206378 | 0/0 | 2.7/4.1 | 33.3/33.5 | 6.86 | 0.5/1.0 | 104/0/0 | 105 |
| C2 | A | 195/317886 | 195/317886 | 0/0 | 2.9/13.3 | 33.3/33.5 | 9.61 | 0.5/2.5 | 103/0/0 | 106 |
| C2 | B | 196/401818 | 196/401818 | 0/0 | 2.6/14.1 | 33.3/33.5 | 15.35 | 0.4/2.2 | 104/0/0 | 105 |
| near | #20 | 101/188528 | 101/188528 | 0/0 | 5.6/10.8 | 33.3/33.7 | 7.15 | 0.8/1.4 | 96/0/0 | 105 |
| near | #21 | 101/188528 | 101/188528 | 0/0 | 2.2/3.7 | 33.3/33.5 | 5.89 | 0.3/0.6 | 105/0/0 | 105 |
| near | #22 | 101/188528 | 101/188528 | 0/0 | 1.5/3.4 | 33.3/33.5 | 6.31 | 0.2/0.6 | 106/0/0 | 106 |
| near | A | 120/229756 | 120/229756 | 0/0 | 1.6/3.7 | 33.3/33.5 | 7.15 | 0.3/0.7 | 104/0/0 | 105 |
| near | B | 120/260588 | 120/260588 | 0/0 | 3.3/11.8 | 33.3/33.5 | 9.63 | 0.4/1.4 | 103/0/0 | 106 |
| far | #20 | 143/198858 | 143/198858 | 0/0 | 9.1/12.4 | 33.4/33.6 | 8.61 | 1.3/2.0 | 99/0/0 | 105 |
| far | #21 | 144/198878 | 144/198878 | 0/0 | 2.6/3.8 | 33.3/33.5 | 6.64 | 0.4/0.7 | 105/0/0 | 105 |
| far | #22 | 246/321006 | 246/321006 | 0/0 | 2.3/4.4 | 33.3/33.5 | 6.78 | 0.3/0.8 | 105/0/0 | 105 |
| far | A | 289/413572 | 289/413572 | 0/0 | 3.7/17.0 | 33.3/33.6 | 8.44 | 0.4/1.9 | 100/0/0 | 106 |
| far | B | 292/483594 | 292/483594 | 0/0 | 2.5/14.3 | 33.3/33.5 | 14.99 | 0.3/1.6 | 102/0/0 | 105 |
| foot | #20 | 110/164026 | 110/164026 | 0/0 | 5.9/10.9 | 33.3/33.6 | 10.61 | 1.1/2.0 | 102/0/0 | 106 |
| foot | #21 | 110/164026 | 110/164026 | 0/0 | 2.4/3.8 | 33.3/33.5 | 6.88 | 0.5/0.9 | 103/0/0 | 105 |
| foot | #22 | 110/164026 | 110/164026 | 0/0 | 2.6/3.7 | 33.3/33.5 | 6.95 | 0.5/0.8 | 104/0/0 | 105 |
| foot | A | 153/235876 | 153/235876 | 0/0 | 3.3/13.5 | 33.3/33.5 | 9.82 | 0.5/2.0 | 102/0/0 | 106 |
| foot | B | 156/301112 | 156/301112 | 0/0 | 2.3/12.3 | 33.3/33.5 | 13.94 | 0.4/1.8 | 104/0/0 | 105 |
| crown | #20 | 74/149444 | 74/149444 | 0/0 | 2.3/8.8 | 33.3/33.5 | 9.60 | 0.4/1.4 | 103/0/0 | 106 |
| crown | #21 | 74/149444 | 74/149444 | 0/0 | 2.2/4.0 | 33.3/33.6 | 9.45 | 0.4/0.7 | 103/0/0 | 106 |
| crown | #22 | 74/149444 | 74/149444 | 0/0 | 2.3/3.2 | 33.3/33.5 | 9.45 | 0.4/0.7 | 106/0/0 | 106 |
| crown | A | 96/193780 | 96/193780 | 0/0 | 3.2/11.2 | 33.3/33.6 | 10.27 | 0.4/1.5 | 102/0/0 | 105 |
| crown | B | 98/241494 | 98/241494 | 0/0 | 2.0/10.1 | 33.3/33.6 | 14.99 | 0.3/1.4 | 100/0/0 | 105 |
| up | #20 | 82/161276 | 82/161276 | 0/0 | 4.9/10.3 | 33.3/33.6 | 11.69 | 1.1/2.1 | 101/0/0 | 106 |
| up | #21 | 83/161276 | 83/161276 | 0/0 | 2.5/3.7 | 33.3/33.6 | 9.29 | 0.5/0.9 | 104/0/0 | 105 |
| up | #22 | 83/161276 | 83/161276 | 0/0 | 2.5/3.7 | 33.3/33.5 | 9.17 | 0.5/0.9 | 105/0/0 | 105 |
| up | A | 115/222030 | 115/222030 | 0/0 | 5.4/12.3 | 33.3/33.6 | 10.95 | 1.1/2.3 | 101/0/0 | 105 |
| up | B | 119/282750 | 119/282750 | 0/0 | 1.9/8.6 | 33.3/100.0 | 11.84 | 0.3/1.7 | 75/13/3 | 92 |
| down | #20 | 70/143304 | 70/143304 | 0/0 | 2.8/8.1 | 33.3/33.5 | 8.29 | 0.3/0.9 | 99/0/0 | 106 |
| down | #21 | 70/143304 | 70/143304 | 0/0 | 2.0/3.3 | 33.3/33.5 | 7.84 | 0.2/0.4 | 105/0/0 | 105 |
| down | #22 | 70/143304 | 70/143304 | 0/0 | 2.2/3.0 | 33.3/33.5 | 7.75 | 0.2/0.5 | 104/0/0 | 105 |
| down | A | 84/177280 | 84/177280 | 0/0 | 2.9/10.3 | 33.3/33.6 | 9.54 | 0.3/1.3 | 104/1/0 | 106 |
| down | B | 87/216158 | 87/216158 | 0/0 | 3.1/10.1 | 33.3/33.5 | 10.35 | 0.2/0.9 | 102/0/0 | 106 |
| water | #20 | 146/203936 | 146/203936 | 0/0 | 5.2/11.7 | 33.3/33.6 | 10.10 | 0.7/1.6 | 100/0/0 | 105 |
| water | #21 | 146/203012 | 146/203012 | 0/0 | 2.5/3.8 | 33.3/33.5 | 6.61 | 0.4/0.6 | 105/0/0 | 106 |
| water | #22 | 146/203012 | 146/203012 | 0/0 | 2.3/3.8 | 33.3/33.5 | 6.63 | 0.3/0.7 | 105/0/0 | 106 |
| water | A | 183/272530 | 183/272530 | 0/0 | 5.7/12.8 | 33.3/33.6 | 11.99 | 0.7/2.0 | 100/0/0 | 106 |
| water | B | 189/339198 | 189/339198 | 0/0 | 3.0/13.0 | 33.3/33.5 | 8.10 | 0.3/1.7 | 104/0/0 | 106 |
| turn | #20 | 123/190548 | 123/190548 | 0/0 | 4.0/10.9 | 33.3/33.6 | 12.71 | 0.5/1.5 | 163/0/0 | 173 |
| turn | #21 | 123/190742 | 123/190742 | 0/0 | 2.3/3.8 | 33.3/33.5 | 6.79 | 0.3/0.6 | 170/0/0 | 173 |
| turn | #22 | 146/194642 | 146/194642 | 0/0 | 2.3/3.6 | 33.3/33.5 | 6.82 | 0.3/0.6 | 171/0/0 | 173 |
| turn | A | 167/237628 | 167/237628 | 0/0 | 3.0/13.0 | 33.3/33.5 | 9.06 | 0.3/1.5 | 169/0/0 | 173 |
| turn | B | 170/281746 | 170/281746 | 0/0 | 3.9/13.0 | 33.3/33.5 | 8.69 | 0.4/1.5 | 170/0/0 | 173 |
| normal | #20 | 125/157655 | 125/157655 | 0/0 | 5.1/11.4 | 33.3/49.8 | 8.02 | 0.3/1.7 | 1185/12/0 | 1386 |
| normal | #21 | 125/157369 | 125/157369 | 0/0 | 1.8/3.5 | 33.3/49.7 | 6.79 | 0.2/0.6 | 1311/9/0 | 1386 |
| normal | #22 | 126/158716 | 126/158716 | 0/0 | 1.9/3.5 | 33.3/49.8 | 6.65 | 0.2/0.6 | 1297/9/0 | 1386 |
| normal | A | 134/209840 | 134/209840 | 0/0 | 4.7/13.1 | 33.3/33.6 | 8.04 | 0.3/1.8 | 1328/2/1 | 1386 |
| normal | B | 136/241898 | 136/241898 | 0/0 | 3.9/12.6 | 33.3/33.6 | 9.56 | 0.2/1.6 | 1318/5/0 | 1385 |
| shift | #20 | 127/157469 | 127/157469 | 0/0 | 4.8/10.7 | 33.3/33.8 | 7.63 | 0.3/1.5 | 1321/0/0 | 1447 |
| shift | #21 | 128/157469 | 128/157469 | 0/0 | 1.8/2.8 | 33.3/33.5 | 6.52 | 0.2/0.5 | 1440/0/0 | 1447 |
| shift | #22 | 136/165351 | 136/165351 | 0/0 | 1.7/2.8 | 33.3/33.5 | 6.58 | 0.1/0.4 | 1441/0/0 | 1447 |
| shift | A | 177/264155 | 177/264155 | 0/0 | 5.1/14.1 | 33.3/49.8 | 8.44 | 0.3/1.7 | 1271/11/0 | 1446 |
| shift | B | 179/338364 | 179/338364 | 0/0 | 2.1/12.4 | 33.3/34.0 | 8.06 | 0.2/1.2 | 1310/17/1 | 1443 |

## Reversed order and raft view

The original density trial ran B then A. After moving the two spectators to clear the quay, both complete runs were repeated A then B and the raft was added at the end of each Review walk sequence. A shorter #22 run then measured C2, the same view from the R2a raft and the normal W route. Its approach history differs, so use the full primary #22 sequence above for the matched walk. The first two builds, with the earlier positions, are controls for timing variation only. Their first Low normal / Shift p95 values were 49.9 / 33.5 ms (B) and 49.1 / 33.7 (A). The first B Low walk crossed 50 ms 17 times, the revised one five times. Hardware timing varied far more than the two small placement edits would predict. These small samples do not isolate a cause.

The view from the raft submits 318 calls / 385,928 triangles on #22, 446 / 633,420 on A and 452 / 820,124 on B. The previous settlement is unchanged but now looks toward an occupied market. B draws 384,449 triangles in the mirror alone. B and #22 had the same 16.8 ms p95 on this repeat. A reached 33.4 ms. The additional work remains a constraint for future cumulative budgets. No distance-based appearance changes or quality cuts were used.

| Run | Build | View | Total | Main | Mirror | CPU | Interval | GPU | Actors | >33/50/100 | n |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| First | B | C2 | 328/642688 | 196/408806 | 132/233882 | 2.1/2.8 | 16.7/33.3 | 14.07 | 0.3/0.5 | 12/0/0 | 199 |
| First | B | turn | 295/451174 | 175/281812 | 118/167644 | 2.3/2.9 | 16.7/16.8 | 12.82 | 0.2/0.3 | 11/0/0 | 335 |
| First | B | normal | 235/386540 | 137/241898 | 97/139248 | 2.3/3.1 | 16.7/16.9 | 11.97 | 0.2/0.4 | 54/0/0 | 2719 |
| First | B | shift | 307/544764 | 179/357726 | 129/208099 | 2.3/2.9 | 16.7/16.8 | 11.78 | 0.2/0.4 | 33/0/0 | 2860 |
| First | A | C2 | 325/496052 | 195/324874 | 130/171178 | 2.2/3.1 | 16.7/33.4 | 17.64 | 0.3/0.5 | 29/0/0 | 182 |
| First | A | turn | 292/372914 | 173/238580 | 118/135264 | 2.1/3.0 | 16.7/33.4 | 14.82 | 0.2/0.4 | 43/0/0 | 303 |
| First | A | normal | 233/326550 | 136/207556 | 96/117328 | 3.1/13.3 | 16.7/33.4 | 13.44 | 0.2/0.9 | 365/3/0 | 2382 |
| First | A | shift | 292/402202 | 174/268826 | 119/139650 | 4.7/15.0 | 16.7/33.8 | 14.22 | 0.3/1.1 | 541/7/0 | 2294 |
| Final | A | C2 | 325/496052 | 195/324874 | 130/171178 | 2.7/4.0 | 16.7/16.8 | 12.84 | 0.4/0.8 | 2/0/0 | 209 |
| Final | A | turn | 292/375882 | 173/239182 | 118/136840 | 2.0/2.7 | 16.7/50.0 | 14.23 | 0.2/0.3 | 56/4/0 | 272 |
| Final | A | normal | 231/315486 | 135/204304 | 96/117340 | 2.2/3.9 | 16.7/33.3 | 10.61 | 0.2/0.4 | 178/32/1 | 2518 |
| Final | A | shift | 302/423400 | 178/276803 | 127/147779 | 2.3/3.3 | 16.7/33.3 | 12.26 | 0.1/0.4 | 150/0/0 | 2742 |
| Final | A | raft | 446/633420 | 235/341861 | 211/291559 | 2.2/2.8 | 16.7/33.4 | 16.72 | 0.1/0.2 | 27/0/0 | 183 |
| Final | B | C2 | 328/642688 | 196/408806 | 132/233882 | 2.2/3.0 | 16.7/16.8 | 14.05 | 0.3/0.5 | 5/0/0 | 205 |
| Final | B | turn | 298/451290 | 176/284218 | 119/167880 | 2.1/2.7 | 16.7/33.4 | 15.83 | 0.2/0.3 | 51/0/0 | 296 |
| Final | B | normal | 233/387736 | 136/240082 | 96/147650 | 2.1/3.0 | 16.7/33.3 | 12.56 | 0.2/0.4 | 197/0/0 | 2576 |
| Final | B | shift | 307/561592 | 181/359999 | 129/208099 | 2.3/3.6 | 16.7/33.3 | 11.88 | 0.1/0.4 | 147/4/0 | 2737 |
| Final | B | raft | 452/820124 | 238/435675 | 214/384449 | 3.0/3.9 | 16.7/16.8 | 11.27 | 0.1/0.2 | 0/0/0 | 210 |
| Repeat | #22 | C2 | 233/311986 | 144/213366 | 89/98620 | 2.8/4.9 | 16.7/16.8 | 12.20 | 0.4/1.4 | 0/0/0 | 210 |
| Repeat | #22 | raft | 318/385928 | 171/218577 | 147/167351 | 2.7/4.9 | 16.7/16.8 | 9.54 | 0.1/0.2 | 0/0/0 | 210 |
| Repeat | #22 | normal | 189/259398 | 108/165550 | 82/96148 | 2.0/3.3 | 16.7/17.0 | 10.83 | 0.2/0.5 | 125/10/0 | 2621 |

## Low uphill follow-up

In B's primary 3.5 s uphill window 13 of 92 submitted intervals exceeded 50 ms, three exceeded 100 and the maximum was 116.8 ms. GPU median was 11.84 ms and callback CPU p95 8.6 ms. The probe recorded no long task. To see if this persisted, each extracted site opened directly in Low and held the exact same pose for three more 3.5 s intervals, sequentially without other browser jobs. Each repeat started from a fresh site session per build with a different view history and moving traffic. These controls have a few more draw calls than the full tour. All nine repeats had p95 between 33.5 and 33.6 ms. The spike did not recur here. Its cause is unresolved, so keep both the long walk and the Low uphill view on the manual checklist.

| Build | Repeat | Total | Main | Mirror | CPU | Interval | GPU | Actors | >33/50/100 | n |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| #22 | 1 | 88/161920 | 88/161920 | 0/0 | 2.5/4.9 | 33.3/33.5 | 9.79 | 0.5/1.1 | 104/0/0 | 105 |
| #22 | 2 | 89/161044 | 89/161044 | 0/0 | 1.7/4.3 | 33.3/33.5 | 10.11 | 0.3/0.9 | 105/0/0 | 105 |
| #22 | 3 | 89/161968 | 89/161968 | 0/0 | 1.8/3.4 | 33.3/33.5 | 10.18 | 0.3/0.7 | 105/0/0 | 106 |
| A | 1 | 122/225860 | 122/225860 | 0/0 | 3.2/5.4 | 33.3/33.6 | 10.58 | 0.6/1.1 | 103/0/0 | 106 |
| A | 2 | 123/224984 | 123/224984 | 0/0 | 2.6/4.9 | 33.3/33.5 | 10.77 | 0.5/1.1 | 106/0/0 | 106 |
| A | 3 | 123/225908 | 123/225908 | 0/0 | 3.1/5.0 | 33.3/33.5 | 10.63 | 0.6/1.1 | 105/0/0 | 105 |
| B | 1 | 127/289128 | 127/289128 | 0/0 | 3.3/5.0 | 33.3/33.5 | 10.73 | 0.7/1.1 | 105/0/0 | 105 |
| B | 2 | 128/288252 | 128/288252 | 0/0 | 2.3/3.9 | 33.3/33.5 | 11.09 | 0.4/0.8 | 106/0/0 | 106 |
| B | 3 | 128/289176 | 128/289176 | 0/0 | 1.8/4.1 | 33.3/33.5 | 10.92 | 0.3/1.1 | 104/0/0 | 105 |
