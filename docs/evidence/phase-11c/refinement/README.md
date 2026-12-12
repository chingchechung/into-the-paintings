# Gate 11C C2 Refined closeout evidence

The instructor passed all 12 checks on `0cd1cb6c5fa76212d82a32174eea4c319421106b` on 2026-12-12 (Asia/Taipei) and selected **C2 Refined — Lower Framing**. This retest uses the verified archive of that reviewed head and a fresh, isolated closeout build. [Instructor record](../../../phase-11c-instructor-review.md#教師驗收紀錄) · [Historical comparison](../README.md)

## Browser comparison

Chrome and Edge measured the eye at `[-22.6, 4.521078860522236, 23.4]` m on `near-bank`, with yaw −0.8032534085370009 rad, pitch −0.06841714989587996 rad and 50° vertical FOV. The selected target is `[0.2, 2.35, 1.4]` m. The fixed-time comparison used L2, Water B, 117 configured Medium Batched actors and 6 s on a 1920 × 1080 viewport at DPR 1, with the test context requesting reduced motion. The ordinary entry had neither the engineering panel nor `__skyReview` access.

In both browsers, the ordinary canvas and explicit C2 Refined selection matched pixel for pixel at both sizes. The comparison against the reviewed archive's manual C2 Refined selection differed in 41 of 1,250,000 pixels at 1250 × 1000 and 1 of 2,073,600 at 1920 × 1080, with mean RGB differences of 0.000334 and 0.000007 per channel. Holding the new camera pose and switching off its scenery and porter configuration changed 69,988 pixels at 1920 × 1080. Reset comparison restored an identical image. Six successive Original Painting View operations kept the measured 110 geometries, one texture, 197 draw calls and 275,810 triangles. The selected porter phase, two roof masses and four foliage groups stay in the same continuous scene as the player. [Exact settings and measurements](composition-and-timing.json)

| Newly captured Chrome runtime image | Condition |
| --- | --- |
| [Ordinary 1250 × 1000](screenshots/ordinary-1250x1000.jpg) | Fixed frame, Review Water B, 6 s |
| [Ordinary 1920 × 1080](screenshots/ordinary-1920x1080.jpg) | Full frame, Review Water B, 6 s |
| [Explicit review selection](screenshots/review-explicit-1920x1080.jpg) | Full frame, matched Review Water B, 6 s |
| [Ordinary walking](screenshots/ordinary-walking.jpg) | Held W from the selected start |
| [Ordinary motion](screenshots/ordinary-motion-enabled.jpg) | Environment motion enabled through Settings |
| [Ordinary Clean View](screenshots/ordinary-clean-view.jpg) | Clean view activated through the toolbar |
| [Ordinary Low](screenshots/ordinary-low-water-a.jpg) | Water A, zero reflection passes |

## Performance sanity check

Each headless browser recorded approximately five seconds of ordinary `requestAnimationFrame` callbacks and a separate five-second submission sample in the matching review scene at 1920 × 1080. The review renderer identified Intel UHD 770 through ANGLE Direct3D 11. These are short observations. Ordinary callbacks do not measure compositor presentation or GPU completion.

| Browser | Ordinary callback p50 / p95 / p99, ms | Review submission p50 / p95 / p99, ms | Review GPU p50, ms |
| --- | ---: | ---: | ---: |
| Chrome 159.0.8154.58 | 31.2 / 32.2 / 33.2 | 31.2 / 31.9 / 32.5 | 15.71 |
| Edge 159.0.4402.55 | 31.2 / 32.0 / 32.4 | 31.2 / 31.8 / 32.0 | 13.17 |

The existing frame scheduling retains its Low cap. The earlier 15-minute session's unresolved long gaps, including the 508 ms maximum submitted interval, remain recorded. The short samples do not establish sustained 60 FPS. [Prior pacing investigation](../../../phase-11c-frame-pacing-investigation.md) · [Prior long session](../../../phase-11c-long-session-performance.md)

## Regression

All 122 unit tests and four geography checks passed. The existing functional suites passed in Chrome and Edge on the extracted closeout ZIP. They verified 3.8 m/s and 5.7 m/s walking, restoration from all six regions, preserved progress on return, fresh attempts on painting and history navigation, Settings, Clean View and Fullscreen, synthetic v1/v2 assignments and Form gating, selected-world requests, and Water A fallback. Each browser completed 11 URL/resource cases, eight history scenarios, 16 actual painting restorations and 20 stress switches. The old Original C2 comparison mode also passed in Chrome with its historical pose set explicitly. Actual Form submission and university TLS were outside this local verification.

Each browser passed 14 matched Starry Night canvas views against the reviewed Phase 11C archive. Chrome matched every view exactly. Edge's largest difference beyond eight RGB levels was 332 pixels out of 2,073,600 (0.016%), below the existing 0.1% threshold. Starry Night source and asset bytes matched the archive. [Regression receipts](regression-results.json)

## Verification archive

The new local `into-the-paintings-phase-11c-refinement-verification-web.zip` is **4,938,702 bytes**, with 109 files and 10,993,023 uncompressed bytes. Two independent stages generated identical ZIPs. Its SHA-256 is `1b57ab2af4c36e574bcf288cd9fab98b46f9874447df16647c25597970b001ed`. The prior ZIP is unchanged and only `visual-prototype.js` differs among the archived runtime files. The single coursework entry is the empty bootstrap manifest, and all 36 archived asset/vendor files and 22 local artwork originals retained their hashes. [Archive audit](archive-audit.json)
