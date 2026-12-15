# Phase 12C.4C · R2a riverside reconstruction

**Gate 12C.4C accepted 18/18.** [PR #22](https://github.com/chingchechung/into-the-paintings/pull/22) merged at `434bd2423d533df505a62cba3d9702fa6e90e499` on 2026-12-15 (Asia/Taipei). The instructor accepted 12C.4B **18/18**. [PR #21](https://github.com/chingchechung/into-the-paintings/pull/21) merged on 2026-12-15 at 13:07:23 Asia/Taipei, head `fe2f744a6bd45a333b84c78fd0f62bb4c788c93c`. Branch `feature/phase-12c4c-r2a-regional-scene-reconstruction` starts at the updated main `ee83a910afbc833ced0a71c9c4989610deb69132`. Implementation and verification tools are in `0dee17c79891e3ae38d018c63e2c9ac7051e433a`. The handoff commit adds the original schematic and records the review evidence.

[教師快速啟動與驗收表](phase-12c4c-instructor-review.md) · [Artwork correspondence](phase-12c4c-artwork.md) · [Shared resources](phase-12c4c-assets.md) · [Measurements](phase-12c4c-performance.md) · [D91 and D92](decision-log.md)

## Walk the settlement

Follow the road from the theater toward the first awning. Across the lane a workbench faces the storage fronts. The cart at the spur faces a cluster of bound and open loads. Walk between the landing rails to see the line meet the crew. Turn back along the near bank and look over the log ends at the sheltered raft, then past it to the pullers. At the second near-bank mooring turn inland to the shops. The two last carriers lead into open road before the existing market.

![Settlement before and after](research/qingming-riverside/phase-12c4c-r2a-layout.svg)

The plan covers X −152 to −52. Both sides of the 26 m waterway, the 5 m settlement road at Z 24, the 3.9 m spur and 6 × 5 m deck remain in place. The main 840.344 m route, question positions and handscroll transform are unchanged. All additions fit existing space. There is no extension of the terrain or boat access.

**Building inventory.** The brief mentions nine buildings. The [catalog](../src/worlds/qingming-riverside/architecture-catalog.js) and [western reach](../src/worlds/qingming-riverside/handscroll-west.js) agree on eight R2a exteriors. The near bank has the storage wing, quay store, workshop, inn, dwelling and shop row. The far bank has a long house and outlying shops. The west dock is separate. The river shelter at X −158.1 belongs to R1. All of these are retained as registered. No speculative ninth building or change of classification was needed.

## Verification evidence

Tests recorded 2026-12-15 (Asia/Taipei). Local output root is `.review-output/phase-12c4c/`. The [checklist](phase-12c4c-instructor-review.md) covers player-height art review, remaining contact checks and subjective responsiveness.

| Area | Observed result |
| --- | --- |
| Logic | PR #21 baseline 159/159. Candidate 165/165. Six new tests cover inventory, registration, separation, support, fixed obstacles, the boat sweep, sharing, disposal and reflection eligibility. |
| Corrections | Early placement checks found eight overlaps. Moving the affected props and people cleared them. A separate pass 0.55 m off center needed the dock worker shifted 0.05 m. All three deck lines now work in both directions. An early camera on a support seam moved to Z 21.2 before the matched captures. |
| Walk and orientation | Chrome 159.0.8154.58 and Edge 159.0.4402.55 each checked the 245 forward and 168 reverse route samples, seven R1 and ten R2a stops, both overview sources, missing-image fallback, restoration, Settings, Clean View, Fullscreen, selection and teardown. The two quick starts each advanced on W. |
| Regional controls | Against PR #21 at C2, theater, farm, R3, R4, R5, respectively, Chrome changed 1/0/0/0/1 pixels and Edge 1/0/0/0/0. Control repeats varied by up to four pixels. Both browsers retained building policy and actor batches across 48 rapid yaw steps at the landing. These six samples bound the comparison. |
| Walking and timing | All six build/preset combinations completed the held W and Shift+W walks from R1 into R2b. The 56 fixed exteriors remained ready, with zero post-ready rebuilds. See the [cost report](phase-12c4c-performance.md) for the 06 and Low results. |
| Pictures | The 26 PR #21 and final Review cameras match. Main pairs use 1.66 m eye height and 62° walking FOV. The private gallery decoded 86 images and checked the 22 articles, R2a filter, jump control and unchanged markup for 01–04 and 08–22. An independent read checked all 186 local references and compared the 19 unchanged plates and their image bytes with 4B. |
| Broader regression | Both browsers passed 11 URL/network cases, 8 history scenarios, 16 restorations, 20 stress switches, 14 rendered pairs, lifecycle, four bridge crossings, bridge function and smoke. Root entry, reload and review controls passed in both. |

The first Chrome education job reported 90 pixels over the RGB difference threshold at 1920 × 1080 in the Starry Night comparison with the earlier architecture control. Edge passed. The test requires at most 12 such pixels and a maximum difference of 12. The ZIP comparison confirms unchanged Starry Night files. A separate rerun had 22 pixels over threshold and a maximum difference of 13. Both original failure logs remain available. No test threshold was changed.

**Paired check.** Running the same Chrome workflow sequentially against the 12B.2 control gave 6 pixels over threshold on PR #21 and 10 on this build (maxima 11 and 7). Both passed. Comparing this build directly with PR #21 produced 0 such pixels at 1250 × 1000 and 1 at 1920 × 1080 (maximum 7). The cause of the two outliers remains unisolated. All 18 distinct regression jobs have a passing record, including both canonical checks and the earlier isolated gallery. The original Chrome group returned 1, the Edge group returned 0, and the paired Chrome job returned 0. Synthetic four- and five-question exercises, retry, unlock conditions, progress on return, new sessions after switching, external link interception and experimental renderer checks passed.

## Packaging and evidence paths

- `final/into-the-paintings-phase-12c4c-verification-web.zip` is **20,125,974 bytes**, 303 files, 64,865,524 unpacked bytes. SHA-256 `c3874dd74dbc958fe4ea2538cc38b927834fcf880dc35eb144ccd87c75fa6cd8`. Two isolated builds yielded identical archives. CRC, every extracted byte and the inventory were checked. Build-normalized text matches local source after line-ending normalization.
- `final/SHA256SUMS.txt` and `final/runtime-inventory.json` accompany the ZIP. Relative to PR #21 only four added and seven changed Qingming modules differ. No deleted paths. The only assignment is `assignments/manifest.json` with schemaVersion 1 and empty units. All previous archives remain separate. No external imagery, real coursework or local gallery is in this verification site.
- `gallery/index.html` holds the private atlas. `control/` and `candidate/` contain paired player views. `local-review/` includes the private preview. `final/static/` uses the original diagram. `timing-pr20/`, `timing-pr21/`, `timing-candidate/` and `base20/` contain the additional JSON samples. The earlier `timing-r2a/` was a pilot. Six supplemental poses were added after the #20 sample.
- Local logs include `baseline.log`, `unit.log`, `final/regression-*/status.jsonl`, `overview-*/summary.json` and `parity-*/summary.json`. The earlier architecture control is required for the broad suite. The local comparison needs the original collection and retained 4A/4B extractions, inventories, gallery and images. The ordinary build has no such dependency.

## Reproduction

Run from the repository root with pinned dependencies. Use an empty 4C output directory in a fresh checkout with the retained controls. Keep existing evidence. Baseline tests ran at the merge before implementation with the build output pointing to the 4B extraction. The commands below describe the final checks. Run the three timing sessions separately. Browser regression is outside the timing windows.

```powershell
$base = '.review-output/phase-12c4c'
$a = '.review-output/phase-12c4a/final/static'
$b = '.review-output/phase-12c4b/final/static'
python -X utf8 scripts/handscroll/package-overview.py --riverside
python -X utf8 scripts/handscroll/local-artwork.py --riverside
$env:PAINTINGS_BUILD_OUTPUT = "$base/final/static"
node --test tests/phase-12c4c.test.mjs
npm.cmd test
node tests/phase-12c4b-browser.mjs --riverside timing-pr21 $b perf
node tests/phase-12c4b-browser.mjs --riverside timing-pr20 $a perf
node tests/phase-12c4b-browser.mjs --riverside timing-candidate "$base/final/static" perf
node tests/phase-12c4b-browser.mjs --riverside base20 $a
node tests/phase-12c4b-browser.mjs --riverside control $b
node tests/phase-12c4b-browser.mjs --riverside candidate
node scripts/handscroll/riverside-plan.mjs
node scripts/handscroll/riverside-gallery.mjs
node scripts/handscroll/rural-walk.mjs river chrome --check
node scripts/handscroll/rural-walk.mjs dock msedge --check
foreach ($browser in 'chrome','msedge') {
    node tests/phase-12c4a-browser.mjs $browser overview --riverside
    node tests/phase-12c4b-parity.mjs $browser parity --riverside
}
.\scripts\architecture\ordinary-regression.ps1 -Riverside -Run regression-chrome -Select 'chrome|entry'
.\scripts\architecture\ordinary-regression.ps1 -Riverside -Run regression-msedge -Select 'msedge'
.\scripts\architecture\ordinary-regression.ps1 -Riverside -Run regression-education -Select '^education-chrome$'
node tests/phase-6-review.mjs --root $b --output "$base/edu-control" --painting-baseline .review-output/phase-12b/production/verification/static --browser chrome
.\scripts\architecture\ordinary-regression.ps1 -Riverside -Run regression-paired -Select '^education-chrome$'
node tests/phase-6-review.mjs --root "$base/final/static" --output "$base/edu-direct" --painting-baseline $b --browser chrome
```

The verification covers local HTTP, file URLs and synthetic learning data. No live Google Form submission, campus deployment or TLS audit. No acceptance is inferred. Stop here for Gate 12C.4C.
