# Phase 7 performance decisions

The release candidate preserves the accepted art, render quality settings, image dimensions, lighting and assignment behavior. Each trial uses the same WebGL 2 scene, matched camera or route, fixed sky time and an explicit environment setting. A shorter stationary diagnosis identifies likely costs. The timed movement cases cover sustained rendering under the current presets. [Baseline and method](phase-7-performance-baseline.md)

## Options evaluated

| Option | Evidence required to keep it |
| --- | --- |
| Change shader initialization | Retain the first visible composition and subsequent material readiness, with lower repeated startup times and dependable shader error reporting. |
| Cull or defer localized warm lighting | Preserve nearby lamp, wall and street contributions and avoid shader recompilation during movement. Compare the existing L1 and L2 options at the church to estimate the scale of the tradeoff. |
| Reduce default rendering workload | Preserve approved Review and Low coverage, resolution and motion. Compare GPU time and actual draw workload independently of Low's existing 30 FPS cap. |
| Omit review resources from startup | Preserve the existing runtime behavior. Check the requested file inventory and startup profile for demonstrably unnecessary transfers. |

The normal page imports Three.js WebGL modules and starts from the Hybrid C panorama. WebGPU loads dynamically only when requested. The architecture loader begins with the existing first-frame boundary. Its detailed models replace validated proxies as they become ready. The two inspectors load from separate HTML entry points. Review materials may be instantiated as JavaScript objects ahead of use, but their programs compile when the renderer first uses them. The stock first-frame and asset-ready checks keep these costs separately visible.

## Startup bottleneck

In the three cold visits per browser, the first rendering call occupied 242–586 ms in Chrome and 280–590 ms in Edge. The instrumented visits spent approximately 162 ms in Chrome and 267 ms in Edge in `getProgramInfoLog` calls by architecture and environment readiness. `texSubImage2D` accounted for about 139 and 133 ms. The CPU profiles independently sampled those same calls prominently. These measurements combine native shader compilation, driver synchronization and upload-related CPU work.

Across the same six cold visits, the full module-to-render interval stayed within 341–726 ms. The warm cache removed 71 transfers per visit. Its first-frame timing still overlapped the cold results. An earlier startup above two seconds therefore remains a historical outlier. These runs show a variable preparation and submission cost more clearly than they show a missing network preload.

Overlapping panorama fetch with world construction would address only part of the interval before first render. The panorama and initial world are already ready at the first submission boundary. Disabling Three.js shader checks would remove a diagnostic used to verify the same appearance across browsers. Both proposals were screened out without a code experiment.

## Local lights, presets and effects

Two stationary church trials per browser measured 14.07 ms Chrome and 15.63 ms Edge median GPU time with L2 Review. Using the existing L1 preset at the same pose measured 11.09 and 11.41 ms. L1 also changes global light settings and removes the fixture draws and all six local warm lights. The whole-preset measurement therefore diagnoses the cost of the lighting treatment, including its visible differences. Changing the default to L1 would discard the approved Warm Village look. The fixed light anchors and stable counts also avoid a runtime change in shader variants during travel.

At the same L2 church pose, Low lowered the render buffer to 1382 × 777 at the tested 1920 × 1080 viewport. This is about 52% of Review's render area. Low uses 418 landscape placements, compared with 807 in Review, and reduces wind displacement and circle sparkles. The church pose uses 108,305 submitted triangles in Low and 121,790 in Review. Both use 64 draws. The respective Chrome and Edge Low GPU medians were 13.30 and 12.07 ms, with individual Chrome trials ranging from 11.07 to 15.52 ms. During the moving tour, Low and Review GPU time was much closer than their nominal 30 and 60 FPS render pacing suggests. The scene and quality settings support retaining both existing presets.

At the olive grove, motion and opt-in audio left the median rendered intervals at 16.70 ms on both browsers. GPU differences between still, moving and sound-enabled short samples varied by browser. Repeated attempts with four or five markers, an open question dialog and a completed unit retained the same median interval. These tests did not identify a consistent effect that warrants dropping a visual or audio layer.

## Matched extracted candidate

The candidate uses the accepted renderer and scene logic. The clean extraction contained 86 files and 10,780,421 bytes. The extra 1,301-byte file is `THIRD_PARTY_NOTICES.txt`. SHA-256 matched 76 of 85 shared files exactly. The nine remaining shared files are the empty manifest and education modules or CSS. Their only byte differences are CRLF versus LF, verified by normalizing line endings and comparing bytes. All visual assets matched exactly.

The extracted candidate repeated three cold/warm startup pairs and two short desktop-painting and church trials per browser on the baseline host. The shared workloads kept their view, buffer, draw counts and triangle counts. Review median intervals were 16.70 ms and Low intervals were 33.30 ms in both builds for the matching cases. GPU results below are medians of the two trial medians, in milliseconds.

| Workload | Chrome baseline → candidate | Edge baseline → candidate |
| --- | ---: | ---: |
| Painting 1920 × 1080 Review | 9.90 → 9.92 | 10.32 → 10.06 |
| Church L2 Review | 14.07 → 13.93 | 15.63 → 13.97 |
| Church L2 Low | 13.30 → 14.35 | 12.07 → 12.91 |

Candidate cold module-to-first-render medians were 399 ms Chrome and 416 ms Edge, compared with 360 and 404 ms at baseline. The candidate observed cold ranges were 376–735 ms Chrome and 364–734 ms Edge. Warm medians were 382 and 364 ms. Startup and GPU times varied across runs of identical logic. The short follow-up, which ran after the baseline on the same machine, provides no evidence of a runtime speedup. A hardware or long-session guarantee would require broader testing.

```powershell
node tests/phase-7-performance.mjs --root .review-output/phase-7/archive-clean --stage candidate --revision 64eaf585e0d5ad5baf97590a851a8cb657c799af --cases startup,painting-desktop,church-warm,church-warm-low --output docs/evidence/phase-7
```

The revision identifies the common runtime source. The archive also carries the Phase 7 packaging changes. Both browser runs exited successfully with 1,376 candidate GPU queries, no WebGL clock disjoint, no graphics context loss and no unexpected console errors. [Candidate browser measurements](evidence/phase-7/performance-candidate-chrome.json) · [Edge measurements](evidence/phase-7/performance-candidate-msedge.json) · [Candidate inventory](evidence/phase-7/performance-candidate-inventory.json)
