# Rainbow Bridge · Two fixed crowd densities

**Recommend B for instructor review in both qualities.** At C2, 84 people cover at least 16 pixels in B, against 50 in A and 21 on PR #22. At the near bridge foot the corresponding counts are 45, 27 and 11. In B, the small groups at each end overlap in the player's line of sight, while the centre lane and view through the arch remain open. A reads well at the two tables but leaves larger gaps between the canopy bays. Look at the reverse walk before choosing. The [paired atlas](phase-12c4d-instructor-review.md) shows both versions on either side of the crest.

The extra cost is real. At C2 B submits **146,636 more triangles than A** across both passes for only three more draw calls. The Review GPU median varied even at the same triangle count on historical builds. The first run of A had longer walking intervals. No speed advantage is inferred for B. See [measurements and repeat](phase-12c4d-performance.md). The quality decision rests on the visible clusters and ability to walk between them. No runtime selector or quality-dependent change is introduced.

## What changes

The two builds share the same architecture, moving tracks, 31 ground arrangements, 27 existing counters with additional displays, two sets of deck stock and every common actor's transform, gesture and tint. B adds 68 static and two semi-static figures to A. The 117 existing actors include the original 40 core market actors. Both trials keep the original 48 R1 and 48 R2a additions. Figures already fused into the prototype boat meshes remain scenery in every count. The market crew added here are individually counted.

| Configuration | Dynamic | Semi-static | Static | World | R2b alone |
| --- | ---: | ---: | ---: | ---: | ---: |
| PR #22 | 117 | 27 | 69 | 213 | 40 |
| A | 117 | 37 | 125 | 279 | 106 |
| B | 117 | 39 | 193 | 349 | 176 |

| New group | A total / semi | B total / semi | Why cluster here |
| --- | ---: | ---: | --- |
| Ramp, crossing and crest | 17 / 1 | 40 / 3 | Buyers stop transverse to the uphill flow |
| Food, mats and first carriers | 8 / 2 | 14 / 2 | Small seated groups around each parasol |
| Flower cart and entry | 7 / 2 | 14 / 2 | Pusher, customers and companions |
| Roll displays and eastern approach | 7 / 1 | 14 / 1 | Service, waiting and carrying |
| Near pier and spectators | 4 / 0 | 9 / 0 | A handoff and two groups looking out |
| Far western shore | 7 / 1 | 13 / 1 | Rope handling, pottery and porters |
| Far street and onlookers | 11 / 3 | 22 / 3 | The awning, outgoing loads and a common view of the boat |
| Exit | 2 / 0 | 5 / 0 | A few figures around the animal and packages |
| Cargo vessel and skiff | 3 / 0 | 5 / 0 | Positions attached to the deck |

[Map of all three layouts](research/qingming-riverside/phase-12c4d-market.svg) · [Geometry and clearance](phase-12c4d-assets.md)

## Counting visible figures

Three extracted sites, identical [26 camera poses](../tests/market-probes.mjs) in both qualities, motion frozen at six seconds, eye height 1.66 m. C2 uses 50°, the rest 62°. [The independent ID pass](../tests/visible-actors.mjs) writes each actor's ID into red and blue with a green sentinel, retaining depth occlusion. A head and its body share one ID even across an instance and a solid mesh. Existing moving actors use their head and coat. All other objects occlude as solid geometry. This is a visibility estimate, sensitive to occlusion, small fragments, transparent surfaces and per-actor accessories. The counter and raft views include distant people on the other bank.

Entries show people with any pixel / people with at least 16 pixels, counting the entire view. Mix gives dynamic / semi-static / static with any pixel. New counts only this phase’s actors. A nearby person can hide an existing one. The raft faces downstream into R2b, which explains the added distant figures while the theater and garden controls stay unchanged. The rotation row is its starting view. These extra passes run separately from the timing tests.

## Review · Water B

