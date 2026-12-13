# Phase 12C.1 · Comparing three ways to draw the same street

The experiment separates authoring variation from draw submission. All three candidates decode the same GLBs with the same LODs, colors, transforms and material maps. Four automatic-detail comparisons use identical positions, field of view, population, time and quality. The ordinary control runs from the separate [verified site](phase-12c1-regression-results.md). For side-by-side inspection the isolated site also has a proxy mode.

## What changes in the gallery

The [builder](../scripts/architecture/build-modular.mjs) copies the ordinary site, checks each instrumentation point occurs once, then modifies only the copy. The west and city builders mark row ownership in their existing box, roof and column batches. The filter saves original instance matrices and colors. It removes only the rows of placements with an available replacement and restores all original rows on exit. The original bounding spheres still conservatively enclose them. No collider, terrain, walking support, trigger, navigation rule or landmark is rebuilt. Only the isolated page with both `review=1` and `modular` enables the controls.

[Assembly](../review/phase-12c1/modular-batches.js) uses the full hierarchy. The member matrix is `Translation(pivot) × RotationY(yaw) × node.matrixWorld`, with local +Z facing the street. Each linked stile retains a placement ID. The seed selects a linear tint, applied as vertex colors when baked and instance colors otherwise.

| Mode | Batch boundary | Geometry and implications |
|---|---|---|
| Proxy | Existing procedural group | Keep the original rows and all original solids. Outstanding sample loads can finish into the bounded cache without replacing the proxies. |
| A · Individual | One building and compatible material | Join linked bars into the timber batch per building. Each building has its own four meshes and bounds. |
| B · Instanced | One cell and compatible material, plus the shared screen mesh | Share a single canonical indexed stile. One `InstancedMesh` per eligible cell carries the local LOD0 members. Merge differently dimensioned parts in the cell. |
| C · Static | One cell and compatible material | Bake the same stiles, tints and transforms into the timber batch. Simpler draw list but coarser frustum rejection than A. |

Middle and far representations already omit the fine bars. B and C then follow the same path. The turntable assembles a separate single-building group with the existing light setup and a neutral plinth. Its main view is for inspection only. It is excluded from world measurements. The water selections refer to the in-world view.

## What was actually submitted

The [performance records](phase-12c1-performance-results.md) distinguish batches resident in a cell from renderer submissions. These are Review automatic-LOD results. Draw totals include the whole accepted world in both passes.

| Camera | Mode | Active sample draws before culling | Stile instances | Sample triangles once | Main + reflection draws | Whole-world submitted triangles |
|---|---|---:|---:|---:|---:|---:|
| R3 | Control | 0 | 0 | 0 | 65 + 44 | 50,352 |
| R3 | A | 20 | 0 | 8,240 | 81 + 59 | 59,084 |
| R3 | B | 5 | 20 | 8,240 | 70 + 49 | 64,208 |
| R3 | C | 4 | 0 | 8,240 | 69 + 48 | 64,208 |
| R2a | Control | 0 | 0 | 0 | 125 + 104 | 272,342 |
| R2a | A | 16 | 0 | 6,416 | 137 + 115 | 282,770 |
| R2a | B | 11 | 12 | 6,416 | 132 + 111 | 282,782 |
| R2a | C | 10 | 0 | 6,416 | 131 + 110 | 282,782 |

In R3, two nearby, two middle and one distant shop share four materials in the city-market cell. At the settlement camera the landing holds three buildings, six compatible roles and 6,132 triangles. The village cell contributes the 284-triangle farmhouse behind the viewer. The fourth R2a sample, the compact dwelling, is outside the entry distance from this camera. It is visible on the return. A can reject more work than C, especially on a long straight street. The 5,124-triangle R3 submission difference arises despite identical source LODs. A lower draw count alone cannot predict GPU time.

## Motion and lifecycle checks

Automatic horizontal bands enter LOD0 at 18 m, LOD1 at 36 m and LOD2 at 56 m. Leaving uses 22 / 42 / 62 m respectively. The original distant shape resumes beyond the outer band. Forced detail controls the level inside the same active area. `cells.attach` transfers layer 2 eligibility to all new meshes. The manager checks distance and visibility each frame. It builds a replacement group only when the active placement/level/strategy signature of that cell changes. A new group is ready before detaching the old one. Migrations include geometry baking, remasking proxy rows and attaching the new batches. The timers exclude later GPU uploads.

- [Node cases](../tests/phase-12c1.test.mjs) verify both hysteresis directions, authoritative placement data, real GLTFLoader mesh matrices and colors, 20 / 5 / 4 batches at forced LOD0, source sharing, per-cell visibility, hidden return, failure and late decode. At forced LOD0, the five R3 buildings share one stock geometry and use **52** matrices and RGB colors (3,952 bytes). At LOD1 that batch disappears.
- [Chrome](evidence/phase-12c1/gallery/chrome.json) and [Edge](evidence/phase-12c1/gallery/msedge.json) exercised the real gallery, keyboard and accepted solver. Each browser recorded 336 moving frames per route, from X −143 to about −112.90 and back on `near-bank`, then X 151 to about 181.10 and back on `city-bank`. The camera stayed at 2.86 m and final rejected-step counters were zero. The four reentries restored identical actual matrices, membership and colors with no new model loads. The 6.5 s timer in each walk covers only a portion of the round trip. These functional tests overlapped ordinary regression and are excluded from the isolated timing comparison.
- [Image checks](evidence/phase-12c1/gallery/jpeg-comparison.json) use the saved 1600 × 900 Chrome JPEGs. In both directions at both clusters A and C had identical files. A and B differed at 236–910 decoded pixels, with a maximum RGB channel difference of 8/255. These results include JPEG encoding and do not establish pixel equality at all camera angles. [Screenshot index](evidence/phase-12c1/gallery/README.md)

A discontinuity remains possible where geometry switches to the original silhouette. Check roof height, windows and shutter detail while approaching, turning and backing away. The full-scale proposal retains this as a review point.
