# Phase 5.6 environmental animation

Grass, flower stems, lavender-like and rosemary-like plants, wheat and the outer foliage of olive and cypress trees move gently side to side. The existing stone, potted ornaments and bark stay still. The Full foreground cypress uses its original GLB and packed maps. Wind applies only to its scale-foliage primitive, with zero displacement up to local Y 1.96 m and from local Y 11.35 m through the tip. The collision footprints, branchwood and 12.25 m apex remain at the accepted positions. [Approved Phase 5.4 tree and clearance](phase-5.3-refinement.md) · [Verified runtime assets](phase-5.4-results.md)

## Rendering and timing

- One elapsed-time clock supplies all wind vertices and the lantern variation. A repeatable phase comes from each instance's world X/Z anchor. Nearby plants share wind direction with slightly different timing. The vertex weights rise smoothly with height to keep roots planted. Every vertex at the same height within a flower group uses the same displacement so that adjacent flower and stem geometry follows the same bend. Olive and general cypress bark both have zero vertex weight.
- Each vertex stores its Review amplitude, Low amplitude and reach. Low preserves the seeded placements selected by the existing quality preset and scales the sway to 48–55% for small plants and 75–78% for trees. A smooth radial fade starts at 52% of each profile's horizontal reach and finishes between 38 and 64 m from its anchor. Foliage beyond that reach skips the gust calculation. Bounds include the largest displacement declared for each profile.
- The core Lambert and Standard GLSL materials use their existing lighting, maps, normals and fog. The same profile and wave coefficients drive a position node on the existing experimental WebGPU and forced WebGL 2 TSL routes. TSL reads the packed X/Z instance origins derived once from the existing instance matrices. Neither backend updates individual object transforms or instance matrices per frame. The instance batches, positions, mesh indices and submitted triangle counts are preserved.
- Motion has an independent control in **Settings** and starts paused when the browser requests reduced motion. Turning it off freezes its own clock. A tab returning to the foreground continues from the paused phase without catching up while hidden. The sky's clock and its controls are separate. The existing landscape and walking geometry supply all collision. [Motion controller](../src/world/environment-motion.js) · [TSL graph](../src/world/environment-motion-nodes.js) · [World integration](../src/world/landscape.js)

| Profile | Upper bound on Review displacement | Horizontal fade ends |
| --- | ---: | ---: |
| Grass, pale flowers and poppies | 35, 28 and 38 mm | 38 m |
| Lavender-like and rosemary-like plants, wheat | 32, 27 and 45 mm | 38–42 m |
| Olive and general cypress foliage | 42 and 26 mm | 64 and 58 m |
| Full foreground cypress and fallback foliage | 15 mm | 46 m |

The amplitude limits include both wave components before applying the per-vertex height and distance weights. The computed profiles leave the first 1.96 m and final 0.90 m of the detailed cypress foliage static. Collisions and both walking paces remain those of Phase 5.4. The wind adds no textures, network asset requests, draw calls or independent render passes. Its new attribute data occupy 220,584 bytes on GLSL, including the loaded Full cypress and its fallback. TSL uses 227,032 bytes with two origin coordinates per existing plant instance. Existing normals stay in use for these small bends.

## Verification and reproduction

The motion unit suite samples the envelope at rest, near and far in both presets. It confirms grounded roots, fixed bark and cypress apex, variation by plant origin, pause/resume and equivalent elapsed time at different update cadences. It compares live geometry bytes, placement matrices, batched counts and collider count against the unanimated environment. The TSL check also verifies retained map references and material properties. [Motion unit tests](../tests/environment-motion.test.mjs) · [Integrated environment evidence](phase-5-final-results.md)

```powershell
node --test tests/environment-motion.test.mjs
npm.cmd run dev
```

For fixed comparisons, open the world with `?review=1` and call `window.__skyReview.setTime(8)` for the accepted Hybrid C sky and `window.__skyReview.setEnvironmentTime(0)` for the unbent plants. Repeat at the chosen environment times with the same view, frame and quality. The capture hook freezes the requested environment pose. The prepared wind formulas, weights and shader code are original project work and reuse the accepted Phase 5.4 procedural plants and Full GLB. [Asset provenance](phase-5-provenance.md)
