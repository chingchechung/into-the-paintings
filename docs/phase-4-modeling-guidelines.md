# Phase 4 architectural sample conventions

## Authoring and origin

Use metres. In Blender, +Z is up and the principal façade faces −Y. The Blender glTF exporter maps this to +Y up and +Z facing outward at runtime. The origin is centred on the model's footprint in plan and at the underside of the footing vertically. The exported root carries the anchor ID, footprint and plinth depth. An exported façade marker checks the actual glTF positive-Z boundary.

The source anchor records specify the existing plan dimensions and +Y yaw. The terrain foundation samples nine points on that rotated footprint. Its bottom is 0.21 m below the lowest sample and the wall base is 0.12 m above the highest sample. Generate the plinth to span those heights. Both the proxies and detailed models use this same placement function. Export only the two approved Phase 4.1 assets at their exact footprint and yaw. [Accepted five anchors](phase-3-world-layout.md#five-replacement-anchors) · [Shared placement source](../src/world/village.js)

## Geometry and materials

Model the massing, depth of door and window reveals, structurally important trim, roof edges, thresholds and steeple shape. Use the shared stone, lime plaster, wood, tile and warm glazing vocabulary. The church's nave, tower and steeple form one silhouette at the painting view. The house retains the gable and two-storey mass. Generated textures carry repetitive fine surface relief. Both models remain solid exterior obstacles.

Keep source meshes individually named in the editable collection. Use the dimension parameters at the top of each script to change approved sizes in a controlled revision. The export pass retains the packed source on disk, evaluates mesh geometry, applies rotation and scale, then batches equivalent material sets. It exports self-contained glTF 2.0 with normals, authored UVs, node extras and the Y-up conversion. Hierarchy and material labels remain useful in the exported inspection statistics. Geometry and texture source files resolve from their scripts, with an optional output root for a repeat build. [Common exporter](../blender/scripts/common.py) · [Church specification](phase-4-church.md) · [House specification](phase-4-house-sample.md)

## Collision and placement

The gameplay collision uses the accepted oriented rectangular footprints, docked to the exact terrain origin and yaw. Textured high eaves and trim can extend past a footprint above head height. Measured protrusions of the samples in the 1.66 m eye-height clearance band stay inside 0.15 m beyond the original footprint, within the 0.32 m player clearance. Use the measured envelope and nearby pavement when evaluating further samples. Traverse the roads and test walls at both approved speeds.

The world shows its original proxies during startup and requests the two GLBs after the first frame. Each sample independently checks root, dimensions, front marker, terrain plinth and required decoded materials before the runtime places it at the anchor and removes its proxy instances. A missing, corrupt or invalid sample leaves the relevant proxy visible and reports the cause in diagnostics. No collision is derived from individual render triangles. [Runtime placement and fallback](../src/architecture.js) · [Camera and road baseline](phase-3-camera-transition.md)
