# Gate 12C.2 verification record

2026-12-13 (Asia/Taipei) · Node 24.14.0 · npm 11.21.1 · Python 3.14.3 · Three.js r187

## Control and independent builds

The accepted 12B.2 directory was checked against all 149 ZIP members, 36,383,598 extracted bytes and the 15,142,191-byte archive with SHA-256 `9f601c3b95229c44409b9153d5d3b4b40549842229bc8643266f0d912e7bb29b`. The pre-change build reproduced its contents after newline handling. A strict input check rejected eight JS end-of-line differences in the raw baseline. The comparative runs use the verified extraction. No previous archive was rewritten.

[Packaging](../scripts/architecture/package-ordinary.py) builds into fresh output folders twice. For unchanged text, it accepts only the old bytes or normalization to the accepted line endings. Five changed JS files and five new JS modules use LF. Both generated archives were reopened, their manifests compared, and all extracted file digests checked. The [comparison](evidence/phase-12c2/verification/comparison.json) shows 144 unchanged members including 36 Qingming landmark GLBs and all Starry Night files. Four ownership builders and the Qingming runtime entry changed. The 113 additions are 102 geometry files, six local maps and five modules. The uncanonicalized endurance input differs from the extracted candidate only by line endings in 11 JS files.

## Executed checks

All commands below exited 0. The production build is isolated from the teacher's site and historical outputs. Choose a new sibling inside the phase directory for another two-build packaging run. The packager refuses existing build or archive paths.

```powershell
npm.cmd ci --cache .npm-cache --no-audit --no-fund
$phase = '.review-output/phase-12c2'
npm.cmd run build -- --output "$phase/verification/baseline"
$env:PAINTINGS_BUILD_OUTPUT = "$phase/verification/baseline"
npm.cmd test
node scripts/architecture/ordinary-profile.mjs "$phase/authoring/profile.json"
node scripts/architecture/ordinary-coverage.mjs
node scripts/architecture/ordinary-export.mjs trial
node tests/phase-12c2-trial.mjs
# Blender exports and independent editable-source reopen follow the authoring instructions.
node scripts/architecture/ordinary-export.mjs production
node scripts/architecture/verify-ordinary.mjs
node scripts/architecture/ordinary-inventory.mjs
node scripts/architecture/ordinary-simulation.mjs
npm.cmd run build -- --output "$phase/production/static"
python scripts/architecture/package-ordinary.py "$phase/verification"
$env:PAINTINGS_BUILD_OUTPUT = "$phase/verification/static"
node --test tests/phase-12c2.test.mjs
npm.cmd test
npm.cmd run test:geography
```

The pre-change suite passed 135/135. The final [unit run](evidence/phase-12c2/verification/unit-final-log.txt) passed 141/141, including six [production cases](../tests/phase-12c2.test.mjs). [Geographic checks](evidence/phase-12c2/verification/geo-final-log.txt) passed 4/4. The suite checks the 36 supports, 41 seams, route, bridge clearances, world registry and education contracts. The additional cases include actual r187 decoding of all geometry, variants and material mapping, missing identity and corrupt bindings, real proxy masks, automatic migration, selective instancing, reference ownership and cancellation. See the [trial](phase-12c2-local-shared-textures.md), [authoring steps](phase-12c2-inns-and-special-buildings.md#reproduction), [placement correction](phase-12c2-production-validation.md) and [stile precision check](phase-12c2-batching-and-rebuild.md) for initial discrepancies and successful reruns.

## Chromium checks on the extracted website

`node tests/phase-12c2-lifecycle.mjs` passed ten cases each on [Chrome 159.0.8154.58, nested mount](evidence/phase-12c2/lifecycle/chrome.json) and [Edge 159.0.4402.55, root mount](evidence/phase-12c2/lifecycle/msedge.json). Each case started in an independent context with observers installed before navigation. Two ordinary entries per world exposed no engineering interface. The village requested its church and no Qingming files. C2 requested the bridge without Starry Night assets or ordinary geometry or PNGs. Neither used the gallery.

| Intervention | Observed result |
|---|---|
| Hold 189 LOD0, then respond | [Original visible](evidence/phase-12c2/lifecycle/waiting.jpg) until [validated replacement](evidence/phase-12c2/lifecycle/loading.jpg) |
| Hold its LOD1 | LOD0 remained active until LOD1 replaced it |
| Missing model or equal-size byte corruption | Only [189 reverted](evidence/phase-12c2/lifecycle/missing-model.jpg), 182 kept LOD0 |
| Missing PNG or equal-size byte corruption | All eleven dependent hosts [retained their proxies](evidence/phase-12c2/lifecycle/missing-map.jpg), zero live images or leases |
| Switch while reading geometry or an image | No outstanding keys, active bytes, leases, batches or maps at teardown. No ordinary requests from the new document. |

The first cancellation assertion began counting while the outgoing world was still running behind the painting picker. It counted valid Qingming requests before navigation. The final check starts at the incoming document request, records every subsequent path and checks the outgoing pool at pagehide. The independent late-result unit test also exercises loaders resolving after stop. Both browsers passed the rerun. Only the intentionally injected 404 console messages are filtered for missing-file cases.

## Browser evidence

`node tests/phase-12c2-views.mjs` and `node scripts/architecture/ordinary-gallery.mjs` exited 0. Chrome recorded [127 frames](evidence/phase-12c2/views/captures.json) at 1600 × 900, DPR 1, L2, fixed 6 s and medium population. The [comparison viewer](evidence/phase-12c2/views/index.html) covers 45 matched proxy/production pairs, including all 34 placements, plus 37 individual frames. Each pair asserts equal pose, FOV, water, lighting configuration, time and quality. The proxy side was produced by retaining every ordinary proxy in the candidate. Performance measurements use the independent accepted website.

The second capture moved only the inspection cameras for the two river-facing rows, the court and a related transition sweep to avoid foreground trees or roofs. There were 104 unique ordinary requests without repetition or reported errors in that session. The specialist views include street, facade, roof, forced middle and forced far shots. The 13-step automatic sweep traverses all three bands and the original silhouette from both directions. The [water comparison](evidence/phase-12c2/views/water.jpg), [Low](evidence/phase-12c2/views/water-low.jpg), [Clean View](evidence/phase-12c2/views/clean.jpg), [review settings](evidence/phase-12c2/views/review-controls.jpg) and [synthetic Q03](evidence/phase-12c2/views/education.jpg) are from the running website.

The offline viewer was opened as a local file in a separate Chrome process with GPU disabled. A Playwright pass advanced through 82 options, decoded all 127 images at their original width, checked wraparound and set the split to 73%. No page errors were reported.

## Historical regression

The [browser matrix](phase-12c2-browser-matrix.md) records the 18 historical commands, including two-browser assignment and multi-world workflows, real BFCache restoration, landmark and Rainbow Bridge lifecycle, route, C2 return and the preserved 12C.1 gallery. The first PowerShell run returned 1 because the old generic output selector now matched both review readouts. The retry of the entry case alone returned 0 after binding the locator to the landmark selector's adjacent output. All 18 passed. The two traversal request checks accept only existing registered asset filenames in addition to the old allowlist. No rendering comparison, timeout or coursework assertion was relaxed.

All assignments were synthetic. External tabs were examined under test controls. These results do not verify submission of an actual Google Form, production TLS or university deployment.
