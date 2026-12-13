# Phase 12B.1 · Jinming Pool gateway and pavilions

Group C provides three editable R5 assemblies through [landmark_garden.py](../blender/worlds/qingming-riverside/scripts/landmark_garden.py). The [shared kit](phase-12b-shared-architecture-kit.md) supplies painted timber, roof slopes and rolls, eave brackets and posts. The samples retain the accepted walking datums. Ordinary Qingming still shows its existing [garden proxies](../src/worlds/qingming-riverside/handscroll-east.js).

## Reading the artwork

The local `derived-images.json` inventory identifies four garden crops from the owner-supplied 1736 Qing Court scroll. The observations below are from those crops and the indexed detail previews inspected on 2026-12-13 (Asia/Taipei). [Collection record](https://digitalarchive.npm.gov.tw/Collection/Detail/3782?dep=P) · [Source and research restrictions](research/qingming-riverside/12-direct-artwork-image-analysis.md) · [Garden layout](phase-11b-jinming-pool-and-gardens.md)

| Local reference | Visible evidence | Sample interpretation |
| --- | --- | --- |
| `tile-18-jinming-threshold-and-quay` | Tall red columns on pale coursed bases, paired raking members, a high central canopy, smaller roofs, blue-green bands divided into warm panels. | Four circular posts, eight braces, grey tiled hips over the centre, inner shoulders and outer bays. A blank warm panel leaves the inscription unresolved. |
| `tile-18-wall-and-pavilions` | Gold-edged green roofs and cool painted eaves sit above thin red supports and pale stone terraces. | A small number of coloured bracket blocks and restrained ochre accents distinguish the pool buildings from the gateway. |
| `tile-19-causeway-and-island` | A broad stretch of water separates the shore from rail-lined approaches to open, green-roofed bays. | A low single canopy with a narrow ochre ridge cap keeps sight lines across the island open. The accepted level causeway stays in place. |
| `tile-20-garden-roofs-terraces-and-rocks` | Swept corners, a raised crown and a second roof line above the garden terrace, green and ochre roof surfaces, framed blue-green trim. | The outlook uses a broad ochre lower skirt and a narrower green upper roof with a short ridge and a simple stacked finial. Its upper drum is closed scenery. |

Column spacing, the hidden frame, ceiling, joinery, precise paint tones, roof sections and heights are authored for this project. No museum pixels enter materials or exports. The gateway uses `vermilion_timber`, `painted_fascia`, `tile_roof` and `stone_plinth`. Both pavilion variants use `painted_timber`, `stone_plinth`, `roof_tile_green` and `roof_tile_gold`. Painted member tints distinguish the darker ties and blue-green fascia while retaining one timber slot per pavilion.

## Placement and clearance

The [asset inventory](asset-specifications/qingming-riverside/asset-inventory.json) and [walking layout](../src/worlds/qingming-riverside/handscroll-layout.js) define the engineering reference. All dimensions below are metres. Apply the pivot and yaw once at unit scale.

| Asset and builder | World pivot | Yaw | Local width × height × depth | Lowest overhead above walking surface |
| --- | --- | --- | --- | --- |
| `garden-ceremonial-gateway` · `gateway` | [386, 1.20, 24] | π/2 | 14 × 6.72 × 4 | 4.44 in the central passage, 3.69 in the wings |
| `garden-pavilions` · `island` | [439, 1.20, 47.1] | 0 | 6.84 × 4.22 × 6.05 | 2.855 |
| `garden-pavilions` · `outlook` | [480, 2.80, 24.7] | 0 | 11.24 × 7.10 × 9.25 | 3.655 |

Gateway plinths are 0.98 m square at local X ±3.12 and ±6.10. The inner pair leaves 5.26 m clear along local Z, which points toward world +X. Brace seats stand 0.58 m outboard at Z ±0.92. Both pavilion grids use 0.48 m square plinths at the proxy column centres. The island uses (±2.418, ±1.924) in X/Z, leaving 4.356 m across the causeway approach and 3.368 m through the side bays. The outlook uses (±4.134, ±3.108), leaving 7.788 m and 5.736 m respectively. The existing terrace route toward Q05 at world (483, 24) runs through the latter opening at local Z −0.70. The platform edges, causeway rails and terrace parapets remain separate.

An in-memory Blender 4.5.17 probe of the generated components found all pieces connected by surface contacts. A 101 × 101 upward ray grid over each central bay returned the three specified minimum heights within 0.001 mm. Lateral rays at the stone courses checked the clear widths. The initial probe found shared hip rolls extending up to 17 mm outside the nominal width on each side and coplanar beam faces. The kit setback and small joint offsets in the garden frame resolved these findings in the repeated probe. These are authoring checks. Full traversal with production assets remains a later gate.

## Construction cost

| Assembly | Editable meshes | Sample triangles | Candidate LOD0 / LOD1 / LOD2 per placement |
| --- | ---: | ---: | ---: |
| Gateway | 287 | 7,612 | 10,800 / 4,536 / 1,728 |
| Island | 143 | 3,200 | 9,300 / 3,906 / 1,488 |
| Outlook | 267 | 6,060 | 9,300 / 3,906 / 1,488 |

The two pavilion samples together use 9,260 triangles. At the inventory ceilings their two placements would cost 18,600 / 7,812 / 2,976 triangles. Adding one gateway gives 16,872 current sample triangles or 29,400 / 12,348 / 4,704 at the respective future caps per complete pass. Water B may submit visible geometry again. The shared pavilion frame derives separate roof forms and column spacings for the two placements. A future reduction should preserve the stepped roof silhouette and all clear openings while simplifying individual tile rolls, mullions and bracket blocks first. Keep the island's lighter construction if the instructor accepts the two configurations.
