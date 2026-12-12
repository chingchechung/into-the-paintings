# Phase 11B rendering and walking performance

The smoke, traversal and performance harness serves the candidate on loopback from an isolated static tree at a nested site path. The rendering matrix samples the rural overlook, settlement docks, the canonical Rainbow Bridge composition and bridge crown, the city gate and commercial street, the large wooden bridge, and Jinming Pool. Review camera hooks match inspection positions between presets. A ninth scenario starts on the grounded commercial street and holds W during the timing window. No assignment was active during timing.

The matrix uses a 1920 × 1080 viewport at DPR 1, L2 daylight and the medium batched population. The fixed motion time is 6 s. Each quality has two windows of at least two seconds per view, following 350 ms of settling. Reversing the quality order on the second repetition reduces sensitivity to warm-up. The console, network and WebGL context checks run throughout. The instrumented walking cycle measures both the complete movement update and its support-resolution calls. JavaScript timing zeros reflect intervals below timer resolution. GPU timing comes from asynchronous WebGL disjoint timer queries when available. Three.js counts describe observed geometry and texture allocations on the application side. Initial transfer and render readiness were captured once per browser in a fresh context. The initial render is measured from module initialization to the first render submission. [Browser runner](../tests/phase-11b-browser.mjs)

```powershell
node tests/phase-11b-browser.mjs --root .review-output/phase-11b/final-site --output .review-output/phase-11b/browser --browser chrome --mode measure --headed
node tests/phase-11b-browser.mjs --root .review-output/phase-11b/final-site --output .review-output/phase-11b/browser --browser msedge --mode measure
```

## Environment and startup

Chrome 159.0.8154.58 (headed) and Edge 159.0.4402.55 (headless) ran serially on an i7-12700 and Intel UHD Graphics 770, Windows build 26300, driver 30.0.101.1002. Both used WebGL 2 with ANGLE Direct3D 11 and pinned Three.js r187. The Review drawing buffer was 1919 × 1079 in Chrome and 1920 × 1080 in Edge. Both Low buffers were 1382 × 777. The run completed all 72 timing windows on 2026-12-12 (Asia/Taipei) with no page, console or HTTP errors, no context loss, and no disjoint GPU queries. [Raw timing windows and settings](evidence/phase-11b/performance.json)

Each cold context transferred 2,453,949 bytes including the page and 37 subresources. Selected-world requests contained only shared and Qingming resources. Chrome recorded 481.0 ms to construct scene assets and 654.1 ms to first render. Edge recorded 496.7 ms and 665.6 ms. The first submission took 150.7 ms in Chrome and 154.2 ms in Edge. These are single loopback startup observations.

## Frame pacing

Cells report p50 / p95 / p99 in milliseconds, averaged across the two matching windows. The raw records retain each window and its tail independently.

| Position | Chrome Review B | Chrome Low A | Edge Review B | Edge Low A |
| --- | ---: | ---: | ---: | ---: |
| R1 rural overlook | 31.25 / 31.75 / 32.00 | 31.30 / 62.05 / 62.90 | 31.30 / 31.80 / 47.10 | 31.35 / 62.05 / 62.50 |
| R2a settlement docks | 31.20 / 31.85 / 32.10 | 31.30 / 62.00 / 62.65 | 31.30 / 31.95 / 32.15 | 31.25 / 62.05 / 62.65 |
| R2b C2 canonical | 31.20 / 31.75 / 32.00 | 31.20 / 62.20 / 63.00 | 31.25 / 32.00 / 47.60 | 31.30 / 62.35 / 62.75 |
| R2b Rainbow Bridge crown | 31.20 / 31.70 / 31.95 | 31.30 / 61.95 / 62.60 | 31.20 / 31.95 / 62.30 | 31.35 / 61.65 / 62.45 |
| R3 city gate | 31.25 / 31.55 / 31.90 | 31.30 / 62.55 / 63.05 | 31.30 / 31.80 / 47.20 | 31.30 / 62.05 / 62.85 |
| R3 commercial street | 31.20 / 31.75 / 32.20 | 31.25 / 62.35 / 63.00 | 31.25 / 31.85 / 32.15 | 31.25 / 62.15 / 62.95 |
| R3 continuous walk | 31.20 / 31.75 / 32.00 | 31.25 / 62.15 / 62.75 | 31.20 / 31.85 / 32.40 | 31.25 / 62.05 / 63.00 |
| R4 timber bridge exterior | 31.30 / 31.75 / 47.25 | 31.25 / 62.15 / 62.45 | 31.25 / 31.80 / 32.05 | 31.30 / 62.00 / 62.80 |
| R5 Jinming Pool | 31.25 / 31.75 / 32.10 | 31.30 / 62.20 / 62.65 | 31.20 / 31.90 / 32.10 | 31.25 / 62.20 / 62.70 |

