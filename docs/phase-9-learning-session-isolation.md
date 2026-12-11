# Phase 9 learning session isolation

The learning controller constructs a loader and attempt in memory when the selected world starts. The public schema v1 manifest, v1/v2 unit files, validation, four/five question flow, single-select options, Form gating, video links and publisher paths are shared. A fresh manifest can preselect its first published candidate, following the established menu convention. There is no active unit until a learner starts an assignment or demo. Browser and server storage carry no practice state. [Assignment contract](phase-6-assignment-compatibility.md)

| Browser or app event | Practice behavior |
| --- | --- |
| Select a different painting | Navigate the document. The next world opens with no active attempt or pending work from the previous world. |
| Refresh or ordinary Back/Forward load | Instantiate a fresh learner and fetch the shared manifest again. |
| Back/Forward restores from BFCache | Keep the former stage hidden and inert. A persisted `pageshow` triggers one normal reload for that document. The resulting fresh load mounts a new learner. |
| Same-painting selection, Original Painting View, Pure Art, Clean View, Fullscreen, quality, blur or visibility change | Keep the current attempt. Existing input and audio focus handling applies. Provider links use new tabs. |

## Departure sequence

1. The entry registers `pagehide` and `pageshow` before importing the selected world. `pagehide` marks the document inactive and hides and inerts the stage.
2. The active world cancels its pending frame, disables navigation through the learning controller, and, for Starry Night, immediately mutes and suspends audio. The controller aborts the active manifest/unit fetch and advances its generation. Awaited confirmation and stale responses can no longer activate an attempt. It clears the session, markers, prompt and links, then closes its dialogs. The old painting-selection dialog is also closed.
3. A restored document sees `pageshow.persisted === true`. The page-level guard requests one reload and keeps that document inactive. A normal load has `persisted === false`. The policy uses page-transition events and works independently of the response cache header. [MDN pageshow event](https://developer.mozilla.org/en-US/docs/Web/API/Window/pageshow_event) · [Chrome DevTools BFCache testing](https://developer.chrome.com/docs/devtools/application/back-forward-cache/)

Browser checks cover both navigation orders with a partial attempt, completed four and five question units and unlocked Forms, a demo, a question dialog, a replacement dialog and delayed manifest/unit responses. The test removes Playwright's default BFCache-disabling flag and records page-transition events and CDP diagnostics. See the functional evidence for actual browser results and the distinction between restored documents and newly mounted stages. [Automated runner](../tests/phase-9-multiworld.mjs) · [Functional evidence](evidence/phase-9/functional/) · [Regression results](phase-9-regression-results.md)
