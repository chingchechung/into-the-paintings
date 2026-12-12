# Phase 11A browser and geometry evidence

The screenshots show the actual Qingming world with L2, Review Water B and Medium Batched actors. Chrome rendered the walkthrough at 1920 × 1080. The bridge and far-bank images taken during the route use the walking camera. The cargo sequence holds fixed environment times of 6, 11, 15.2 and 27.8 seconds. Review positions supply the additional boat and map views. [View state and image hashes](captures.json)

| Check | Runtime captures |
| --- | --- |
| C2 and returning from the far bank | [Opening](canonical.jpg) · [After return with 1/5 progress](canonical-after-far-bank.jpg) |
| Approach and climb | [Near-bank entrance](near-bank-approach.jpg) · [Ascending](ascending.jpg) |
| Deck and aisle | [Crown](crown.jpg) · [Market aisle](market-aisle.jpg) · [Looking down at the water](looking-down-to-river.jpg) |
| Opposite bank | [Descent](far-bank-descent.jpg) · [Far-bank street](far-bank-street.jpg) · [Looking back](looking-back.jpg) |
| Bridge education | [Q03 marker after passing](bridge-marker.jpg) · [Correct answer in the dialog](completed-deck-question.jpg) |
| Cargo motion | [Approaching](cargo-approaching.jpg) · [Entering](cargo-entering.jpg) · [Under the arch](cargo-under-arch.jpg) · [Leaving](cargo-leaving.jpg) · [From the deck above the cargo](bridge-over-cargo.jpg) |
| Review diagnostics | [Approach with nearby deck transition](support-at-transition.jpg) · [Aerial support outlines](support-overlay.jpg) |
| Matched Phase 10 and Phase 11A | [Approach before](bridge-before-approach.jpg) · [Approach after](bridge-after-approach.jpg) · [C2 before](bridge-before-canonical.jpg) · [C2 after](bridge-after-canonical.jpg) |

## Recorded walking

Chrome and Edge each completed ten crossings with keyboard input, five in each direction. Each direction includes a normal-speed run and four Shift runs. All crossings used the four intended support transitions. The travel samples recorded zero rejected movement substeps and zero vertical discontinuity beyond the grade envelope. The collision exercises separately stopped at both quays, both ramp rails, a deck stall post and both dock ends. The largest ordinary/Shift rise per rendered movement frame is a smooth slope advance, up to 0.072 m. It is distinct from an elevation jump at a seam.

| Browser | First outbound from C2 | Normal return | Shift active time per crossing |
| --- | --- | --- | --- |
| Chrome 159.0.8154.58 | 70.19 m in 18.47 s of active movement | 49.28 m in 12.97 s | 8.66–8.72 s |
| Edge 159.0.4402.55 | 70.30 m in 18.50 s of active movement | 49.52 m in 13.03 s | 8.69–8.72 s |

The first outbound includes the near-bank approach from C2 and stops for the bridge question. Active time sums the movement deltas. The JSON also records wall time including pauses, start and end camera poses, four canonical returns, seven boundary outcomes and marker reachability. The CSV keeps all moving frames for the first two crossings in each browser and samples the remaining runs with every support change. The SVG plots the primary Chrome route from those coordinates. [Route map](route-map.svg) · [Recorded positions](traversed-positions.csv) · [Traversal data](traversals.json)

## Related measurements

- [Bridge matches, mesh and boat envelope checks](bridge-geometry.json)
- [Repeated GPU, submission and walking measurements](performance.json)
- [Browser regressions and static archive audit](regression-results.json)
