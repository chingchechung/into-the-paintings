# Fixed LOD · measured runs

The site uses the same 1920 × 1080 viewport and DPR 1 throughout. The Low buffer is 1382 × 777. Each row links to the complete record. All timings are in ms. Counts of intervals above the three thresholds are strict.


## Cold visits

One new browser context per policy per run, in a shared Chrome process. The table uses the five fixed-view visits. Ready is the first observed settled state since navigation. Body and transfer here count only the ordinary GLB, PNG and far binary requests. Startup batches include hidden cells. The last column is p95 of the initial cell callbacks.

| Mode | First render | Ready | Requests | Body B | Transfer B | Prepared B | Merged B | Instance B | Geometry / texture allocations | Batches | Builds | p95 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| [auto](views-headed/auto.json) | 360.8 | 689.8 | 1 | 281556 | 281856 | 394524 | 160404 | 0 | 129 / 14 | 8 | 5 | 0.6 |
| [lod0](views-headed/lod0.json) | 171.9 | 773.2 | 40 | 12776627 | 12788627 | 12692528 | 10974692 | 14288 | 140 / 20 | 59 | 8 | 1.9 |
| [lod1](views-headed/lod1.json) | 174.4 | 724.9 | 40 | 4833983 | 4845983 | 4381224 | 3399336 | 0 | 139 / 20 | 56 | 8 | 1.1 |
| [lod2](views-headed/lod2.json) | 171.3 | 684.4 | 40 | 2111231 | 2123231 | 1659868 | 1309840 | 0 | 139 / 20 | 56 | 8 | 0.7 |
| [lod3](views-headed/lod3.json) | 170.3 | 468 | 1 | 281556 | 281856 | 394524 | 298236 | 0 | 129 / 14 | 12 | 8 | 0.5 |

## Submitted geometry

Each pair gives draw calls / triangles. All scene submissions are counted. The ordinary columns isolate registered model draws with the Three.js submission audit on one additional frame. The procedural fallback stays in the scene count. Each pass agrees with the median counters in its adjacent timing run.

