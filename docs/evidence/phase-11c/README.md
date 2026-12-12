# Phase 11C evidence

The matched Chrome captures use the verified Phase 11B package and the Phase 11C static candidate. They contain only rendered original proxies and the local interface. The exact poses, settings, drawing buffers and sample times are in the capture manifest. [Capture manifest](screenshots/chrome-comparison.json)

| Runtime view | Accepted Phase 11B | Phase 11C |
| --- | --- | --- |
| Rainbow Bridge at 1250 × 1000 | [Accepted C2](screenshots/c2-accepted-1250x1000.jpg) | [Default C2](screenshots/c2-default-1250x1000.jpg) · [Candidate](screenshots/c2-refined-1250x1000.jpg) |
| Rainbow Bridge at 1920 × 1080 | [Accepted C2](screenshots/c2-accepted-1920x1080.jpg) | [Default C2](screenshots/c2-default-1920x1080.jpg) · [Candidate](screenshots/c2-refined-1920x1080.jpg) |
| Walk away from composition | [Accepted C2](screenshots/c2-accepted-departure.jpg) | [Candidate](screenshots/c2-refined-departure.jpg) |
| Environment motion | [Accepted C2](screenshots/c2-accepted-motion.jpg) | [Candidate](screenshots/c2-refined-motion.jpg) |
| R1 Rural landscape | [Open fields](screenshots/r1-rural-overview-accepted.jpg) · [Western boundary](screenshots/r1-west-boundary-accepted.jpg) | [Open fields](screenshots/r1-rural-overview-refined.jpg) · [Western boundary](screenshots/r1-west-boundary-refined.jpg) |
| R2a Riverside settlement | [Shore study](screenshots/r2a-settlement-accepted.jpg) | [Shore study](screenshots/r2a-settlement-refined.jpg) |
| R3 City gate and street | [Gate passage](screenshots/r3-through-gate-accepted.jpg) · [Street](screenshots/r3-commercial-accepted.jpg) | [Gate passage](screenshots/r3-through-gate-refined.jpg) · [Street](screenshots/r3-commercial-refined.jpg) |
| R4 Timber bridge | [West approach](screenshots/r4-timber-approach-accepted.jpg) | [West approach](screenshots/r4-timber-approach-refined.jpg) |
| R5 Pool and gardens | [Pool](screenshots/r5-pool-accepted.jpg) · [Outlook](screenshots/r5-outlook-accepted.jpg) · [Eastern boundary](screenshots/r5-east-boundary-accepted.jpg) | [Review pool](screenshots/r5-pool-refined.jpg) · [Low pool](screenshots/r5-pool-low-water-a.jpg) · [Outlook](screenshots/r5-outlook-refined.jpg) · [Eastern boundary](screenshots/r5-east-boundary-refined.jpg) |

- The ordinary experience uses C2 with its regular controls. [Ordinary entry](screenshots/r2b-ordinary-c2.jpg)
- The path plot follows actual Chrome keyboard movement, sampled every twelfth movement frame and at each support transition. The CSVs record all frames, support IDs and heights in both browsers. [Chrome route plot](route-trace.svg) · [Chrome normal](traversed-forward.csv) · [Chrome Shift return](traversed-reverse.csv) · [Edge normal](traversed-edge-forward.csv) · [Edge Shift return](traversed-edge-reverse.csv) · [Edge traversal receipt](edge-traversal.json)
- The headed Chrome Qingming session lasted 926.219 s, including a 900.002 s measurement window, 21 repeat checkpoints and a complete walk both ways. The recorded painting switches follow the continuous window. [Session data](long-session.json) · [Timing and traversal results](../../phase-11c-long-session-performance.md)
- The colliders, doors and replacement dimensions in this handoff use the final proxy placements. [Spatial changes](spatial-changes.json) · [Updated envelopes](updated-asset-envelopes.json) · [Accepted road and support geometry](../phase-11b/road-network.json)
- Timing evidence distinguishes browser callback gaps, accepted Low cap skips and actual submissions. [Controlled browser diagnostic](frame-pacing-diagnostic.json) · [Deterministic fixture](timing-fixture.json) · [Measured interpretation](../../phase-11c-frame-pacing-investigation.md)
- Both headed browsers completed the 30-window matrix, with equal-resolution Water A/B pairs at C2 and Jinming Pool, plus matched population comparisons. [Raw fixed-view and workload data](fixed-view-performance.json)
- The disposable calibration export validates the proposed Blender-to-Three.js axis, metre scale, pivot, material, texture and clearance checks. [Calibration evidence](asset-calibration.json) · [Production asset specifications](../../asset-specifications/qingming-riverside/README.md)
- The candidate's private verification package uses the unchanged deterministic writer. [Regression commands and results](regression-results.json) · [Archive verification](archive-verification.json) · [Runtime file inventory](build-inventory.json)
