# Phase 12C.1 · S1 ordinary shops

S1 tests two of the nine `riverside-shop-modules` placements and borrows the same frontage system for five `commercial-buildings` locations. The R2a pair faces across the settlement road. R3 tests both sides of the commercial street. R4 and the remaining proxies stay as accepted. All seven candidates are exterior studies for instructor review.

## Reading the painting

The local `research-data/qingming-riverside/image-analysis/inventory.json` identifies the supplied `npm-original/img3_4.jpg`, `img3_7.jpg`, `img3_9.jpg`, `img3_12.jpg` and `img3_13.jpg`. Review on 2026-12-13 (Asia/Taipei) used the decoded overviews, the quay and shopfront crops (`tile-04-quays-and-fields.png`, `tile-12-street-compound-and-shopfronts.png`) and the `tile-14-shops-and-street.jpg` detail sheet. [Artwork provenance](research/qingming-riverside/12-direct-artwork-image-analysis.md) · [Regional observations](phase-11c-regional-streetscape.md)

| Visible relationships | Authored interpretation |
| --- | --- |
| Low roof groups leave intervals along the working bank and fenced bend in tiles 4 and 7. | Give the larger store a long gray ridge with short hip returns. Keep the opposite workshop shallow, with an offset closed door and a rolled blind. |
| Market shelter and low roofs overlap along the route in tile 9. | Let some cloth panels shade the counter. Leave other shop timbers exposed and show the tied blind at the door head. |
| Tiles 12–14 show pale panels between dark uprights, repeated grille divisions, sheltered counters and changes of roof height. | Vary bay count, entrance side, shutters, counter panels and loft screens. Use simple timber seats below the eaves, ash-gray tile courses and a low stone step. |

The measured dimensions come from the [world inventory](asset-specifications/qingming-riverside/asset-inventory.json). Bay counts, relative tones, cloth construction and shop identities are artistic decisions. The [Songzhu candidate](phase-12b-production-palace-and-songzhu.md) informs the restrained timber, lattice, stone and tile palette. The shop set omits palace decoration, readable shop names and interiors. No museum imagery enters the assets.

## Placement and cost

The [placement reader](../scripts/architecture/modular-profile.mjs) resolves each ID against its accepted origin and solid. Coordinates below are world X and Z in metres at the common ground Y of 1.20 m. A yaw of 0° faces local +Z toward increasing world Z. A yaw of 180° reverses the frontage while preserving the axis-aligned footprint. Triangle counts include all repeated parts at their placed multiplicity.

| ID | X, Z | Yaw | Bays and shade | LOD0 | LOD1 | LOD2 |
| --- | --- | ---: | --- | ---: | ---: | ---: |
| `west-quay-store` | −121, 33.3 | 180° | 5 short | 3,770 | 1,328 | 480 |
| `quay-side-workshop` | −128, 15.25 | 0° | 3 rolled | 2,362 | 812 | 324 |
| `city-shop-153` | 153, −34.5 | 0° | 3 rolled | 2,502 | 956 | 360 |
| `city-shop-155` | 155, −17.8 | 180° | 4 short | 3,134 | 1,148 | 432 |
| `city-shop-174` | 174, −17.3 | 180° | 4 rolled | 3,092 | 1,124 | 408 |
| `city-shop-182` | 182, −33.9 | 0° | 3 short | 2,752 | 980 | 384 |
| `city-shop-189` | 189, −17.7 | 180° | 4 posted | 3,304 | 1,216 | 500 |

Blender 4.5.17 LTS evaluated the seven profiles at each of three levels. The pre-export check counted triangles per emitted face, checked the four roles, zero base, full height, upper and body bounds, and both post positions and radii. All 21 passed the tighter S1 limits of 4,200 / 1,764 / 672 triangles. The commercial inventory allows 5,400 / 2,268 / 864. The table measures geometry for a single visible building before any reflection pass.

## Footprint and street edge

The [west proxy](../src/worlds/qingming-riverside/handscroll-west.js) uses [two symmetric faces](../src/worlds/qingming-riverside/greybox-parts.js). The shop door faces the road at Z 24 m, so the 13.2 × 6.8 m store takes a half turn inside its 14.2 × 5.403 × 7.94 m envelope. The opposite workshop faces +Z. Neither adds a post along `settlement-road` or `landing-spur`. The [city shop function](../src/worlds/qingming-riverside/handscroll-city.js) already chooses its front by the sign of the offset from Z −24 m. S1 follows that rule. The unchanged collision boxes include 125 mm on each side of the body. Closed door leaves stand above a 169 mm step inside this allowance.

**Inspect the street edge at shop 189.** The two existing 95 mm radius posts remain at X 184.516 and 193.484 m, Z −21.19 m, with 2.32 m height. They clear the Z −21.30 m road edge by 15 mm. The existing overhead awning extends beyond the inventory's main roof box. The sample keeps that exception within the proxy shade footprint. Its hem projects 139 mm over the road edge with 2.308 m clear height, compared with 155 mm and 2.26 m for the proxy. Short shades need no ground supports. Check the underside and both approaches at walking height.

## Reuse and inspection

The [S1 generator](../blender/worlds/qingming-riverside/scripts/modular_shop.py) uses the [ordinary kit](../blender/worlds/qingming-riverside/scripts/modular_buildings.py) and [landmark construction methods](phase-12b-shared-architecture-kit.md). Bodies, hip length, tile counts and screen widths follow the actual spans. Each door stays 1.73 × 2.06 m. Repeated window mullions share geometry. The ID seed selects the stain, plaster, cloth, shutter pattern and door side on four-bay shops. Four roles suffice at every level. Timber uses `timber_frame`, stone uses a cool vertex tint on `wall_infill`, and `roof_tile` and `awning` retain separate surface colors. R3 reuses S1 roles for this experiment. A production R3 material mapping and any sign treatment remain open.

Inspect the counter ledges, shutter thickness, side vents and rafter ends up close. At LOD1 the roof loses individual tile rolls, the loft grille thins and the large window divisions remain. LOD2 retains the stepped roof silhouette, dark closed openings, framing and cloth. Compare the narrow three-bay shop with its four-bay neighbor from across the street, then return toward the water to check whether the taller storefronts compete with the accepted landmarks.
