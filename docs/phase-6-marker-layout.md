# Phase 6 floating question markers

The five marks use the accepted Phase 5 site geometry. All anchors sit in the existing reserved open areas. Q01 is 1.74 m ahead of the canonical start, inside its 1.90 m reserve, so the first downhill step presents it in front of the player. Q02 uses the east verge rather than the middle of the descent. Q04 uses the west side of the church clearing, clear of the church and lantern slabs. [Previous world layout](phase-3-world-layout.md) · [Marker source](../src/education/markers.js)

![Top-down plan of the five markers, existing roads, reserves and pedestrian route](evidence/phase-6/marker-layout.svg)

| Marker | Ground anchor X / Y / Z (m) | Closest solid footprint at anchor | Closest wall-lantern mount (m, plan) | Walking access |
| --- | ---: | ---: | ---: | --- |
| Q01 · Hillside | 0.25 / 12.431 / 80.28 | Foreground cypress lower crown · 11.38 m | 95.57 | Ahead from the painting pose |
| Q02 · Downhill approach | 5.00 / 6.037 / 34.00 | Lower field wall · 19.24 m | 52.17 | Step onto the east verge, 1.39 m beyond the pavement edge |
| Q03 · Village entrance | 0.00 / −0.066 / −18.00 | East approach house · 12.68 m | 15.99 | At the end of the main descent |
| Q04 · Church clearing | 6.30 / −0.251 / −60.00 | Church · 1.16 m | 7.72 | Follow the right branch to Cross 1, then head south from the street into the clearing |
| Q05 · Second transverse street | 0.00 / 0.013 / −82.00 | Cross east house · 8.68 m | 11.40 | Continue along the right branch to Cross 2 and head west to the marker |

The minimum clearance is at Q04. The accepted 0.32 m player radius leaves 0.84 m measured to the nearest planar footprint at the anchor. The 45 landscape colliders and all building footprints stay in the accepted walkable-world data. Ground elevation comes from the same terrain height function as navigation. The table's lamp measurements use mount centres, and the renderer uses the accepted world meshes and depth buffer to occlude the arrow and label.

## Appearance and interaction

Gold faceted arrows mark unanswered questions. A passed arrow turns green and the dark label gains a check. The arrow tip is 1.82 m above the ground anchor with up to 0.082 m of slow vertical movement. Reduced motion holds it at a fixed height. The arrow is about 0.46 m tall and the label uses a 0.69 × 0.27 m quad. After reviewing the first close capture, both were reduced so Q01 would occupy less of the vista at the nearest interaction position. Each arrow and label faces the player around the vertical axis. One instanced geometry and one batched quad geometry submit the active marks in two draws with 216 triangles for four or 270 triangles for five. A 640 × 104-pixel label atlas is generated locally at first use. The arrows need no separate light, asset request, collision or render pass.

An active question is eligible within 2.65 m in plan. The app samples the segment along the player's eye-to-marker direction at intervals of at most 0.10 m for walkable clearance and terrain obstruction. This uses the same solid footprints as the accepted world and rejects proximity through a wall. The nearest eligible marker wins, with lower question ID breaking a distance tie. `X` and the nearby prompt open the same question. A passed marker stays eligible for review.

Painting View, art mode, Video-only Mode and the empty session hide the world arrows. The first transition to walking displays the currently active set at the original anchors. The four-question attempt has no Q05. All marker choices are up for instructor review at Gate 6.

## Measured approach route

The dashed route on the plan follows the existing descent, right branch, both transverse streets and the two clear verge and lawn connections. The estimates below cover ground-plan distance at the accepted speeds and exclude pauses. The automated approach replay traverses every leg at both paces through the accepted movement solver. It checks the endpoint and eligibility at every marker.

| Leg | Length (m) | Ordinary (s) | Shift (s) | Maximum sampled grade |
| --- | ---: | ---: | ---: | ---: |
| Start → Q01 | 1.74 | 0.46 | 0.30 | 13.70% |
| Q01 → Q02 | 51.18 | 13.47 | 8.98 | 13.85% |
| Q02 → Q03 | 55.93 | 14.72 | 9.81 | 13.93% |
| Q03 → Q04 | 66.89 | 17.60 | 11.74 | 1.86% |
| Q04 → Q05 | 81.70 | 21.50 | 14.33 | 1.86% |

```powershell
node --test tests/question-markers.test.mjs
node scripts/marker-layout.mjs docs/evidence/phase-6
```

[Measured walking route](../tests/marker-route.mjs) · [Clearance, visibility and eligibility regression](../tests/question-markers.test.mjs)
