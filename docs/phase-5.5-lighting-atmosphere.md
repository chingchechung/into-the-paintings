# Phase 5.5 night lighting and atmosphere

The comparison uses the accepted Phase 5.4 scene at `d6450752644a9892560c0a205adaf58f8512eb95`. The proposed L2 treatment keeps the night sky dominant and adds warmth at selected thresholds. P3 camera, world positions, accepted asset bytes and terrain geometry carry forward. [Instructor decisions](decision-log.md) · [Matched world renders](phase-5-final-results.md)

## Lighting candidates

The browser renders the four configurations on one scene at identical poses, buffers, exposure, sky time 8 s and environment time 0 s. All keep the existing exposure and default Three.js no-tone-mapping path. The sky is drawn without scene fog or tone mapping. Three global lights supply the cool key, hemisphere and reflected fill. The scene uses exponential squared fog and a subdued colour scale on the existing ridge materials. [Preset configuration](../src/world/lighting.js) · [Candidate Original Painting View](evidence/phase-5-final/lighting-candidates-composition.webp) · [Candidate streets](evidence/phase-5-final/lighting-candidates-roads.webp) · [Candidate buildings](evidence/phase-5-final/lighting-candidates-architecture.webp)

| Configuration | Hemisphere / moon / fill intensity | Fog density | Observation |
| --- | --- | --- | --- |
| Phase 5.4 | 1.96 / 1.65 / 0.44 | 0.00330 | Existing reference, with readable exterior shapes and warm panes. |
| L1 · Subtle Night | 1.86 / 1.85 / 0.48 | 0.00365 | A slightly clearer surface key and softened distance. Doorways and panes remain separate points of warmth. |
| L2 · Warm Village | 1.80 / 1.77 / 0.48 | 0.00403 | Selected for review. The west plaster, church limestone and nearby door surround catch warm light against cool building and terrain volumes. The shaded ground, ridge layers and dark cypress remain legible. |
| L3 · Artistic Night | 1.60 / 1.99 / 0.43 | 0.00500 | More separation between cold distance and warm fixtures. The near wall hotspots draw more attention and distant village detail softens more than in L2. |

Comparison controls are in **Settings** at `?review=1`. **Phase 5.4** is the in-place art comparator. The archived reference is a separate byte-matched build, used for baseline performance and screenshots. The controls preserve the player's pose, lens, renderer, quality and motion clocks. [Landscape and sky candidate sheet](evidence/phase-5-final/lighting-candidates-landscape.webp)

## Wall lantern design, placement and light

The MuMa exhibition documents older façade-mounted candle or oil lanterns and the later variety of urban nineteenth-century French lighting fixtures. Gustave Germinet's atlas catalogue includes a nineteenth-century oil lantern. The fictional village uses an original small wall-mounted fixture with an iron bracket, capped four-sided cage and warm graded panels. The references establish a general French visual vocabulary. The project makes no claim about lighting infrastructure at Saint-Rémy in June 1889. Reference metadata and museum pages were consulted on 2026-12-07 (Asia/Taipei). The atlas plate file was unavailable during review, so the catalogue entry supports only the type and period. Museum images and scans were used as links and are excluded from the project and review captures. [MuMa, Nuits électriques](https://muma-lehavre.fr/fr/expositions/nuits-electriques/parcours-de-lexposition) · [Conservatoire numérique des arts et métiers, Germinet atlas](https://cnum.cnam.fr/pgi/redir.php?ident=MS236&onglet=i) · [MoMA, The Starry Night](https://www.moma.org/collection/works/79802)

