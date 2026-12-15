# Phase 12C.4B · Regional reconstruction of the R1 opening

**Gate accepted 18/18** on 2026-12-15 (Asia/Taipei). [PR #21](https://github.com/chingchechung/into-the-paintings/pull/21) merged at `ee83a910afbc833ced0a71c9c4989610deb69132`. The instructor accepted 12C.4A 14/14. GitHub confirmed [PR #20](https://github.com/chingchechung/into-the-paintings/pull/20) merged at 09:22:15 on 2026-12-15 (Asia/Taipei), head `76cd23f8eb931954cc426aae8e6df47a7ecfb85c`. The branch `feature/phase-12c4b-r1-regional-scene-reconstruction` starts at updated main `5b7eb875dcd3e1762a2421eaa947cb5fdefa0beb`. Implementation, verification tools and tests are in `23d087d66b3facf98d2ef4cc1f3abfc8c897a221`. The accompanying handoff commit contains documentation and the generated original plan.

[繁體中文啟動指令與驗收表](phase-12c4b-instructor-review.md) · [Painting correspondence](phase-12c4b-artwork.md) · [Shared assets](phase-12c4b-assets.md) · [Measured costs](phase-12c4b-performance.md) · [Decisions D89–D90](decision-log.md)

## Walking sequence and space

Look across the cattle toward the fence and shed. Near the crossing a small group looks above the trees, while a seated carrier faces the river road. The red chair, musicians and a standard mark the turn toward the farmhouse. From the lane, turn through the open fence or follow the theater loop past a straw shade. Low seats preserve sight of the two costumed figures. Walk through the gap, turn sideways to see the wings, then return along the loop to the riverside road.

![Near-bank plans before and after](research/qingming-riverside/phase-12c4b-r1-layout.svg)

The [700 m² option](phase-12c4a-spatial-expansion-options.md) lies beyond Z 51, behind the stage. It would need more support and would put viewers on the wrong side for this composition. Instead, 26 spectators fit on the existing forecourt. The closest centerlines to the aisle are 1.30 m either side of X −168. The front seats near Z 38.4, standing rows near 37.25 and 36.1, two pairs on the wings and vendors farther out keep Z 34 clear. The actors face the opening at positive Z. Performers face back toward the audience. The accepted stage stays at (−168,43.6). The added entrance path uses existing ground. The playable footprint grew by **0 m²**.

The [ledger](../src/worlds/qingming-riverside/rural-layout.js) drives placement, collision and plan generation. New modules `rural-scene.js` and `village-{craft,actors,props}.js` integrate through `handscroll-west.js` and `visual-prototype.js`. The latter includes the low-rate updates in the actor timer and releases their resources. The build allowlist contains five extra modules. No changes to existing GLBs, images, LOD selection, 12 landmark policies, dynamic tracks, 840.344 m main route, 36 supports, 41 seams, 20 cells, UI, learning or Starry Night.

## Evidence

All results below are automated or engineering observations on 2026-12-15 (Asia/Taipei). They do not establish manual approval or verify a real Form submission.

| Check | Result |
| --- | --- |
| Baseline then candidate unit suites | 155/155 then 159/159. New tests cover separation, static and animated transforms, collision, support, both loops, central aisle, Q02 and yard in both directions. |
| Front audience | At the historical position, 0 → 18 spectators. At walking FOV and (−168,30.2), 0 → 26 plus four performers in both presets. All 30 cover at least 16 pixels. |
| Entry, learning and selection | The 18 regression jobs exited 0. Chrome 159.0.8154.58 and Edge 159.0.4402.55 both passed education, multi-world, visual, lifecycle, traversal, bridge, smoke and canonical checks. Chrome also ran entry and the isolated earlier gallery. Each browser exercised 11 URL/network cases, 8 history scenarios, 16 restorations, 20 stress switches and 4 bridge crossings. Synthetic quiz, gating, preservation on return and fresh sessions on switching were exercised. |
| Locator and controls | Both browsers passed normal entry, Settings, Clean View, Fullscreen, resize, artwork, missing-file fallback and review. Canvas SHA-256 matched with the locator on and off. Main route 245 outbound + 168 return samples per browser, plus seven R1 positions. All 56 placements held LOD0, no post-ready rebuild. Both quick launches accepted real movement in automated headless checks. |
| Non-R1 controls | Against PR #20 at 1920 × 1080, changed PNG pixels for C2, R2a, R3, R4 and R5 were 1/0/0/0/4 in Chrome and 0/0/0/0/4 in Edge. Maximum mean RGB difference 0.00001158. Control repeats also varied by up to four pixels. No attributable composition change observed at these views. 48 rapid yaw steps per browser retained the R1 batch count, roster and building policy. This does not certify every view. |
| Private atlas | 22 articles and 59 decoded images. The 05–22 article segment was checked for exact equality. 01–04 compare matched 1.66 m, 62° views with private high-resolution crops. Eight more views cover both road directions, rest stop, farmhouse, approach, side, aisle and departure. |
| Packaging | Independent builds produced identical ZIPs. All 299 extracted files matched the inventory. Only the five modules and two integration files differ. The bootstrap manifest is the sole assignment file with schemaVersion 1 and empty units. No supplied artwork, private screenshots or coursework in Git or the ZIP. |

Local results are under `.review-output/phase-12c4b/`. Open `gallery/index.html`, `r1/04.jpg` and `pr20/04.jpg`. The `local-review/` site adds the approved 4096 px private preview. The ZIP extraction uses the original diagram. Use `final/regression-{chrome,edge}/status.jsonl`, `overview-{chrome,msedge}/summary.json`, `parity-{chrome,msedge}/summary.json`, `unit.log` and the performance report for evidence.

- `final/into-the-paintings-phase-12c4b-verification-web.zip` · 20,112,963 bytes · SHA-256 `c6576c0d83a92b628ed9b1e3db6cba86c4e91f5272a51cc2e5c90b288b360784`
- `final/runtime-inventory.json` · 64,835,821 uncompressed bytes · `final/SHA256SUMS.txt`
- Preserved PR #20 control · SHA-256 `45ccde712c5be54459a691158e4812773257eaa136dec2e38ac50c8c3e60db37`

## Reproduction and corrections

Run from the repository root with the existing pinned dependencies, Chrome, Edge, Python and Node. Use a fresh output location for a repeat. The local archive comparison needs the retained 4A inventory and extraction. The private procedures also require the owner's local originals, 4A artwork folder and 4A atlas. Ordinary `npm.cmd run build` in a clean checkout has no such dependency. Do not clear existing review outputs to repeat a run.

```powershell
$base = '.review-output/phase-12c4b'
$control = '.review-output/phase-12c4a/final/static'
$env:PAINTINGS_BUILD_OUTPUT = $control
# Baseline only, before introducing the R1 modules
npm.cmd test
# With R1 implementation
python -X utf8 scripts/handscroll/package-overview.py --rural
python -X utf8 scripts/handscroll/local-artwork.py --rural
$env:PAINTINGS_BUILD_OUTPUT = "$base/final/static"
npm.cmd test
node tests/phase-12c4b-browser.mjs timing-pr20 $control perf
node tests/phase-12c4b-browser.mjs timing-r1 "$base/final/static" perf
node tests/phase-12c4b-browser.mjs pr20 $control views
node tests/phase-12c4b-browser.mjs r1
node tests/phase-12c4b-browser.mjs front-pr20 $control front
node tests/phase-12c4b-browser.mjs front-r1 "$base/final/static" front
node scripts/handscroll/rural-plan.mjs
node scripts/handscroll/rural-gallery.mjs
node scripts/handscroll/rural-walk.mjs stage chrome --check
node scripts/handscroll/rural-walk.mjs lane msedge --check
node tests/phase-12c4b-parity.mjs chrome
node tests/phase-12c4b-parity.mjs msedge
node tests/phase-12c4a-browser.mjs chrome overview --rural
node tests/phase-12c4a-browser.mjs msedge overview --rural
.\scripts\architecture\ordinary-regression.ps1 -Rural -Run regression-chrome -Select 'chrome|entry'
.\scripts\architecture\ordinary-regression.ps1 -Rural -Run regression-edge -Select 'msedge'
```

These final commands exited 0. Earlier pilot images exposed a hard shadow edge and a pose on the ambiguous Z 34 seam. Contact shading now uses vertex alpha and direct placement uses Z 33.9. Real walking still crosses 34. The first preview also revealed an incorrect server shutdown call, corrected in the harness. The initial packaging check caught CRLF-only differences in the existing diagram. The script now restores recorded SVG line endings and checks its original hash. The source image remained untouched. The original camera note for `village-lane` in the preserved 4A mapping describes the historical gap. The new atlas and ledger supersede that observation.

The old proposals for other regions remain outside scope. No R2a development, merge, deployment or release.