| Mode | View | Quality | Main | Main ordinary | Reflection | Reflection ordinary | Cell-visible / prepared hosts | Cell batches / prepared |
|---|---|---|---|---|---|---|---|---|
| [auto](views-headed/auto.json) | C2 | review | 133 / 197002 | 3 / 2694 | 85 / 112886 | 1 / 232 | 20 / 20 | 8 / 8 |
| [auto](views-headed/auto.json) | riverside | review | 137 / 172907 | 12 / 7382 | 118 / 111811 | 14 / 9554 | 12 / 12 | 18 / 18 |
| [auto](views-headed/auto.json) | gate | review | 96 / 85684 | 13 / 6280 | 64 / 32846 | 11 / 3520 | 23 / 23 | 15 / 15 |
| [auto](views-headed/auto.json) | street | review | 78 / 49168 | 17 / 18920 | 56 / 26700 | 16 / 18240 | 22 / 22 | 21 / 21 |
| [auto](views-headed/auto.json) | reverse | review | 132 / 185403 | 12 / 18586 | 135 / 131165 | 14 / 23118 | 22 / 22 | 23 / 23 |
| [auto](views-headed/auto.json) | side | review | 77 / 43460 | 17 / 16910 | 54 / 24686 | 16 / 16230 | 22 / 22 | 21 / 21 |
| [auto](views-headed/auto.json) | C2 | low | 133 / 190014 | 3 / 2694 | 0 / 0 | 0 / 0 | 20 / 20 | 8 / 8 |
| [auto](views-headed/auto.json) | riverside | low | 137 / 171983 | 12 / 7382 | 0 / 0 | 0 / 0 | 12 / 12 | 18 / 18 |
| [auto](views-headed/auto.json) | gate | low | 96 / 78292 | 13 / 6280 | 0 / 0 | 0 / 0 | 23 / 23 | 15 / 15 |
| [auto](views-headed/auto.json) | street | low | 78 / 43624 | 17 / 18920 | 0 / 0 | 0 / 0 | 22 / 22 | 21 / 21 |
| [auto](views-headed/auto.json) | reverse | low | 132 / 179859 | 12 / 18586 | 0 / 0 | 0 / 0 | 22 / 22 | 23 / 23 |
| [auto](views-headed/auto.json) | side | low | 77 / 37916 | 17 / 16910 | 0 / 0 | 0 / 0 | 22 / 22 | 21 / 21 |
| [lod0](views-headed/lod0.json) | C2 | review | 144 / 222556 | 14 / 28248 | 88 / 115292 | 4 / 2638 | 20 / 34 | 40 / 59 |
| [lod0](views-headed/lod0.json) | riverside | review | 143 / 187989 | 18 / 22464 | 124 / 131247 | 20 / 28990 | 12 / 34 | 26 / 59 |
| [lod0](views-headed/lod0.json) | gate | review | 110 / 140492 | 27 / 61088 | 71 / 62200 | 18 / 32874 | 23 / 34 | 39 / 59 |
| [lod0](views-headed/lod0.json) | street | review | 90 / 97020 | 29 / 66772 | 63 / 66910 | 23 / 58450 | 22 / 34 | 33 / 59 |
| [lod0](views-headed/lod0.json) | reverse | review | 134 / 195065 | 14 / 28248 | 140 / 159673 | 19 / 51626 | 22 / 34 | 33 / 59 |
| [lod0](views-headed/lod0.json) | side | review | 89 / 93322 | 29 / 66772 | 61 / 66906 | 23 / 58450 | 22 / 34 | 33 / 59 |
| [lod0](views-headed/lod0.json) | C2 | low | 144 / 215568 | 14 / 28248 | 0 / 0 | 0 / 0 | 20 / 34 | 40 / 59 |
| [lod0](views-headed/lod0.json) | riverside | low | 143 / 187065 | 18 / 22464 | 0 / 0 | 0 / 0 | 12 / 34 | 26 / 59 |
| [lod0](views-headed/lod0.json) | gate | low | 110 / 133100 | 27 / 61088 | 0 / 0 | 0 / 0 | 23 / 34 | 39 / 59 |
| [lod0](views-headed/lod0.json) | street | low | 90 / 91476 | 29 / 66772 | 0 / 0 | 0 / 0 | 22 / 34 | 33 / 59 |
| [lod0](views-headed/lod0.json) | reverse | low | 134 / 189521 | 14 / 28248 | 0 / 0 | 0 / 0 | 22 / 34 | 33 / 59 |
| [lod0](views-headed/lod0.json) | side | low | 89 / 87778 | 29 / 66772 | 0 / 0 | 0 / 0 | 22 / 34 | 33 / 59 |
| [lod1](views-headed/lod1.json) | C2 | review | 143 / 205288 | 13 / 10980 | 88 / 113622 | 4 / 968 | 20 / 34 | 38 / 56 |
| [lod1](views-headed/lod1.json) | riverside | review | 142 / 173537 | 17 / 8012 | 123 / 112033 | 19 / 9776 | 12 / 34 | 25 / 56 |
| [lod1](views-headed/lod1.json) | gate | review | 108 / 101668 | 25 / 22264 | 70 / 41738 | 17 / 12412 | 23 / 34 | 36 / 56 |
| [lod1](views-headed/lod1.json) | street | review | 88 / 54112 | 27 / 23864 | 61 / 29756 | 21 / 21296 | 22 / 34 | 31 / 56 |
| [lod1](views-headed/lod1.json) | reverse | review | 133 / 177797 | 13 / 10980 | 138 / 127635 | 17 / 19588 | 22 / 34 | 31 / 56 |
| [lod1](views-headed/lod1.json) | side | review | 87 / 50414 | 27 / 23864 | 59 / 29752 | 21 / 21296 | 22 / 34 | 31 / 56 |
| [lod1](views-headed/lod1.json) | C2 | low | 143 / 198300 | 13 / 10980 | 0 / 0 | 0 / 0 | 20 / 34 | 38 / 56 |
| [lod1](views-headed/lod1.json) | riverside | low | 142 / 172613 | 17 / 8012 | 0 / 0 | 0 / 0 | 12 / 34 | 25 / 56 |
| [lod1](views-headed/lod1.json) | gate | low | 108 / 94276 | 25 / 22264 | 0 / 0 | 0 / 0 | 23 / 34 | 36 / 56 |
| [lod1](views-headed/lod1.json) | street | low | 88 / 48568 | 27 / 23864 | 0 / 0 | 0 / 0 | 22 / 34 | 31 / 56 |
| [lod1](views-headed/lod1.json) | reverse | low | 133 / 172253 | 13 / 10980 | 0 / 0 | 0 / 0 | 22 / 34 | 31 / 56 |
| [lod1](views-headed/lod1.json) | side | low | 87 / 44870 | 27 / 23864 | 0 / 0 | 0 / 0 | 22 / 34 | 31 / 56 |
| [lod2](views-headed/lod2.json) | C2 | review | 143 / 198412 | 13 / 4104 | 88 / 113026 | 4 / 372 | 20 / 34 | 38 / 56 |
| [lod2](views-headed/lod2.json) | riverside | review | 142 / 168353 | 17 / 2828 | 122 / 105229 | 18 / 2972 | 12 / 34 | 25 / 56 |
| [lod2](views-headed/lod2.json) | gate | review | 108 / 88174 | 25 / 8770 | 70 / 33976 | 17 / 4650 | 23 / 34 | 36 / 56 |
| [lod2](views-headed/lod2.json) | street | review | 88 / 39686 | 27 / 9438 | 61 / 16858 | 21 / 8398 | 22 / 34 | 31 / 56 |
| [lod2](views-headed/lod2.json) | reverse | review | 133 / 170921 | 13 / 4104 | 138 / 115607 | 17 / 7560 | 22 / 34 | 31 / 56 |
| [lod2](views-headed/lod2.json) | side | review | 87 / 35988 | 27 / 9438 | 59 / 16854 | 21 / 8398 | 22 / 34 | 31 / 56 |
| [lod2](views-headed/lod2.json) | C2 | low | 143 / 191424 | 13 / 4104 | 0 / 0 | 0 / 0 | 20 / 34 | 38 / 56 |
| [lod2](views-headed/lod2.json) | riverside | low | 142 / 167429 | 17 / 2828 | 0 / 0 | 0 / 0 | 12 / 34 | 25 / 56 |
| [lod2](views-headed/lod2.json) | gate | low | 108 / 80782 | 25 / 8770 | 0 / 0 | 0 / 0 | 23 / 34 | 36 / 56 |
| [lod2](views-headed/lod2.json) | street | low | 88 / 34142 | 27 / 9438 | 0 / 0 | 0 / 0 | 22 / 34 | 31 / 56 |
| [lod2](views-headed/lod2.json) | reverse | low | 133 / 165377 | 13 / 4104 | 0 / 0 | 0 / 0 | 22 / 34 | 31 / 56 |
| [lod2](views-headed/lod2.json) | side | low | 87 / 30444 | 27 / 9438 | 0 / 0 | 0 / 0 | 22 / 34 | 31 / 56 |
| [lod3](views-headed/lod3.json) | C2 | review | 133 / 197002 | 3 / 2694 | 85 / 112886 | 1 / 232 | 20 / 34 | 8 / 12 |
| [lod3](views-headed/lod3.json) | riverside | review | 128 / 167283 | 3 / 1758 | 108 / 104525 | 4 / 2268 | 12 / 34 | 5 / 12 |
| [lod3](views-headed/lod3.json) | gate | review | 89 / 85404 | 6 / 6000 | 57 / 32566 | 4 / 3240 | 23 / 34 | 8 / 12 |
| [lod3](views-headed/lod3.json) | street | review | 67 / 36696 | 6 / 6448 | 45 / 14228 | 5 / 5768 | 22 / 34 | 7 / 12 |
| [lod3](views-headed/lod3.json) | reverse | review | 123 / 169511 | 3 / 2694 | 125 / 112947 | 4 / 4900 | 22 / 34 | 7 / 12 |
| [lod3](views-headed/lod3.json) | side | review | 66 / 32998 | 6 / 6448 | 43 / 14224 | 5 / 5768 | 22 / 34 | 7 / 12 |
| [lod3](views-headed/lod3.json) | C2 | low | 133 / 190014 | 3 / 2694 | 0 / 0 | 0 / 0 | 20 / 34 | 8 / 12 |
| [lod3](views-headed/lod3.json) | riverside | low | 128 / 166359 | 3 / 1758 | 0 / 0 | 0 / 0 | 12 / 34 | 5 / 12 |
| [lod3](views-headed/lod3.json) | gate | low | 89 / 78012 | 6 / 6000 | 0 / 0 | 0 / 0 | 23 / 34 | 8 / 12 |
| [lod3](views-headed/lod3.json) | street | low | 67 / 31152 | 6 / 6448 | 0 / 0 | 0 / 0 | 22 / 34 | 7 / 12 |
| [lod3](views-headed/lod3.json) | reverse | low | 123 / 163967 | 3 / 2694 | 0 / 0 | 0 / 0 | 22 / 34 | 7 / 12 |
| [lod3](views-headed/lod3.json) | side | low | 66 / 27454 | 6 / 6448 | 0 / 0 | 0 / 0 | 22 / 34 | 7 / 12 |

