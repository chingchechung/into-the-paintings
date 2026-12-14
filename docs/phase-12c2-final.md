# Phase 12C.2 · Production Fixed LOD0

2026-12-14 (Asia/Taipei) · [PR #18](https://github.com/chingchechung/into-the-paintings/pull/18) · [Teacher acceptance](phase-12c2-instructor-review.md) · [Decision D85](decision-log.md)

The instructor passed **7/7** at `b4837572e62d06cc3139b259fff415bed602c92e`. Normal and Shift walking, rapid turns, stable window frames, lattice, beams and posts, Review Water B, Low Water A and initial loading all passed with no additional comments. The instructor selected Fixed LOD0 for production. The original **19/19** at `372362a43e9763827c6f3fbb0f018c2b5bf1bfdd` remains valid. The [comparison study](phase-12c2-fixed-lod-study.md) was not repeated.

## Local verification

The local ZIP, its checksums and its extracted `static` site are in `.review-output/phase-12c2/final/verification/`. If the server is stopped, run the following in PowerShell.

```powershell
Set-Location -LiteralPath 'C:\Codex_program\into-the-paintings'
node scripts/serve.mjs 8125 /paintings/ .review-output/phase-12c2/final/verification/static
```

Open [Qingming](http://localhost:8125/paintings/?painting=qingming-riverside) directly or use Painting Selection from [the normal Starry Night landing page](http://localhost:8125/paintings/). Walk across Rainbow Bridge, switch quality in Settings, continue through the city gate and return to Original Painting View. Only the [engineering page](http://localhost:8125/paintings/?painting=qingming-riverside&review=1) exposes **Settings → Building LOD Policy** and **Fixed LOD0 · 34/34 ready**. Choose Automatic there to enable individual overrides. Unknown policies fall back to LOD0.

## What shipped in this verification build

The manager defaults to LOD0 and the world forwards an override only for `review=1`. Both qualities use the same 34 existing models, six shared maps, bounded two-worker queue and fallback. The website still contains the other models for engineering comparisons. The normal entry requests no LOD1/2 models or far library. Its ordinary resources total 12,776,627 body bytes. The 12 major landmarks retain their independent policies. No changes to models, batching, instancing, culling, reflection eligibility, walking, scheduling, course content, or Starry Night.

**into-the-paintings-phase-12c2-final-verification-web.zip** · 18,611,559 bytes · 266 runtime files · 56,018,962 bytes extracted

SHA-256 `470ef6c5abacf69f777650207f69c28565d23fe809efdd12c76bbf95e67c43cd`

[Checksum](evidence/phase-12c2/final/SHA256SUMS.txt) · [File inventory](evidence/phase-12c2/final/runtime-inventory.json)

Two isolated builds produced identical ZIP bytes. The packaging check verified the file list, all entry digests and the extracted copies. Only `visual-prototype.js` and `modular-building-assets.js` differ from the accepted study inventory. All 144 GLBs, 25 PNGs and the far library match. The only coursework path is `assignments/manifest.json` with schema version 1 and no units. This is a local verification archive only.

## Production checks on the extracted ZIP

The Playwright probe used the plain `?painting=qingming-riverside` URL, actual mouse drags and Shift+W. A browser debugger condition observed state after render without editing application responses or enabling the review API. These are functional counts, unsuitable for performance measurement.

| Browser | Review B frames | Low A frames | LOD0 ready | Post-ready level changes | Post-ready assemblies |
|---|---:|---:|---:|---:|---:|
| [Chrome 159.0.8154.58](evidence/phase-12c2/final/production-chrome.json) | 395 | 776 | 34/34 | 0 | 0 |
| [Edge 159.0.4402.55](evidence/phase-12c2/final/production-msedge.json) | 374 | 777 | 34/34 | 0 | 0 |

Both browsers retained one model per building with no duplicates or proxies after readiness. Eight occupied cells assembled once. As the route crossed the bridge and gate into the commercial street, 17–26 ordinary placements lay in visible cells. The gate went from LOD2 through LOD1 to LOD0 and back to LOD2 on restore. Rainbow Bridge changed independently. A fresh Low visit ignored a non-review Automatic override. A simulated missing shop 189 file left exactly one fallback and 33 loaded models.

[Chrome controls](evidence/phase-12c2/final/controls-chrome.json) and [Edge controls](evidence/phase-12c2/final/controls-msedge.json) verified engineering comparisons, override reset, shared textures, Q03 retention on return and zero retained model counters after leaving. An early check saw only the first two models and six maps at network idle. The check now waits for all 40 resources before asserting the exact list. No application change was needed.

## Regression and limits

The baseline passed 147 unit tests. Final results were **148/148 unit, 4/4 geography and 18/18 distinct browser jobs** with one retry. [Commands, exit codes and comparison metrics](evidence/phase-12c2/final/regression.json) include both attempts. Chrome and Edge each passed the student workflows, 11 URL/network scenarios, eight history scenarios, 16 painting restorations, 20 stress switches, four bridge crossings, the complete scroll smoke check, C2 composition and 14 Starry Night comparisons. The visual harness builds a separate candidate from the same source, while the production probe uses the ZIP extraction.

The first concurrent Edge education run failed the 1250 × 1000 Starry Night comparison with 74 changed pixels, 73 above the two-unit tolerance. The isolated rerun with unchanged assertions produced zero changed pixels at both sizes. The first discrepancy remains unexplained. No real Google Form submission, school hosting or production TLS verification is claimed. The [historical Low frame gaps](phase-12c2-long-session-performance.md) remain an open observation. This finalization does not change frame scheduling or remeasure performance.

<details>
<summary>Reproduction commands for a fresh output directory</summary>

The packaging script creates the verification directory exclusively and uses the tracked study inventory. Keep earlier outputs. The browser suite also uses the local 12B.2 control and 12C.1 gallery. Run the browser commands in a separate shell from the test environment variable.

```powershell
python scripts/architecture/package-ordinary-final.py
$env:PAINTINGS_BUILD_OUTPUT='.review-output/phase-12c2/final/verification/static'
npm.cmd test
npm.cmd run test:geography
```

```powershell
node tests/phase-12c2-final-entry.mjs
node tests/phase-12c2-fixed-controls.mjs --final
.\scripts\architecture\ordinary-regression.ps1 -Final -Run regression-chrome -Select 'chrome|entry'
.\scripts\architecture\ordinary-regression.ps1 -Final -Run regression-edge -Select 'msedge'
.\scripts\architecture\ordinary-regression.ps1 -Final -Run regression-retry -Select '^education-msedge$'
```

</details>

The instructor controls merge. This work stops at PR #18 with no cross-fade, model regeneration, release, deployment or Phase 12C.3A.
