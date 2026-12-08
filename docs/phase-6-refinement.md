# Phase 6 refinement

The instructor passed thirteen of fifteen synthetic-demo checks at `4297c5aa083a9dd6e873bfa072e5faa58467b06d` and requested removal of the standalone Video-only Mode, ground magic circles and a farther Q01. Independent review also found a delayed replacement race. This work continues on `feature/phase-6-education` in draft PR #7. The original captures and baseline report remain available. [Instructor decision](decision-log.md) · [Original evidence](evidence/phase-6/) · [Draft PR #7](https://github.com/chingchechung/into-the-paintings/pull/7)

## Accepted synthetic-demo checks

1. Marker visibility after leaving Original Painting View.
2. Overall question locations, routes and walking distances.
3. No Q05 for four-question assignments.
4. X key and clickable nearby prompt.
5. Question dialog appearance, English UI and text rendering.
6. Assignment v1 and v2 single-selection behavior.
7. Wrong-answer retry, passed markers and explanation review.
8. Four- and five-question completion.
9. Movement suspension and restoration around the modal.
10. Progress preserved when returning to Original Painting View.
11. Assignment replacement and cancellation in the reviewed manual workflow.
12. Pure Art Mode.
13. Review/Low quality, fullscreen, Clean View and Chrome/Edge interaction.

## Circles, clearance and Q01

The compass candidate uses nested diamonds and two rings. The selected rosette uses three rings, abstract diamond marks and six petals around a small hexagon. In the matched render, the petals read as a single shape along the sloped viewing angle and fit the curves of the sky. Both candidates use the same original Canvas linework, material and terrain geometry. The default effect has a 1.57 m outer-ring centreline diameter and a roughly 1.7 m halo. The support grid is 1.86 m across. The arrow and label blend from 68% close up to full size at 3.4 m, keeping the downward tip above the same anchor. [Compass render](evidence/phase-6-refinement/candidate-compass.jpg) · [Rosette render](evidence/phase-6-refinement/candidate-rosette.jpg) · [Provenance](phase-6-component-provenance.md)

The circle uses 128 terrain-following triangles, a 12 mm depth offset and the approved roads' 40 mm surface offset where applicable. The full square footprint of each site lies on its respective surface. Q01 sits on gravel, Q03 and Q05 on the village road, and Q02 and Q04 on grass. Dense checks of the sampled faces found 11.93–12.35 mm of clearance above the corresponding ground surface. The circle uses a depth-tested additive material with depth writes disabled. A matched 192 × 192 region stayed identical behind the church when education graphics were toggled. The visible side provided a positive check. The effect uses no colliders, lights, sound, bloom or added render pass. [Church occlusion](evidence/phase-6-refinement/q04-occluded-by-church.jpg) · [Terrain checks](../tests/question-markers.test.mjs)

Q01 is at **X 3.607, Y 11.395, Z 72.799 m** using the terrain anchor convention. It follows the existing centreline **10.00 m** in plan from the canonical start, or **10.08 m** along the sampled slope. The route takes about 2.63 s at 3.8 m/s or 1.75 s with Shift at 5.7 m/s. The closest plant envelope is 2.98 m from the centre. The 1.35 m education reserve covers the circle mesh inside the existing clear road corridor. Graphics appear on deliberate movement, and the 2.65 m interaction prompt waits for the normal camera transition to finish. Q02–Q05 retain their accepted anchors. [Top-down plan and route](phase-6-marker-layout.md)

The shared environmental clock drives slow, smooth opacity changes and staggers four small sparkle accents per circle in Review. Low uses two accents and retains the complete motif. Environment Motion pauses the current circle phase. Reduced motion holds the circle at a visible static phase. Pending and passed state use the same session snapshot as the gold and green arrows, and the passed label retains its check. Stationary Painting View, Clean View, Pure art and the empty attempt hide all education graphics. Returning to walking restores the current states. [Fixed animation frames](evidence/phase-6-refinement/q01-motion-0-0.jpg) · [1.7 s](evidence/phase-6-refinement/q01-motion-1-7.jpg) · [3.4 s](evidence/phase-6-refinement/q01-motion-3-4.jpg)

## Assignment replacement

Chrome reproduced the baseline defect with an active S01, Q01 passed and a held S02 request. Pressing X opened S01. When S02 became active, the dialog stayed open with S01's title and URLs while the session's question ID was already null. [Baseline reproduction](evidence/phase-6-refinement/baseline-replacement-race.json)