## Movement after readiness

The movement trace covers the complete leg. Timing samples cover the interior of that leg. Cumulative ordinary changes are counted over all registered hosts. Independent landmark events include the bridge. Cell events count changes to the visible set. Events do not establish which changes were perceptible. Bytes exclude GPU allocations.

| Mode | Run | Leg | Speed | Distance | Ordinary / landmark / cell changes | Builds / p95 ms | Peak prepared B | Peak merged B | Peak geometries / textures | Peak active / cell batches |
|---|---|---|---|---|---|---|---|---|---|---|
| [auto](gate-headed/auto.json) | gate | through-gate | 3.8 | 103.8 | 48 / 10 / 3 | 43 / 1.6 | 7501680 | 2689516 | 267 / 20 | 25 / 25 |
| [auto](gate-headed/auto.json) | gate | junction-return | 5.7 | 162.64 | 63 / 11 / 5 | 58 / 2.8 | 7501680 | 2689516 | 282 / 19 | 25 / 25 |
| [lod0](gate-headed/lod0.json) | gate | through-gate | 3.8 | 103.8 | 0 / 10 / 3 | 0 / — | 12692528 | 10974692 | 229 / 20 | 59 / 39 |
| [lod0](gate-headed/lod0.json) | gate | junction-return | 5.7 | 162.64 | 0 / 11 / 5 | 0 / — | 12692528 | 10974692 | 256 / 19 | 59 / 39 |
| [lod1](gate-headed/lod1.json) | gate | through-gate | 3.8 | 103.8 | 0 / 10 / 3 | 0 / — | 4381224 | 3399336 | 228 / 20 | 56 / 36 |
| [lod1](gate-headed/lod1.json) | gate | junction-return | 5.7 | 162.64 | 0 / 11 / 5 | 0 / — | 4381224 | 3399336 | 255 / 19 | 56 / 36 |
| [lod2](gate-headed/lod2.json) | gate | through-gate | 3.8 | 103.8 | 0 / 10 / 3 | 0 / — | 1659868 | 1309840 | 228 / 20 | 56 / 36 |
| [lod2](gate-headed/lod2.json) | gate | junction-return | 5.7 | 162.64 | 0 / 11 / 5 | 0 / — | 1659868 | 1309840 | 255 / 19 | 56 / 36 |
| [lod3](gate-headed/lod3.json) | gate | through-gate | 3.8 | 103.8 | 0 / 10 / 3 | 0 / — | 394524 | 298236 | 204 / 14 | 12 / 8 |
| [lod3](gate-headed/lod3.json) | gate | junction-return | 5.7 | 162.64 | 0 / 11 / 5 | 0 / — | 394524 | 298236 | 222 / 13 | 12 / 8 |
| [auto](swap-headed/auto.json) | swap | through-gate | 5.7 | 103.93 | 48 / 10 / 3 | 42 / 3.4 | 7501680 | 2689516 | 267 / 19 | 25 / 25 |
| [auto](swap-headed/auto.json) | swap | junction-return | 3.8 | 162.45 | 61 / 11 / 5 | 56 / 2.1 | 7501680 | 2689516 | 282 / 20 | 25 / 25 |
| [lod0](swap-headed/lod0.json) | swap | through-gate | 5.7 | 103.93 | 0 / 10 / 3 | 0 / — | 12692528 | 10974692 | 229 / 19 | 59 / 39 |
| [lod0](swap-headed/lod0.json) | swap | junction-return | 3.8 | 162.45 | 0 / 11 / 5 | 0 / — | 12692528 | 10974692 | 256 / 20 | 59 / 39 |
| [auto](dense-headed/auto.json) | dense | east | 3.8 | 116.91 | 73 / 8 / 4 | 72 / 3.7 | 11448800 | 2897224 | 259 / 20 | 26 / 26 |
| [auto](dense-headed/auto.json) | dense | west | 3.8 | 116.72 | 71 / 9 / 4 | 71 / 2 | 11448800 | 2897224 | 315 / 20 | 26 / 26 |
| [lod0](dense-headed/lod0.json) | dense | east | 3.8 | 116.78 | 0 / 9 / 4 | 0 / — | 12692528 | 10974692 | 240 / 20 | 59 / 33 |
| [lod0](dense-headed/lod0.json) | dense | west | 3.8 | 116.59 | 0 / 9 / 4 | 0 / — | 12692528 | 10974692 | 273 / 20 | 59 / 33 |
| [auto](repeat-headed/auto.json) | repeat | east | 3.8 | 116.85 | 73 / 8 / 4 | 72 / 6.6 | 11448800 | 2897224 | 259 / 20 | 26 / 26 |
| [auto](repeat-headed/auto.json) | repeat | west | 3.8 | 116.79 | 71 / 9 / 4 | 71 / 5 | 11448800 | 2897224 | 315 / 20 | 26 / 26 |
| [lod0](repeat-headed/lod0.json) | repeat | east | 3.8 | 116.78 | 0 / 8 / 4 | 0 / — | 12692528 | 10974692 | 236 / 20 | 59 / 33 |
| [lod0](repeat-headed/lod0.json) | repeat | west | 3.8 | 116.59 | 0 / 9 / 4 | 0 / — | 12692528 | 10974692 | 273 / 20 | 59 / 33 |
| [lod0](long-headed/lod0.json) | long | scroll | 5.7 | 839.31 | 0 / 53 / 27 | 0 / — | 12692528 | 10974692 | 433 / 20 | 59 / 45 |

## Walking performance

GPU columns give p50 / p95 / p99. CPU render submission, submitted intervals and browser callback intervals give p50 / p95 / p99 / max. Slow counts give >50 / >100 / >250. Each main or reflection pair gives median draws / median triangles.

