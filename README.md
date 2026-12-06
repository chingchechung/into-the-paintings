# into-the-paintings
An immersive 3D web-based learning experience that brings famous paintings to life through interactive exploration, historically inspired landscapes, detailed architectural models, and gamified Digital Electronics education. Beginning with Vincent van Gogh's The Starry Night.

## Launch the Phase 1 sky study

Use Node.js 22+ with npm, and desktop Chrome or Edge with WebGL 2. Run these commands from the repository root on `prototype/phase-1-sky`.

```powershell
npm.cmd ci
npm.cmd run dev
```

Open [localhost:8080](http://localhost:8080/) and select **A Authored texture**, **B Procedural shader** or **C Hybrid**. Drag the view to look around. Use **WASD** or the arrow keys to move. **Original Painting View** restores the initial composition, and the viewpoint menu covers seven review positions. **Settings** offers the fixed 1250 × 1000 frame, motion controls, quality and diagnostics. Use **Clean view** or **V** while the canvas is focused to hide the controls. **Show controls** or **V** restores them.

The page starts on WebGL 2. The Settings link **Try C / WebGPU** opens C's bounded TSL comparison. Diagnostics reports the actual backend. To force the TSL WebGL 2 path for comparison, open [the TSL/WebGL 2 preview](http://localhost:8080/?backend=tsl-webgl). Open [the fixed, paused proof frame](http://localhost:8080/?frame=painting&motion=off) for direct visual comparison.

## Build and serve separately

```powershell
npm.cmd run build
npm.cmd run serve -- 8080 /review/sky/
```

Open [localhost:8080/review/sky/](http://localhost:8080/review/sky/). The static root is `dist/`, with exact Three.js modules and the license under `vendor/three/`. Omit `/review/sky/` to serve at the root. Builds overwrite the current files and leave unrelated files under `dist/` alone. Run the build again after source changes. No CDN is needed by the study. The **Original at MoMA** link opens the museum in a separate tab.

## Gate 1 review

See the [review checklist](docs/phase-1-instructor-review.md), [results](docs/phase-1-results.md) and [rendering comparison](docs/sky-rendering-comparison.md). Run `npm.cmd test` for unit checks. Rebuilding the authored texture is optional and uses local Chrome with `node scripts/generate-sky.mjs`. The baked texture is already included.
