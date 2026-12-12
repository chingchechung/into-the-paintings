# Phase 12A Rainbow Bridge production brief

Use the Qing Court version's single-opening stone bridge. Tiles 8 and 9 show raised arch bands around the smooth intrados, courses of large masonry blocks, exposed stair/bank edges, timber rail panels, an active deck market with narrow cloth cover and cargo traffic close to the opening. The bird's-eye view emphasizes the curve and diagonal against water and the silhouetted foreground trees. Walk-height review must still recognize the timber rail rhythm, lightly varied stone paving and distinct landing bases. Carry the cargo scene without obscuring the stone opening. [Direct artwork analysis](../../research/qingming-riverside/12-direct-artwork-image-analysis.md) · [Phase 8 structural study](../../research/qingming-riverside/04-rainbow-bridge-and-hero-assets.md)

Local reference anchors are `img3_8.jpg` and `img3_9.jpg`. Check `tile-08-whole-bridge-and-channel` for overall massing, `tile-08-arch-ring-and-intrados` for ring bands, block alignment and underside, `tile-08-deck-stalls-and-railing` for canopy separation and approach rhythm, `tile-08-passage-cargo-rigging` for the working vessel and `tile-09-cityward-outer-landing` for bank activity. These views support the relative silhouettes. Original stone dimensions, fixings, unseen abutment construction and merchant associations remain design interpretations.

## Protected engineering envelope

| Feature | Working requirement from the accepted runtime |
| --- | --- |
| Origin and axes | World [0, 1.20, 0] is the model pivot at landing datum. X is cross-deck profile, local +Z points to the near bank. |
| Landing and crown | 42.0 m longitudinal extent Z ±21.0 m, width 8.60 m on X, level bank seams at Y 1.20 m. World walking crown Y 6.45 m. |
| Market and exposed rails | Maintain the nominal 3.60 m through-aisle, existing two market rows, bank entrances and rail collision profiles. Structural details must respect stall foundations and deck slope. |
| Arch opening | 20.0 m at existing springing envelope Z ±10.0 m. Preserve the single existing triangulated soffit and connection into masonry abutments. |
| Cargo path | Retain at least the verified conservative 0.605 m triangulated soffit margin. Use the measured cargo swept envelope including bob, roll and pitch and keep both dock approaches clear. |
| Navigation | Keep near-approach, bridge-deck and far-approach supports and their seams. The runtime's sampled deck profile, player speed and collision remain authoritative. |

Use the exported deck and soffit functions when aligning the sculpted or generated surfaces. Read the accepted bridge geometry and cargo clearance tests before setting hard limit planes. The protected arch space applies to the passage and boat clearances, including during environment motion. [Physical bridge source](../../../src/worlds/qingming-riverside/bridge-prototype.js) · [Boat and dock clearance](../../phase-11a-boat-and-actor-integration.md)

## First samples and surface treatment

1. Produce representative swatches from one small part of the deck and arch, using a shared muted warm-grey stone palette. Compare one smoother bedding finish with slight surface relief and one larger joint/edge treatment. Keep radial block orientation legible at the intrados, and keep face courses largely horizontal outside the ring. Use texture detail for fine relief and geometry for the major band silhouettes.
2. Compare two rail bay treatments against the same existing profile and three reference views. Preserve a low and unobstructed linear rhythm when seen through both market rows. Footing and surface samples should stay flush at the accepted standing plane. Recess shallow pavement joints or bake them so no new obstacle appears underfoot.
3. Author approach/abutment pieces with visible foundation stones and ramp transitions. Treat stall pads and support integration as explicit interfaces; do not bake their occupation and all stalls into one combined bridge face. Reuse stone trims and weathering across the arch, stair/abutment face and walkable deck. Keep the underside readable at low elevation and retain the open silhouette from both banks.

Propose LOD0 with the main modeled bands, rail silhouettes and larger paving blocks, budgeted at 26,000 triangles and two shared atlas sets up to 2048 px. LOD1 reduces repetitive masonry and fine joinery. LOD2 uses grouped silhouette geometry and keeps the single arch, parapet profile and market side openness. Verify with controlled viewpoints before introducing switching thresholds. [Budget record](asset-inventory.json) · [Axis and export conventions](asset-conventions.md)

## Phase 12A acceptance checklist

The instructor selected **C2 Refined — Lower Framing** as the working view for Phase 12A. Use eye position `[-22.6, 4.521079, 23.4]` m on `near-bank`, target `[0.2, 2.35, 1.4]` m, 50° vertical FOV, L2, Water B, Medium Batched and a fixed environment time of 6 s. Retain the reviewed porter phase, two background roof masses and four foliage groups in the paired frames. [Runtime reference](../../evidence/phase-11c/refinement/README.md)

- [ ] Compare actual static runtime frames of the proxy and replacement at C2 Refined in both 1250 × 1000 and 1920 × 1080 with the same lighting, water, time and population. Include Blender-to-GLB placement and capture receipts.
- [ ] Look from both banks, from the cargo channel and from the bridge crown. Check the outlines, arch bands, approach slopes, rails and paving at appropriate viewing distances.
- [ ] Walk from bank to bank both ways with normal and Shift movement. Verify rail boundaries, clear aisle, unchanged temporary question access and canonical return with retained progress.
- [ ] Compare the visible deck against the accepted support at the approach, span and crown sample points. Verify the moving boat and its low rig cross the opening without collision. Run the replacement clearance probes and report asset and texture costs on target browsers.
- [ ] Record editable `.blend`, reproducible Python source, self-contained GLB, material and provenance inventory, SHA-256 and geometry analysis. Obtain instructor acceptance of samples before replacing the full proxy.
