# Gate 12C.5B · Full-world performance and resource optimization

2026-12-17 Asia/Taipei · **Instructor accepted 20/20** · [本機啟動與驗收](phase-12c5b-instructor-review.md) · [Matched measurements](phase-12c5b-performance.md) · [Implementation and risk](phase-12c5b-resource-optimization.md)

On 2026-12-17 (Asia/Taipei) the instructor accepted [Gate 12C.5B](phase-12c5b-instructor-review.md) **20/20** and adopted the optimizations. Perceived smoothness was similar to PR #27. Art, Fixed LOD0, Water B, long walks, painting switches and the in-house wide six-region diagram were normal. [PR #28](https://github.com/chingchechung/into-the-paintings/pull/28) merged at `c22ffefde6d73bbdc4f6a6cd82cc4c47f5f66d4d`.

## Baseline

The instructor confirmed [5A](phase-12c5a-instructor-review.md) **20/20**, including the three edits and all seven transitions. [PR #27](https://github.com/chingchechung/into-the-paintings/pull/27) merged into main at `cfb29e4d56479130089b6b7d5ebff948327cfd57`. Branch `feature/phase-12c5b-full-world-performance-optimization` starts at that commit. Runtime, audit and tests are at `3f9dc7fc9f680418d026609455adda8ca8301a09`. See D105–D106 in the [decision log](decision-log.md).

Use the in-house wide six-region diagram for general development, performance work, instructor review and packaging. Its cursor, size, placement, toggle, and Original Painting View remain unchanged. Keep the image version and complete gallery in the private local research tree. Neither is an input to 5B.

## Changes

1. Added conservative, independent main and mirror camera checks to rigid cell batches. The mirror also checks whether either body of water could read the projected sample. The guard includes ripples, texture filtering and numerical margin. No reflection settings changed.
2. Shared matching fixed building source streams with their joined vertex arrays. Stopped scheduling after all 56 LOD0 placements succeed. Existing proxy failures, explicit policy changes and lease disposal remain supported.
3. Kept all population poses and limited matrix updates to active instances. Avoided rewriting identical tints, intermediate packing buffers and repeated boat and banner poses at frozen times.

No change to 22 reconstructions, the three 5A edits, 20 visibility cells, 840.344 m route and branches, supports, collision, 12 landmark policies, market B, C2 Refined, 123 dynamic / 52 semi-static / 525 static figures, L2, original full-resolution presets, education or Starry Night. The inspected runtime delta is confined to twelve Qingming JS modules. The other 309 files are byte-identical. No new assets, external dependency or change to browser QA.

## Verification archives

Both ordinary sites use the same diagram. Keep the original PR #27 archive and site intact. Paths relative to `.review-output/`.

| Item | PR #27 control | 5B candidate |
|---|---|---|
| Extracted root | `phase-12c5a/final/static/` | `phase-12c5b/final/static/` |
| Archive under the corresponding `final/` | `into-the-paintings-phase-12c5a-verification-web.zip` | `into-the-paintings-phase-12c5b-verification-web.zip` |
| Files / ZIP bytes | 321 / 20,182,418 | 321 / 20,184,799 |
| SHA-256 | `f529b42663b78b9b1891abd37b333da156f89868f72683226d052d659d0ca7da` | `f2df10f0fc472885f76b64e28a3afac8caa5052fb0887bb3ec44ccc8abc38211` |

`phase-12c5b/final/` includes `SHA256SUMS.txt` and `runtime-inventory.json`. The ZIP grew 2,381 bytes. Private research, local artwork, diagnostic logs, screenshots and real course data are excluded. Only the empty v1 assignment manifest is present.

## Executed checks

The final commands below exited 0 on Windows, Node 24.14.0, Python 3.14.3. The baseline test ran on the unchanged merge. Packaging requires the archived 5A control and an unused candidate output. It protects existing evidence. To review an already built version use the [server instructions](phase-12c5b-instructor-review.md).

```powershell
$env:PAINTINGS_BUILD_OUTPUT='.review-output/phase-12c5a/final/static'
npm.cmd test
node --test tests/phase-12c5b.test.mjs
python -X utf8 scripts/handscroll/package-overview.py --optimization
$env:PAINTINGS_BUILD_OUTPUT='.review-output/phase-12c5b/final/static'
npm.cmd test
npm.cmd run test:geography
node --test tests/phase-11a-geometry.test.mjs tests/phase-11b-world.test.mjs tests/phase-12a-bridge-asset.test.mjs tests/phase-12b-assets.test.mjs tests/phase-12c*.test.mjs
$out='.review-output/phase-12c5b'
node scripts/handscroll/geometry-audit.mjs .review-output/phase-12c5a/final/static | Set-Content -Encoding ascii "$out/before.json"
node scripts/handscroll/geometry-audit.mjs .review-output/phase-12c5b/final/static | Set-Content -Encoding ascii "$out/after.json"
```

| Check | Result and local evidence under `phase-12c5b/` |
|---|---|
| Unit tests | PR #27 195/195, 5B 201/201. No skips or removed tests. `baseline.log` and `unit.log` |
| Geometry and resource subset | 87/87, part of the above suite. `geometry-resource.log`. Includes route, collision, registry, fixed detail, animation, decoding and disposal tests. |
| [Six new tests](../tests/phase-12c5b.test.mjs) | 6/6, including 3,240 distorted sample cases, throw/restore, detach, split and rejoin, policy wake-up, slot compaction and a paused clock. First fixture attempt omitted the bounding sphere normally computed on stock admission. Added that initialization and reran unchanged assertions. |
| Geography | 4/4. `geo.log` |
| Build and ZIP | Two clean builds produced identical bytes. CRC, full inventory, SHA-256 of each extracted file, exact module allowlist and empty coursework checked. `package.log` |
| Local HTTP | Node `serveSite` and `fetch` on an ephemeral loopback port under `/review/gate/`. 321/321 files per site matched their inventory. JS, SVG and GLB MIME, both painting URLs, manifest and 404s for missing, private and out-of-mount paths checked. Servers closed. |
| [Offline replay](../scripts/handscroll/geometry-audit.mjs) | `before.json` and `after.json`. Fourteen views × two qualities, matching post-pass fingerprints in all 28 pairs and no increase in candidate mesh or triangle count per pass. 168 extra turn samples on 5B. All clipped boxes had a separating plane or a separating edge for both receiver rectangles. |
| Motion and walking | 1,680 population samples matched active matrices and colours. Per site, each quality walked forward at 3.8 m/s and returned at 5.7 m/s in simulated time. Each leg covered 840.343569 m. All four support/position hashes matched, 7,432 solver steps and 122 visibility checkpoints per site. Nine initial fixed cell commits, zero later rebuilds. |
| Resource lifetime | Both replays reached 56 placements. After stop, building map references and landmark texture entries returned to zero. Separate tests cover late completions and shared release. Both prior local incident reports retained their SHA-256 values. |

## Scope of developer verification

No new Chrome, Edge or browser automation runs. No lockout reproduction, policy change, profile change or QA redesign. The replay reads real local geometry using dimension-only PNG substitutes. It does not execute a WebGL renderer. Real draw counts, submitted triangles, CPU and GPU frame timings, interval tails, cold and warm startup, live memory, repeated browser switching, visual parity, Settings, Clean View, Fullscreen, practice and Starry Night interaction were not independently browser-tested by development in 5B. See the instructor decision above. A future automated run requires a separate proposal specifying purpose, method and launch count and explicit teacher approval. No automatic retries.

This gate closed with PR #28. The following [Phase 15](phase-15-regression-results.md) keeps its runtime unchanged.