Each original procedural lantern uses 308 iron triangles and 128 matte pane triangles. The two instanced batches total 3,052 triangles for seven fixtures. The opaque panels use vertex colours to suggest a small flame through glass. They use no glare sprite, transparency pass or textures. `createLanternModel()` generates the metric mesh in the world and the existing environment inspector, including oblique, side and low views. The fixture envelope is approximately 0.334 m wide, 0.791 m tall and 0.597 m deep, including the wall plate. Three.js r187 regenerates the raw position, normal, colour and index signatures as `55a1703d407aeb501c535808b06b957d982f822268b91dca0bbd0458d819d01b` for iron and `fd4a366787b51d20fecf09e55d71fe411fb444bfca939359d5cd100ad7b2d10f` for the panels. [Geometry and placement source](../src/world/lanterns.js) · [Lantern views](evidence/phase-5-final/lantern-inspection.webp) · [Isolated model](evidence/phase-5-final/lantern-model-inspector.webp)

| Wall anchor | Plate X / Y / Z, m | Local point source |
| --- | ---: | --- |
| Approach west house | −15.474 / 2.969 / −13.983 | Yes |
| Fork west house | −11.807 / 2.542 / −39.441 | Emissive panel |
| West branch house | −26.056 / 2.874 / −42.117 | Yes |
| East branch house | 26.604 / 2.887 / −41.877 | Yes |
| First cross house | −9.734 / 2.875 / −54.914 | Emissive panel |
| Church | 13.384 / 3.038 / −56.932 | Yes |
| Cross east house | 10.533 / 2.876 / −86.358 | Yes |

The frame bottoms are at least 2.50 m above sampled ground. The nearest sampled envelope is 1.87 m off pavement and 5.36 m beyond the nearest reserved clearing boundary. Mount points sit to the side of entries. All existing 45 landscape colliders are retained. Each fixture is wall-mounted above player space. [Clearance checks](../tests/night-lighting.test.mjs)

Five projected lantern pools and one selected low east-lane window pool supplement the original lit panes. The window source is at (25.845, 1.708, −57.537) m. Lambert and Standard materials receive the same local light from the main render path. The two emissive-only fixtures keep the group varied. The six fixed PointLights use inverse-square falloff and smooth cutoffs at 8.1 m for the lanterns and 5.4 m for the lower window. Both quality modes use the same six active local sources, three global sources and zero shadows. Switching between L1 or Phase 5.4 and L2 or L3 changes the count, while walking within a preset leaves positions and count stable. One shared time drives mild intensity variation of at most 4.2% per powered lantern and up to 3.9% for pane brightness. The window source remains steady. Unshadowed fill can reach the back side of thin nearby geometry within its range. It approximates local warmth and preserves the accepted GLBs and window textures. [Measured cost and backend checks](phase-5-final-results.md)

## Bounded sky study

The study uses the original panorama and sightline. It changes the value of warm existing crescent pixels and the falloff of the Venus halo, and makes a small contrast adjustment to the existing directional brushwork toward the rear and zenith. It keeps the authored secondary swirls and applies no displacement or directional changes beyond the accepted Hybrid motion. C's scroll rate, sky pause, A and B comparisons and both TSL routes remain available. The renderer retains the original panorama (`7e858c2366d08235c81c6808c468a73aa66a5ad4fd3cea394820111a411e3920` SHA-256). [Hybrid GLSL](../src/sky/panorama.js) · [Hybrid TSL](../src/sky/hybrid-tsl.js) · [Panorama provenance](phase-1-provenance.md)

Matched Chrome views show a more pronounced golden crescent rim in the study. The rear and upper contrasts make only a small difference to the existing brushwork. The stronger moon accent did not improve the combined composition enough to recommend switching. The accepted original remains the default. The alternate remains available for comparison under **Settings** in review mode. [Original versus study](evidence/phase-5-final/sky-variant-comparison.webp)

## Reproduce

```powershell
npm.cmd run build
node --test tests/night-lighting.test.mjs
node tests/phase-5-final-review.mjs --candidates --output .review-output/phase-5-final-candidates
npm.cmd run dev
```

Open the in-world comparison with the sky and environment clocks paused, or inspect the same model in the environment viewer. [Live world comparison](http://localhost:8080/?review=1&motion=off&environment-motion=off) · [Lantern inspector](http://localhost:8080/environment-review.html?asset=lantern&light=night)
