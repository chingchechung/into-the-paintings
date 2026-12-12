# Starry Night canvas receipts

The left image in each pair is the accepted Phase 9 baseline. The right image is Phase 10. The test compares raw canvas pixels before encoding the pair as JPEG. It verifies matching world pose, sky and environment clocks, lighting, markers, backend, quality, drawing buffer and submitted geometry. The same script retains its v1.0.0 defaults when invoked without the baseline options.

```powershell
node tests/phase-9-visual.mjs --work-dir .review-output/phase-10/regression/starry-reference --baseline-archive .review-output/phase-9-package/into-the-paintings-phase-9-verification-web.zip --baseline-sha256 206ef8edf8854d4ac8648258002b2bae759e0a6752f4295fe504b219db880e42 --baseline-label 'Accepted Phase 9' --candidate-label 'Phase 10'
```

| Evidence | Chrome 158.0.8127.108 | Edge 158.0.4370.61 |
| --- | --- | --- |
| Numeric results for all 14 pairs | [Chrome report](chrome-comparison.json) | [Edge report](msedge-comparison.json) |
| Canonical view | [1250 × 1000](chrome-painting-1250.jpg) · [1920 × 1080](chrome-painting-1920.jpg) | [1250 × 1000](msedge-painting-1250.jpg) · [1920 × 1080](msedge-painting-1920.jpg) |
| Church and answered marker | [Church](chrome-church-entrance.jpg) · [Q01](chrome-q01-completed.jpg) | [Church](msedge-church-entrance.jpg) · [Q01](msedge-q01-completed.jpg) |

The accepted limit remains fewer than 0.1% of pixels above eight levels. The maximum Chrome case was 664 pixels, or 0.0320%. All Edge pairs matched exactly. Camera, visual settings and draw counts matched in both channels.
