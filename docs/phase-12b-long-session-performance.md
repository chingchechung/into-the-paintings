# Full handscroll endurance · Chrome 159.0.8154.58

On 2026-12-13 (Asia/Taipei) a single headless Chrome document ran for 900.448 s at 1920 × 1080, DPR 1. This was a mixed-load endurance run. Other authoring and browser verification work overlapped portions of it. See the [matched standalone study](phase-12b-production-performance.md) for controlled timings. The [full session receipt](evidence/phase-12b/production/chrome-session.json) contains the actual poses, supports, per-LOD requests, cache ownership, performance counters and checks at each stop.

| Route | Speed | Measured travel | Active movement | Eye start → end | Frames |
| --- | ---: | ---: | ---: | --- | ---: |
| [Forward](evidence/phase-12b/production/traversed-forward.csv) | 3.8 m/s | 839.097 m | 220.815 s | (−257, 2.86, 24) → (486.725, 4.46, 24) | 7,063 |
| [Reverse](evidence/phase-12b/production/traversed-reverse.csv) | 5.7 m/s | 839.147 m | 147.219 s | (487, 4.46, 24) → (−256.883, 2.86, 24) | 4,711 |

The 840.344 m route specification is unchanged. Measured travel follows keyboard-steered segments with endpoint tolerances. Both directions visited all six regions and 17 successive support records, including Rainbow Bridge, gate crossing, both timber ramps, the minor crossings, garden ramp and terrace. Both had zero rejected substeps and zero reported grade residual. The two CSVs log actual positions and collision fields frame by frame. Each direction starts at its own endpoint.

After the route, 21 repeated checks alternated Low/A and Review/B with motion enabled. The harness positioned the start of each regional walk and used real movement along the city side street, settlement dock, pool island and rural loop. Each return to Original Painting View retained synthetic Q02/Q03/Q05. Immediately after the continuous window four switches between paintings succeeded and the new session had no passed questions.

- All 78 recorded resource paths were distinct in the continuous document. Automatic selection loaded 31 landmark files by the first checkpoint and 32 by the island visit. The near wing was never required. Zero failed requests, page or console errors, context losses or pending loads at the end. The separate [forced cycles](phase-12b-shared-texture-management.md) cover all 33 and the shutdown tests cover interrupted loads.
- Geometry allocations rose from 387 to 391 at the third checkpoint then held at 391 through the 21st. Renderer texture allocations alternated 14/15. Six cached images and six texture objects remained at 32/32/32 mineral and 26/26/26 timber owners. Sampled JS heap moved from 61,285,832 to 53,956,456 bytes. Finite observations cannot rule out leaks.
- 27,834 frame intervals gave p50/p95/p99/max of 31.3/32.0/62.6/187.7 ms. Seven exceeded 100 ms, none exceeded 250 ms. There were four observed long tasks and zero hidden callbacks. CPU submission median was 2.6 ms. GPU p50/p95/p99 were 5.34/14.32/24.23 ms. The historical 508 ms event remains unexplained. This run does not establish a fix.