The practice loader now guards opening and submission while a replacement is pending. The nearby prompt hides and the player can walk. Failure or cancellation restores marker interaction with the prior progress and Form access. The new attempt commits only after validation and then clears prior dialog and Form links and recomputes eligibility. Submit verifies the displayed assignment identity and question ID. The manifest refresh remains separate from a unit replacement and allows the active question to be opened and reviewed.

Chrome and Edge exercised partial and completed S01 attempts, X and a forced click during held S02 requests, real keyboard movement, a late cancelled response, invalid S02 content, switching to Pure art during loading, manifest refresh, and a valid S02 that binds new content without stale links or a navigation lock. The selector and its application state now contain World practice and Pure art exploration. The question and explanation URL fields, answer rules and Form gate retain the same contract. [Chrome race log](evidence/phase-6-refinement/refinement-chrome.json) · [Edge race log](evidence/phase-6-refinement/refinement-msedge.json)

## Rendered evidence

| View | Captures |
| --- | --- |
| Design and Q01 approach | [Compass](evidence/phase-6-refinement/candidate-compass.jpg) · [Rosette](evidence/phase-6-refinement/candidate-rosette.jpg) · [Starting hillside](evidence/phase-6-refinement/q01-from-start.jpg) · [Approach](evidence/phase-6-refinement/q01-approach.jpg) · [Close road alignment](evidence/phase-6-refinement/q01-road-alignment.jpg) |
| Question completion | [Golden pending](evidence/phase-6-refinement/q01-gold-pending.jpg) · [Green and checked](evidence/phase-6-refinement/q01-green-passed.jpg) |
| Other locations | [Q02 sloped grass](evidence/phase-6-refinement/q02-site.jpg) · [Q03 village entrance](evidence/phase-6-refinement/q03-site.jpg) · [Q04 church](evidence/phase-6-refinement/q04-site.jpg) · [Q05 second transverse street](evidence/phase-6-refinement/q05-in-five-question.jpg) |
| Attempts and view modes | [Four questions at Q05](evidence/phase-6-refinement/q05-in-four-question.jpg) · [Five questions at the same camera](evidence/phase-6-refinement/q05-in-five-question.jpg) · [Pure art](evidence/phase-6-refinement/q01-pure-art.jpg) · [Original Painting View](evidence/phase-6-refinement/original-painting.jpg) · [Two learning modes](evidence/phase-6-refinement/learning-modes.jpg) |
| Quality and rendering backends | [Review](evidence/phase-6-refinement/q01-review.jpg) · [Low](evidence/phase-6-refinement/q01-low.jpg) · [Native WebGPU](evidence/phase-6-refinement/q01-webgpu.jpg) · [WebGL 2 TSL](evidence/phase-6-refinement/q01-tsl-webgl.jpg) |
| Pending replacement | [S01 progress, S02 loading](evidence/phase-6-refinement/pending-replacement.jpg) · [Baseline race](evidence/phase-6-refinement/baseline-replacement-race.json) · [Chrome fixed workflow](evidence/phase-6-refinement/refinement-chrome.json) · [Edge fixed workflow](evidence/phase-6-refinement/refinement-msedge.json) |

## Regression and preserved world

The final build, 82 unit checks and four geography checks exited successfully. All six existing browser regression suites and the dedicated refinement suite passed in both Chrome 158.0.8127.108 and Edge 158.0.4370.61. The suite names and commands appear below.

The stationary Painting View comparison used an active five-question demo and fixed environment and sky time. Both baselines used the same camera, lens, aspect ratio and canvas dimensions. Chrome matched pixel-for-pixel against both the original Phase 6 revision and the accepted Gate 5 merge at 1250 × 1000 and 1920 × 1080. Edge matched Gate 5 at both sizes. Against the original Phase 6 revision, Edge showed seven differing pixels at 1250 × 1000 and eight at 1920 × 1080, with maximum 8-bit channel differences of ten and six, respectively. [Chrome comparisons](evidence/phase-6-refinement/functional-chrome.json) · [Edge comparisons](evidence/phase-6-refinement/functional-msedge.json)

The 27 runtime asset SHA-256 values match the frozen Gate 5 build. Source comparisons confirm that the accepted architecture, cypress, ground textures, Hybrid C panorama, terrain, gravel and stone road geometry, camera configuration, L2 lighting and ambience match the accepted world. The prior Phase 6 navigation, assignment validators, transactional loader, practice session, demos, offline CLI and default manifest have no changes. The geographic tests verified the derived profile and the 11,200,000-byte IGN snapshot with SHA-256 `f328dd5657cd20fb4041887fcfc08c0bcc0e0afb35a547813a7c441077395be6`.

