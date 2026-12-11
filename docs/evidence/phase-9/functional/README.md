# Phase 9 browser behavior and history evidence

Verified against the final Phase 9 verification ZIP extraction in desktop Chrome 158.0.8127.108 and Edge 158.0.4370.61, headless with a 1280 × 800 viewport, DPR 1 and a WebGL 2 context. Each channel passed 11 URL and request-isolation checks, eight education history scenarios, and 20 repeated painting switches. The test site serves synthetic S01/S02 responses at the shared assignment URLs from memory. External hostname resolution is disabled for the run. [Chrome results](chrome.json) · [Edge results](msedge.json)

## Reproduce

The extracted ZIP had SHA-256 `206ef8edf8854d4ac8648258002b2bae759e0a6752f4295fe504b219db880e42`. Use a fresh extraction directory.

```powershell
npm.cmd run package
Expand-Archive -LiteralPath .review-output/phase-9-package/into-the-paintings-phase-9-verification-web.zip -DestinationPath .review-output/phase-9/verified-web
node tests/phase-9-multiworld.mjs --root .review-output/phase-9/verified-web --browser chrome --output .review-output/phase-9/verified-functional-chrome
node tests/phase-9-multiworld.mjs --root .review-output/phase-9/verified-web --browser msedge --output .review-output/phase-9/verified-functional-edge
```

The test removes Playwright's `--disable-back-forward-cache` default and checks the real browser arguments over CDP. Each browser observed **16** actual `pageshow.persisted=true` events on the painting document. The restored stage was hidden and inert in each event, followed by a new document with the same painting URL, `navigationType=reload` and `pageshow.persisted=false`. CDP's `Page.backForwardCacheNotUsed` supplied zero events in both channels. The no-WebGL fallback fixture was therefore unnecessary.

Both paintings completed a published-schema synthetic v1 four-question set and a v2 five-question set. With the Digital Electronics panel open, a real pointer click on the nearby prompt opened the first question in each set. The `X` key opened the remaining questions. The last required passing answer exposed the Form link in the open question dialog. Returning to the canonical view, using Clean View, changing settings, toggling Pure Art Exploration and fullscreen, and opening a local second test tab preserved progress. The history cases started from those completed units, partially completed S01 with a question open, a five-question Synthetic Demo with a replacement confirmation open, a delayed manifest request, and a delayed unit request. After switching and returning through history, the selector was back at its fresh default, with no active assignment, progress, prompts, dialogs or Form. Both delayed responses had their connections canceled before the fixture released them.

The recorded request paths are HTTP resources normalized to the site root for inspection. The count of `blob:` requests is separate. These requests reference in-memory GLB textures and share the site's origin. The Starry Night startup requested its panorama, building models and foreground cypress. The Qingming startup requested its own procedural world module and shared modules, including `src/world/walking.js`. The Qingming startup made zero HTTP requests to `assets/`.

The 20-transition run per browser began with enabled Starry Night sound and adjusted quality. Rapid repeated click dispatches still issued one document navigation per switch. Each destination had one world canvas, default quality and no inherited sound opt-in. Browser console errors, page errors and observed WebGL context losses were absent. The sampled CDP document, node, listener and JavaScript heap counters include retained history documents and the browser's collection schedule. A finite run and these counters cannot determine GPU memory retention or establish a leak-free lifecycle.

## Test corrections

- CDP initially declined to expose the browser arguments. The harness enabled Chromium's automation flag and then verified that the BFCache-disabling flag was absent.
- The asset check initially sampled after a network-idle milestone reached before deferred GLBs started. The Starry Night test now waits for its church resource timing entry and verifies the request. The shared walking module is explicitly identified in the isolation check.
- A strict Shift speed comparison initially rejected the IEEE 754 value `5.699999999999999`; the assertion now uses a numeric tolerance of `1e-12` m/s. Both browser runs completed after these harness corrections.
- The initial sandboxed Edge launcher encountered a Crashpad named-pipe error. The Windows run used an approved native browser launch and left the test site on loopback.

## Actual browser captures

- [Painting Selection with the current world indicated](painting-selection.jpg)
- [Qingming Riverside development placeholder](qingming-placeholder.jpg)
- [Qingming placeholder on completion of a five-question synthetic assignment](qingming-five-completed.jpg)
