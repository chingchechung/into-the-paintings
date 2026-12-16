# R3 · Street and lateral sites

[Layout](research/qingming-riverside/phase-12c4e-city.svg) · [4A alternatives](phase-12c4a-spatial-expansion-options.md) · [Walking tests](../tests/phase-12c4e.test.mjs)

The pre-implementation drawing used PR #23 footprints. Its final annotation follows the surveyed routes below. Negative Z is up. The opening view, two bridge crossings on the scroll route, tower, primary and secondary street geometry, earlier courtyard and Q03 stay in place. Length remains 840.3436 m. Street activities use existing ground. The two new sites occupy 1,764 m² gross of the 2,202 m² considered. This includes occupied space such as buildings, pond and platform.

| Site | 4A X / Z range in m | Used X / Z, area | Link and route |
|---|---|---|---|
| Field | 54–90 / −88…−51 | 55–89 / −79…−51, 952 m² | Follow X 67 from Z −24. Cross `far-inland` at −51, turn toward X 70 at −57. |
| Compound | 229–258 / −81…−51 | 229–258 / −79…−51, 812 m² | X 231 to the side street at −40, then X 233 across `city-inland` at −51. Turn east at −56 for the moon opening or west toward X 231.9 for the gallery. |

The two 1.2 m supports meet the existing inland edges at grade. The [layout](../src/worlds/qingming-riverside/handscroll-layout.js) adds two explicit links. Existing bank heights and all 41 earlier portals are checked against the historical snapshot, followed by the two new ones. 38 supports and 43 bidirectional seams in total. The support describes possible ground, while fixed walls, railings, columns, people and furnishings bound the actual passage. Decorative paving is lifted by centimetres to avoid coincident surfaces.

Only the local field-facing feet of the two backdrop hills recede. The skyline keeps its original height. Trees formerly used as distant scenery inside the sites yield to the new plan. A vertical ray grid checks that the old hills stay below the field floor. The three existing R3 cells still own all new batches, with no additional cell or change to the routes of the 28 regional movers.

The [locator](../src/worlds/qingming-riverside/handscroll-mapping.js) blends into 09 above the market as the player turns off at X 67. The estate blends beyond the old residential anchor at (243, −46) toward the entrance in 12 and the garden across 13–14. The R3 caption stays in place. Both edges of the frame are checked every 10 cm at sampled positions, including crossings of the old boundary. The original road interpolation tests and named anchor tolerances still apply.