| Mode | Run | Leg or view | Quality | Duration | GPU | CPU | Submitted | Slow | Callbacks | Slow | Main | Reflection |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| [auto](gate-headed/auto.json) | gate | through-gate | review | 26016.1 | 12.24 / 17.64 / 19.92 | 1.3 / 2 / 3.1 / 97 | 16.7 / 16.9 / 33.4 / 100 | 1 / 0 / 0 | 16.7 / 16.9 / 33.4 / 100 | 1 / 0 / 0 | 88 / 51322 | 58 / 29766 |
| [auto](gate-headed/auto.json) | gate | junction-return | low | 27033 | 6.16 / 7.74 / 8.26 | 1.2 / 2 / 2.6 / 3.9 | 33.3 / 33.5 / 33.6 / 33.7 | 0 / 0 / 0 | 16.7 / 16.8 / 16.9 / 17.1 | 0 / 0 / 0 | 124 / 167223 | 0 / 0 |
| [lod0](gate-headed/lod0.json) | gate | through-gate | review | 26016.3 | 12.62 / 18.06 / 19.01 | 1.4 / 2 / 2.9 / 5.8 | 16.7 / 33.3 / 33.4 / 33.7 | 0 / 0 / 0 | 16.7 / 33.3 / 33.4 / 33.7 | 0 / 0 / 0 | 101 / 99030 | 67 / 69222 |
| [lod0](gate-headed/lod0.json) | gate | junction-return | low | 27032.9 | 6.34 / 7.62 / 8.21 | 1.2 / 2.3 / 2.8 / 3.9 | 33.3 / 33.5 / 33.6 / 33.7 | 0 / 0 / 0 | 16.7 / 16.8 / 16.9 / 17 | 0 / 0 / 0 | 124 / 180515 | 0 / 0 |
| [lod1](gate-headed/lod1.json) | gate | through-gate | review | 26016.2 | 11.65 / 18.69 / 20.63 | 1.8 / 8.2 / 10 / 12.1 | 16.7 / 33.3 / 33.7 / 50.4 | 1 / 0 / 0 | 16.7 / 33.3 / 33.7 / 50.4 | 1 / 0 / 0 | 99 / 56568 | 66 / 32872 |
| [lod1](gate-headed/lod1.json) | gate | junction-return | low | 27032.9 | 6.29 / 10.89 / 12.44 | 3.4 / 8.5 / 9.9 / 15.7 | 33.3 / 33.7 / 34 / 34.8 | 0 / 0 / 0 | 16.7 / 17 / 18 / 33.2 | 0 / 0 / 0 | 123 / 166967 | 0 / 0 |
| [lod2](gate-headed/lod2.json) | gate | through-gate | review | 26016.2 | 10.85 / 15.69 / 16.69 | 1.7 / 8.1 / 10.9 / 14.8 | 16.7 / 17 / 33.4 / 100 | 1 / 0 / 0 | 16.7 / 17 / 33.4 / 100 | 1 / 0 / 0 | 99 / 42096 | 65 / 19170 |
| [lod2](gate-headed/lod2.json) | gate | junction-return | low | 27033 | 6.42 / 11.59 / 13.21 | 3.1 / 8.8 / 9.9 / 12 | 33.3 / 33.6 / 33.8 / 34.1 | 0 / 0 / 0 | 16.7 / 16.9 / 17.7 / 33.6 | 0 / 0 / 0 | 123 / 163689 | 0 / 0 |
| [lod3](gate-headed/lod3.json) | gate | through-gate | review | 26016.2 | 8.94 / 14.87 / 18.59 | 1.9 / 7.5 / 9.9 / 14.4 | 16.7 / 17.1 / 33.3 / 50.1 | 1 / 0 / 0 | 16.7 / 17.1 / 33.3 / 50.1 | 1 / 0 / 0 | 81 / 38978 | 48 / 16540 |
| [lod3](gate-headed/lod3.json) | gate | junction-return | low | 27032.6 | 5.32 / 10.53 / 11.85 | 2.8 / 8.3 / 9.6 / 12 | 33.3 / 33.6 / 33.8 / 49.7 | 0 / 0 / 0 | 16.7 / 16.9 / 17.7 / 33.2 | 0 / 0 / 0 | 121 / 162447 | 0 / 0 |
| [auto](swap-headed/auto.json) | swap | through-gate | low | 17033.2 | 7.64 / 10.79 / 11.56 | 0.9 / 2.2 / 2.8 / 36.2 | 33.3 / 33.5 / 33.7 / 34 | 0 / 0 / 0 | 16.7 / 16.8 / 17 / 33.4 | 0 / 0 / 0 | 88 / 46506 | 0 / 0 |
| [auto](swap-headed/auto.json) | swap | junction-return | review | 41015.8 | 10.43 / 18.92 / 21.27 | 1.3 / 2.4 / 3.2 / 5 | 16.7 / 16.8 / 33.4 / 33.6 | 0 / 0 / 0 | 16.7 / 16.8 / 33.4 / 33.6 | 0 / 0 / 0 | 119 / 166851 | 105 / 114491 |
| [lod0](swap-headed/lod0.json) | swap | through-gate | low | 17033.1 | 9.54 / 13.93 / 15.69 | 2.6 / 7.7 / 9.2 / 13.1 | 33.3 / 33.5 / 33.6 / 33.9 | 0 / 0 / 0 | 16.7 / 16.9 / 17.7 / 33.2 | 0 / 0 / 0 | 102 / 93486 | 0 / 0 |
| [lod0](swap-headed/lod0.json) | swap | junction-return | review | 41015.7 | 9.56 / 17.79 / 20.1 | 3.1 / 11.6 / 15.9 / 22.2 | 16.7 / 33.3 / 34 / 67.8 | 3 / 0 / 0 | 16.7 / 33.3 / 34 / 67.8 | 3 / 0 / 0 | 121 / 170453 | 106 / 129079 |
| [auto](dense-headed/auto.json) | dense | east | review | 30016.1 | 8.82 / 10.37 / 10.96 | 1.5 / 3 / 4.1 / 68.9 | 16.7 / 16.8 / 16.8 / 66.5 | 1 / 0 / 0 | 16.7 / 16.8 / 16.8 / 66.5 | 1 / 0 / 0 | 90 / 47232 | 59 / 32598 |
| [auto](dense-headed/auto.json) | dense | west | review | 30016.3 | 10.89 / 18.54 / 19.66 | 1.7 / 2.6 / 3.1 / 5.8 | 16.7 / 17 / 33.4 / 33.5 | 0 / 0 / 0 | 16.7 / 17 / 33.4 / 33.5 | 0 / 0 / 0 | 134 / 175979 | 131 / 123057 |
| [lod0](dense-headed/lod0.json) | dense | east | review | 30016.1 | 12.63 / 18.69 / 19.64 | 1.4 / 2 / 2.9 / 6.1 | 16.7 / 33.3 / 33.5 / 33.7 | 0 / 0 / 0 | 16.7 / 33.3 / 33.5 / 33.7 | 0 / 0 / 0 | 98 / 86750 | 68 / 69182 |
| [lod0](dense-headed/lod0.json) | dense | west | review | 30016.2 | 12.26 / 18.02 / 18.73 | 1.6 / 2.1 / 2.5 / 3.2 | 16.7 / 33.3 / 33.4 / 33.6 | 0 / 0 / 0 | 16.7 / 33.3 / 33.4 / 33.6 | 0 / 0 / 0 | 136 / 193925 | 134 / 152529 |
| [auto](repeat-headed/auto.json) | repeat | east | review | 30016.2 | 14.3 / 18.18 / 18.81 | 2.6 / 9.7 / 12.7 / 101.3 | 16.7 / 33.4 / 34.3 / 99.9 | 2 / 0 / 0 | 16.7 / 33.4 / 34.3 / 99.9 | 2 / 0 / 0 | 90 / 47220 | 59 / 32562 |
| [auto](repeat-headed/auto.json) | repeat | west | review | 30001.1 | 14.62 / 17.2 / 18.09 | 3.6 / 13.9 / 16.8 / 22.5 | 16.7 / 34.1 / 50 / 66.4 | 10 / 0 / 0 | 16.7 / 34.1 / 50 / 66.4 | 10 / 0 / 0 | 133 / 175647 | 131 / 123041 |
| [lod0](repeat-headed/lod0.json) | repeat | east | review | 30016.3 | 12.23 / 18.97 / 20.34 | 1.4 / 2 / 2.5 / 4.7 | 16.7 / 33.3 / 33.5 / 33.8 | 0 / 0 / 0 | 16.7 / 33.3 / 33.5 / 33.8 | 0 / 0 / 0 | 98 / 85828 | 68 / 69182 |
| [lod0](repeat-headed/lod0.json) | repeat | west | review | 30016.4 | 12.78 / 18.68 / 19.71 | 1.6 / 2.2 / 2.6 / 7.4 | 16.7 / 33.3 / 33.4 / 33.6 | 0 / 0 / 0 | 16.7 / 33.3 / 33.4 / 33.6 | 0 / 0 / 0 | 136 / 193869 | 134 / 152529 |
| [lod0](long-headed/lod0.json) | long | scroll | review | 144014.2 | 9.57 / 17.59 / 19.44 | 1.4 / 2.1 / 2.9 / 41.6 | 16.7 / 16.9 / 33.4 / 34.2 | 0 / 0 / 0 | 16.7 / 16.9 / 33.4 / 34.2 | 0 / 0 / 0 | 104 / 99482 | 78 / 72268 |

