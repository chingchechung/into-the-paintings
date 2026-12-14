# Phase 12C.2 · Inns, residential court and domed pavilion

[Specialist generator](../blender/worlds/qingming-riverside/scripts/ordinary_special.py) · [Placement and collision records](evidence/phase-12c2/inventory/coverage.json) · [Geometry checks](evidence/phase-12c2/validation/assets.json)

These four exteriors use distinct profiles and individual visibility control. All dimensions below are registered X width × Y height × Z depth, in metres. The base is Y 1.20 m. Their appearance is pending Gate 12C.2 review.

| Placement | X, Z | Envelope | Triangles L0 / L1 / L2 |
|---|---:|---:|---:|
| `city-inn-proxy` | 166, −33.6 | 13 × 7.902 × 8.34 | 5,294 / 2,500 / 752 |
| `west-inn-front` | −101, 32.8 | 12.3 × 5.165 × 7.84 | 3,894 / 1,808 / 528 |
| `city-residential-courtyard` | 243, −46 | 13.6 × 4.08 × 7.19 | 4,836 / 1,244 / 664 |
| `city-domed-pavilion` | 193, −46 | 8.2 × 8.46 × 6.17 | 4,626 / 1,432 / 546 |

## Artwork observations and reconstruction

Local review on 2026-12-13 (Asia/Taipei) used the detail sheets for `tile-12-street-compound-and-shopfronts`, `tile-13-courtyard-and-upper-roofs` and `tile-14-shops-and-street`. The SHA-256 digests of all eight requested original tiles (1, 2, 4, 7, 9, 12, 13 and 14) matched the local Phase 8.1 inventory. The [Qing Court research](research/qingming-riverside/12-direct-artwork-image-analysis.md) describes the supplied images. All geometry and surface maps are original. The research images remain outside the project distribution.

**Inns.** Tiles 12 and 14 show low sales bays, shelter, long roof lines and upper timber rails. The five-bay arrangement, double leaves, sign proportions and location of each inn follow the playable layout. The city inn has a projecting gallery with crossed railing panels, shuttered upper windows, framed side screens, a raised hip and a cloth shade carried on the existing two post footprints. Its awning clears the ground by 2.308 m. The western inn turns toward the road, with a lower roof, a row of small loft lights and a short cloth shade. Each has a closed entrance, a dedicated stone base and a blank 2.06 m board on the transom. The gallery has no accessible upper level.

**Residential court.** Tile 13 shows warm wall surfaces, dark tiled boundary caps, framed openings and sheltered halls set back across courts. The reconstruction follows the five existing wall solids, two posts and one rear hall exactly for access purposes. The proxy already permits the approach between the two front walls. The timber roof spans the existing 4.42 m gap with at least 2.30 m clear below. The 28 mm pavement follows the old patch. No gate leaf or sill blocks that path. The hall remains closed and the existing paths around it remain clear. The lower levels retain the gate span, court void, wall caps and separate hall roof.

**Domed building.** In the upper part of tile 13 the central form rises above two shoulders. Three large circular features cross the pale facade, with smaller circles on the flanks. The cap is shallow and segmented, above a series of projecting horizontal bands. Identity and function are unconfirmed. The model interprets those circles as sealed lights with concentric stone reveals. Their spacing, timber grilles, closed leaves, canopy, underlying elliptical shell and masonry details are authored. An inset sill replaces the proxy's projecting step inside the existing 7.8 × 5.6 m solid. No stair or accessible room was added. The cap has 40, 24 and 16 radial intervals respectively. The silhouette and five round lights persist at every level.

The first construction probe found a cap rib 16.7 mm above the registered peak. Rib relief now tapers toward the pole. The repeated probe and final clipping checks passed. The dome reaches 8.46 m and the low front edge clears the painted side street by 0.951 m. All four exteriors fit their independent budgets of 7,600 / 3,192 / 1,216 for the inns and 7,400 / 3,108 / 1,184 for the court and dome.

## Reproduction

[Production kit](../blender/worlds/qingming-riverside/scripts/ordinary_buildings.py) · [Editable scenes](../blender/worlds/qingming-riverside/ordinary/) · [Scene and embedded model hashes](evidence/phase-12c2/authoring/sources.json) · [Reopen results](evidence/phase-12c2/authoring/source-check.json)

The common workflow covers the four specialists and [rural](phase-12c2-rural-architecture.md), [riverside](phase-12c2-riverside-architecture.md) and [commercial](phase-12c2-commercial-architecture.md) families. It retains the accepted generator defaults in their original files. Each isolated Blender invocation regenerates the same six procedural PNGs once and packs those bytes into each metric scene. Blender saves the individual parts before linking compatible stock mullions for export. Stable placement IDs on embedded authoring roots are paired with the profile's variant IDs in the receipts. The [packing step](../scripts/architecture/ordinary-export.mjs) writes both identities and local image dependencies into the production resources.

All 102 editable scenes reopened with identity roots, 10,044 editable mesh objects in total and six packed maps per scene. The first scenes total 35,252,898 bytes. Two Blender runs produced byte-identical embedded GLBs totaling 41,511,824 bytes per run. Blender save-file hashes describe the retained first copies. The production geometry GLBs have a separate [inventory](evidence/phase-12c2/validation/assets.json).

The original run used `.review-output/phase-12c2/authoring`. For a fresh reproduction, use the separate directory below. These commands require the same local Blender 4.5.17 LTS installation or an equivalent executable path. Both batches, the repeat export, receipt check, reopen and archival steps exited 0.

```powershell
$o = '.review-output/phase-12c2/authoring/rebuild'
New-Item -ItemType Directory -Path $o -ErrorAction Stop | Out-Null
$env:BLENDER_USER_RESOURCES = Join-Path $PWD "$o/settings"
$exe = '.review-output/phase-4-toolchain/blender-4.5.17-windows-x64/blender.exe'
$tools = 'blender/worlds/qingming-riverside/scripts'
node scripts/architecture/ordinary-profile.mjs "$o/profile.json"
& $exe --background --factory-startup --threads 4 --python-exit-code 1 --python "$tools/ordinary_buildings.py" -- "$o/profile.json" "$o/first" H1 S1
& $exe --background --factory-startup --threads 4 --python-exit-code 1 --python "$tools/ordinary_buildings.py" -- "$o/profile.json" "$o/first" inn court dome
node scripts/architecture/verify-ordinary.mjs --folder $o --receipts
& $exe --background --factory-startup --threads 4 --python-exit-code 1 --python "$tools/ordinary_buildings.py" -- "$o/profile.json" "$o/repeat"
& $exe --background --factory-startup --threads 4 --python-exit-code 1 --python "$tools/landmark_sources.py" -- "$o/first" "$o/repeat"
python -B "$tools/ordinary_sources.py" $o "$o/editable" "$o/evidence"
```
