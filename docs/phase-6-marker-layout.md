# Phase 6 question markers and ground circles

The five markers use the accepted Phase 5 geometry. Q01 sits at the 10.00 m station on the centreline of the existing downhill road. Its 1.35 m education reserve covers the circle's full geometry and leaves the original landscape reserve and placement rules intact. The shortest plan distance from the circle centre to a plant envelope is 2.98 m. Q02 uses the east verge. Q04 uses the west side of the church clearing. [World layout](phase-3-world-layout.md) · [Marker source](../src/education/markers.js)

![Top-down plan of the five markers, existing roads, reserves and pedestrian route](evidence/phase-6-refinement/marker-layout.svg)

| Marker | Ground anchor X / Y / Z (m) | Closest solid footprint at anchor | Closest wall-lantern mount (m, plan) | Walking access |
| --- | ---: | ---: | ---: | --- |
| Q01 · Hillside | 3.607 / 11.395 / 72.799 | Foreground cypress lower crown · 7.42 m | 88.86 | Follow the road's first rightward bend |
| Q02 · Downhill approach | 5.00 / 6.037 / 34.00 | Lower field wall · 19.24 m | 52.17 | Step onto the east verge, 1.39 m beyond the pavement edge |
| Q03 · Village entrance | 0.00 / −0.066 / −18.00 | East approach house · 12.68 m | 15.99 | At the end of the main descent |
| Q04 · Church clearing | 6.30 / −0.251 / −60.00 | Church · 1.16 m | 7.72 | Follow the right branch to Cross 1, then head south from the street into the clearing |
| Q05 · Second transverse street | 0.00 / 0.013 / −82.00 | Cross east house · 8.68 m | 11.40 | Continue along the right branch to Cross 2 and head west to the marker |

Twenty-four sampled approach bearings at Q01 have an unobstructed interaction path at 2.64 m from centre. At Q04, the accepted 0.32 m player radius leaves 0.84 m to the nearest planar footprint at the anchor. The 45 landscape colliders and all building footprints stay in the accepted walkable-world data. Ground elevation uses the navigation height function. The lamp measurements use mount centres.

## Appearance and interaction

Gold arrows and circles mark pending questions. Both turn green and the label gains a check upon passing. The downward tip floats 1.82 m above the ground anchor with up to 0.082 m of vertical movement. The arrow and label face the player around the vertical axis. Near the player their scale blends smoothly from 68% at 0.85 m to full size at 3.4 m. Both atlases are generated locally at first use. Circles use an 8 × 8 grid following the terrain sampler, a 4 cm gravel/paving lift on the road, and a further 12 mm clearance. The three batches of arrows, labels and circles share the world depth buffer. [Implementation and performance](phase-6-refinement.md)

An active question is eligible within 2.65 m in plan. The app samples the segment along the player's eye-to-marker direction at intervals of at most 0.10 m for walkable clearance and terrain obstruction. This uses the same solid footprints as the accepted world and rejects proximity through a wall. The nearest eligible marker wins, with lower question ID breaking a distance tie. `X` and the nearby prompt open the same question. A passed marker stays eligible for review.

Stationary Original Painting View, Pure art, Clean View and the empty session hide all education graphics. The first deliberate transition displays the active set at its world anchors. The prompt becomes available after the walking transition completes and the player enters interaction range. A four-question attempt uses Q01 through Q04.

## Measured approach route

The dashed route on the plan follows the existing descent, right branch, both transverse streets and the two clear verge and lawn connections. The estimates below cover ground-plan distance at the accepted speeds and exclude pauses. The automated approach replay traverses every leg at both paces through the accepted movement solver. It checks the endpoint and eligibility at every marker.

| Leg | Length (m) | Ordinary (s) | Shift (s) | Maximum sampled grade |
| --- | ---: | ---: | ---: | ---: |
| Start → Q01 | 10.00 | 2.63 | 1.75 | 13.77% |
| Q01 → Q02 | 42.36 | 11.15 | 7.43 | 13.85% |
| Q02 → Q03 | 55.93 | 14.72 | 9.81 | 13.93% |
| Q03 → Q04 | 66.89 | 17.60 | 11.74 | 1.86% |
| Q04 → Q05 | 81.70 | 21.50 | 14.33 | 1.86% |

```powershell
node --test tests/question-markers.test.mjs
node scripts/marker-layout.mjs docs/evidence/phase-6-refinement
```

[Measured walking route](../tests/marker-route.mjs) · [Clearance, visibility and eligibility regression](../tests/question-markers.test.mjs)
