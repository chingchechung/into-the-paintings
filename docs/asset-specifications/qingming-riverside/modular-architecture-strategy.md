# Modular architecture and supporting assets

Use the Phase 11C road and proxy registrations to determine the first useful families. Keep the main street and side-route openness, docks and ramp levels while adding visible variety. Model only newly approved families after the phase gate. [Asset placements](asset-inventory.json) · [Current regional evidence](../../phase-11c-regional-streetscape.md)

| Family | Reusable structure | Regional variation |
| --- | --- | --- |
| Rural houses and field shelters | Timber frame, wall panel, end profile, compact roof and threshold | Wider setbacks, sparse foreground props, varied roof height and shaded fields |
| Riverside shops and inns | One/two bay module, timber frontage, short awning, roof pitches and signage | Retain open quay space, vary exposed joinery, align street frontage and preserve shore paths |
| Commercial and courtyard buildings | Roof and wall kits, shade supports, corner or grouped bays, solid rear halls | Alternate facade width, setback and roof height, leave side street portals readable, keep round-window variants tied to the research |
| Pavilions, palace and walls | Stone base, open-column pavilion, tiled wall cap, repeated brackets and palace roof/ridge family | Distinct enclosure and island silhouettes, keep terrace through-route and quiet pool view open |
| Docks, quays and crossings | Deck, post, cap and rail kits, low arch and coping pieces | Flush entrances, differentiated short bridge types, reuse small components without moving supports |
| Boats, market stalls and props | Timber hull/wake interfaces, cloth covers, poles, crates and modest sign/rail families | Retain cargo and skiff silhouette distinction, low rig under Rainbow Bridge, quiet garden craft and the existing aisle |

LOD0 should explain the construction at player height. Reduced variants may merge bays, taper details and bake small geometry into material atlases while retaining an identifiable silhouette and any obvious visible access opening. Use instancing where geometry and materials are compatible, vary deterministic accents without proliferating material draws, and retain existing per-cell grouping. Keep ground support and collider definitions external to visible meshes, reusing identity and registered footprints when swapping the proxy for an approved GLB. [Conventions](asset-conventions.md) · [QA and replacement](asset-validation.md)

## Phase 12C.2 production update

The instructor accepted the ten samples and the hybrid rendering direction on 2026-12-13 (Asia/Taipei). The [34-host production registry](../../../src/worlds/qingming-riverside/modular-building-registry.js) now owns only authorized render rows. [Inventory coverage](../../phase-12c2-building-inventory.md) distinguishes the 21 other buildings and two composition roofs. [Resource and placement rules](../../phase-12c2-building-manager.md) and [batching measurements](../../phase-12c2-batching-and-rebuild.md) supersede the prototype estimates for those 34 hosts. No new interior access, shop text or auxiliary replacements are implied.
