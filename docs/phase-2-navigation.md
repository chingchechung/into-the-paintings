# Phase 2 navigation

Start at **Original Painting View** and follow the gravel descent to **Village entry**. The split leads to the left and right branches. Cross between them at either transverse street. The side clearings, open ground and countryside are also walkable where the surface is within bounds and grade. Select **Original Painting View** to return; dragging the canvas resumes look control and a fresh movement keypress resumes walking. [Map and road measurements](phase-2-world-layout.md)

## Input and movement

| Input | Behavior |
| --- | --- |
| WASD or arrow keys | Move forward/back or strafe relative to view yaw at 3.8 m/s. |
| Hold either Shift key while moving | Use 5.7 m/s while at least one Shift is held. The second Shift does not compound acceleration. Releasing the last Shift immediately restores 3.8 m/s. Shift alone leaves the pose unchanged. |
| Left-button drag on canvas | Look around and up. Clicking the canvas also restores movement focus after using controls. |
| Viewpoint menu or Original Painting View | Sets a validated grounded pose, its yaw and pitch, and clears movement, Shift and active pointer capture. The selected sky, motion, quality and frame stay selected. |
| Settings and Clean view | Optional coordinates, ground Y, active walking pace, rendering diagnostics, fixed painting frame and the existing display controls. |

Camera height is ground Y + **1.66 m**. The terrain sampler interpolates the same triangle and vertex heights used by the ground mesh. Road rendering is raised by **0.04 m** to avoid overlap artifacts. Motion normalizes diagonals at both paces, clamps a render delta to 0.10 s and breaks displacement into substeps up to 0.10 m. The maximum allowed local grade is 0.42. Keyboard state clears on canvas or window blur, on page visibility changes and on pose resets. Key auto-repeat cannot restart motion after a reset. [Input and movement](../src/navigation.js) · [Walking surface](../src/world/walking.js)

## Collision and traversal

The player is a horizontal circle of radius 0.32 m. Building geometry supplies oriented rectangular footprints. Cypress and olive trunks and boundary walls use lightweight blockers sized to their visible base. The solver tests the circle against the closest point on a footprint in its local coordinates. Blocked diagonal steps can continue along a free axis. Bounds include the player radius. Buildings serve as solid exterior footprints during this review, and nearby trees and walls leave passable approaches. [Village and footprints](../src/world/village.js) · [Landscape and obstacles](../src/world/landscape.js)

Unit checks compare sampled heights with the render mesh, road lift and graph, road clearance, grounded presets and walking constraints. At both paces, browser playback applies the production movement logic over the entire descent in both directions, each branch and each cross street, using simulated input time. It verifies grounding and route arrival without intermediate pose changes. Separate browser checks cover actual keyboard and mouse events, Shift releases, rotated house/church clearance, world bounds and return from multiple village positions. The instructor's walk will judge route readability, pacing, slope comfort and collision feel. [Results](phase-2.1-results.md) · [Instructor checklist](phase-2-instructor-review.md)