The Chrome and Edge tests use a nested HTTP mount and local synthetic assignments. They exercise the primary WebGL 2 render, native WebGPU and forced WebGL 2 TSL. Provider navigation semantics are tested with local loopback destinations. The previous Maze editor's synthetic exports validate directly, and all 92 pinned compatibility cases still match the independent and reference validators. The 22 accepted cases normalize identically.

Real exports, native teacher-editor UI, provider playback and Google Forms submission remain for private instructor validation. The performance runs cover short, stationary desktop sessions on one machine. Visual approval of the rosette, Q01 approach, close-range scaling and glow remains with the instructor. [Traditional Chinese retest](phase-6-instructor-review.md)

## Matched performance

The browser sample uses Windows 11 Education, Intel Core i7-12700, Intel UHD 770 and ANGLE Direct3D 11 driver `30.0.101.1002`. Each case uses headless WebGL 2 at 1600 × 960 CSS pixels and DPR 1, nested loopback HTTP with cache disabled, stationary Walking View near the relocated Q01, Hybrid C fixed at 8 s and environment time fixed at 1.7 s. Each run waits for assets, settles for 650 ms and samples 2.3 s. The values below show frame interval median, frame interval p95 and GPU timer median in milliseconds.

| Questions and quality | Full scene draws and triangles, before → after | Chrome, before → after | Edge, before → after |
| --- | --- | --- | --- |
| Four · Review | 146 / 219,315 → 147 / 219,859 | 18.30 / 19.90 / 8.96 → 18.80 / 20.10 / 8.60 | 18.80 / 20.20 / 8.70 → 19.20 / 20.30 / 9.30 |
| Four · Low | 144 / 183,384 → 145 / 183,912 | 37.70 / 41.00 / 8.74 → 36.60 / 40.50 / 8.93 | 36.40 / 40.60 / 8.68 → 37.60 / 41.20 / 8.90 |
| Five · Review | 146 / 219,369 → 147 / 220,049 | 18.80 / 20.00 / 10.36 → 18.60 / 19.60 / 9.74 | 19.00 / 20.20 / 10.99 → 19.10 / 20.30 / 9.35 |
| Five · Low | 144 / 183,438 → 145 / 184,098 | 37.80 / 41.40 / 8.24 → 37.60 / 40.60 / 9.02 | 37.10 / 40.20 / 8.80 → 37.90 / 41.50 / 9.03 |

The circles add one draw in all four cases. Four circles add 544 triangles and 16 sparkle quads in Review, or 528 triangles and eight quads in Low. Five circles add 680 triangles and 20 quads in Review, or 660 triangles and ten quads in Low. The original arrow and label geometry still contributes 216 or 270 triangles. The sole new atlas uses 131,072 bytes at its base RGBA8 level and an estimated 174,764 bytes with mipmaps. Hardware timer medians varied in both directions across short cases. No timer disjoint or context loss was recorded. The raw samples include p99, CPU submission and device details. [Chrome measurements](evidence/phase-6-refinement/performance-chrome.json) · [Edge measurements](evidence/phase-6-refinement/performance-msedge.json)

The static build grew from 84 files and 10,768,459 bytes to 85 files and 10,777,727 bytes, a net change of 9,268 bytes. The atlas is generated on the client. The default manifest is empty and the fixture assignments remain in the tests.

## Reproduce the review

Use Node.js 22 or later. Run the following from the repository root. The functional and measurement commands shown here use the recommended evidence output so the original Phase 6 files remain intact. The two baseline paths refer to frozen static builds of `4297c5a` and `ef5c6ec`, respectively.

```powershell
npm.cmd run build
npm.cmd test
npm.cmd run test:geography
python -B -X utf8 tools/validate_assignments.py assignments/manifest.json
node tests/browser-review.mjs --output .review-output/phase-6-refinement-regression/browser-review
node tests/architecture-review.mjs --output .review-output/phase-6-refinement-regression/architecture-review
node tests/environment-review.mjs --output .review-output/phase-6-refinement-regression/environment-review
node tests/phase-5.4-review.mjs --output .review-output/phase-6-refinement-regression/phase-5.4-review
node tests/phase-5-final-review.mjs --output .review-output/phase-6-refinement-regression/phase-5-final-review
node tests/phase-6-review.mjs --painting-baseline .review-output/phase-6-refinement-baseline-dist --painting-baseline .review-output/phase-6-baseline-dist --output docs/evidence/phase-6-refinement
node tests/phase-6-refinement.mjs --capture --output docs/evidence/phase-6-refinement
node tests/phase-6-refinement.mjs --reproduce --root .review-output/phase-6-refinement-baseline-dist --output docs/evidence/phase-6-refinement
node tests/phase-6-refinement.mjs --baseline-root .review-output/phase-6-refinement-baseline-dist --output docs/evidence/phase-6-refinement
node scripts/marker-layout.mjs
```

