# Handscroll position model · Phase 12C.4A

The [runtime data and pure functions](../src/worlds/qingming-riverside/handscroll-mapping.js) give approximate reading position along a continuous interpretation. Use `locate(x,z)` for the region, Chinese name, route station and normalized left/right edges. The [local source inventory](research/qingming-riverside/phase-12c4a-tiles.json) and [scene observations](research/qingming-riverside/phase-12c4a-coverage.json) keep original coordinates independent of preview resolution.

## Calibration

1. Lay out the native JPEGs from 22 to 01 on screen. Keep increasing X within each picture. For 22 subtract the 743 px left margin. For 21 through 01 add 2281 and the widths of all preceding full tiles. Divide by 65,581 and clamp at the silk boundaries. Source coordinates refer to approximate visual centres or to boundary seams. Keep the adjoining 4 px suspected repeats as documented in the [source review](phase-12c4a-source-rights.md).
2. Derive route lengths from [actual primaryRoads and routePoints](../src/worlds/qingming-riverside/handscroll-layout.js) using `routeStation` at each vertex. The 744 m X span, 96 m of crossings and 0.343569 m from the approach bends give 840.343569 m. Use `regionAt(x)` at the live boundaries. The planning station pairs are unsuitable for this interpolation.
3. On varying-X segments, interpolate the measured endpoint stations. At a bridge compute crossing fraction from Z between its two banks. Add the fraction of the 48 m crossing still missing from the incoming segment, or subtract the outstanding fraction from the outgoing segment. Fade the correction with cubic smoothstep over the shorter of 32 m and the two straight approaches (27 m at Rainbow, 32 m at Timber). The two bank formulas coincide on the bridge axis. No nearest-segment switch, elapsed-time filter or yaw input is needed.
4. Interpolate both frame edges between 36 ordered samples. The painted near and far landings in 08 reverse travel order. Keep both in one 7.8% window around the crown and gradually shift the centre by 1.2 percentage points over the whole crossing. At the timber bridge the window continues through 15. The end windows stop against the paper edges.
5. At the estate, the 3D street reaches 14 while the painted entrance is in 12. Blend the window toward the 37th anchor using two smooth factors, depth from Z −26 to −40 and proximity within 36 m of X 243. The through street stays unchanged. All positions beyond the main endpoints retain the nearest end window.

| Region | Source JPEGs | Actual route m | Left to right % |
| --- | --- | --- | --- |
| R1 鄉野風光 | 1–4 | 0.000–105.000 | 83.32–100.00 |
| R2a 河岸聚落 | 5–7 | 105.000–205.000 | 69.23–83.32 |
| R2b 虹橋市集 | 8–9 | 205.000–357.344 | 59.84–69.23 |
| R3 城門與商業街 | 10–14 | 357.344–577.344 | 36.35–59.84 |
| R4 松竹軒與大木橋 | 15–17 | 577.344–720.344 | 22.26–36.35 |
| R5 金明池與皇家園林 | 18–22 | 720.344–840.344 | 0.00–22.26 |

## Current world correspondences

The last row is the side-lane override. Source u and v are percentages of the original JPEG measured rightward and downward. The screen range is the gold frame, measured from the left of the trimmed scroll. X and Z are metres. Confidence describes the match, independent of completion. The associated support covers that position in plan. Object centres can be obstructed. Travel cues and seam IDs refer to locations along a road.

