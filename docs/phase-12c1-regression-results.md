# Phase 12C.1 ordinary site regression

The control is the accepted Phase 12B.2 [149-file inventory](evidence/phase-12b/production/runtime-inventory.json). The comparison on 2026-12-13 (Asia/Taipei) used an isolated development build. The original build, prior verification ZIPs and deployment folders remain untouched.

## Canonical input check

[Verification script](../scripts/architecture/check-modular.py) · [Archive evidence and 36 GLB hashes](evidence/phase-12c1/ordinary/archive.json)

The raw build matched 141 entries byte for byte. Eight Qingming scripts had CRLF in place of LF. The script created a separate site from the build bytes and applied the [documented line-ending convention](phase-12b-regression-results.md). It checked each resulting entry against the pinned archive before writing the site. All 149 matched, including all 33 landmark and three Rainbow Bridge GLBs. The 36 model hashes also matched the source copies. Only the empty schema 1 manifest appears under assignments.

Repacking this site with the existing deterministic writer reproduced the 36,383,598-byte runtime and the exact 15,142,191-byte ZIP, SHA-256 `9f601c3b95229c44409b9153d5d3b4b40549842229bc8643266f0d912e7bb29b`. No experimental module, shop, farmhouse, additional URL, or research image entered the ordinary inventory.

The initial isolated tests passed 131/131 unit and 4/4 geographic checks. A second build under `verification/integrated` reproduced the same archive after the four modular tests were added. All 135 unit and 4 geographic checks passed there. These build, comparison and test commands exited 0. As a negative check, a separate disposable copy with a comment appended to `bridge-asset.js` was rejected before any site or ZIP was written. The checker also refused to overwrite the existing site.

Use a fresh subdirectory under `verification` for another comparison. The second run set `$p` to `.review-output/phase-12c1/verification/integrated`.

```powershell
$p = '.review-output/phase-12c1/verification'
npm.cmd run build -- --output "$p/raw"
python -B scripts/architecture/check-modular.py $p
$site = "$p/static"
$env:PAINTINGS_BUILD_OUTPUT = $site
npm.cmd test
npm.cmd run test:geography
```

## Browser procedure

Each command uses the ordinary site above. The visual harness makes its own fresh build and extracts a SHA-256-checked control. For Phase 6 the preserved control site was also checked against all 149 archive entries. The assignment flows use synthetic fixtures and intercept external providers. No live Form submission, deployment or production TLS was tested.

Run the existing headless scripts in series. Use a fresh evidence directory under the isolated verification folder.

```powershell
$ref = '.review-output/phase-12b/production/verification'
$zip = "$ref/into-the-paintings-phase-12b2-verification-web.zip"
$hash = '9f601c3b95229c44409b9153d5d3b4b40549842229bc8643266f0d912e7bb29b'
$d = "$p/recheck"
foreach ($browser in 'chrome','msedge') {
  node tests/phase-9-multiworld.mjs --root "$site" --output "$d/worlds" --browser $browser
  node tests/phase-9-visual.mjs --work-dir "$d/visual" --baseline-archive "$zip" --baseline-sha256 $hash --baseline-label 12B.2 --candidate-label 12C.1 --browser $browser
  node tests/phase-6-review.mjs --root "$site" --output "$d/education" --painting-baseline "$ref/static" --browser $browser
  node tests/phase-12b-lifecycle.mjs "$site" "$d/life" $browser
  node tests/phase-11a-traversal.mjs --root "$site" --output "$d/walk" --current-anchors --traversals 4 --browser $browser
  node tests/phase-12a-production.mjs --root "$site" --output "$d/bridge" --browser $browser
}
node tests/phase-12b-entry.mjs "$site" "$d/entry"
```

## Browser observations

Both browsers used Intel UHD Graphics 770 through ANGLE D3D11 (30.0.101.1002) on Windows 11 Education, Node 24.14.0 and Three.js r187. The runs below are functional regression checks. They provide no frame-rate estimate.

| Check | Chrome 159.0.8154.58 | Edge 159.0.4402.55 |
| --- | --- | --- |
| Root and nested URL / network cases | 11 passed | 11 passed |
| Back / Forward scenarios and real BFCache restorations | 8 and 16 | 8 and 16 |
| Repeated switches with fresh progress | 20 | 20 |
| Matched Starry Night canvas pairs | 14 identical | 14 identical |
| Phase 6 assignment painting comparison at 1250 × 1000 | Exact match | Exact match |
| Phase 6 comparison at 1920 × 1080 | 2 pixels changed, 1 above 2, maximum channel delta 3 | Exact match |
| Experimental education renderers | Native WebGPU and TSL WebGL passed | Native WebGPU and TSL WebGL passed |

The visual pairs include the Original Painting View, downhill route, village, both branches, cross streets, zenith, church, Q01 before and after completion, and Clean View. The separate Phase 6 comparison permits up to 12 pixels above a two-level difference and a maximum difference of 12. No threshold changed. The [previous Chrome renderer timeout](phase-12b-regression-results.md) did not recur with the same 12,000 ms limit. Its cause and the [historical 508 ms long frame](phase-12b-long-session-performance.md) remain unresolved.

The multi-world scripts exercised both four- and five-question units on both paintings. Original Painting View, Clean View, Settings, learning mode, Fullscreen and a tab change retained progress and Form eligibility. Painting Selection started fresh, including history navigation during unfinished loads. Both artwork tabs retained detached openers. The root and nested entry checks rejected cross-painting and sample requests.

The landmark lifecycle script loaded all 11 manager placements. It checked missing near and distant files, malformed data, root and identity errors, out-of-bounds geometry, delayed readiness and an in-flight painting switch. The original proxy was available while a replacement was missing. The separate Rainbow Bridge manager passed delayed, missing, invalid and navigation cases, four LOD journeys and four painting switches in each browser. Cold Qingming entry requested the bridge at LOD0 and only the gate, north section and wall at LOD2. Starry Night entry requested only its own models.

Each browser completed four Rainbow Bridge crossings at both paces in both directions and seven boundary checks. The [runtime envelope calculation](../src/worlds/qingming-riverside/river-prototype.js) reported 0.611 m vertical clearance at the cargo boat envelope's outer edge under the arch and 0.323 m separation between vessel envelopes. The independent [geometry tests](../tests/phase-11a-geometry.test.mjs) also sampled the vessel paths and dock clearances.

### Execution limits

Seven commands initially exited 1 when Edge closed at launch in the sandbox. Crashpad logged `TransactNamedPipe 0x6D`. The failure preceded page creation. Chrome had already written complete outputs for the combined visual, traversal, bridge and entry commands. The original visual script applies its aggregate assertion after the entire browser loop, so the saved Chrome cases were also checked individually against its unchanged limit of fewer than 0.1% of pixels with a channel difference over 8. Every case had zero such pixels.

The seven retries outside the sandbox exited 0. The retry used Edge alone where supported and both browsers for entry. The [command ledger and browser evidence](evidence/phase-12c1/ordinary/regression.json) preserve the exact 17 invocations, UTC starts, durations, exit codes and browser-specific results. Local logs remain in `$p/browsers` and `$p/edge-retry` under the original verification directory. The commands above show how to repeat the checks separately by channel.
