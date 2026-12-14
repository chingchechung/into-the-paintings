# Phase 12C.2 · Rural architecture

All five registered R1 buildings use the [accepted H1 generator](../blender/worlds/qingming-riverside/scripts/modular_house.py). The 2026-12-13 (Asia/Taipei) production pass retained the farmhouse's proportions and its views from the stage approach. It left the theater, fields, trees and paths in the [western reach](../src/worlds/qingming-riverside/handscroll-west.js) under their existing ownership.

## Reading and interpretation

The [1736 Qing Court study](research/qingming-riverside/12-direct-artwork-image-analysis.md) supplies context for the local detail sheets. The verified `img3_1.jpg`, `img3_2.jpg` and `img3_4.jpg` entries correspond to `tile-01-fields-and-road`, `tile-02-orchard-and-planting` and `tile-04-quays-and-fields`. The first shows a small roof among the field edges. Trees interrupt sightlines in the orchard. Across the water, pale walls and dark framing appear under a few low roof profiles.

The exact bay spacing, gray clay tiles, closed leaves, lime tones and low stone steps are authored choices. The two-bay sheds have high lights and simple side vents. The cottage uses a short hip, and the farmhouse keeps its bowed gables and visible lintel knees. Compact structures keep a human-scale door. They share the same metric construction rules as the [earlier H1 samples](phase-12c1-rural-house-samples.md).

| ID | Body width × depth in m | Bays | Front yaw | Triangles L0 / L1 / L2 |
|---|---:|---:|---:|---:|
| `orchard-shed` | 6.1 × 4 | 2 | 172.55° | 2,128 / 608 / 248 |
| `far-rural-cottage` | 8.2 × 5.6 | 3 | 0° | 2,440 / 776 / 264 |
| `stage-village-farmhouse` | 8.7 × 6.6 | 3 | 180° | 2,780 / 752 / 284 |
| `stage-village-outbuilding` | 5.8 × 4.2 | 2 | 180° | 2,102 / 608 / 248 |
| `rural-river-shelter` | 6.2 × 4.7 | 2 | 0° | 2,136 / 608 / 248 |

The orchard keeps its original −0.13 radian solid angle plus the half-turn needed for the door. Even at the shed's 2.4 m proxy wall height, the shallow eave starts at 2.516 m and the doorway remains 2.03 m tall. The `far-rural-cottage` faces the working landscape along +Z. The shelter faces the bank road. At LOD0 the latter retains 1.825 m between low geometry and the water limit. All levels stay within the 3,500 / 1,470 / 560 H1 ceilings.

[Placement inventory](evidence/phase-12c2/inventory/coverage.json) · [Transformed geometry](evidence/phase-12c2/validation/assets.json) · [Reproduction and source receipts](phase-12c2-inns-and-special-buildings.md#reproduction)