| Region | ID | Tile | u, v % | Screen % | X, Z | Support | m | Confidence | Interpretation |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| R1 | `rural-opening` | 01 | 39, 72 | 93.20–100.00 | -257, 24 | rural-bank | 0.000 | medium | Opening path inside the silk edge |
| R1 | `scholar-crossing` | 02 | 27, 82 | 90.58–97.38 | -215, 24.5 | rural-crossing | 42.000 | high | Small timber crossing |
| R1 | `village-lane` | 03 | 44, 76 | 86.68–93.48 | -192, 24 | near-bank | 65.000 | medium | Lane only. Procession absent |
| R1 | `rural-theater` | 04 | 38, 60 | 81.70–88.50 | -168, 43.6 | near-inland | 89.000 | high | Audience approach to raised stage |
| R2a | `settlement-road` | 05 | 100, 60 | 79.92–86.72 | -152, 24 | near-bank | 105.000 | low | Opening of the settlement reach |
| R2a | `west-storage-wing` | 05 | 77, 89 | 78.84–85.64 | -137, 35.4 | near-inland | 120.000 | low | Settlement begins near the work landing |
| R2a | `west-dock` | 05 | 66, 94 | 78.32–85.12 | -113, 10.5 | west-dock | 144.000 | medium | Landing type, approximate placement |
| R2a | `west-river-dwelling` | 06 | 44, 37 | 72.59–79.39 | -86.4, 36 | near-inland | 170.600 | medium | Settlement cluster, bank assignment approximate |
| R2a | `bridgeward-shop-row` | 07 | 46, 53 | 67.99–74.79 | -72.5, 31.5 | near-bank | 184.500 | low | Shop row above the forked waterway |
| R2b | `towpath` | 08 | 100, 51 | 65.83–72.63 | -52, 24 | near-bank | 205.000 | medium | River traffic before the market |
| R2b | `rainbow-near-bank` | 08 | 11, 75 | 62.97–70.77 | -22.6, 23.4 | near-bank | 234.786 | high | C2 includes both landings |
| R2b | `rainbow-near-approach` | 08 | 18, 65 | 62.67–70.47 | 0, 18 | near-approach | 263.344 | high | Near landing |
| R2b | `rainbow-bridge` | 08 | 37, 35 | 62.37–70.17 | 0, 0 | bridge-deck | 281.344 | high | Arch crown |
| R2b | `rainbow-far-approach` | 08 | 56, 40 | 62.07–69.87 | 0, -18 | far-approach | 299.344 | high | Far landing |
| R2b | `rainbow-far-bank` | 08 | 65, 32 | 61.77–69.57 | 14, -24 | far-bank | 319.344 | high | Far market |
| R2b | `river-bend` | 09 | 44, 33 | 58.50–65.30 | 40, -24 | far-bank | 345.344 | low | Riverbank below the missing parade ground |
| R3 | `market-exit` | 10 | 100, 51 | 56.44–63.24 | 52, -24 | far-bank | 357.344 | low | Toward the wall |
| R3 | `city-short-crossing` | 10 | 23, 80 | 52.82–59.62 | 96, -24.5 | gate-crossing | 401.344 | medium | Gate approach and short bridge |
| R3 | `city-gate` | 11 | 75, 72 | 50.57–57.37 | 111, -24 | city-bank | 416.344 | high | Arch in wall below gate tower |
| R3 | `city-inn-proxy` | 12 | 76, 61 | 45.92–52.72 | 166, -33.6 | city-bank | 471.344 | low | Commercial frontage, trade unconfirmed |
| R3 | `city-domed-pavilion` | 13 | 32, 10 | 39.15–45.95 | 193, -46 | city-inland | 498.344 | medium | Special roof behind the main street |
| R3 | `city-street` | 14 | 66, 70 | 36.05–42.85 | 231, -24 | city-bank | 536.344 | medium | Dense commercial road |
| R4 | `city-east-exit` | 15 | 100, 66 | 32.95–39.75 | 272, -24 | city-bank | 577.344 | medium | Departure from shop rows |
| R4 | `songzhu-hall-candidate` | 15 | 70, 53 | 31.54–38.34 | 288, -37 | city-inland | 593.344 | low | Candidate only. Hall identity uncertain |
| R4 | `large-wooden-bridge` | 15 | 20, 46 | 28.85–36.35 | 320, 0 | timber-deck | 649.344 | high | Timber spans and ramps |
| R4 | `bank-bathhouse-candidate` | 16 | 74, 62 | 27.04–33.84 | 337, 35.3 | near-inland | 690.344 | low | Working waterfront. Use uncertain |
| R4 | `waterfront-low-arch` | 16 | 2, 82 | 23.65–30.45 | 346, 24.5 | waterfront-crossing | 699.344 | medium | Low bridge continues on 17 |
| R4 | `waterfront-yard` | 17 | 49, 44 | 21.17–27.97 | 357, 36 | waterfront-inland | 710.344 | low | Riverside activity strip |
| R5 | `garden-entry-road` | 18 | 100, 51 | 18.86–25.66 | 367, 24 | garden-bank | 720.344 | low | Garden approach |
| R5 | `jinming-ceremonial-gate` | 18 | 93, 40 | 18.54–25.34 | 386, 24 | garden-bank | 739.344 | high | Entrance arch and enclosure |
| R5 | `jinming-pool-quay` | 18 | 46, 31 | 16.33–23.13 | 415, 33.52 | garden-bank | 768.344 | medium | Lake edge and causeway |
| R5 | `jinming-island-pavilion` | 19 | 56, 23 | 12.10–18.90 | 439, 47.1 | pool-island | 792.344 | medium | Several painted pavilions represented by one |
| R5 | `garden-ramp` | 20 | 55, 58 | 7.36–14.16 | 464, 24 | garden-ramp | 817.344 | low | Rise toward palace |
| R5 | `garden-palace-central` | 21 | 14, 33 | 0.74–7.54 | 476, 49 | pool-east | 829.344 | medium | Palace group viewed from terrace |
| R5 | `garden-final-outlook` | 22 | 71, 15 | 0.00–6.80 | 481.5, 25.5 | garden-terrace | 834.844 | medium | Terminal upper tower |
| R5 | `garden-end` | 22 | 42, 42 | 0.00–6.80 | 487, 24 | garden-terrace | 840.344 | low | Closing crags and signature |
| R3 | `city-residential-courtyard` | 12 | 26, 54 | 42.57–51.37 | 243, -46 | city-inland | 548.344 | medium | Entrance and private garden reference. Estate identity unconfirmed |

## Missing places and limits

The [coverage JSON](research/qingming-riverside/phase-12c4a-coverage.json) records original focus pairs for all 22 images. The field in 09 (zoom on the ranks and platform at 16%, 15%) is above the waterfront between the market and the gate. Its proposed side site near X 72 is separate from the river-bend anchor. The forecourt in 04, estate depth behind 12, deer enclosure in 19 and palace terraces in 20–22 are also study sites. See the [plan and measured bounds](phase-12c4a-spatial-expansion-options.md). These observations do not declare new walking supports.

Two positions on opposite banks can intentionally share a broad reading window. The screen covers a span of the painting and gives no cross-river navigation instruction. In the re-ordered city a side trip may move the frame back to an earlier tile. The source positions, especially shop functions, are estimates. The [tests](../tests/phase-12c4a.test.mjs) check seam continuity, all source/host pairs, width, direction, main-line station identity and nearby off-route positions. The end-to-end browser tests exercise both crossings using the live walking solver.