| Position | #22 | A | B | A mix | B mix | A new | B new |
| --- | --- | --- | --- | --- | --- | --- | --- |
| C2 | 21/21 | 52/50 | 89/84 | 21/4/27 | 21/6/62 | 31 | 68 |
| near | 13/13 | 31/30 | 49/47 | 13/3/15 | 13/3/33 | 18 | 36 |
| far | 31/19 | 45/30 | 55/38 | 11/6/28 | 10/6/39 | 17 | 33 |
| foot | 11/11 | 29/27 | 47/45 | 11/0/18 | 9/2/36 | 18 | 38 |
| crown | 5/5 | 21/18 | 29/26 | 4/3/14 | 4/3/22 | 17 | 25 |
| up | 4/4 | 13/12 | 17/16 | 4/0/9 | 4/1/12 | 9 | 13 |
| down | 5/5 | 20/20 | 27/27 | 5/1/14 | 4/1/22 | 15 | 23 |
| water | 13/12 | 33/31 | 59/52 | 12/2/19 | 12/4/43 | 21 | 47 |
| turn | 8/8 | 23/23 | 33/32 | 6/2/15 | 5/2/26 | 17 | 28 |
| arrive | 13/12 | 44/34 | 73/58 | 13/3/28 | 12/4/57 | 31 | 61 |
| back | 5/5 | 10/10 | 18/18 | 5/1/4 | 5/2/11 | 5 | 13 |
| home | 17/16 | 37/34 | 59/55 | 12/5/20 | 12/6/41 | 25 | 47 |
| counter | 43/37 | 55/49 | 62/55 | 8/7/40 | 8/8/46 | 12 | 19 |
| close | 2/2 | 6/6 | 9/9 | 2/1/3 | 2/1/6 | 4 | 7 |
| eating | 0/0 | 5/5 | 8/8 | 0/2/3 | 0/2/6 | 5 | 8 |
| pier | 9/9 | 28/27 | 49/47 | 9/3/16 | 9/4/36 | 19 | 40 |
| east | 18/17 | 35/28 | 54/43 | 15/2/18 | 15/3/36 | 20 | 39 |
| leave | 0/0 | 1/1 | 3/3 | 0/0/1 | 0/0/3 | 1 | 3 |
| bank | 70/50 | 81/61 | 87/67 | 8/19/54 | 8/19/60 | 11 | 17 |
| silk | 1/1 | 5/5 | 7/7 | 1/1/3 | 1/1/5 | 4 | 6 |
| opposite | 11/11 | 29/28 | 50/47 | 11/2/16 | 11/3/36 | 18 | 39 |
| boats | 23/22 | 48/45 | 88/80 | 22/3/23 | 22/5/61 | 26 | 66 |
| bend | 0/0 | 1/1 | 3/3 | 0/0/1 | 0/0/3 | 1 | 3 |
| rural | 30/30 | 30/30 | 30/30 | 0/10/20 | 0/10/20 | 0 | 0 |
| raft | 15/14 | 56/39 | 97/61 | 1/9/46 | 1/11/85 | 41 | 82 |
| garden | 9/7 | 9/7 | 9/7 | 9/0/0 | 9/0/0 | 0 | 0 |

## Low · Water A

| Position | #22 | A | B | A mix | B mix | A new | B new |
| --- | --- | --- | --- | --- | --- | --- | --- |
| C2 | 16/16 | 47/44 | 83/78 | 16/4/27 | 16/6/61 | 31 | 67 |
| near | 13/12 | 31/28 | 48/44 | 13/3/15 | 13/3/32 | 18 | 35 |
| far | 29/12 | 43/24 | 51/32 | 9/6/28 | 8/6/37 | 17 | 31 |
| foot | 8/8 | 26/25 | 44/43 | 8/0/18 | 7/2/35 | 18 | 37 |
| crown | 5/5 | 19/18 | 27/26 | 3/3/13 | 3/3/21 | 16 | 24 |
| up | 4/4 | 13/12 | 17/16 | 4/0/9 | 4/1/12 | 9 | 13 |
| down | 5/5 | 20/19 | 27/26 | 5/1/14 | 4/1/22 | 15 | 23 |
| water | 12/11 | 31/30 | 57/51 | 10/2/19 | 10/4/43 | 21 | 47 |
| turn | 7/7 | 22/20 | 32/27 | 6/2/14 | 5/2/25 | 16 | 27 |
| arrive | 8/7 | 37/29 | 66/52 | 8/3/26 | 8/4/54 | 29 | 58 |
| back | 5/5 | 10/10 | 18/17 | 5/1/4 | 5/2/11 | 5 | 13 |
| home | 17/13 | 38/31 | 60/51 | 13/5/20 | 13/6/41 | 25 | 47 |
| counter | 43/29 | 55/41 | 62/47 | 8/7/40 | 8/8/46 | 12 | 19 |
| close | 2/2 | 6/6 | 9/9 | 2/1/3 | 2/1/6 | 4 | 7 |
| eating | 0/0 | 5/5 | 8/8 | 0/2/3 | 0/2/6 | 5 | 8 |
| pier | 8/8 | 27/26 | 48/45 | 8/3/16 | 8/4/36 | 19 | 40 |
| east | 11/10 | 27/19 | 46/33 | 9/1/17 | 9/2/35 | 18 | 37 |
| leave | 0/0 | 1/1 | 3/3 | 0/0/1 | 0/0/3 | 1 | 3 |
| bank | 68/41 | 79/50 | 85/56 | 8/19/52 | 8/19/58 | 11 | 17 |
| silk | 1/1 | 5/5 | 7/7 | 1/1/3 | 1/1/5 | 4 | 6 |
| opposite | 7/7 | 25/24 | 45/42 | 7/2/16 | 7/3/35 | 18 | 38 |
| boats | 17/16 | 42/38 | 82/73 | 16/3/23 | 16/5/61 | 26 | 66 |
| bend | 0/0 | 1/1 | 3/3 | 0/0/1 | 0/0/3 | 1 | 3 |
| rural | 30/30 | 30/30 | 30/30 | 0/10/20 | 0/10/20 | 0 | 0 |
| raft | 15/14 | 54/31 | 94/47 | 1/9/44 | 1/11/82 | 39 | 79 |
| garden | 7/7 | 7/7 | 7/7 | 7/0/0 | 7/0/0 | 0 | 0 |
