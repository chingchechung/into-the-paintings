# Phase 12A.2 Rainbow Bridge runtime and LOD

The Qingming world uses the approved procedural structure until its first production GLB is ready. The existing bridge constructor retains ownership of five structural meshes: the deck and soffit, masonry joints, raised bands, band recesses and timber rails. Market stalls, flags, merchandise and their footprints stay in the same world group. The walking solver and boat motion continue to use the accepted deck, support and channel profiles. [Bridge structure and engineering profiles](../src/worlds/qingming-riverside/bridge-prototype.js)

The loader checks asset identity, the +Z facing convention, identity transforms at the asset root, bounds and all four textured material slots before attaching a model. World placement applies the 1.20 m landing datum once. The proxy and loaded LODs have a single active structure at a time, including in the selective Water B reflection. Low and the existing reflection fallback continue to use Water A. [Loader and render ownership](../src/worlds/qingming-riverside/bridge-asset.js) · [Qingming render loop](../src/worlds/qingming-riverside/visual-prototype.js)

## Loading and failure behavior

- Each LOD is fetched lazily from the selected Qingming world. The initial request starts from the automatic LOD selected at the accepted camera. Three.js r187 decodes the embedded maps from the relative GLB URL under the site's current mount.
- An already visible production LOD covers the bridge while a new level loads. A missing, malformed or semantically invalid requested GLB selects the procedural fallback. A repeated selection reuses the cached result for that level within the current world. Reloading the document permits a new request after failure.
- Original Painting View uses the existing navigation reset. Returning to a previously visited distance range reuses its GLB. Leaving the painting cancels fetches and prevents late decode completion from affecting the next painting. Owned meshes, materials and textures are disposed at the document lifecycle stop.
- All three exports are self-contained. After decoding an additional level, the runtime points its meshes to the same four material instances and releases the level's decoded duplicate images. Visited geometries stay cached for responsive transitions. Starry Night's entry and its model lookup never import this loader. [Runtime allowlist](../scripts/build.mjs)

## Automatic switching

Distance is horizontal distance from the bridge centre, in metres. Canonical C2 Refined starts about 32.5 m from the bridge and selects LOD0. The controller remembers its previous automatic level so a player standing near a boundary does not switch on every small movement.

| Level | Enter | Keep while |
| --- | --- | --- |
| LOD0 | Distance ≤ 38 m | Distance ≤ 46 m |
| LOD1 | Between the entry boundaries, subject to the active level's exit boundary | Neither higher nor lower level has entered |
| LOD2 | Distance ≥ 92 m | Distance ≥ 78 m |

Open Qingming with `review=1` and use **Settings → Rainbow Bridge** to choose **Procedural proxy**, **Production bridge · Automatic LOD**, **Force LOD0**, **Force LOD1**, or **Force LOD2**. A review URL can also start in a given mode with `bridge=proxy`, `bridge=auto`, or `bridge=lod0` through `bridge=lod2`. Ordinary entry always uses automatic selection. The isolated historical Phase 12A.1 C2 copy pins the proxy before applying its review-only masonry substitution. [Historical comparison builder](../scripts/architecture/build-rainbow-bridge-review.mjs)

The bridge reports scene readiness separately from the world first frame. Tests can wait on the stage's `data-bridge-state` and `data-bridge-lod`. In review mode, diagnostics can read the selected and visible levels, proxy visibility, cached levels and timing for completed asset requests. The measurement harness records main and reflection submissions independently. [Controller tests](../tests/phase-12a-bridge-asset.test.mjs) · [Browser verification](../tests/phase-12a-production.mjs)
