# Phase 11A Qingming walking surfaces and Rainbow Bridge

The verified PR #11 merge `9f5a78597288fb36180e424c4fa4aa974d98d488` is the base of `feature/phase-11a-qingming-walking-surfaces`. This phase connects the existing 220 × 110 m prototype across Rainbow Bridge. The accepted L2 and Review Water B directions and provisional C2 / 50° / Medium 40 Batched / 6 s settings carry forward. [Decisions](decision-log.md)

| Area | Implementation and verification |
| --- | --- |
| Supports and movement | At a valid seam the solver retains continuous foot height and transfers the active support. Banks, quays, docks, approach ramps and bridge deck use authored local patches, indexed hull obstacles and bounded movement steps. Shared navigation and Starry Night's heightfield continue on their original path. [Architecture](phase-11a-walking-surface-architecture.md) · [Collision and fixture](phase-11a-surface-collision-and-clearance.md) |
| Bridge route | The barrier across the bridge entry was removed. Permanent rails, stall colliders, trimmed landings and the shared walking/mesh profile support an open central aisle and two-way traversal. The water below the opening stays outside the walking graph. A separate stacked fixture covers a genuine same-X/Z pedestrian overlap. [Geometry and traversal](phase-11a-rainbow-bridge-traversal.md) |
| Education | Q01 remains near the original market. Q02 is on the near ramp, Q03 on the bridge and Q04/Q05 on the far bank. The short proximity path walks supports with radius and clearance. Painting View returns to the selected supported pose and preserves the attempt. [Marker reachability](phase-11a-marker-reachability.md) |
| Actors, boats and visuals | Decorative actors remain non-solid. Deck soles use the shared profile, and cargo and skiff retain their routes and motion with verified geometry margins. [Actors and river](phase-11a-boat-and-actor-integration.md) · [Runtime positions and captures](evidence/phase-11a/README.md) |
| Rendering and compatibility | The review-only diagnostics show support, foot/eye position, grade, nearby seams and eligible marker. Review and Low use the existing performance presets. The two worlds share the same static entry and empty bootstrap. [Performance](phase-11a-performance-results.md) · [Regression and packaging](phase-11a-regression-results.md) |

The present supports cover one bounded bridge reach with authored x/z rectangles. The comparative cameras and question coordinates are working prototypes. The shoal, channel and boats are outside the player support graph. The government-museum images and private coursework remain local. [Independent review checklist](phase-11a-instructor-review.md)

## Gate 11A acceptance and artwork link

On 2026-12-12 (Asia/Taipei), the instructor manually tested the prototype at `1fc605b1dea4e29a1483f9a56aa05d06c6882d13` and reported no operational problems. This is general functional acceptance, subject to the instructor-selected link refinement and its verification. The upper-right link still reads **Original at National Palace Museum, Taipei**. It opens the selected museum page in a new tab with `noopener noreferrer`. The accepted research citations and provenance remain in their historical records. [Selected Qing Court artwork page](https://theme.npm.edu.tw/selection/Article.aspx?sNo=04000988) · [The Starry Night at MoMA](https://www.moma.org/collection/works/79802)

The new museum URL returned HTTP 200 at the exact requested address on 2026-12-12 (Asia/Taipei). The response title identified the Qing Court handscroll. The isolated build and all 106 unit tests passed, including all three registry and lifecycle tests. Byte comparison against the prior 102-file verification archive identified the new URL as the sole runtime difference. The archived traversal, geometry, performance and visual evidence carries forward.

Chrome 159.0.8154.58 and Edge 159.0.4402.55 completed the multi-world suite. Each verified both labels and destinations during Painting Selection, and clicked each link to confirm a new browser tab with a detached opener. The tab cases used stub responses for the external destinations. The museum HTTP 200 was verified separately against the live site. Each browser also passed 11 URL and network cases, eight history scenarios, 16 actual BFCache restorations and 20 stress switches with zero reported page or console errors.

```powershell
npm.cmd run build -- --output .review-output/phase-11a/link-refinement/site
npm.cmd test
node --test tests/painting-registry.test.mjs
node tests/phase-9-multiworld.mjs --root .review-output/phase-11a/link-refinement/site --output .review-output/phase-11a/link-refinement/multiworld
```

The link condition has passed verification. Draft PR #12 is ready for instructor-controlled merge. [PR #12](https://github.com/chingchechung/into-the-paintings/pull/12)

## Proposed Phase 11B

Expand this interface into one continuous local-coordinate six-region greybox, starting at 840 m with 620 m and 1,100 m for comparison. Author connected roads, both banks, landings and crossings, city gate passage, the large wooden bridge and Jinming Pool platforms. Estimate walking times, partition rendering and collision around region boundaries, and reserve hero-asset envelopes and accessible temporary question pockets. This proposal requires separate instructor authorization. [Phase 11 packages](../Plan.md#proposed-phase-11--continuous-handscroll-world-and-multi-level-walking-surfaces)
