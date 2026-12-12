# Phase 11B evidence

The frames come from the running static prototype in Chrome at 1920 × 1080 and DPR 1. The matched C2 comparison uses a 1250 × 1000 canvas inside that same viewport, with the accepted Phase 11A site as the reference. The camera, lens, time and settings for every image are in the capture manifest. The archive contains the procedural runtime. These evidence images contain only the rendered prototype and its interface. [Camera and settings](screenshots/chrome-captures.json)

| Area | Running browser captures |
| --- | --- |
| R1 Rural landscape | [Overview](screenshots/r1-rural-overview.jpg) · [On the road](screenshots/r1-rural-walk.jpg) |
| R2a Riverside settlement | [Shore and roofs](screenshots/r2a-settlement.jpg) · [Dock and quay](screenshots/r2a-dock-quay.jpg) |
| R2b Rainbow Bridge | [Accepted 11A C2](screenshots/r2b-canonical-fixed-accepted-11a.jpg) · [Expanded C2, matched frame](screenshots/r2b-canonical-fixed-expanded.jpg) · [Full window](screenshots/r2b-canonical-expanded.jpg) · [Bridge crown](screenshots/r2b-crown.jpg) |
| R3 City gate | [Approach](screenshots/r3-gate-exterior.jpg) · [Walking through the arch](screenshots/r3-through-gate.jpg) · [Main street](screenshots/r3-commercial.jpg) · [Secondary street](screenshots/r3-secondary.jpg) |
| R4 Timber bridge and working waterfront | [Bridge exterior](screenshots/r4-timber-exterior.jpg) · [On the deck](screenshots/r4-timber-deck.jpg) · [Work quay](screenshots/r4-waterfront.jpg) |
| R5 Jinming Pool and gardens | [Ceremonial gateway](screenshots/r5-gateway.jpg) · [Pool and island](screenshots/r5-pool.jpg) · [Pavilion exterior](screenshots/r5-pavilion-exterior.jpg) · [Final outlook](screenshots/r5-pavilion-outlook.jpg) · [Look back](screenshots/r5-look-back.jpg) |
| Region seams | [R1→R2a](screenshots/r1-r2a-transition.jpg) · [R2a→R2b](screenshots/r2a-r2b-transition.jpg) · [R2b→R3](screenshots/r2b-r3-transition.jpg) · [R3→R4](screenshots/r3-r4-transition.jpg) · [R4→R5](screenshots/r4-r5-transition.jpg) |
| Learning and water | [Q02](screenshots/marker-q02.jpg) · [Q03](screenshots/marker-q03.jpg) · [Q04](screenshots/marker-q04.jpg) · [Q05](screenshots/marker-q05.jpg) · [Review Water B](screenshots/r2b-water-review.jpg) · [Low Water A](screenshots/r2b-water-low.jpg) |

- Live layout and solver data can be regenerated with `node tests/phase-11b-layout-report.mjs`. [Map](world-layout.svg) · [Coordinates](world-layout.json) · [Regions](region-inventory.json) · [Roads and solver](road-network.json) · [Asset envelopes](hero-asset-envelopes.json) · [Question anchors](temporary-question-anchors.json)
- The path plot uses real Chrome input-update positions, thinned to every eighth frame plus seams and endpoints for drawing. The CSVs preserve every sample, including time, eye Y, foot Y, support and region. [Measured path](route-map.svg) · [Traversal summaries](traversals.json) · [Chrome normal](traversed-forward.csv) · [Chrome Shift return](traversed-reverse.csv) · [Edge normal](traversed-edge-forward.csv) · [Edge Shift return](traversed-edge-reverse.csv)
- The short frame-time matrix records two repetitions of each scenario and quality in each browser, plus system information, load receipts and instrumented rendering, reflection and movement work. [Frame metrics](performance.json) · [Interpretation and caveats](../../phase-11b-performance-results.md)
- The static audit links the deterministic ZIP checksum with per-file byte sizes and hashes. [Command results](regression-results.json) · [Build inventory](build-inventory.json) · [Archive verification](archive-verification.json)
