# Phase 12C.3A · Remaining Qingming architecture

2026-12-14 Asia/Taipei · `feature/phase-12c3a-remaining-architecture` · pending instructor review

## Delivery

[PR #18](https://github.com/chingchechung/into-the-paintings/pull/18) merged at `2926ed8c1bd02410a4a8b10badbf01a080b71b12`. Its 19/19 and 7/7 instructor approvals stand. The new gate is open. The [inventory](phase-12c3a-building-inventory.md) now covers 55 ordinary placements and one separate theater at Fixed LOD0, retaining the 34 earlier designs, six maps, packed far library and 12 independent major landmarks.

- [Rainbow Bridge architecture](phase-12c3a-rainbow-architecture.md) covers all 11 core shopfronts, two C2 formats, approaches, deck, water and the two retained backdrop roofs.
- [Secondary architecture](phase-12c3a-secondary-architecture.md) covers the far-bank long house, five side-street shops and four waterfront buildings. [Rural theater](phase-12c3a-rural-theater.md) covers the specialist.
- [Local comparison gallery](evidence/phase-12c3a/views/index.html) offers 59 pose-matched pairs, 27 sample views, 14 near-market and 14 city walking frames. Open the HTML from the local checkout. The gallery has no museum imagery. A Chrome check opened both resolutions, all region filters, the sample toggle and motion playback.
- [Production validation](phase-12c3a-production-validation.md) records export, placement, eligibility and fallback checks. [Headed measurements](phase-12c3a-performance-results.md) quantify the startup cost and the unresolved Low long frames. No movement-triggered architecture rebuild or ordinary model change occurred in the post-ready measurements.

## Automated verification

[Run ledger and comparisons](evidence/phase-12c3a/regression.json) · Chrome 159.0.8154.58 and Edge 159.0.4402.55 on Windows.

Baseline 148/148. First candidate unit run 148/150. The dock test expected a flat group and the new hash test looked for a build-only path. The mesh traversal now visits all descendants and the hash check uses the actual source path for the earlier building maps. Final unit tests 150/150, geography 4/4.

**18/18 distinct browser regression jobs passed after two canonical reruns.** Per browser, 11 entry/network cases, eight history scenarios, 16 painting restorations, 20 stress switches, four bridge traversals, landmark lifecycle, full-scroll smoke, Settings, Clean View, Fullscreen and 14 Starry Night visual pairs. The historical Starry Night harness builds a second isolated candidate. Other site jobs use the extraction. Four- and five-question synthetic workflows cover gating, unlock, failed loads, return and fresh sessions. No external submission, university deployment or production TLS testing took place.

The previous C2 test expected old and new shop surfaces to match. Its first attempt failed in both browsers. Keep the same mean RGB < 0.1 check on ordinary versus explicit production, and independently on the restored historical shells versus the historical control. The additional pass changes only the 22 new hosts to proxies with all prior hosts at LOD0. The actual production-to-history pixel count remains recorded and bounded below 5% for both formats. The restored shells differ by less than 0.001 mean RGB. Production versus explicit differs by at most 0.000027. The initial attempts and reruns remain in the ledger. Rerun command under PowerShell:

```powershell
.\scripts\architecture\ordinary-regression.ps1 -Remaining -Run regression-composition -Select 'canonical'
```

## Isolated verification site

[File inventory](evidence/phase-12c3a/runtime-inventory.json) · [Local startup and acceptance checklist](phase-12c3a-instructor-review.md)

`.review-output/phase-12c3a/verification/into-the-paintings-phase-12c3a-verification-web.zip`

- 289 entries, 64,788,752 extracted bytes, 20,091,630 ZIP bytes.
- SHA-256 `26c2e41b248a53f63c2dd7d046fdec4bb93dc7afbcaf957ff07b5fab6290fa2d`.
- Two identical builds, checked extraction and nested HTTP paths. Only `assignments/manifest.json` with schemaVersion 1 and empty units. No authoring files, artwork references, evidence or private files.
- Retained PR #18 verification ZIP, 18,611,559 bytes, SHA-256 `470ef6c5abacf69f777650207f69c28565d23fe809efdd12c76bbf95e67c43cd`.

## Limits and possible follow-up

Review remains desktop-only. Authored geometry follows the existing artistic layout and uncertain uses stay tentative. Natural occlusions remain visible from the deck and alleys. The measurements do not establish sustained 60 FPS. The owner could next scope 12C.3B to inventory existing small crossings, quays and boats, check cargo and shore clearance, then prioritize stalls, banners and loose market props. No work on those subjects, new actors, terrain, vegetation or learning anchors is included. No merge, release, tag or deployment.
