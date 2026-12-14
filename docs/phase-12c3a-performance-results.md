# Phase 12C.3A · Matched performance

## What changed

The [accepted Fixed LOD0 study](phase-12c2-fixed-lod-study.md) remains the historical reference. Its gate GPU median was 12.62 ms and its route p50/p95 was 9.57/17.59 ms. The paired runs below use the actual PR #18 production extraction and this verification extraction. They compare the same policy in both builds. No alternative-policy benchmark or scheduler change was made.

| Metric | PR #18 | 12C.3A |
| --- | ---: | ---: |
| Ordinary exteriors + additional stage | 34 + 0 | 55 + 1 |
| ZIP bytes | 18,611,559 | 20,091,630 |
| Static site bytes | 56,018,962 | 64,788,752 |
| Ordinary system body bytes including maps | 12,776,627 | 21,533,463 |
| Resource Timing transfer bytes including headers for this system | 12,788,627 | 21,552,063 |
| Cold navigation + resource transfer at initial sample | 18,926,372 | 27,703,062 |
| Median cold ready from navigation, five starts (ms) | 976 | 1,266 |
| Cold ready range (ms) | 959–1,498 | 1,229–1,765 |
| Prepared source arrays (bytes) | 12,692,528 | 21,668,848 |
| Prepared merged arrays (bytes) | 10,974,692 | 19,287,188 |
| Instance arrays (bytes) | 14,288 | 43,776 |
| Prepared triangles including repeated geometry | 103,460 | 175,900 |
| Batches / instanced stiles | 59 / 188 | 70 / 576 |
| Initial cell commits | 8 | 9 |
| Ready renderer geometry / textures | 140 / 20 | 203 / 20 |
| Route peak geometry / textures | 433 / 20 | 500 / 20 |
| Hosts in visible cells along route | 3–26 | 7–43 |
| Post-ready substitutions / cell rebuilds | 0 / 0 | 0 / 0 |

Prepared triangles rose 70.0% including the stage. The largest clear penalty is startup. The added 8,756,836 model bytes are transferred even in Low. The six 256² maps still use an estimated 2,097,152 mipmapped bytes. The array counts are typed-array storage. Renderer counts include the entire scene and are not VRAM byte measurements. Cell visibility is conservative. The direct draw audit captures which buckets actually submit, including the second water pass.

Review C2 changed from 232 draws / 337,848 triangles to 233 / 311,986. The new architectural buckets submit 19 draws / 73,810 triangles in the main view and 9 / 39,998 in reflection. Removing the original shop subtrees also subtracts geometry in both passes. The main street changed from 153 / 163,930 to 150 / 201,202. The route's maximum sampled total was 304 draws and 332,052 triangles. The warm return after five rapid turns restored Original Painting View with unchanged request and rebuild counts.

## Measurement conditions

2026-12-14 Asia/Taipei. Headed Chrome 159.0.8154.58, Windows 10.0.26300, i7-12700, Intel UHD Graphics 770 driver 30.0.101.1002 via ANGLE D3D11. 1920 × 1080 viewport, DPR 1. The JSON records actual buffers separately, including the 1079-pixel height at C2. Fixed time 6, L2, medium batched actors, environmental animation off. Each job starts a fresh browser context. GPU timer samples and CPU submission are separate from delivered intervals. No hidden callbacks, lost contexts or disjoint query sets accepted. Each static window lasts about 1.45 s and uses a separate untimed direct-submission audit frame. The initial theater sample touched the support boundary. Both accepted runs use Z 32.

The two 30 s windows per market and street use opposite directions. The route uses 144 s of timing, with additional trace samples to complete waypoint movement. Normal pace is 3.8 m/s. The Low junction return and complete scroll hold Shift at 5.7 m/s. The trace covers six regions, 17 distinct successive support segments and 839.44 m of measured travel on the unchanged 840.344 m design. The difference arises from actual waypoint turns and arrival tolerance. No rejected steps. Landmark events continue independently.

