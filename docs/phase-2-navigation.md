# Phase 2 navigation

Start at **Original Painting View** and follow the gravel descent to **Village entry**. The split leads to the left and right branches. Cross between them at either transverse street. The side clearings, open ground and countryside are also walkable where the surface is within bounds and grade. Select **Original Painting View** to return; dragging the canvas resumes look control and a fresh movement keypress resumes walking. [Map and road measurements](phase-2-world-layout.md)

## Input and movement

| Input | Behavior |
| --- | --- |
| WASD or arrow keys | Move forward/back or strafe relative to view yaw. Diagonal combinations are normalized to the same 1.9 m/s pace. |
| Left-button drag on canvas | Look around and up. Clicking the canvas also restores movement focus after using controls. |
| Viewpoint menu or Original Painting View | Sets a validated grounded pose, its yaw and pitch, and clears movement and active pointer capture. The selected sky, motion, quality and frame stay selected. |
| Settings and Clean view | Optional coordinates, ground Y, speed, rendering diagnostics, fixed painting frame and the existing display controls. |

Camera height is ground Y + **1.66 m**. The terrain sampler interpolates the same triangle and vertex heights used by the ground mesh. Road rendering is raised by **0.04 m** to avoid overlap artifacts. Motion clamps a render delta to 0.10 s and breaks displacement into steps up to 0.10 m. The maximum allowed local grade is 0.42. Keyboard state clears on blur and when the page is hidden. Key auto-repeat cannot restart motion after a preset reset. [Input and movement](../src/navigation.js) · [Walking surface](../src/world/walking.js)

## Collision and traversal

The player is a horizontal circle of radius 0.32 m. Building geometry supplies oriented rectangular footprints. Cypress and olive trunks and boundary walls use lightweight blockers sized to their visible base. The solver tests the circle against the closest point on a footprint in its local coordinates. Blocked diagonal steps can continue along a free axis. Bounds include the player radius. Buildings serve as solid exterior footprints during this review, and nearby trees and walls leave passable approaches. [Village and footprints](../src/world/village.js) · [Landscape and obstacles](../src/world/landscape.js)

Unit checks compare sampled heights with the render mesh, road lift and graph, road clearance, grounded presets, and walking constraints. Browser playback applies successive production walking inputs over the entire descent in both directions, each branch and each cross street. It verifies small increments, grounding and route arrival without intermediate pose changes. Separate browser checks use real keyboard and mouse events, check rotated house/church clearance and boundary behavior, and return from multiple village positions. The accelerated itinerary uses simulated input time. The instructor's walk will judge pacing, route readability, slope comfort and collision feel at ordinary speed. [Results](phase-2-results.md) · [Instructor checklist](phase-2-instructor-review.md)
