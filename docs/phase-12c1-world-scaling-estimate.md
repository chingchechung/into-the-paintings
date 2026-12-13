# Phase 12C.1 · Estimating a full street population

**Planning estimate only.** The [calculation](../scripts/architecture/estimate-modular.mjs) enumerates 34 registered hosts. At the busiest sampled point 17 qualify for replacement. This is the number that drives the batch design. Keeping all previously visited geometry resident has a different cost.

## Inventory and assumptions

| Registered class | Hosts | Proposed authoring coverage | Sample or estimating rule |
|---|---:|---|---|
| Rural | 5 | H1 cottage, farmhouse and field store | Exact sample where available, otherwise H1 average |
| Riverside | 9 | H1 and S1 mixed quay, storage, workshop, residence and shopfront | Two measured H1 hosts, two S1 and the S1 mean elsewhere |
| Commercial | 16 | S1 narrow and wide fronts, loft, shutter and three shade treatments | Five exact samples, S1 average for the rest |
| Inns and restaurants | 2 | Separate taller gallery and entrance arrangements | 1.5 times mean S1 non-image bytes and geometry |
| Courts | 2 | Enclosed house and domed pavilion need distinct treatments | 1.75 times mean S1 non-image bytes and geometry |

Use two common families and provisionally three specialist forms for the last four hosts. Expect **34 dimensioned layouts**, even when the palette and bay vocabulary repeat. This is a planning split for review. The [inventory](asset-specifications/qingming-riverside/asset-inventory.json) includes the dome in the courtyard class. A new specialist style would need review. Five secondary shop boxes in `buildSideStreet`, the far-bank long house, and the R4 school, bathhouse, yard and overbank building are outside this count. Reconcile those separately before expanding scope. The 12 accepted landmarks remain on their own loading paths.

Run `node scripts/architecture/estimate-modular.mjs` to regenerate the [inputs, unit costs, peaks and poses](evidence/phase-12c1/estimate.json). The script walks the actual 840.344 m polyline in both directions, sampling each segment at most a metre apart. Each direction starts cold and includes 843 stations. For each origin it applies the same horizontal distance bands and hysteresis used in the gallery. The eight host cells follow the western builders, R3 split at X 127 and 201 and the R4 waterfront. All qualifying hosts are inside the visibility range of their cells. The two main assumptions are that the larger families keep the same six maps, and their cost scales with authored detail as in the table. Ornament, bespoke geometry, material conflicts and cache staging can raise these numbers.

## Working set along the route

| Estimated ordinary component | Median | p95 | Maximum |
|---|---:|---:|---:|
| Active hosts | 3 | 14 | 17 |
| Cells containing active replacements | 2 | 3 | 3 |
| Individual role draws per pass | 12 | 59 | 71 |
| Compatible role draws per pass | 8 | 19 | 23 |
| Separate inventory roles per pass | 8 | 24 | 28 |
| Assembled triangles per pass | 1,964 | 21,719 | 24,683 |
| Active source vertex and index bytes | 237,462 | 2,590,301 | 2,937,573 |

These are gross submission opportunities before frustum culling. A reflection can repeat each eligible batch once. Review therefore has an upper planning case of 23 main and 23 reflection draws from the compatible kit, or 28 and 28 with separate inventory roles. Low adds no reflection. Both models assume compatible shading for a shared role. The separate scenario uses the actual inventory slot names, including unresolved commercial slots. Exact frustum rejection and the proxy rows displaced will determine the net change. No numerical GPU time follows from these counts. The captured ordinary ten-view sequence had 6–11 visible cells out of 20, including unrelated terrain and scenery.

| Cold pose | Near / middle / far | Host cells | Individual / kit draws per pass | Triangles per pass |
|---|---:|---:|---:|---:|
| C2 | 0 / 0 / 1 | 1 | 4 / 4 | 413 |
| Settlement at X −143 | 3 / 1 / 3 | 3 | 29 / 15 | 9,864 |
| Commercial street at X 151 | 3 / 4 / 4 | 3 | 46 / 19 | 16,432 |
| Commercial street at X 178 | 4 / 5 / 4 | 3 | 54 / 19 | 21,440 |
| Palace | 0 / 0 / 0 | 0 | 0 / 0 | 0 |

**C2 needs a production check.** The ten current samples leave it unchanged. The unsampled `bridgeward-shop-row` is about 50.6 m away, behind the normal viewing direction. The estimator counts it before frustum rejection. Keep conservative per-cell bounds, test the actual main and reflected frusta and compare with the original 217 / 309,798. If the row adds distant work, test keeping the old far silhouette in both passes sooner across the entire world. Retain the scenery and verify the transition from both directions.

## Transfer and retention

A literal extension of the landmark policy would add 102 placement/level files to the 33 managed landmark files plus the three independent bridge files. The ten sample sets establish the ratio of embedded maps to other bytes. Geometry here is the sum of non-image buffer views, including indices. The model counts every visited level once across both directions.

| Scenario | LOD files | Embedded GLB bytes | With six common images, estimated bytes | Geometry payload bytes |
|---|---:|---:|---:|---:|
| Both directions, primary alignment | 90 | 35,663,898 | 16,091,819 | 15,123,722 |
| All hosts and levels, including detours | 102 | 41,972,662 | 19,761,651 | 18,673,012 |

The shared-image column removes 219,911 repeated PNG bytes per redundant set, omitting small URL and container changes. A full cache would hold about 17.8 MiB of geometry plus roughly 2 MiB of decoded images. Allow another 3 MiB each for current merged buffers and a rebuild in progress. These figures exclude base scenery, JavaScript objects, decoder temporaries, driver buffers and duplicate CPU/GPU storage. Frontage instancing alone cannot remove the large transfer cost.

## Proposed gates for 12C.2

- First target **≤20 MiB** of additional static assets for registered architecture, **≤20 MiB** retained source arrays, **≤4 MiB** active batches and six compatible maps. Test local shared maps with the same byte identity and disposal rules. Verify relative paths, missing maps, notices and the ordinary nested URL before adopting them.
- Target **≤24 extra main and ≤24 extra reflected batches** before frustum rejection at the route peak, with ≤26,000 additional triangles per pass. Flag isolated incompatible materials separately. Aim for zero net change at C2. These are incremental review goals alongside existing excesses over the old provisional targets.
- Start with a bounded reusable variant cache. Measure every detour, repeated crossing, backtrack, painting switch and a long session. If retained geometry goes above the proposed cap or churn causes stalls, test eviction of unreferenced distant variants with a delay and an explicit byte budget. Test a p95 under 4 ms for any one movement-triggered rebuild on the reference PC. The current synchronous prototype needs further work before that target is assumed.
- Use matched main/reflection counters and repeated 30 s GPU, CPU and frame-interval measurements. Hold the camera, quality and movement constant. Request review of larger regressions even when draw caps pass. No frame-rate guarantee is implied.