**Low remains unresolved.** The Low junction return shows 6 submitted intervals over 250 ms (worst 491.1 ms) versus 5 in the control. The Low theater view also has a 454.5 ms gap. A GPU p50 below 16.67 ms does not establish sustained 60 FPS. The full Review route recorded no intervals above 50 ms in this pair. Treat direction and single-run changes cautiously, especially the slower control bridge approach. If slower target machines require work, first profile transfer and parse, duplicate source/merged retention, then the market material buckets and reflection submissions. Any change to loading, detail or frame pacing needs a separate decision.

## Paired observations

18 = merged control, 3A = candidate. B = Review / Water B and A = Low / Water A. Triples give p50 / p95 / p99 in milliseconds. The next column counts submitted intervals above 50 / 100 / 250 ms. Draws · triangles are pass medians. The last column gives renderer geometries / textures at the end of the window.

| Window | Build | s | GPU | CPU submit | Interval | Long | Main | Reflection | Allocated |
| --- | --- | ---: | --- | --- | --- | --- | --- | --- | --- |
| C2 · B | 18 | 1.46 | 12.19 / 12.90 / 13.01 | 1.50 / 3.70 / 4.90 | 18.50 / 20.90 / 21.20 | 0/0/0 | 144 · 222556 | 88 · 115292 | 140/20 |
| C2 · B | 3A | 1.46 | 12.61 / 13.06 / 13.18 | 1.60 / 3.10 / 4.20 | 18.50 / 19.60 / 20.30 | 0/0/0 | 144 · 213366 | 89 · 98620 | 203/20 |
| riverside · B | 18 | 1.46 | 8.59 / 9.89 / 9.93 | 2.40 / 3.80 / 4.30 | 19.00 / 20.40 / 21.60 | 0/0/0 | 143 · 187989 | 124 · 131247 | 180/20 |
| riverside · B | 3A | 1.46 | 8.65 / 9.55 / 9.77 | 2.30 / 3.30 / 4.30 | 18.70 / 20.20 / 21.20 | 0/0/0 | 144 · 175629 | 125 · 118887 | 243/20 |
| gate · B | 18 | 1.47 | 9.34 / 9.85 / 9.96 | 2.00 / 3.00 / 3.70 | 19.00 / 20.10 / 21.00 | 0/0/0 | 110 · 140492 | 71 · 62200 | 228/20 |
| gate · B | 3A | 1.45 | 10.64 / 11.18 / 11.20 | 2.10 / 3.30 / 3.80 | 19.10 / 20.60 / 22.60 | 0/0/0 | 108 · 153156 | 70 · 69682 | 291/20 |
| street · B | 18 | 1.46 | 11.77 / 12.20 / 12.32 | 2.00 / 2.90 / 3.40 | 19.20 / 20.50 / 20.70 | 0/0/0 | 90 · 97020 | 63 · 66910 | 245/20 |
| street · B | 3A | 1.46 | 12.83 / 18.78 / 19.08 | 2.00 / 3.40 / 4.20 | 19.10 / 21.20 / 21.70 | 0/0/0 | 89 · 121628 | 61 · 79574 | 308/20 |
| reverse · B | 18 | 1.46 | 12.98 / 13.44 / 13.56 | 1.90 / 3.30 / 6.10 | 18.70 / 20.10 / 21.10 | 0/0/0 | 134 · 195065 | 140 · 159673 | 252/20 |
| reverse · B | 3A | 1.46 | 13.44 / 13.92 / 14.11 | 2.30 / 3.10 / 4.10 | 18.60 / 20.00 / 20.40 | 0/0/0 | 134 · 185467 | 139 · 155665 | 315/20 |
| side · B | 18 | 1.46 | 9.27 / 9.80 / 9.98 | 0.80 / 1.50 / 2.50 | 18.10 / 18.90 / 20.00 | 0/0/0 | 89 · 93322 | 61 · 66906 | 252/20 |
| side · B | 3A | 1.45 | 12.04 / 12.29 / 12.72 | 2.10 / 3.20 / 3.50 | 19.10 / 20.40 / 20.90 | 0/0/0 | 88 · 117930 | 59 · 79570 | 315/20 |
| near · B | 18 | 1.45 | 13.91 / 19.02 / 19.32 | 1.10 / 1.40 / 1.50 | 18.10 / 18.70 / 18.80 | 0/0/0 | 147 · 219152 | 104 · 117710 | 252/20 |
| near · B | 3A | 1.46 | 14.36 / 14.51 / 14.77 | 2.40 / 3.50 / 3.80 | 18.80 / 19.80 / 20.20 | 0/0/0 | 147 · 209962 | 105 · 101038 | 315/20 |
| far · B | 18 | 1.45 | 10.61 / 11.11 / 11.20 | 1.10 / 2.20 / 3.70 | 18.20 / 19.20 / 21.00 | 0/0/0 | 129 · 188568 | 76 · 106144 | 252/20 |
| far · B | 3A | 1.47 | 12.65 / 12.81 / 13.11 | 2.60 / 3.70 / 3.80 | 19.00 / 20.40 / 21.00 | 0/0/0 | 129 · 179378 | 77 · 89472 | 315/20 |
| deck · B | 18 | 1.46 | 14.29 / 15.27 / 15.31 | 0.90 / 2.70 / 3.20 | 18.50 / 21.10 / 22.20 | 0/0/0 | 78 · 167568 | 46 · 105684 | 252/20 |
| deck · B | 3A | 1.46 | 13.44 / 14.14 / 14.33 | 1.20 / 2.90 / 3.30 | 18.60 / 20.20 / 21.30 | 0/0/0 | 79 · 150284 | 47 · 89012 | 315/20 |
| theater · B | 18 | 1.47 | 3.69 / 4.32 / 4.38 | 1.30 / 2.60 / 3.20 | 20.00 / 21.80 / 22.00 | 0/0/0 | 27 · 13964 | 27 · 13964 | 260/20 |
| theater · B | 3A | 1.45 | 9.43 / 10.79 / 10.89 | 1.90 / 2.60 / 3.50 | 19.60 / 21.10 / 21.90 | 0/0/0 | 30 · 17076 | 30 · 17076 | 327/20 |
| waterfront · B | 18 | 1.46 | 4.79 / 4.88 / 4.91 | 1.60 / 2.40 / 2.60 | 19.60 / 21.30 / 23.10 | 0/0/0 | 36 · 17662 | 29 · 17254 | 271/20 |
| waterfront · B | 3A | 1.46 | 10.34 / 10.49 / 11.01 | 2.10 / 2.90 / 4.00 | 19.40 / 21.40 / 21.70 | 0/0/0 | 39 · 29510 | 32 · 29378 | 338/20 |
| C2 · A | 18 | 1.47 | 12.62 / 13.17 / 13.87 | 2.00 / 3.20 / 3.60 | 38.00 / 40.40 / 41.10 | 0/0/0 | 144 · 215568 | 0 · 0 | 271/19 |
| C2 · A | 3A | 1.48 | 13.99 / 14.54 / 14.63 | 2.20 / 3.10 / 3.60 | 37.60 / 40.50 / 41.90 | 0/0/0 | 144 · 206378 | 0 · 0 | 338/19 |
| riverside · A | 18 | 1.45 | 8.63 / 8.90 / 8.92 | 2.00 / 3.40 / 3.60 | 38.00 / 41.20 / 42.90 | 0/0/0 | 143 · 187065 | 0 · 0 | 271/19 |
| riverside · A | 3A | 1.46 | 8.55 / 8.81 / 8.97 | 1.90 / 3.50 / 3.60 | 38.10 / 40.90 / 41.60 | 0/0/0 | 144 · 174705 | 0 · 0 | 338/19 |
| gate · A | 18 | 1.46 | 8.15 / 8.49 / 8.52 | 0.60 / 2.80 / 3.10 | 36.20 / 40.60 / 42.00 | 0/0/0 | 110 · 133100 | 0 · 0 | 271/19 |
| gate · A | 3A | 1.47 | 8.26 / 8.69 / 9.10 | 0.80 / 3.00 / 4.00 | 36.30 / 40.40 / 41.40 | 0/0/0 | 108 · 145764 | 0 · 0 | 338/19 |
| street · A | 18 | 1.46 | 12.95 / 13.79 / 13.88 | 0.60 / 2.70 / 2.90 | 36.20 / 40.40 / 41.10 | 0/0/0 | 90 · 91476 | 0 · 0 | 271/19 |
| street · A | 3A | 1.45 | 12.52 / 15.14 / 15.23 | 1.90 / 2.70 / 3.10 | 37.50 / 41.00 / 41.40 | 0/0/0 | 89 · 116084 | 0 · 0 | 338/19 |
| reverse · A | 18 | 1.47 | 13.90 / 15.01 / 15.07 | 2.20 / 3.60 / 4.40 | 38.10 / 41.80 / 42.60 | 0/0/0 | 134 · 189521 | 0 · 0 | 271/19 |
| reverse · A | 3A | 1.46 | 11.46 / 12.22 / 13.41 | 2.10 / 3.30 / 3.40 | 38.10 / 40.80 / 41.30 | 0/0/0 | 134 · 179923 | 0 · 0 | 338/19 |
| side · A | 18 | 1.48 | 8.54 / 8.90 / 9.00 | 1.60 / 2.50 / 2.50 | 37.50 / 41.10 / 42.30 | 0/0/0 | 89 · 87778 | 0 · 0 | 271/19 |
| side · A | 3A | 1.47 | 12.59 / 13.39 / 13.45 | 1.60 / 2.70 / 3.00 | 38.00 / 41.20 / 42.40 | 0/0/0 | 88 · 112386 | 0 · 0 | 338/19 |
| near · A | 18 | 1.46 | 13.73 / 14.57 / 16.77 | 1.90 / 3.10 / 4.10 | 37.90 / 40.80 / 42.20 | 0/0/0 | 143 · 214012 | 0 · 0 | 271/19 |
| near · A | 3A | 1.47 | 13.28 / 16.50 / 16.82 | 2.00 / 3.30 / 3.40 | 37.40 / 40.60 / 41.70 | 0/0/0 | 143 · 204822 | 0 · 0 | 338/19 |
| far · A | 18 | 1.48 | 12.34 / 13.22 / 13.26 | 2.10 / 3.30 / 3.60 | 38.10 / 41.60 / 42.80 | 0/0/0 | 129 · 188568 | 0 · 0 | 271/19 |
| far · A | 3A | 1.46 | 13.13 / 14.49 / 14.60 | 2.40 / 3.50 / 3.80 | 38.30 / 40.80 / 41.90 | 0/0/0 | 129 · 179378 | 0 · 0 | 338/19 |
| deck · A | 18 | 1.46 | 12.67 / 16.97 / 17.13 | 1.50 / 2.20 / 2.70 | 37.60 / 40.50 / 40.90 | 0/0/0 | 78 · 167568 | 0 · 0 | 271/19 |
| deck · A | 3A | 1.48 | 11.94 / 16.39 / 16.66 | 1.90 / 2.60 / 2.70 | 37.30 / 41.10 / 41.60 | 0/0/0 | 79 · 150284 | 0 · 0 | 338/19 |
| theater · A | 18 | 1.56 | 2.01 / 2.06 / 2.17 | 0.40 / 0.80 / 0.90 | 36.20 / 38.10 / 416.40 | 1/1/1 | 27 · 13964 | 0 · 0 | 271/19 |
| theater · A | 3A | 1.46 | 6.08 / 8.38 / 8.40 | 1.10 / 2.00 / 2.20 | 37.40 / 41.80 / 454.50 | 1/1/1 | 30 · 17076 | 0 · 0 | 338/19 |
| waterfront · A | 18 | 1.48 | 2.44 / 2.50 / 2.56 | 0.40 / 0.60 / 0.60 | 36.10 / 37.30 / 416.90 | 1/1/1 | 36 · 17662 | 0 · 0 | 271/19 |
| waterfront · A | 3A | 1.48 | 5.45 / 6.42 / 6.49 | 1.30 / 2.40 / 2.60 | 37.00 / 40.70 / 41.20 | 0/0/0 | 39 · 29510 | 0 · 0 | 338/19 |
| outbound · B | 18 | 30.03 | 15.81 / 20.04 / 21.17 | 2.60 / 4.60 / 5.40 | 31.20 / 31.70 / 32.00 | 2/0/0 | 121 · 182148 | 77 · 108480 | 170/20 |
| outbound · B | 3A | 30.02 | 12.03 / 17.41 / 18.98 | 1.90 / 2.90 / 3.50 | 18.80 / 20.30 / 21.20 | 0/0/0 | 122 · 165476 | 78 · 91808 | 233/20 |
| return · B | 18 | 30.00 | 10.63 / 18.47 / 19.50 | 1.40 / 3.90 / 4.80 | 19.20 / 31.60 / 31.80 | 1/1/0 | 108 · 167570 | 70 · 104780 | 218/20 |
| return · B | 3A | 30.02 | 11.34 / 13.93 / 14.71 | 2.20 / 3.00 / 3.70 | 19.00 / 20.30 / 21.10 | 0/0/0 | 109 · 160176 | 71 · 92984 | 285/20 |
| east · B | 18 | 30.02 | 11.62 / 13.10 / 13.54 | 2.00 / 2.90 / 3.90 | 19.00 / 20.50 / 21.50 | 0/0/0 | 98 · 86750 | 68 · 69182 | 240/20 |
| east · B | 3A | 30.01 | 12.00 / 13.40 / 13.75 | 2.00 / 2.90 / 3.40 | 19.00 / 20.30 / 21.20 | 0/0/0 | 97 · 111358 | 67 · 81846 | 303/20 |
| west · B | 18 | 30.01 | 12.40 / 13.53 / 14.07 | 2.30 / 3.20 / 3.80 | 18.80 / 20.00 / 20.90 | 0/0/0 | 136 · 193925 | 134 · 152529 | 273/20 |
| west · B | 3A | 30.01 | 12.39 / 13.43 / 13.90 | 2.40 / 3.10 / 3.70 | 18.90 / 19.90 / 20.40 | 0/0/0 | 136 · 184735 | 130 · 119893 | 336/20 |
| through-gate · B | 18 | 26.00 | 11.75 / 13.36 / 14.07 | 2.00 / 2.80 / 3.50 | 19.00 / 20.30 / 21.00 | 0/0/0 | 102 · 98870 | 67 · 69222 | 229/20 |
| through-gate · B | 3A | 26.01 | 11.91 / 13.59 / 14.57 | 2.10 / 2.80 / 3.30 | 19.00 / 20.30 / 21.00 | 0/0/0 | 100 · 122554 | 65 · 81886 | 292/20 |
| junction-return · A | 18 | 27.02 | 8.03 / 11.98 / 12.58 | 1.70 / 3.10 / 3.60 | 37.70 / 40.90 / 42.20 | 5/5/5 | 135 · 181441 | 0 · 0 | 256/19 |
| junction-return · A | 3A | 27.00 | 9.29 / 13.23 / 13.80 | 1.70 / 3.10 / 3.70 | 37.10 / 40.50 / 42.70 | 6/6/6 | 135 · 172251 | 0 · 0 | 319/19 |
| scroll · B | 18 | 144.01 | 10.12 / 13.41 / 16.86 | 2.10 / 2.90 / 3.60 | 19.00 / 20.40 / 21.20 | 0/0/0 | 104 · 100772 | 78 · 72332 | 433/20 |
| scroll · B | 3A | 144.01 | 10.46 / 13.39 / 16.28 | 2.10 / 3.00 / 3.70 | 18.90 / 20.30 / 21.10 | 0/0/0 | 104 · 123158 | 77 · 81266 | 500/20 |

Raw evidence includes callback distributions and long counts, resource samples, GPU samples, actual poses, draw audits, cell transitions, load order and the initial cache. Run `node tests/phase-12c2-fixed-study.mjs --remaining before views headed lod0` with each row's job name, then use `after` with the new extraction. Keep the window foreground and run one job at a time.

| Job | PR #18 | 12C.3A |
| --- | --- | --- |
| views | [Before](evidence/phase-12c3a/performance/before/views.json) | [After](evidence/phase-12c3a/performance/after/views.json) |
| bridgeWalk | [Before](evidence/phase-12c3a/performance/before/bridgeWalk.json) | [After](evidence/phase-12c3a/performance/after/bridgeWalk.json) |
| dense | [Before](evidence/phase-12c3a/performance/before/dense.json) | [After](evidence/phase-12c3a/performance/after/dense.json) |
| gate | [Before](evidence/phase-12c3a/performance/before/gate.json) | [After](evidence/phase-12c3a/performance/after/gate.json) |
| long | [Before](evidence/phase-12c3a/performance/before/long.json) | [After](evidence/phase-12c3a/performance/after/long.json) |
