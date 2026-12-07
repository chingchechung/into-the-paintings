# Phase 5.6 environmental audio

Sound starts off on every fresh load. Enable **Environment sound** in Settings to hear gentle nighttime wind, restrained insects and subtle foliage rustle. **Volume** ranges from 0 to 100% and starts at 55%. The same ambience plays while standing or moving. The instructor passed the Gate 5 manual review at `f14cfcab8d9293f48274f28ccaadf28280b5cb07` and asked to remove all ground-surface footsteps before merge. [Decisions D32–D33](decision-log.md)

## Original synthesis and allocation

The browser generates the original 16-second loop at 24,000 Hz in mono Float32 PCM after opt-in. A fixed seed drives the wind, foliage and insect sounds. A 0.6-second crossfade joins the loop. The accepted and current PCM bytes match SHA-256 `66c7e2a9272a4e97f51d56c56e2182c173b87990bb9a3476d2fa130892a090d8`. The ambience gain stays at 0.38 and feeds the existing master gain. The project authored the synthesis for local use in the review build. It makes no audio asset requests and bundles no prerecorded sound. [Original synthesis source](../src/audio-synthesis.js) · [Provenance](phase-5-provenance.md)

| Resource after opt-in | Reviewed build | Audio refinement |
| --- | ---: | ---: |
| Retained audio PCM | 1,754,880 B | **1,536,000 B (1.46 MiB)** |
| `AudioBuffer` allocations | 10 | **1** |
| Looping sources | 1 | **1**, reused across toggles |
| Movement playback sources | Up to 2 active | **0** |

The refinement saves **218,880 bytes** of retained PCM. The table excludes Web Audio overhead and temporary synthesis arrays. Initial sound-off loads allocate zero PCM, buffers and sources. The player loop no longer calculates or passes displacement for audio. [Audio controller](../src/environment-audio.js) · [Verification and measurements](phase-5-final-results.md#final-audio-refinement)

## Pause and resume

Opt-in creates and resumes the audio context. Sound off and hidden tabs mute the master immediately and suspend the context. Resuming restores the selected volume and continues the same loop. **Original Painting View** leaves sound selection and volume intact. **V** or **Show controls** restores the controls after Clean View. Audio initialization failure leaves the world usable and the sound toggle off.

The controller exposes `setSuspended(true)` and `setSuspended(false)` for a future caller. Suspension respects the existing opt-in and visibility state. Clearing suspension resumes only when the page is visible and sound is enabled. [Controller tests](../tests/environment-audio.test.mjs)

## Reproduce

```powershell
node --test tests/environment-audio.test.mjs
npm.cmd run build
node tests/phase-5-final-review.mjs --output .review-output/phase-5-audio-refinement
npm.cmd run dev
```

The focused tests compare the accepted PCM hash and verify gain, resources, suspension and recovery. The integrated review audits native Web Audio buffer and source creation while the player traverses gravel, paving and grass at both speeds. [Local listening retest](phase-5-instructor-review.md)
