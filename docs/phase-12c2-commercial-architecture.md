# Phase 12C.2 · Commercial architecture

The 16 registered R3 frontages share the accepted [S1 construction](phase-12c1-shop-samples.md). The [live shop rows](../src/worlds/qingming-riverside/handscroll-city.js) select the facade facing the main street at Z −24 m. Narrow and wide openings use their actual bay widths. Handed doors, irregular plaster and timber tones, shutters, loft heights and canopy styles come from the [stable configuration](../scripts/architecture/ordinary-profile.mjs). The five unregistered side-street boxes remain procedural.

The local [Qing Court research](research/qingming-riverside/12-direct-artwork-image-analysis.md) and detail sheets `tile-12-street-compound-and-shopfronts`, `tile-13-courtyard-and-upper-roofs` and `tile-14-shops-and-street` show changes of height, screened bays, deep roof shadows and intermittent shelter. The exact shop uses, post spacing, shade colors and shutter arrangement are reconstruction choices. The sign surfaces are intentionally blank.

## Frontage inventory

Each number below completes the stable ID `city-shop-<number>`. Triangles include the placed window members. Every level fits the stricter S1 allowance of 4,200 / 1,764 / 672, within the host limits of 5,400 / 2,268 / 864.

| Shop | Bays | Front | Cloth | Triangles L0 / L1 / L2 |
|---:|---:|---|---|---:|
| 123 | 3 | +Z | Rolled | 2,638 / 968 / 372 |
| 128 | 3 | −Z | Posted | 2,688 / 1,060 / 464 |
| 153 | 3 | +Z | Rolled | 2,538 / 968 / 372 |
| 155 | 4 | −Z | Short | 3,170 / 1,160 / 444 |
| 174 | 4 | −Z | Rolled | 3,128 / 1,136 / 420 |
| 182 | 3 | +Z | Short | 2,788 / 992 / 396 |
| 189 | 4 | −Z | Posted | 3,340 / 1,228 / 512 |
| 198 | 3 | +Z | Rolled | 2,664 / 968 / 372 |
| 206 | 5 | −Z | Rolled | 3,562 / 1,316 / 468 |
| 215 | 4 | +Z | Posted | 3,250 / 1,228 / 512 |
| 220 | 3 | −Z | Short | 2,772 / 992 / 396 |
| 242 | 3 | +Z | Rolled | 2,664 / 968 / 372 |
| 247 | 4 | −Z | Posted | 3,276 / 1,228 / 512 |
| 255 | 3 | +Z | Rolled | 2,664 / 968 / 372 |
| 262 | 3 | −Z | Short | 2,682 / 992 / 396 |
| 266 | 3 | +Z | Posted | 2,508 / 916 / 428 |

## Sign and material contract

| Inventory semantic | S1 production role | Treatment |
|---|---|---|
| `rendered_wall` | `wall_infill` | Warm plaster with separate stone vertex colors on the skirt and step |
| `timber_frame` | `timber_frame` | Posts, rails, shutters, grille, closed leaves |
| `tile_roof` | `roof_tile` | Gray courses, edge rolls and ridge |
| `cloth_awning` | `awning` | Rolled, suspended or posted cloth |
| `painted_sign` | `timber_frame` | Dark blank timber, distinguishable by the stable attachment ID |

The [authoring kit](../blender/worlds/qingming-riverside/scripts/ordinary_buildings.py) centers a 1.68 × 0.17 m board on the actual door at Y 2.33 m. Its placement-specific `<id>-sign` name survives in the editable scene and in the production root's `signId` extra. The sign joins the timber mesh. Its blank face and two slim edge strips add 36 near triangles and 12 at the other levels without a separate sign material or a text texture. The [production packer](../scripts/architecture/ordinary-export.mjs) records both placement and variant identity.

## Street clearance

The [transformed checks](evidence/phase-12c2/validation/assets.json) retain the signed distance to the painted road edge. At shop 153 low rear geometry extends 0.240 m into the side-street paint. The unchanged building solid extends 0.325 m. Shop 189's post still clears the high street by 0.015 m. Its hem projects 0.139 m over the edge at a clear height of 2.308 m.

The post pairs at shops 128 and 247 already occupy 0.335 m and 0.085 m of the painted street respectively. Their visible posts match the existing 95 mm radius footprints at every level. Shops 215 and 266 retain 2.215 m and 3.315 m to the main painted edge. No post was shifted to improve a distance reading. Check the tighter approaches from both directions, including the side-street turn behind 153.