The median interval was about 31 ms in both presets. Low repeatedly delivered roughly 62 ms intervals, around two times the measured Review cadence. Chrome Review reached 62.4 ms in one R4 window. Edge Review reached 62.7 ms at C2. The longest Edge Low interval was 63.3 ms on the commercial street, well below the 436.1 ms Phase 11A observation. Each window had fewer than 100 intervals, so its p99 was also the window maximum. These runs exceed the provisional Review 16.7 ms median and Low 40/50 ms tail targets. The pattern is consistent with the Low frame cap skipping a render callback at this cadence. Browser dispatch and cap contributions remain unresolved. [Working budgets](research/qingming-riverside/10-performance-and-rendering-strategy.md#working-budget-for-a-later-greybox-and-busy-reach) · [Phase 11A comparison](phase-11a-performance-results.md)

## Submission, walking and scene allocation

GPU ranges show the lowest and highest window median and p95 across locations. The allocation figures below come from the same timing runs.

| Browser and preset | GPU median / p95 ranges (ms) | CPU submit median range (ms) | Frame draw calls / triangles |
| --- | ---: | ---: | ---: |
| Chrome Review B | 6.51–15.56 / 8.25–17.35 | 0.50–2.30 | 57–182 / 12,318–268,964 |
| Chrome Low A | 5.91–16.38 / 7.25–17.69 | 0.50–1.50 | 39–112 / 7,248–169,004 |
| Edge Review B | 4.61–15.24 / 5.00–17.65 | 1.20–5.30 | 57–182 / 12,318–268,964 |
| Edge Low A | 1.81–12.34 / 2.39–14.63 | 0.70–3.50 | 39–112 / 7,248–169,004 |

- Review drew one reflection pass per sampled frame and reused a 640 × 360 target with estimated colour and depth allocations of 1,843,200 bytes. Low drew zero reflection passes and released the target. The main eligibility set contained 7–10 of 20 spatial cells. Review reflection eligibility ranged from 5 to 8 cells. Frustum culling operated within those sets.
- Three.js showed 137–207 geometry allocations as the camera reached new cells. The warmed Low windows reported 206–207. It retained one observed Review texture and zero Low textures. The maximum visible population was 30 in Review and 24 in Low. Window median actor update times ranged from below measurement resolution to 1.0 ms in Review and to 0.6 ms in Low.
- Held-W windows measured full movement-update p95 of 0.1–0.3 ms and support-resolution p95 of 0.1–0.2 ms. This samples continuous movement on the representative city street. The complete traversal traces provide support continuity and total horizontal travel separately.
- C2 in Review submitted 182 calls and 268,964 triangles compared with 151 and 263,522 in Phase 11A. Both browsers measured around 14.6–14.9 ms C2 GPU median. The crown and C2 also exceeded the provisional GPU medians in Low on at least one browser. Low's GPU benefit varies by browser at the crown. Quality changes render scale and water together, so the measurements describe the combined effect. [Phase 11A comparison](phase-11a-performance-results.md)

The expanded candidate meets the loopback startup budgets on this hardware. Bridge and actor submission costs, the cap interaction, graphics memory on other devices, and sustained frame pacing remain Phase 11C evaluation topics.
