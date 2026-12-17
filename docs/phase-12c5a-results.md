# Gate 12C.5A · Full World Visual Integration

**Instructor accepted 20/20** · [本機啟動及驗收表](phase-12c5a-instructor-review.md) · [Matrix](phase-12c5a-matrix.md) · [Transitions and before/after](phase-12c5a-integration.md) · [Future candidates](phase-12c5b-optimization-candidates.md)

[PR #27](https://github.com/chingchechung/into-the-paintings/pull/27) merged at `cfb29e4d56479130089b6b7d5ebff948327cfd57`. The instructor accepted all 22 plates, three edits and seven transitions. Use the existing wide six-region diagram for development, performance tests, instructor review and official packaging. Keep its size, position, locator, visibility controls and Original Painting View unchanged. The image strip and illustrated atlas below remain private local research.

2026-12-17 Asia/Taipei. [PR #26](https://github.com/chingchechung/into-the-paintings/pull/26) merged at `9127b8ffcc134cb4f2e8f4605efc4c4f42bb177a`. The instructor reported 20/20 on 4G. All 22 plates have regional acceptance. Branch `feature/phase-12c5a-full-world-visual-integration` starts at that merge. Runtime, package and tests at `14de0316f8c6f935933c54fbd994610e973b2941`. See decisions D103–D104.

## Evidence and scope

Read the local 4G atlas, all 22 source details, historical player views and the seven approaches. The [gallery builder](../scripts/handscroll/world-gallery.py) joins the matrix to the existing local files. Its 112 figures comprise 22 source details, 84 archived world views and six [offline drawings](../scripts/handscroll/verge-studies.mjs). The 84 include the earlier bare small bridge to show the deck, and C2 as the fixed view. Most are walking perspectives. Two existing clips illustrate the cavalry and deer. The earlier 4E views predate moving cavalry. The 4G riders view and 4E follow-up clip show the accepted revision.

No P0 omission was identified. Three P1 changes use five runtime files in `src/worlds/qingming-riverside/`. All 316 other files in the archive match the 4G inventory byte for byte.

| Implementation | New geometry | Preserved |
|---|---|---|
| `rural-scene.js` | 3 field beds, +1,560 vertices / 1,780 triangles | R1 herd, field hand, ridges and paths |
| `village-craft.js` and `riverside-scene.js` | Shared clump recipe and 6 planted groups in the storage batch, +1,696 / 2,804 | Willow trunks, cargo and loading access |
| `city-street.js` | 4 planted groups and 12 low stones, +1,299 / 2,226 | People, stalls, picture hall and camels |
| `handscroll-terrain.js` | 2 tapered road pieces, +4 / 4 and one shared vertex-colour material | Same mesh count, bank, station mapping, supports and collision data |

The paired local constructor comparison for the west reach, city scenes and R4 waterfront went from 746,182 to 752,992 triangles and 12,652,990 to 12,834,448 bytes. It retained 268 batches, 171 geometries, 171 instanced meshes and 450 instance slots. This subtotal excludes the terrain, palace extension and other world systems. Including the road edit, the geometry delta is **6,814 triangles**. No new textures, downloads, characters or per-frame callbacks. No change to the regional rosters totaling 123 dynamic, 52 semi-static and 525 static people. Submitted draws, time, visibility and resource consumption in a live frame remain unmeasured for this gate.

## Local delivery

Paths below are under ignored `.review-output/phase-12c5a/`. Retain the sibling `phase-12c4g/` tree and `phase-12c4e/cavalry/film/` for gallery links. No private input is needed by the ordinary build.

| Path | Contents |
|---|---|
| `gallery/index.html` | Full World Visual Review Gallery. Plate links return to the original atlas. Open directly as a file. |
| `gallery/{01,05,14}-{before,after}.png` | Same-scale local geometry from both extractions, 1280 × 720. No new browser images. |
| `final/static/` | Reopened ZIP, 321 files, 64,995,399 bytes uncompressed. Six-region diagram, blank v1 assignment manifest. |
| `final/into-the-paintings-phase-12c5a-verification-web.zip` | 20,182,418 bytes, +1,752 vs 4G. SHA-256 `f529b42663b78b9b1891abd37b333da156f89868f72683226d052d659d0ca7da`. See `final/SHA256SUMS.txt` and `final/runtime-inventory.json`. |
| `local-review/` | Private copy of the extracted site. Only the previous local `handscroll-image.js` and `local-scroll.jpg` differ from the ordinary site. Keep this copy and gallery off public hosts and out of Git. |
| `pilot/` | Superseded first pass before the two road blends, retained separately. Use `final/` for review. |

## Verification record

All final commands below exited 0. Use the project root and the retained 4G extraction. Packaging expects the original verification archive with SHA-256 `e5ee466af58b4c76c3742c2eb669bec58883fc93a4b6986cc58b0e52795027d5` and refuses an existing output directory. The gallery additionally requires the private atlas files, Node dependencies, Python and FFmpeg. These are build records. The [teacher guide](phase-12c5a-instructor-review.md) only needs the server command.

```powershell
$env:PAINTINGS_BUILD_OUTPUT='.review-output/phase-12c4g/final/static'
npm.cmd test
node --test tests/phase-12c5a.test.mjs
python -X utf8 scripts/handscroll/package-overview.py --integration
$env:PAINTINGS_BUILD_OUTPUT='.review-output/phase-12c5a/final/static'
npm.cmd test
npm.cmd run test:geography
node scripts/handscroll/verge-studies.mjs
python -X utf8 scripts/handscroll/world-gallery.py
```

| Check | Observed result |
|---|---|
| Unit baseline, pilot, final | 192/192 on PR #26, 194/194 before road blending, 195/195 final. Zero skipped in final. See `baseline.log`, `pilot/unit.log` and `unit.log`. |
| [New geometry and movement tests](../tests/phase-12c5a.test.mjs) | 3/3 focused tests. Checked the two joins, all 4,555 additional decoration vertices against bank support and clearance and 18 directional movements at centre and ±1.5 m. Solver checks use regional geometry, without a browser. |
| Existing coverage | Includes C2 departure, market layouts, question access, earlier routes, palace branches, deer and cavalry, selection, learning logic and resource lifetime. Geography 4/4 in `geo.log`. |
| Package and assets | Two isolated builds and archives identical. ZIP CRC, every extracted SHA-256, allowlist, empty manifest, absent local panorama and exactly five changed modules checked. See `package.log`. |
| Offline comparison | Original attributes and rebased indices in all three extended batches match. Serialized regional footprints match. Inspected the six drawings alongside the historical evidence. |
| Local HTTP | In-memory Node check with `serveSite` on a temporary loopback port under `/review/scroll/`. Fetched and compared all 321 ordinary and 322 research files, checked JS MIME, root and query entry, missing-file and gallery isolation 404s. Servers closed. No page JavaScript executed. |
| Gallery | Generator checked 22 rows, file targets and internal anchors. Both local lockout reports retain their original SHA-256 digests. |

During staging a footprint probe found two field corners too near the existing people or animals. The beds were moved inwards before packaging. The first offline drawings showed a width and colour step at two joins. The final version feathers those ends only. The local scripts used for the final studies and packaging do not start a browser.

**Not run by development during 5A** — browser automation, browser rendering of the gallery or new scenes, Chrome or Edge regression, real-time performance sampling, interactive teaching or form submission and account-lockout reproduction. No change to QA architecture, OS policies or personal profiles. Historical evidence is labelled separately. Any new automated browser work requires an instructor-approved purpose, method and launch count first. The subsequent instructor decision is recorded above.