For manual retesting, run `npm.cmd ci` and `npm.cmd run dev`, then use the four- and five-question demos under **Digital Electronics**. [Local world](http://localhost:8080/) · [Instructor checklist](phase-6-instructor-review.md)

## Form access from every question

The instructor requested this follow-up on `1d5d39ebbd2644aba7ba745882a0b67c0c75b002`. The question dialog shows a compact completion row beneath the explanation at 4/4 or 5/5. The current dialog updates on the final correct answer, even when a lower-numbered question is finished last. Every active question shows the same link on review, and the assignment menu also keeps its link. Both use the validated assignment URL and the existing `session.snapshot().formEligible`. The dialog uses the displayed assignment and question identity to bind that snapshot, and clearing the dialog removes its URL and count. Both demos retain their local completion message in the menu. [Decision D38](decision-log.md) · [Learning workflow](phase-6-learning-workflow.md)

| Synthetic attempt | Before completion | Immediately after the last answer | Earlier question reviewed |
| --- | --- | --- | --- |
| Four questions, Q04 → Q03 → Q01 → Q02 | [3/4 at Q04](evidence/phase-6-dialog-form/incomplete-4-questions.jpg) | [4/4 at Q02](evidence/phase-6-dialog-form/complete-4-final-q02.jpg) | [4/4 at Q04](evidence/phase-6-dialog-form/complete-4-review-q04.jpg) |
| Five questions, Q05 → Q04 → Q03 → Q02 → Q01 | [4/5 at Q05](evidence/phase-6-dialog-form/incomplete-5-questions.jpg) | [5/5 at Q01](evidence/phase-6-dialog-form/complete-5-final-q01.jpg) | [5/5 at Q05](evidence/phase-6-dialog-form/complete-5-review-q05.jpg) |

Chrome and Edge checked every dialog at 3/4 and 4/5, immediate unlock, each dialog after completion, repeated correct answers, and both demos. The focused runs also checked completed-attempt cancellation, new-attempt link clearing and persistence across art mode, Painting View and quality changes. Unit tests exercised Q01, Q02 and Q03 as the final correct answer for both unit sizes. [Chrome dialog evidence](evidence/phase-6-dialog-form/dialog-forms-chrome.json) · [Edge dialog evidence](evidence/phase-6-dialog-form/dialog-forms-msedge.json)

The main Phase 6 browser workflow used Enter on the Form link to open a controlled loopback page in a new tab. Both browsers verified the link attributes, empty referrer, absent opener, unchanged dialog and pose, and restored movement on close. The headless run supplied the document-visibility change to exercise the existing ambience pause and resume. The matched Original Painting View checks compared the clean build of `1d5d39e`. Chrome matched both canvases exactly. Edge differed at four pixels in the 1250 × 1000 canvas and two pixels in the 1920 × 1080 canvas. The camera parameters matched in both browsers.

On 2026-12-08 (Asia/Taipei), the isolated build, all 83 unit tests, all four geography tests and all 92 pinned assignment contract cases passed. The CLI validated the empty public manifest.

```powershell
npm.cmd test
npm.cmd run test:geography
python -B -X utf8 tools/validate_assignments.py assignments/manifest.json
node tests/phase-6-refinement.mjs --root PATH_TO_CLEAN_DIST --forms-only --capture --output docs/evidence/phase-6-dialog-form
node tests/phase-6-refinement.mjs --root PATH_TO_CLEAN_DIST
node tests/phase-6-review.mjs --root PATH_TO_CLEAN_DIST --painting-baseline PATH_TO_REVIEWED_DIST
```

All seven browser suites exited successfully in both Chrome 158.0.8127.108 and Edge 158.0.4370.61. In addition to the two Phase 6 runners above, the five world runs used `tests/browser-review.mjs`, `tests/architecture-review.mjs`, `tests/environment-review.mjs`, `tests/phase-5.4-review.mjs` and `tests/phase-5-final-review.mjs`. The basic browser runner ran from the isolated copy. The other world runners used the isolated build through `--root`.

The work ran against an isolated static build because the workspace's existing `dist/assignments` contains additional files. The standard build guard detected them before writing, and the existing directory was left in place. SHA-256 comparison against a clean build of the reviewed commit found 82 of 85 runtime files identical. The three changes are the question markup, learning CSS and learning UI module. The new build includes only the empty manifest in its assignments directory. Actual teacher exports and provider submission remain for private instructor testing. [Instructor retest](phase-6-instructor-review.md#題目對話框表單)
