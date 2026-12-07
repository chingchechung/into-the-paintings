# into-the-paintings
An immersive 3D web-based learning experience that brings famous paintings to life through interactive exploration, historically inspired landscapes, detailed architectural models, and gamified Digital Electronics education. Beginning with Vincent van Gogh's The Starry Night.

## Launch the immersive world

Use Node.js 22+ with npm, and desktop Chrome or Edge with WebGL 2. Run these commands from the repository root.

```powershell
npm.cmd ci
npm.cmd run dev
```

At startup, **C Hybrid** is selected and the player stands at **Original Painting View**. Use **WASD** or the arrow keys to start walking immediately as the lens opens to Walking View over 1.5 seconds. The browser's reduced-motion preference switches the lens immediately. Drag the canvas to look around. Walk at **3.8 m/s** or hold either **Shift** key for **5.7 m/s**. **Original Painting View** restores the painting lens, starting pose and orientation and clears held input. Open the prototype at [localhost:8080](http://localhost:8080/).

The **A Authored texture** and **B Procedural shader** controls remain available. **Settings** offers the fixed 1250 × 1000 frame, motion, quality and optional diagnostics. Use **Clean view** or **V** while the canvas is focused to hide the controls. **Show controls** or **V** restores them.

The page starts on WebGL 2. The Settings link **Try C / WebGPU** opens C's bounded TSL comparison. Diagnostics reports the actual backend. To force the TSL WebGL 2 path for comparison, open [the TSL/WebGL 2 preview](http://localhost:8080/?backend=tsl-webgl). Open [the fixed, paused proof frame](http://localhost:8080/?frame=painting&motion=off) for direct visual comparison.

## Build and serve separately

```powershell
npm.cmd run build
npm.cmd run serve -- 8080 /review/sky/
```

Open [localhost:8080/review/sky/](http://localhost:8080/review/sky/). The static root is `dist/`, with exact Three.js modules and the license under `vendor/three/`. Omit `/review/sky/` to serve at the root. Builds overwrite the current files and leave unrelated files under `dist/` alone. Run the build again after source changes. No CDN is needed by the study. The **Original at MoMA** link opens the museum in a separate tab.

## Local geographic research data

The preserved offline source is `research-data/IGN/RGE_ALTI/original-dem.bil`. Move the local `research-data/` directory with the checkout if you plan to regenerate geographic evidence. Git and the static build exclude it. The website uses the tracked derived profile. With Python on PATH and the preserved raster available, run `python scripts/geography/derive_alpilles.py --check`. After building, `npm.cmd run test:geography` verifies the data, derivation and exclusions. [Source and reproduction](docs/phase-2-geographic-data.md)

## Review the five Phase 4 buildings

With the local server running, open the [architecture inspector](http://localhost:8080/architecture-review.html). Select the church or any of the four houses, choose a façade or detail angle, and switch between neutral and village night lighting. Drag to orbit, scroll to zoom, and use the reset and wireframe controls to check the model. The immersive world loads the same five self-contained GLBs and retains the corresponding proxy if an individual model fails. [Gate 4 review](docs/phase-4-instructor-review.md) · [Integration evidence](docs/phase-4.4-integration-results.md)

## Review the Phase 5.4 environment

Open the [landscape inspector](http://localhost:8080/environment-review.html) to examine the lower-crown cypress, trees, grasses, flowers, shrubs, pots and stone objects in neutral light or village night lighting. The immersive world uses shared house surfaces, continuous grass and soil cover, downhill gravel, weathered village paving and subtle mountain materials. Low reduces small-plant density while retaining ground cover, tree positions and solid obstacles. [Teacher review](docs/phase-5.4-instructor-review.md) · [Cypress refinement](docs/phase-5.3-refinement.md) · [Results and evidence](docs/phase-5.4-results.md)

Run `npm.cmd test` for unit checks and `npm.cmd run test:browser` after building for desktop Chrome and Edge. Run `node tests/phase-5.4-review.mjs` for the surface, cypress and quality checks. [House surfaces](docs/phase-5.1-building-materials.md) · [Ground material regeneration](docs/phase-5.4-ground-materials.md)
