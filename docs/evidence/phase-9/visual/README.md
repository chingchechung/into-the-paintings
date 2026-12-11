# Starry Night matched rendering evidence

Run `node tests/phase-9-visual.mjs` from the repository root. The runner verifies the official v1.0.0 ZIP SHA-256, extracts it into a fresh local test directory, and builds the Phase 9 site beside it. Both are served at the same nested path on separate loopback ports. The final run's full image set and JSON are in `.review-output/phase-9/visual-runs/run-XSGJGc/`. All 94 files in its candidate site match the final verification archive extraction by SHA-256. The comparison images below show v1.0.0 on the left and Phase 9 on the right.

Chrome 158.0.8127.108 and Edge 158.0.4370.61 each captured 14 matched canvases at DPR 1 on Windows and Intel UHD 770, WebGL 2. The procedure fixes Hybrid C at 8 seconds, environmental motion at 0 seconds and the lighting to Warm Village. It uses the same camera pose and quality per pair. It activates and completes a synthetic four-question demo to compare Q01 markers, then enters Clean View. Raw PNG samples are compared before the side-by-side JPEGs are encoded. [Chrome measurements](chrome-comparison.json) · [Edge measurements](msedge-comparison.json)

| Representative pairs | Chrome | Edge |
| --- | --- | --- |
| Original Painting View | [1250 × 1000](chrome-painting-1250.jpg) · [1920 × 1080](chrome-painting-1920.jpg) | [1920 × 1080](msedge-painting-1920.jpg) |
| Walk and architecture | [Downhill](chrome-downhill.jpg) · [Village entrance](chrome-village-entrance.jpg) · [Church](chrome-church-entrance.jpg) | [First cross street](msedge-first-cross-street.jpg) |
| Education and clean canvas | [Q01 pending](chrome-q01-pending.jpg) · [Q01 completed](chrome-q01-completed.jpg) · [Clean View](chrome-clean-view.jpg) | See case statistics |

| Rendering result | Chrome | Edge |
| --- | ---: | ---: |
| Pixel-identical canvas pairs | 14 / 14 | 5 / 14 |
| Differing pixels in 1250 × 1000 painting | 0 | 73 |
| Differing pixels in 1920 × 1080 painting | 0 | 90 |
| Largest count above eight channel levels in a canvas | 0 | 48 / 2,073,600 |
| Largest per-channel difference | 0 | 17 |
| Highest mean absolute per-channel difference | 0 | 0.000306 |

All 28 pairs pass the retained Phase 7 canvas tolerance, which permits fewer than 0.1% of pixels above eight channel levels. Draw counts and scene settings match for every pair. There were no console errors, page errors or graphics context losses. In Edge, Q01 pending, Q01 completed and Clean View each differ at 67 pixels, with four above eight levels and a maximum channel difference of ten. The first cross street has the highest count above eight at 0.00231% of pixels. Earlier pairs varied by a small number of pixels and also passed the same tolerance.

| Single-sample startup and 2.3-second settled painting checks | Chrome v1.0.0 → Phase 9 | Edge v1.0.0 → Phase 9 |
| --- | ---: | ---: |
| Navigation to first rendered frame ready | 1,106.7 → 562.3 ms | 923.8 → 620.0 ms |
| First synchronous render submission | 690.4 → 244.8 ms | 659.5 → 287.8 ms |
| Sky asset ready from world module start | 102.9 → 116.9 ms | 132.6 → 113.1 ms |
| Architecture ready from world module start | 1,313.1 → 553.0 ms | 1,102.7 → 608.0 ms |
| Last startup network resource response | 1,341.2 → 665.3 ms | 1,060.2 → 666.3 ms |
| Encoded HTTP body | 8,284,958 → 8,295,111 bytes | 8,284,958 → 8,295,111 bytes |
| Median frame interval | 32.8 → 32.6 ms | 32.7 → 32.7 ms |
| Median GPU query | 11.617 → 11.258 ms | 10.100 → 11.025 ms |
| Draws and triangles | 146 and 224,809 at both revisions | 146 and 224,809 at both revisions |

The run uses a fresh browser context for each revision, with v1.0.0 visited first in the same browser process. Shader and driver warming, concurrent local validation and headless timing can affect these descriptive measurements. The measured startup transfer adds 10,153 encoded bytes. This short sample checks for a visible rendering or resource-count change and records timings for reference.

Initial automation attempts identified two test-environment issues. Edge exited in the sandbox during Crashpad named-pipe registration and started successfully in the local browser session outside that sandbox. The request monitor initially treated local GLB image blob URLs as external requests. The final version recognizes same-origin blobs while retaining the HTTP mount and external-origin checks.