## Fixed-view performance

GPU columns give p50 / p95 / p99. CPU render submission, submitted intervals and browser callback intervals give p50 / p95 / p99 / max. Slow counts give >50 / >100 / >250. Each main or reflection pair gives median draws / median triangles.

| Mode | Run | Leg or view | Quality | Duration | GPU | CPU | Submitted | Slow | Callbacks | Slow | Main | Reflection |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| [auto](views-headed/auto.json) | views | C2 | review | 1466.6 | 11.9 / 12.7 / 13.21 | 1.1 / 2.1 / 3.6 / 3.6 | 16.7 / 16.7 / 16.8 / 16.8 | 0 / 0 / 0 | 16.7 / 16.7 / 16.8 / 16.8 | 0 / 0 / 0 | 133 / 197002 | 85 / 112886 |
| [auto](views-headed/auto.json) | views | riverside | review | 1466.6 | 7.09 / 8.23 / 8.5 | 1.8 / 3.8 / 5.1 / 5.1 | 16.7 / 16.8 / 16.9 / 16.9 | 0 / 0 / 0 | 16.7 / 16.8 / 16.9 / 16.9 | 0 / 0 / 0 | 137 / 172907 | 118 / 111811 |
| [auto](views-headed/auto.json) | views | gate | review | 1450.1 | 8.03 / 8.96 / 9.49 | 1.9 / 3.5 / 4.4 / 4.4 | 16.7 / 16.8 / 17 / 17 | 0 / 0 / 0 | 16.7 / 16.8 / 17 / 17 | 0 / 0 / 0 | 96 / 85684 | 64 / 32846 |
| [auto](views-headed/auto.json) | views | street | review | 1450.1 | 10.83 / 11.16 / 12.06 | 1.8 / 2.9 / 4.4 / 4.4 | 16.7 / 16.8 / 16.9 / 16.9 | 0 / 0 / 0 | 16.7 / 16.8 / 16.9 / 16.9 | 0 / 0 / 0 | 78 / 49168 | 56 / 26700 |
| [auto](views-headed/auto.json) | views | reverse | review | 1450.1 | 12.17 / 12.67 / 13.4 | 2.1 / 3.2 / 4.8 / 4.8 | 16.7 / 16.8 / 16.9 / 16.9 | 0 / 0 / 0 | 16.7 / 16.8 / 16.9 / 16.9 | 0 / 0 / 0 | 132 / 185403 | 135 / 131165 |
| [auto](views-headed/auto.json) | views | side | review | 1450 | 7.88 / 8.2 / 8.27 | 2 / 2.8 / 3.4 / 3.4 | 16.7 / 16.8 / 17 / 17 | 0 / 0 / 0 | 16.7 / 16.8 / 17 / 17 | 0 / 0 / 0 | 77 / 43460 | 54 / 24686 |
| [auto](views-headed/auto.json) | views | C2 | low | 1466.5 | 8.87 / 10.76 / 13.81 | 2.3 / 3.3 / 3.8 / 3.8 | 33.3 / 33.6 / 33.7 / 33.7 | 0 / 0 / 0 | 16.7 / 16.9 / 17 / 17 | 0 / 0 / 0 | 133 / 190014 | 0 / 0 |
| [auto](views-headed/auto.json) | views | riverside | low | 1466.6 | 7.67 / 7.85 / 8 | 0.7 / 1.9 / 2.3 / 2.3 | 33.3 / 33.4 / 33.5 / 33.5 | 0 / 0 / 0 | 16.7 / 16.8 / 16.8 / 16.8 | 0 / 0 / 0 | 137 / 171983 | 0 / 0 |
| [auto](views-headed/auto.json) | views | gate | low | 1466.8 | 7.05 / 7.56 / 7.57 | 1.7 / 2.4 / 2.8 / 2.8 | 33.3 / 33.5 / 33.7 / 33.7 | 0 / 0 / 0 | 16.7 / 16.9 / 17.1 / 17.1 | 0 / 0 / 0 | 96 / 78292 | 0 / 0 |
| [auto](views-headed/auto.json) | views | street | low | 1466.7 | 12.11 / 12.91 / 12.95 | 0.8 / 1.6 / 2.3 / 2.3 | 33.3 / 33.5 / 33.5 / 33.5 | 0 / 0 / 0 | 16.7 / 16.8 / 17 / 17 | 0 / 0 / 0 | 78 / 43624 | 0 / 0 |
| [auto](views-headed/auto.json) | views | reverse | low | 1466.6 | 12.93 / 14.3 / 15.1 | 1.7 / 3 / 3.6 / 3.6 | 33.3 / 33.6 / 33.6 / 33.6 | 0 / 0 / 0 | 16.7 / 16.8 / 16.9 / 16.9 | 0 / 0 / 0 | 132 / 179859 | 0 / 0 |
| [auto](views-headed/auto.json) | views | side | low | 1466.8 | 7.57 / 8.02 / 8.04 | 1.2 / 2.3 / 2.6 / 2.6 | 33.3 / 33.5 / 33.6 / 33.6 | 0 / 0 / 0 | 16.7 / 16.8 / 16.9 / 16.9 | 0 / 0 / 0 | 77 / 37916 | 0 / 0 |
| [lod0](views-headed/lod0.json) | views | C2 | review | 1466.6 | 12.06 / 12.87 / 13.01 | 1.5 / 2.8 / 3.8 / 3.8 | 16.7 / 16.8 / 16.9 / 16.9 | 0 / 0 / 0 | 16.7 / 16.8 / 16.9 / 16.9 | 0 / 0 / 0 | 144 / 222556 | 88 / 115292 |
| [lod0](views-headed/lod0.json) | views | riverside | review | 1450.1 | 7.69 / 7.89 / 8.53 | 1.6 / 4.6 / 6.6 / 6.6 | 16.7 / 16.8 / 16.9 / 16.9 | 0 / 0 / 0 | 16.7 / 16.8 / 16.9 / 16.9 | 0 / 0 / 0 | 143 / 187989 | 124 / 131247 |
| [lod0](views-headed/lod0.json) | views | gate | review | 1466.6 | 8.43 / 8.84 / 9.44 | 2.4 / 3.9 / 4.2 / 4.2 | 16.7 / 16.8 / 16.9 / 16.9 | 0 / 0 / 0 | 16.7 / 16.8 / 16.9 / 16.9 | 0 / 0 / 0 | 110 / 140492 | 71 / 62200 |
| [lod0](views-headed/lod0.json) | views | street | review | 1450.1 | 11.72 / 11.91 / 12.41 | 2 / 3.4 / 4.2 / 4.2 | 16.7 / 16.8 / 16.9 / 16.9 | 0 / 0 / 0 | 16.7 / 16.8 / 16.9 / 16.9 | 0 / 0 / 0 | 90 / 97020 | 63 / 66910 |
| [lod0](views-headed/lod0.json) | views | reverse | review | 1450 | 12.94 / 13.94 / 14.41 | 2 / 3.3 / 4.7 / 4.7 | 16.7 / 16.8 / 16.9 / 16.9 | 0 / 0 / 0 | 16.7 / 16.8 / 16.9 / 16.9 | 0 / 0 / 0 | 134 / 195065 | 140 / 159673 |
| [lod0](views-headed/lod0.json) | views | side | review | 1450 | 7.78 / 8.22 / 8.34 | 2.2 / 3.8 / 3.9 / 3.9 | 16.7 / 16.8 / 16.9 / 16.9 | 0 / 0 / 0 | 16.7 / 16.8 / 16.9 / 16.9 | 0 / 0 / 0 | 89 / 93322 | 61 / 66906 |
| [lod0](views-headed/lod0.json) | views | C2 | low | 1466.9 | 9.1 / 10.38 / 10.39 | 2.5 / 4 / 4.2 / 4.2 | 33.3 / 33.6 / 33.7 / 33.7 | 0 / 0 / 0 | 16.7 / 16.9 / 17 / 17 | 0 / 0 / 0 | 144 / 215568 | 0 / 0 |
| [lod0](views-headed/lod0.json) | views | riverside | low | 1466.8 | 8.28 / 8.81 / 8.84 | 2.4 / 3.4 / 4.6 / 4.6 | 33.3 / 33.6 / 33.9 / 33.9 | 0 / 0 / 0 | 16.7 / 16.9 / 17.3 / 17.3 | 0 / 0 / 0 | 143 / 187065 | 0 / 0 |
| [lod0](views-headed/lod0.json) | views | gate | low | 1466.8 | 6.03 / 8.24 / 8.49 | 2.3 / 3.2 / 4.1 / 4.1 | 33.3 / 33.8 / 34.2 / 34.2 | 0 / 0 / 0 | 16.7 / 17 / 17.5 / 17.5 | 0 / 0 / 0 | 110 / 133100 | 0 / 0 |
| [lod0](views-headed/lod0.json) | views | street | low | 1467 | 10.27 / 13.09 / 13.91 | 2 / 3.1 / 3.5 / 3.5 | 33.3 / 33.6 / 33.7 / 33.7 | 0 / 0 / 0 | 16.7 / 16.9 / 17 / 17 | 0 / 0 / 0 | 90 / 91476 | 0 / 0 |
| [lod0](views-headed/lod0.json) | views | reverse | low | 1466.7 | 10.64 / 12.04 / 12.58 | 2.1 / 3.1 / 3.3 / 3.3 | 33.3 / 33.6 / 34 / 34 | 0 / 0 / 0 | 16.7 / 16.8 / 17.3 / 17.3 | 0 / 0 / 0 | 134 / 189521 | 0 / 0 |
| [lod0](views-headed/lod0.json) | views | side | low | 1466.6 | 6.01 / 7.78 / 8.73 | 1.6 / 3.1 / 3.8 / 3.8 | 33.4 / 33.5 / 33.7 / 33.7 | 0 / 0 / 0 | 16.7 / 16.9 / 17 / 17 | 0 / 0 / 0 | 89 / 87778 | 0 / 0 |
| [lod1](views-headed/lod1.json) | views | C2 | review | 1450 | 11.87 / 12.26 / 13.32 | 1.2 / 2.5 / 4.6 / 4.6 | 16.7 / 16.8 / 16.9 / 16.9 | 0 / 0 / 0 | 16.7 / 16.8 / 16.9 / 16.9 | 0 / 0 / 0 | 143 / 205288 | 88 / 113622 |
| [lod1](views-headed/lod1.json) | views | riverside | review | 1450.2 | 6.42 / 6.65 / 7.02 | 1.3 / 3.9 / 5.7 / 5.7 | 16.7 / 16.9 / 17.1 / 17.1 | 0 / 0 / 0 | 16.7 / 16.9 / 17.1 / 17.1 | 0 / 0 / 0 | 142 / 173537 | 123 / 112033 |
| [lod1](views-headed/lod1.json) | views | gate | review | 1450.1 | 6.72 / 7.42 / 7.45 | 2.1 / 3.5 / 4.5 / 4.5 | 16.7 / 16.9 / 17.1 / 17.1 | 0 / 0 / 0 | 16.7 / 16.9 / 17.1 / 17.1 | 0 / 0 / 0 | 108 / 101668 | 70 / 41738 |
| [lod1](views-headed/lod1.json) | views | street | review | 1450.4 | 9.13 / 9.46 / 11.15 | 1.8 / 3.5 / 4.1 / 4.1 | 16.7 / 16.8 / 16.9 / 16.9 | 0 / 0 / 0 | 16.7 / 16.8 / 16.9 / 16.9 | 0 / 0 / 0 | 88 / 54112 | 61 / 29756 |
| [lod1](views-headed/lod1.json) | views | reverse | review | 1450.1 | 10.65 / 11.46 / 12.01 | 2.1 / 3.7 / 4.4 / 4.4 | 16.7 / 16.8 / 16.9 / 16.9 | 0 / 0 / 0 | 16.7 / 16.8 / 16.9 / 16.9 | 0 / 0 / 0 | 133 / 177797 | 138 / 127635 |
| [lod1](views-headed/lod1.json) | views | side | review | 1450.1 | 6.23 / 6.28 / 7.29 | 2 / 3.7 / 4.5 / 4.5 | 16.7 / 16.9 / 17.1 / 17.1 | 0 / 0 / 0 | 16.7 / 16.9 / 17.1 / 17.1 | 0 / 0 / 0 | 87 / 50414 | 59 / 29752 |
| [lod1](views-headed/lod1.json) | views | C2 | low | 1467.1 | 7.55 / 9.49 / 11.05 | 1.7 / 3.2 / 3.8 / 3.8 | 33.3 / 33.6 / 33.8 / 33.8 | 0 / 0 / 0 | 16.7 / 16.9 / 17.1 / 17.1 | 0 / 0 / 0 | 143 / 198300 | 0 / 0 |
| [lod1](views-headed/lod1.json) | views | riverside | low | 1466.5 | 6.94 / 7.34 / 7.39 | 1.6 / 3.5 / 3.6 / 3.6 | 33.3 / 33.5 / 33.6 / 33.6 | 0 / 0 / 0 | 16.7 / 16.9 / 17 / 17 | 0 / 0 / 0 | 142 / 172613 | 0 / 0 |
| [lod1](views-headed/lod1.json) | views | gate | low | 1466.6 | 6.77 / 7.74 / 8.04 | 1.5 / 3.2 / 4 / 4 | 33.3 / 33.5 / 33.7 / 33.7 | 0 / 0 / 0 | 16.7 / 16.9 / 17.2 / 17.2 | 0 / 0 / 0 | 108 / 94276 | 0 / 0 |
| [lod1](views-headed/lod1.json) | views | street | low | 1466.8 | 6.98 / 10.87 / 10.96 | 1.5 / 2.4 / 2.9 / 2.9 | 33.3 / 33.6 / 33.6 / 33.6 | 0 / 0 / 0 | 16.7 / 16.8 / 17.1 / 17.1 | 0 / 0 / 0 | 88 / 48568 | 0 / 0 |
| [lod1](views-headed/lod1.json) | views | reverse | low | 1466.6 | 7.12 / 11.56 / 13.19 | 1.8 / 3.1 / 4.2 / 4.2 | 33.3 / 33.7 / 33.8 / 33.8 | 0 / 0 / 0 | 16.7 / 16.9 / 17 / 17 | 0 / 0 / 0 | 133 / 172253 | 0 / 0 |
| [lod1](views-headed/lod1.json) | views | side | low | 1466.7 | 5.07 / 6.27 / 6.33 | 1.9 / 2.8 / 3.1 / 3.1 | 33.4 / 33.6 / 33.6 / 33.6 | 0 / 0 / 0 | 16.7 / 16.9 / 17 / 17 | 0 / 0 / 0 | 87 / 44870 | 0 / 0 |
| [lod2](views-headed/lod2.json) | views | C2 | review | 1450 | 12.06 / 12.54 / 12.72 | 1.5 / 2.4 / 3.3 / 3.3 | 16.7 / 16.7 / 16.8 / 16.8 | 0 / 0 / 0 | 16.7 / 16.7 / 16.8 / 16.8 | 0 / 0 / 0 | 143 / 198412 | 88 / 113026 |
| [lod2](views-headed/lod2.json) | views | riverside | review | 1450.2 | 7.36 / 8.8 / 8.95 | 1.4 / 3.5 / 5 / 5 | 16.7 / 16.8 / 17.1 / 17.1 | 0 / 0 / 0 | 16.7 / 16.8 / 17.1 / 17.1 | 0 / 0 / 0 | 142 / 168353 | 122 / 105229 |
| [lod2](views-headed/lod2.json) | views | gate | review | 1450 | 9.23 / 10.14 / 10.15 | 2.1 / 3.1 / 4.2 / 4.2 | 16.7 / 16.8 / 16.9 / 16.9 | 0 / 0 / 0 | 16.7 / 16.8 / 16.9 / 16.9 | 0 / 0 / 0 | 108 / 88174 | 70 / 33976 |
| [lod2](views-headed/lod2.json) | views | street | review | 1450.1 | 9.23 / 10.19 / 10.27 | 1.9 / 2.9 / 3.7 / 3.7 | 16.7 / 16.8 / 16.9 / 16.9 | 0 / 0 / 0 | 16.7 / 16.8 / 16.9 / 16.9 | 0 / 0 / 0 | 88 / 39686 | 61 / 16858 |
| [lod2](views-headed/lod2.json) | views | reverse | review | 1450.1 | 8.76 / 9.2 / 10.73 | 2.3 / 3.5 / 4 / 4 | 16.7 / 16.8 / 16.9 / 16.9 | 0 / 0 / 0 | 16.7 / 16.8 / 16.9 / 16.9 | 0 / 0 / 0 | 133 / 170921 | 138 / 115607 |
| [lod2](views-headed/lod2.json) | views | side | review | 1450.2 | 6.27 / 7.89 / 8.04 | 2 / 2.9 / 4.5 / 4.5 | 16.7 / 16.8 / 16.9 / 16.9 | 0 / 0 / 0 | 16.7 / 16.8 / 16.9 / 16.9 | 0 / 0 / 0 | 87 / 35988 | 59 / 16854 |
| [lod2](views-headed/lod2.json) | views | C2 | low | 1466.7 | 7.85 / 9.03 / 9.19 | 0.6 / 2.7 / 3.3 / 3.3 | 33.3 / 33.5 / 33.5 / 33.5 | 0 / 0 / 0 | 16.7 / 16.8 / 16.9 / 16.9 | 0 / 0 / 0 | 143 / 191424 | 0 / 0 |
| [lod2](views-headed/lod2.json) | views | riverside | low | 1466.7 | 5.23 / 6.23 / 6.3 | 0.6 / 1.2 / 2.2 / 2.2 | 33.3 / 33.4 / 33.5 / 33.5 | 0 / 0 / 0 | 16.7 / 16.8 / 16.8 / 16.8 | 0 / 0 / 0 | 142 / 167429 | 0 / 0 |
| [lod2](views-headed/lod2.json) | views | gate | low | 1467 | 7.56 / 7.6 / 8.16 | 1.9 / 3 / 4.1 / 4.1 | 33.3 / 33.6 / 33.7 / 33.7 | 0 / 0 / 0 | 16.7 / 16.9 / 17 / 17 | 0 / 0 / 0 | 108 / 80782 | 0 / 0 |
| [lod2](views-headed/lod2.json) | views | street | low | 1466.4 | 8.1 / 8.55 / 8.56 | 1.3 / 2.4 / 2.8 / 2.8 | 33.3 / 33.5 / 33.6 / 33.6 | 0 / 0 / 0 | 16.7 / 16.9 / 17 / 17 | 0 / 0 / 0 | 88 / 34142 | 0 / 0 |
| [lod2](views-headed/lod2.json) | views | reverse | low | 1467.1 | 10 / 10.16 / 10.96 | 1.9 / 3 / 6 / 6 | 33.3 / 33.6 / 33.8 / 33.8 | 0 / 0 / 0 | 16.7 / 16.9 / 17.1 / 17.1 | 0 / 0 / 0 | 133 / 165377 | 0 / 0 |
| [lod2](views-headed/lod2.json) | views | side | low | 1466.5 | 6.5 / 6.77 / 6.78 | 1.1 / 2.2 / 2.4 / 2.4 | 33.3 / 33.5 / 33.6 / 33.6 | 0 / 0 / 0 | 16.7 / 16.8 / 16.9 / 16.9 | 0 / 0 / 0 | 87 / 30444 | 0 / 0 |
| [lod3](views-headed/lod3.json) | views | C2 | review | 1450 | 11.7 / 12.18 / 12.52 | 1.2 / 2 / 3.1 / 3.1 | 16.7 / 16.8 / 16.9 / 16.9 | 0 / 0 / 0 | 16.7 / 16.8 / 16.9 / 16.9 | 0 / 0 / 0 | 133 / 197002 | 85 / 112886 |
| [lod3](views-headed/lod3.json) | views | riverside | review | 1450.1 | 5.58 / 7.69 / 7.73 | 1.1 / 4 / 5 / 5 | 16.7 / 16.7 / 16.9 / 16.9 | 0 / 0 / 0 | 16.7 / 16.7 / 16.9 / 16.9 | 0 / 0 / 0 | 128 / 167283 | 108 / 104525 |
| [lod3](views-headed/lod3.json) | views | gate | review | 1450 | 7.31 / 8.42 / 8.67 | 2 / 4 / 4.6 / 4.6 | 16.7 / 16.8 / 17 / 17 | 0 / 0 / 0 | 16.7 / 16.8 / 17 / 17 | 0 / 0 / 0 | 89 / 85404 | 57 / 32566 |
| [lod3](views-headed/lod3.json) | views | street | review | 1450.1 | 7.97 / 9.15 / 9.86 | 1.1 / 2.8 / 3.6 / 3.6 | 16.7 / 16.8 / 16.9 / 16.9 | 0 / 0 / 0 | 16.7 / 16.8 / 16.9 / 16.9 | 0 / 0 / 0 | 67 / 36696 | 45 / 14228 |
| [lod3](views-headed/lod3.json) | views | reverse | review | 1450 | 8.13 / 10.14 / 12.44 | 1.4 / 4.5 / 8 / 8 | 16.7 / 16.8 / 16.8 / 16.8 | 0 / 0 / 0 | 16.7 / 16.8 / 16.8 / 16.8 | 0 / 0 / 0 | 123 / 169511 | 125 / 112947 |
| [lod3](views-headed/lod3.json) | views | side | review | 1466.7 | 3.98 / 4.76 / 5.24 | 1.9 / 3.1 / 4.1 / 4.1 | 16.7 / 16.9 / 18.9 / 18.9 | 0 / 0 / 0 | 16.7 / 16.9 / 18.9 / 18.9 | 0 / 0 / 0 | 66 / 32998 | 43 / 14224 |
| [lod3](views-headed/lod3.json) | views | C2 | low | 1466.9 | 6.7 / 9.6 / 9.63 | 2.2 / 3.1 / 3.1 / 3.1 | 33.4 / 33.6 / 33.6 / 33.6 | 0 / 0 / 0 | 16.7 / 16.8 / 16.9 / 16.9 | 0 / 0 / 0 | 133 / 190014 | 0 / 0 |
| [lod3](views-headed/lod3.json) | views | riverside | low | 1466.6 | 5.18 / 5.35 / 5.36 | 1.9 / 3.3 / 3.3 / 3.3 | 33.3 / 33.6 / 33.7 / 33.7 | 0 / 0 / 0 | 16.7 / 16.9 / 17.1 / 17.1 | 0 / 0 / 0 | 128 / 166359 | 0 / 0 |
| [lod3](views-headed/lod3.json) | views | gate | low | 1467.2 | 7.14 / 7.17 / 7.21 | 1.7 / 2.3 / 2.6 / 2.6 | 33.3 / 33.7 / 34.1 / 34.1 | 0 / 0 / 0 | 16.7 / 16.9 / 17.3 / 17.3 | 0 / 0 / 0 | 89 / 78012 | 0 / 0 |
| [lod3](views-headed/lod3.json) | views | street | low | 1466.6 | 5.98 / 6.26 / 6.28 | 0.6 / 2.1 / 2.2 / 2.2 | 33.3 / 33.5 / 33.6 / 33.6 | 0 / 0 / 0 | 16.7 / 16.8 / 16.9 / 16.9 | 0 / 0 / 0 | 67 / 31152 | 0 / 0 |
| [lod3](views-headed/lod3.json) | views | reverse | low | 1466.6 | 8.49 / 8.57 / 8.61 | 2.5 / 3 / 3.5 / 3.5 | 33.3 / 33.7 / 33.8 / 33.8 | 0 / 0 / 0 | 16.7 / 16.9 / 17.1 / 17.1 | 0 / 0 / 0 | 123 / 163967 | 0 / 0 |
| [lod3](views-headed/lod3.json) | views | side | low | 1466.8 | 3.64 / 3.65 / 3.66 | 1.5 / 2.9 / 3 / 3 | 33.3 / 33.5 / 33.6 / 33.6 | 0 / 0 / 0 | 16.7 / 16.9 / 17 / 17 | 0 / 0 / 0 | 66 / 27454 | 0 / 0 |
