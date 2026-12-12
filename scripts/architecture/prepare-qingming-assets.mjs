import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { archMeshClearance, bridgeDimensions, deckHeight } from '../../src/worlds/qingming-riverside/bridge-prototype.js';
import { timberBridge, timberHeight } from '../../src/worlds/qingming-riverside/handscroll-layout.js';
import { prototypeBoatClearance } from '../../src/worlds/qingming-riverside/river-prototype.js';
import { cameraCandidates, recommendedPrototype } from '../../src/worlds/qingming-riverside/visual-prototype.js';

const worldId = 'qingming-riverside';
const round = (value) => Number(value.toFixed(5));
const localCoordinateSystem = { units: 'm', width: '+X', up: '+Y', forward: '+Z', handedness: 'right' };
const boat = prototypeBoatClearance({ bankEdge: 12.73, archSoffit: archMeshClearance });
const bankY = bridgeDimensions.landingHeight;

export function prepareInventory(layout) {
  const byId = new Map(layout.assets.map((asset) => [asset.id, asset]));
  function fromProxy(id, { size, yaw, note } = {}) {
    const proxy = byId.get(id);
    assert(proxy, `Missing runtime landmark ${id}`);
    return {
      proxyId: id,
      region: proxy.region,
      worldOriginM: proxy.position.map(round),
      worldYawRadians: round(yaw ?? proxy.yawRadians),
      localDimensionsM: (size ?? proxy.size).map(round),
      adjacentRoads: proxy.adjacentRoadIds,
      adjacentWater: proxy.adjacentWaterIds,
      nearbyColliderIds: proxy.footprintIdsCenteredWithinEnvelope,
      existingOpenings: proxy.walkableEntrances ?? [],
      ...(note ? { note } : {}),
    };
  }
  const spec = ({ id, category = 'modular-family', folder = 'architecture', refs, observed, authored, proxies,
    ground = 'Ground contact at the authored base elevation of each placement.',
    pivot = 'Local origin centered on the ground footprint.',
    walking = 'Existing route stays on the surrounding support. No public interiors.',
    collider = 'Retain the relevant current simplified footprints and body-height intervals.',
    openings = 'Exterior access only. Keep paths and street frontage clear.',
    overhead = 'Preserve the approach clearance of the existing proxy.',
    water = 'Keep the current separation from the water or drainage edge.',
    animation = 'Static meshes.', materials, budget, textures = 1, count, checks = {}, stage = '12C' }) => ({
    id, worldId, category, regions: [...new Set(proxies.map(({ region }) => region))],
    artisticReference: 'Along the River During the Qingming Festival, National Palace Museum Qing Court version (1736)',
    localResearchImages: refs,
    directlyObserved: observed, inferredOrAuthored: authored,
    currentWorldPlacement: proxies,
    orientation: 'Positive world yaw turns local +Z toward world +X. Loaded assets use unit scale at their placement transforms.',
    dimensionsOrder: ['localXWidth', 'localYHeight', 'localZLength'], localCoordinateSystem,
    originAndPivot: pivot, groundContact: ground, walkableSurfaces: walking, collisionFootprints: collider,
    requiredEntryOpenings: openings, overheadClearance: overhead,
    nearbyRoadsAndTerrain: 'See each instance’s adjacent road IDs and the current ground datum. Register both against the Phase 11C support layout before replacing a proxy.',
    waterAndBoatClearance: water, requiredMaterialSlots: materials, animationRequirements: animation,
    suggestedLod: [
      'LOD0: public eye-level approach and canonical silhouette with openings visible.',
      'LOD1: main roof, span, openings and silhouette. Bake fine detail.',
      'LOD2: combined far silhouette with preserved negative space at landmarks.',
    ],
    proposedTriangleBudget: { lod0: budget, lod1: Math.floor(budget * .42), lod2: Math.floor(budget * .16) },
    proposedTextureBudget: { sharedAtlasSets: textures, maxEdgePx: category === 'unique-hero' ? 2048 : 1024,
      note: 'Atlas size is a provisional cap per set. Share packed roughness maps, reuse materials and measure resident mip costs with actual instances.' },
    expectedInitialInstanceCount: count ?? proxies.length,
    authoringSource: `blender/worlds/${worldId}/${folder}/${id}.blend`,
    generatorSource: `blender/worlds/${worldId}/scripts/${id}.py`,
    runtimeGlb: `assets/worlds/${worldId}/${folder}/${id}.glb`,
    validationRequirements: ['Decode self-contained GLB, validate finite mesh data, bounds, local pivot, orientation, materials and texture inventory.',
      'Compare authored asset bounds and near-player geometry with the registered footprint. Walk adjacent approaches at both paces in context.',
      'Review near, middle and distant compositions in L2 and observe Water B where applicable. Record the GLB SHA-256 and measured resource counts.'],
    machineClearanceChecks: {
      maxLocalSizeM: [0, 1, 2].map((axis) => round(Math.max(...proxies.map(({ localDimensionsM }) => localDimensionsM[axis])) + .35)),
      ...checks,
    },
    approvalStatus: 'working-specification', proposedPhase: stage,
  });
  const westDoor = fromProxy('city-gate', { size: [14.5, 16.8, 13.1], note: 'Working gate-and-tower envelope in local axes. Through-passage is 7.2 m deep.' });
  const entries = [];
  entries.push(spec({ id: 'rainbow-bridge', category: 'unique-hero', folder: 'hero-assets', stage: '12A',
    refs: ['img3_8.jpg', 'img3_9.jpg', 'tile-08-whole-bridge-and-channel', 'tile-08-arch-ring-and-intrados', 'tile-08-deck-stalls-and-railing', 'tile-09-cityward-outer-landing'],
    observed: 'A single stone opening, raised concentric arch bands, readable block joints, timber rails, paired market rows and a moving cargo craft in the channel.',
    authored: 'The protected prototype defines the profile, rail envelopes, aisle width, landing heights and dock ties. Hidden foundations, joint measurements and timber attachment details remain design choices.',
    proxies: [fromProxy('rainbow-bridge', { note: '5.25 m denotes walking crown rise over the landing. Rails, soffit and stalls add separate vertical extent.' })],
    ground: 'World [0, 1.2, 0] uses the landing datum. Negative local Y contains masonry and soffit below the walking deck.',
    pivot: 'Midspan centered on the landing datum, local +Z toward the near bank.',
    walking: 'Preserve deckHeight on Z = −21…+21 m and the three existing support patches. Ground both bank seams at Y 1.20 m and the crown at Y 6.45 m.',
    collider: 'Retain the bridge-side rail and stall footprints with height functions sampled from the accepted deck. Rendering mesh and solver profile remain independent.',
    openings: 'Retain the approximately 3.6 m market aisle and both approach seams. Preserve one 20 m-wide arch opening.',
    overhead: 'Keep the full aisle clear at player standing height. Cargo must retain the accepted triangulated soffit and passing space.',
    water: `Old cargo clearance ${round(boat.arch)} m to mesh soffit. Moving envelope outer |Z| ${round(boat.bridgeCrossingOuterZ)} m and top Y ${round(boat.bridgeCrossingTopY)} m include tilt and bob.`,
    materials: ['stone_body', 'stone_arch_trim', 'stone_paving', 'timber_rail'], budget: 26000, textures: 2,
    checks: {
      deckRaySamplesM: [-21, -17, -13, -10, -5, 0, 5, 10, 13, 17, 21].map((z) => [0, round(deckHeight(z) - bankY), z]),
      deckToleranceM: .025, maxLocalSizeM: [8.75, 9.3, 42.23],
      protectedBoxesM: [{ label: 'cargo swept clearance', min: [-4.31, -bankY, round(-boat.bridgeCrossingOuterZ)],
        max: [4.31, round(boat.bridgeCrossingTopY - bankY + boat.arch), round(boat.bridgeCrossingOuterZ)] }],
    },
  }));
  entries.push(spec({ id: 'large-wooden-bridge', category: 'unique-hero', folder: 'hero-assets', stage: '12B',
    refs: ['img3_15.jpg', 'tile-15-deck-supports-and-rail', 'tile-15-bank-neighborhood-in-context'],
    observed: 'Inclined timber ends flank a flatter center, side rails and repeated trestles with diagonal bracing.',
    authored: 'The greybox fixes the walkable footprint, dry approach slope, open center bay and trestle placement. Below-water construction is unresolved.',
    proxies: [fromProxy('large-wooden-bridge')], ground: 'World [320, 1.2, 0], timber landing datum.',
    pivot: 'Midspan at the landing datum. Local +Z points toward the near bank.',
    walking: 'Reuse timberHeight and the two 8 m ramps. The 26 m center deck remains at world Y 3.90 m.',
    collider: 'Keep elevation-aware timber-side-railing, bounded deck supports and existing disconnection from water.',
    openings: 'Retain both 9 m-wide deck landing envelopes and the open central corridor. Existing rail collision limit at the right is X 323.90 m.',
    overhead: 'Deck top is uncovered. Midspan soffit at world Y 3.64 m. Keep trestles clear of the center bay.',
    water: 'Commercial river at Y 0 m. Preserve the existing 3.64 m midspan soffit and open bay. Cargo traffic here is reserved for a later review.',
    materials: ['deck_planks', 'frame_timber', 'rail_timber', 'stone_footing'], budget: 19000,
    checks: {
      deckRaySamplesM: [-21, -17, -13, -8, 0, 8, 13, 17, 21].map((z) => [0, round(timberHeight(z) - bankY), z]),
      deckToleranceM: .025, maxLocalSizeM: [9.23, 5.6, 42.35],
      protectedBoxesM: [{ label: 'open timber bay at midspan', min: [-4.45, -1.17, -.35], max: [4.45, 2.42, .35] }],
    },
  }));
  entries.push(spec({ id: 'city-gate-and-tower', category: 'unique-hero', folder: 'hero-assets', stage: '12B',
    refs: ['img3_11.jpg', 'tile-11-wall-tower-and-through-route', 'tile-11-tower-eaves-and-columns', 'tile-11-portal-masonry-and-stonework'],
    observed: 'A stone wall with a recessed arched portal and studded leaves supports layered tiled roofs, a tower and regular battlements.',
    authored: 'The tunnel, open leaf positions, blocked wall-top and tower proportions are playable-world decisions.',
    proxies: [westDoor], ground: 'World [111, 1.2, −24], centered at the existing street floor.',
    pivot: 'Passage center at road grade. Local +Z points along the main road to world +X.',
    walking: 'Ground stays on city-bank through the entire tunnel. No door motion or interior levels.',
    collider: 'Keep city-wall side bodies, opened-leaf footprints, and the conservative city-gate-vault soffit.',
    openings: 'Nominal masonry width 5.60 m, tunnel depth 7.20 m. Both ends remain open.',
    overhead: 'Protect the 2.80 m spring line and 4.90 m crown above road datum. Compare full arch profile before approval.',
    materials: ['wall_masonry', 'stone_trim', 'tile_roof', 'timber_frame', 'painted_fascia', 'door_timber'], budget: 21000, textures: 2,
    checks: { protectedBoxesM: [
      { label: 'main portal below spring', min: [-2.57, .035, -3.605], max: [2.57, 2.75, 3.605] },
      { label: 'portal crown', min: [-.18, 2.70, -3.605], max: [.18, 4.86, 3.605] },
    ] },
  }));
  entries.push(spec({ id: 'city-wall-modules', stage: '12B',
    refs: ['img3_11.jpg', 'tile-11-wall-tower-and-through-route', 'tile-11-roof-timber-and-city-stone'],
    observed: 'Regular crenellation, long courses and pale footings continue from the gate along the bank.',
    authored: 'The proxy reserves 38 m along the far bank, split around the gate. Reusable straight sections and end caps use this combined envelope.',
    proxies: [fromProxy('city-wall', { note: 'Combined span. Keep separate module placement anchors within the flanks when the kit is approved.' })],
    count: 2, openings: 'Leave the city-gate opening, drainage crossing and both through approaches intact.',
    collider: 'Keep the two city-wall flank volumes. No wall-top player access.', materials: ['wall_masonry', 'stone_footing', 'stone_coping'], budget: 3400,
  }));
  entries.push(spec({ id: 'small-wooden-crossings', folder: 'architecture', stage: '12C',
    refs: ['img3_2.jpg', 'tile-02-scholar-crossing'], observed: 'A short wooden crossing joins raised field paths across a narrow break.',
    authored: 'Level plank crossing, side guards and the X-aligned approach complete the primary route.',
    proxies: [fromProxy('scholar-crossing', { size: [7, 1, 6], yaw: Math.PI / 2 })],
    pivot: 'Center of finished deck; local +Z points along the eastbound route.',
    walking: 'Retain rural-crossing support over X −218…−212 m at Z 21–28 m.',
    collider: 'Keep scholar-crossing-rail on both sides; leave both ends unobstructed.',
    openings: '7 m-wide deck envelope, with clear center through both bank seams.',
    materials: ['worn_planks', 'post_timber', 'stone_abutment'], budget: 2700,
  }));
  entries.push(spec({ id: 'small-stone-crossings', refs: ['img3_11.jpg', 'img3_16.jpg', 'img3_19.jpg', 'tile-16-secondary-low-arch', 'tile-19-causeway-and-island'],
    observed: 'At least one low opening has a stone intrados. A different stone deck and rails lead to an island platform.',
    authored: 'Use variants for the drainage approaches and garden causeway while retaining their three distinct spans and support IDs.',
    proxies: [fromProxy('city-short-crossing', { size: [7, 1.02, 6], yaw: Math.PI / 2 }),
      fromProxy('waterfront-low-arch', { size: [7, .88, 4], yaw: Math.PI / 2 }), fromProxy('jinming-garden-crossing')],
    pivot: 'Deck center at finished floor. Local +Z follows the route.',
    walking: 'Retain gate-crossing, waterfront-crossing and pool-causeway supports at Y 1.20 m. Keep separate island landing.',
    openings: 'Keep the stone footbridge central routes at existing widths. Causeway clear width 3.49 m between rails.',
    collider: 'Retain stone parapets and pool-causeway-railing. Keep the minor crossing notched where the drainage cut requires it.',
    materials: ['masonry', 'deck_stone', 'parapet_or_rail'], budget: 4100,
  }));
  entries.push(spec({ id: 'riverside-shop-modules', refs: ['img3_4.jpg', 'img3_7.jpg', 'img3_9.jpg', 'tile-04-quays-and-fields', 'tile-09-cityward-outer-landing'],
    observed: 'Simple timber posts and tiled or awning-covered waterside shopfronts sit behind open bank routes.',
    authored: 'Modular bays vary eave height, frontage and trim. Preserve setbacks toward the bridge rather than repeating one mass.',
    proxies: ['west-quay-store', 'west-storage-wing', 'quay-side-workshop', 'west-river-dwelling', 'bridgeward-shop-row',
      'far-bank-outlying-shops', 'working-bank-storehouse', 'working-bank-shop', 'eastern-bank-shop'].map((id) => fromProxy(id)),
    materials: ['timber_frame', 'wall_infill', 'roof_tile', 'awning'], budget: 4200,
  }));
  entries.push(spec({ id: 'rural-houses', refs: ['img3_1.jpg', 'img3_2.jpg', 'img3_4.jpg', 'tile-01-fields-and-road', 'tile-02-orchard-and-planting', 'tile-04-temple-stage'],
    observed: 'Low field shelters and spaced tiled roofs sit in broad cultivated land and tree pockets.',
    authored: 'Vary the cottage, orchard shed and farm outbuilding as a family. The theater remains a separate raised proxy.',
    proxies: ['orchard-shed', 'far-rural-cottage', 'stage-village-farmhouse', 'stage-village-outbuilding', 'rural-river-shelter'].map((id) => fromProxy(id)),
    materials: ['lime_wall', 'timber_frame', 'roof_tile', 'stone_threshold'], budget: 3500,
  }));
  entries.push(spec({ id: 'commercial-buildings', refs: ['img3_12.jpg', 'img3_13.jpg', 'tile-12-street-compound-and-shopfronts', 'tile-14-shops-and-street'],
    observed: 'Continuous public frontages combine tiled end profiles, shop openings and awnings of different widths.',
    authored: 'Play-space frontages mix setbacks, awning strips, corner shop heights and sign positions. Optional interiors remain out of scope.',
    proxies: [...byId.keys()].filter((id) => id.startsWith('city-shop-')).map((id) => fromProxy(id, {
      yaw: byId.get(id).position[2] < -24 ? 0 : Math.PI,
      note: 'Proposed Local +Z faces the street. The existing procedural main body is symmetric, with front props instantiated on the street-facing side.',
    })), collider: 'Use city-shop solids and individual city-awning-post footprints where present; retain associated allowances for adjacent routes and Q03.',
    materials: ['rendered_wall', 'timber_frame', 'tile_roof', 'cloth_awning', 'painted_sign'], budget: 5400,
  }));
  entries.push(spec({ id: 'inns-and-restaurants', refs: ['img3_12.jpg', 'img3_14.jpg', 'tile-12-street-compound-and-shopfronts', 'tile-14-shops-and-street'],
    observed: 'Taller street-side volumes and sheltered fronts punctuate rows of smaller shops.',
    authored: 'The western inn-front and city inn are visual planning roles. Their identification and interior use remain uncertain.',
    proxies: [fromProxy('city-inn-proxy'), fromProxy('west-inn-front', { yaw: Math.PI, note: 'Front faces the settlement road.' })],
    materials: ['plaster_wall', 'timber_gallery', 'roof_tile', 'stone_sill', 'awning'], budget: 7600,
  }));
  entries.push(spec({ id: 'courtyard-buildings', refs: ['img3_13.jpg', 'tile-13-courtyard-and-upper-roofs', 'tile-12-street-compound-and-shopfronts'],
    observed: 'Successive walls, courts and varied roof silhouettes appear behind the commercial frontage.',
    authored: 'The current city court permits a short public approach. The neighboring pale domed volume is a separate visual variant with uncertain use.',
    proxies: [fromProxy('city-residential-courtyard'), fromProxy('city-domed-pavilion')],
    walking: 'Retain approach from city-side-street-loop to the court, with the closed rear hall outside the route.',
    openings: 'Preserve the currently open court entry from +Z and the individual portal column clearance. This excludes interiors.',
    collider: 'Retain city-courtyard-wall, city-courtyard-post, city-courtyard-rear-hall and the distinct domed structure.',
    materials: ['court_wall', 'weathered_plaster', 'roof_tile', 'courtyard_paving', 'round_window_trim'], budget: 7400,
  }));
  entries.push(spec({ id: 'songzhu-hall-candidate', category: 'unique-hero', folder: 'hero-assets', stage: '12B',
    refs: ['img3_14.jpg', 'tile-14-songzhu-approach-candidate', 'tile-15-bank-neighborhood-in-context'],
    observed: 'The selected reach contains roofed compounds, planted forecourts and legible commercial approaches.',
    authored: 'The placement is a candidate envelope for Songzhu Hall. Roof layering and forecourt massing are proposals. Its identification is unverified.',
    proxies: [fromProxy('songzhu-hall-candidate')], openings: 'Public street frontage only. Preserve the working-waterfront view toward the timber crossing.',
    materials: ['timber_frame', 'tile_roof', 'wall_infill', 'stone_plinth'], budget: 13000,
  }));
  entries.push(spec({ id: 'garden-ceremonial-gateway', category: 'unique-hero', folder: 'hero-assets', stage: '12B',
    refs: ['img3_18.jpg', 'tile-18-jinming-threshold-and-quay', 'tile-18-wall-and-pavilions'],
    observed: 'A vermilion, braced, roofed gate marks the threshold beside a long warmly colored wall and quay.',
    authored: 'The gate frames the continuous land route and retains a central clear bay. No exact historical bay dimensions are assumed.',
    proxies: [fromProxy('jinming-ceremonial-gate', { size: [14, 6.72, 4], note: 'Local +Z turns toward the eastbound approach axis.' })],
    pivot: 'Central walkway datum at Y 1.20 m.', walking: 'Keep the garden-bank support continuous through both portals.',
    collider: 'Preserve column plinths, side braces and overhead center beam.', openings: '5.26 m clear opening between plinths; entry in both directions.',
    overhead: 'Keep 4.44 m clear above the walkway in the central bay.',
    materials: ['vermilion_timber', 'painted_fascia', 'tile_roof', 'stone_plinth'], budget: 10800,
    checks: { protectedBoxesM: [{ label: 'garden gateway opening', min: [-2.60, .035, -2], max: [2.60, 4.40, 2] }] },
  }));
  entries.push(spec({ id: 'garden-pavilions', stage: '12B', refs: ['img3_19.jpg', 'img3_20.jpg', 'tile-19-causeway-and-island', 'tile-20-garden-roofs-terraces-and-rocks'],
    observed: 'Open column bays and roofed structures stand on rail-edged island and terrace platforms.',
    authored: 'Offer one open island and one two-tier terrace variation. Keep the garden overlook clear across water toward the palace.',
    proxies: [fromProxy('jinming-island-pavilion'), fromProxy('garden-outlook-pavilion')],
    walking: 'Retain pool-island and garden-terrace supports with their respective land/causeway and ramp entries.',
    openings: 'Preserve open column bays and the garden-pool-causeway approach. Keep the Q05 approach on the raised terrace.',
    overhead: 'Island canopy soffit about 2.85 m above its support; preserve terrace canopy clearance.',
    collider: 'Keep post plinths, canopy height bands and platform-edge rails.',
    materials: ['painted_timber', 'stone_plinth', 'roof_tile_green', 'roof_tile_gold'], budget: 9300,
  }));
  entries.push(spec({ id: 'palace-buildings', stage: '12B', refs: ['img3_20.jpg', 'img3_21.jpg', 'tile-20-garden-roofs-terraces-and-rocks', 'tile-21-palace-quay-and-boats'],
    observed: 'Layered roof masses rise behind formal steps, terraces, painted timber and planted rocks.',
    authored: 'Use modular base, hall and wing components in the approved waterside sightline. Interiors and unshown rear elevations remain open.',
    proxies: ['garden-palace-central', 'garden-palace-wing', 'garden-palace-south-gate'].map((id) => fromProxy(id)),
    collider: 'Keep existing solid podium/body footprints and garden promenade separation.',
    materials: ['stone_podium', 'warm_wall', 'colored_timber', 'roof_tile', 'corbel_trim'], budget: 14500,
  }));
  entries.push(spec({ id: 'quays-and-docks', refs: ['img3_4.jpg', 'img3_7.jpg', 'img3_18.jpg', 'tile-04-quays-and-fields', 'tile-18-water-revetment-and-bank'],
    observed: 'Water-contact stonework, quay faces, timber landing structures and working space separate the waterline from nearby paths.',
    authored: 'Author dock and bank-wall kits independently. The recorded sites include solid shore revetment as well as walkable decks.',
    proxies: [fromProxy('west-dock', { size: [6, 2.14, 5] }), ...['near-dock', 'far-dock'].map((id) => fromProxy(id, {
      size: [2.45, 1.48, 4.23], note: 'Structural envelope includes posts down to Y −0.10 and joists beyond the walkable board edge.',
    })), fromProxy('working-waterfront-dock', { size: [4, 2.08, 3.6] }), fromProxy('jinming-pool-quay')],
    ground: 'Finished deck sits at world Y 1.20 m with posts descending toward water Y 0.',
    pivot: 'Deck midpoint at finished top; visible members may extend below the pivot.',
    walking: 'Link west-dock, near-dock, far-dock and waterfront-dock only through their existing shore portals. Revetment is scenery.',
    collider: 'Keep side and outer rail limits per location, land ends open, and water excluded from player supports.',
    openings: 'Maintain flush entry matching bank datum and dock bounds for each site.',
    water: 'Maintain lower posts and joists inside the approved hull clearance. At the core docks retain the existing 3.061 m conservative cargo-to-dock margin.',
    materials: ['quay_stone', 'deck_planks', 'cut_timber', 'iron_fastening'], budget: 4400,
    checks: { maxLocalSizeM: [10.35, 3.25, 5.35] },
  }));
  const boatProxy = (id) => {
    const { size, yawRadians } = byId.get(id);
    return fromProxy(id, { size: [size[2], size[1], size[0]], yaw: yawRadians + Math.PI / 2,
      note: 'Waterline origin. Local +Z bow replaces the procedural +X hull axis. Keep animated roll and pitch on the current parent and apply a fixed +π/2 heading correction once on the child.' });
  };
  entries.push(spec({ id: 'working-cargo-boats', folder: 'boats', refs: ['img3_5.jpg', 'img3_8.jpg', 'tile-05-cargo-masts-and-hull', 'tile-08-passage-cargo-rigging'],
    observed: 'Loaded planked hulls carry low covered sections and working rigging. Lines, loads and oars frame the passing vessel.',
    authored: 'The bridge vessel uses a lowered-rig route variant, translational loop and deterministic bob/roll/pitch. Moored landings have separate smaller envelopes.',
    proxies: ['rainbow-cargo', 'moored-cargo-vessel', 'working-waterfront-moored-junk'].map(boatProxy),
    ground: 'World water datum Y 0. Authored hull can extend below the waterline.',
    pivot: 'Waterline, longitudinal and beam center. Local +Z bow.',
    walking: 'Decorative/non-boardable. Player retains the existing land, bridge and dock solver.',
    collider: 'Do not add a player collider or move existing support limits. Preserve boat-clearance volume used by the river route.',
    openings: 'Keep the river channel and both working quay entry paths.', overhead: 'Preserve low-rig shape and height budget throughout the arch crossing.',
    water: `Moving cargo model extents local ±${boat.cargoEnvelope.halfWidth} m beam, ±${boat.cargoEnvelope.halfLength} m longitudinal, Y ${boat.cargoEnvelope.bottom}…${boat.cargoEnvelope.top} m before animation. Preserve measured boat margins.`,
    animation: 'Runtime deterministic boat root animation. Keep named oar pivots if the approved motion is reused. No required baked animation.',
    materials: ['hull_planks', 'rigging', 'cloth_cover', 'cargo', 'timber_deck'], budget: 10600,
  }));
  entries.push(spec({ id: 'small-covered-boats', folder: 'boats', refs: ['img3_6.jpg', 'img3_10.jpg', 'img3_21.jpg', 'tile-06-small-covered-vessel', 'tile-10-decorated-river-boat', 'tile-21-palace-quay-and-boats'],
    observed: 'Covered river craft and smaller waterside boats carry curved canopies, with a different silhouette from the cargo junk.',
    authored: 'Keep the far-bank skiff and the Jinming Pool ornamental craft distinct. Pool craft stays apart from the commercial routing.',
    proxies: ['rainbow-skiff', 'jinming-pool-boat'].map(boatProxy), ground: 'Waterline Y 0 with the existing mooring offsets and optional visual bob.',
    pivot: 'Waterline centered at the hull; local +Z bow.', walking: 'Decorative/non-boardable.',
    collider: 'No walking collider. Preserve existing separation from docks and moving cargo.',
    water: `Core skiff extents local ±${boat.skiffEnvelope.halfWidth} m beam, ±${boat.skiffEnvelope.halfLength} m longitudinal and Y ${boat.skiffEnvelope.bottom}…${boat.skiffEnvelope.top} m before motion.`,
    animation: 'Keep the skiff’s floating pose. Pool craft can use its existing stationary pose.',
    materials: ['hull_planks', 'woven_cover', 'timber_posts', 'rope'], budget: 4800,
  }));
  const nearRailStalls = Array.from({ length: 9 }, (_, i) => [-2.87, -16 + i * 3.65, 0]);
  const farRailStalls = Array.from({ length: 9 }, (_, i) => [2.87, -14.65 + i * 3.65, Math.PI]);
  const bankStalls = [[-12, 25.7], [-6.4, 28.6], [7.5, 26.3], [12.2, 29.6], [25, 25.7],
    [-17, -19.4], [-9, -24], [8, -21.5], [21, -20]].map(([x, z]) => [x, z, z > 0 ? Math.PI / 2 : -Math.PI / 2]);
  const marketPositions = [...nearRailStalls, ...farRailStalls, ...bankStalls].map(([x, z, yaw], i) => ({
    proxyId: `market-stall-${i + 1}`, region: 'R2b', worldOriginM: [x, round(i < 18 ? deckHeight(z) : bankY), round(z)],
    worldYawRadians: round(yaw + Math.PI / 2), localDimensionsM: [2.32, 2.185, 1.76],
    adjacentRoads: ['rainbow-market-route'], adjacentWater: ['main-river'],
    nearbyColliderIds: ['stall-post', 'counter-body', 'counter-top', 'cargo-crate', 'cargo-lid', 'stall-canopy', 'stall-canopy-eave'],
    existingOpenings: [], note: 'Phase 11B bridge/shore slot. Yaw converts the current local +X eave side to a production +Z front.',
  }));
  entries.push(spec({ id: 'market-stalls', folder: 'props', refs: ['img3_8.jpg', 'img3_9.jpg', 'tile-08-deck-stalls-and-railing', 'tile-09-cityward-outer-landing'],
    observed: 'Market activity uses repetitive but varied pitched cloth, stall furniture and goods, lining the center aisle.',
    authored: 'Three batched visual cloth variants share a registered footprint. Each bridge member conforms to sampled deck height as currently implemented.',
    proxies: marketPositions, ground: 'Bank at Y 1.20 m, bridge at the authoritative deck slope sampled across each base.',
    pivot: 'Finished floor at stall center. Local +Z is the aisle-facing eave.',
    walking: 'Keep stall footprints separate while leaving the 3.6 m nominal center aisle and both approach ramps open.',
    collider: 'Accept existing solid boxes, posts, covers and eaves. Fit cargo props inside the occupied stall footprint.',
    openings: 'Shop counter faces existing aisle; retain free space around both ends of the deck market.',
    overhead: 'Keep canopies, valances and banners out of the open market centerline.',
    materials: ['cloth_canopy', 'timber_post', 'goods_ceramic', 'wood_crate'], budget: 1900,
  }));
  entries.push(spec({ id: 'street-props', folder: 'props', refs: ['img3_8.jpg', 'img3_14.jpg', 'tile-08-shop-and-deck-groups', 'tile-14-small-team-and-street-barrows'],
    observed: 'Street and quay activities include baskets, portable signs, stacked goods and timber supports. Props reinforce the working scale.',
    authored: 'Start with reusable flags, signs and selected cargo silhouettes. Larger animal or cart systems stay future work.',
    proxies: [[-3.8, -7], [3.8, 11], [-5.4, 25]].map(([x, z], i) => ({
      proxyId: `rainbow-market-banner-${i + 1}`, region: 'R2b', worldOriginM: [x, round(i < 2 ? deckHeight(z) : bankY), z],
      worldYawRadians: 0, localDimensionsM: [.78, 3.55, .20], adjacentRoads: ['rainbow-market-route'],
      adjacentWater: ['main-river'], nearbyColliderIds: ['bridge-banner-post'], existingOpenings: [],
      note: 'Banner/pole marker for representative flags; .20 m is a local cloth flex allowance, not a solid footprint.',
    })), openings: 'Keep all low props out of road and question reach envelopes.',
    collider: 'Use individual pole footprints or the existing containing crate/sign volume. Pure decoration has no new collider.',
    animation: 'Reuse time-controlled banner motion if the new flag geometry remains compatible.',
    materials: ['painted_sign', 'cloth', 'wood', 'woven_goods'], budget: 1200,
  }));
  assert.equal(entries.length, 20);
  assert.equal(new Set(entries.map(({ id }) => id)).size, entries.length);
  return {
    schemaVersion: 1,
    worldId,
    basedOn: 'Phase 11C runtime proxy inventory and Gate 11B protected engineering baseline',
    unit: 'metre',
    dimensionBasis: 'Rounded working proxy asset envelopes. The quantities represent proposed initial installs, including current variants. Architecture dimensions express project choices.' +
      ' Placement pivots and explicitly noted structural extents can differ from walking-support rectangles. Current owned and neighboring collider IDs describe integration checks.',
    localCoordinateSystem,
    canonicalComposition: { ...recommendedPrototype, ...cameraCandidates[recommendedPrototype.camera] },
    assetClasses: entries,
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const [runtimeInventory, output] = process.argv.slice(2);
  assert(runtimeInventory && output, 'Supply hero-asset-envelopes.json from the runtime layout report and the destination file.');
  const runtime = JSON.parse(await readFile(runtimeInventory, 'utf8'));
  const prepared = prepareInventory(runtime);
  await writeFile(output, `${JSON.stringify(prepared, null, 2)}\n`);
  console.log(`Wrote ${prepared.assetClasses.length} Qingming asset class specifications.`);
}
