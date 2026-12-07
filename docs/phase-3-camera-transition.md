# Phase 3 camera transition

Camera strategy C uses one perspective camera on the same grounded player in the same 3D world. Original Painting View starts with the Phase 3 composition lens. The first deliberate movement command immediately moves the player and starts a 1.5-second transition to the 62° vertical Walking View lens. Position and orientation continue to follow the player's key and mouse input.

## Camera settings

| Setting | Original Painting View | Walking View |
| --- | --- | --- |
| Position | X 0 m, Y 14.329 m, Z 82 m from sampled hillside ground at Y 12.669 m | Current player position and sampled ground height |
| Eye height | 1.66 m above local ground | 1.66 m above local ground |
| Yaw and pitch | −0.012 rad yaw and 0.18 rad pitch on entry | Current player-controlled yaw and pitch |
| Vertical field of view | 49.5° | 62° |
| Clip planes | 0.08 m near and 3,600 m far | 0.08 m near and 3,600 m far |

`HILLSIDE_START`, `PAINTING_CAMERA`, `WALKING_CAMERA` and `PLAYER` in the world configuration supply the settings. The sky's `FRAME` FOV and pitch still define the authored sky directions. [World configuration](../src/world/config.js) · [Composition measurements](phase-3-composition-analysis.md)

## States and input

| State | Behavior |
| --- | --- |
| `PAINTING_VIEW` | Keep the composition lens while stationary. Mouse drag looks around within this lens. Shift alone, cancelling direction keys and non-movement controls leave this state active. |
| `TRANSITIONING` | Move through the existing collision and grounding path immediately, then widen the field of view using elapsed time. Mouse drag remains active. Releasing movement leaves the lens transition running to completion. |
| `WALKING_VIEW` | Keep the walking lens while exploring. The noncanonical viewpoint controls also choose this lens immediately. |

The lens starts changing on the frame after the first net movement command. Progress is elapsed seconds divided by 1.5, capped at one. Apply smoothstep, `p² × (3 − 2p)`, to interpolate the vertical field of view. The slope of the interpolation starts and ends at zero, and continuous movement input leaves the original transition start time intact. The frame clock supplies uncapped elapsed time for the lens. Grounded movement continues to cap its update at 0.10 seconds and split collision checks into steps of at most 0.10 m. The player keeps the approved 3.8 m/s and 5.7 m/s paces.

| Transition progress | Approximate time | Vertical FOV |
| ---: | ---: | ---: |
| 0% | 0.000 s | 49.50° |
| 25% | 0.375 s | 51.45° |
| 50% | 0.750 s | 55.75° |
| 75% | 1.125 s | 60.05° |
| 100% | 1.500 s | 62.00° |

When the browser requests reduced motion, the first deliberate movement command selects the Walking View lens immediately. Switching to reduced motion while a transition is active also completes the lens change on the next frame.

The **Original Painting View** button restores the canonical grounded position, yaw, pitch, lens and state from either later state. It keeps the current viewport preference, sky variant, animation clock, pause setting and rendering quality. Navigation clears the movement keys, both Shift states and active pointer capture. Subsequent movement starts a fresh transition. The camera logic updates only the projection lens during transition, so the world, skyline and celestial directions stay fixed. [State and timing](../src/camera-view.js) · [Navigation](../src/navigation.js) · [Render loop](../src/main.js)

## Aspect and fullscreen

The fixed review option uses the full 1250 × 1000 render buffer, fits the 5:4 canvas into the browser and stays selected during movement and after return. The ordinary desktop mode fills the viewport. It keeps vertical FOV stable for a given camera state and renders a wider horizontal region on 16:9. With the same camera orientation, a wider frame moves objects toward the horizontal center in normalized coordinates while preserving their vertical positions and proportions.

The stable-vertical policy keeps each landmark's vertical coordinate. Switching from 5:4 to 16:9 scales its horizontal offset from the center by `45/64 ≈ 0.703`. A lens adapted to preserve the 5:4 horizontal composition would scale the vertical offsets by the inverse, `64/45 ≈ 1.422`. For example, a cypress tip at normalized Y 0.07 would project near −0.11 and leave the wide frame. Stable vertical FOV also avoids a second lens adjustment during the transition. Fullscreen and resize update camera projection and renderer size while retaining position, current lens progress and sky settings. [Browser evidence](phase-3-results.md)

## Reproduction and checks

Run `npm.cmd test` to exercise state transitions, timed interpolation at several frame rates, mouse rotation and aspect preservation, reset and reduced motion. `npm.cmd run test:browser` verifies the integrated behavior with Chrome and Edge. The capture harness can use the local review hook with explicit time increments for matched progress frames. The hook uses the same movement and camera controller as the render loop. It is available only with the locally documented review query parameter. [Controller tests](../tests/camera-view.test.mjs) · [Instructor checklist](phase-3-instructor-review.md)
