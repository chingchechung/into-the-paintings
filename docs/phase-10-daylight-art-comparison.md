# Phase 10 daylight art comparison

**Initial comparison recommendation.** L1 · Qing Court kept the river, bridge masonry and distant foliage close in saturation, with warmer foreground timber and canopy accents. That distribution suits the image study, where large low-saturation areas of earth and water frame concentrated activity. L2 gives a clearer read of roof and wall planes at walking height. [Phase 8.1 direct artwork analysis](research/qingming-riverside/12-direct-artwork-image-analysis.md)

On 2026-12-12 (Asia/Taipei) the instructor selected **L2 Natural Daylight Stylized 3D** after viewing it in the browser. Keep the natural daylight, clear spatial depth, readable architecture, moderate color richness, traditional architectural colors and blue-green river while developing the Qing Court visual identity. The current L2 values provide the prototype baseline for later instructor-approved material, light, sky or atmosphere studies. [Gate 10 L2 / Water B captures](evidence/phase-10/refinement/README.md)

## Matched browser comparisons

The Chrome WebGL 2 captures use Intel UHD Graphics 770, DPR 1, one geometry layout, Water A, Medium batched actors, Review quality, and a fixed 6-second animation time. Each pair uses the same position, yaw, pitch, resolution and 50° vertical FOV. The bank and shop captures use grounded walking-height positions with the comparison lens held at 50°. The capture inventory records full camera coordinates and renderer settings. [Capture inventory](evidence/phase-10/visual/capture-settings.json)

| View | L1 · Qing Court | L2 · Natural daylight | Submitted scene in both frames |
| --- | --- | --- | --- |
| Canonical C2, 1250 × 1000 | Warm pale haze, a subdued olive-gray river, and pale concentric stone bands. The cargo boat remains distinct through its timber edge, long poles and ochre covers. | The cool sky and blue-green water bracket the warmer masonry. The approach stalls and cargo silhouette separate more strongly from the river. | 86 draws, 161,822 triangles. [L1](evidence/phase-10/visual/daylight-canonical-l1.jpg) · [L2](evidence/phase-10/visual/daylight-canonical-l2.jpg) |
| Near bank, 1920 × 1080 | The water bands, far shore and arch interior sit inside a quieter olive and earth range. Small touches of blue clothing and rust fabrics give the riverfront local contrast. | The water edge, dark bridge opening and warm soil read as separate planes. Greener foreground crowns sit against a cooler, lighter-looking distance. | 88 draws, 176,914 triangles. [L1](evidence/phase-10/visual/daylight-walking-l1.jpg) · [L2](evidence/phase-10/visual/daylight-walking-l2.jpg) |
| Shop and stall detail, 1920 × 1080 | Gray-olive tile ribbing, dark beams and muted plaster form a compact range. The flag and earthen jars stand out as restrained rust accents. | The cooler roof separates from warmer plaster and latticework. The jade columns, warmer timber and redder jars are easier to distinguish at walking distance. | 37 draws, 125,722 triangles. [L1](evidence/phase-10/visual/material-close-l1.jpg) · [L2](evidence/phase-10/visual/material-close-l2.jpg) |

Refer to the [visual evidence index](evidence/phase-10/visual/) for the comparison pairs. The canonical and bank views share the flat sky treatment and fog distances. The front edge of the quay, the dark arch recess and heavily shaded shop openings establish form. Ground contacts and the finer tonal changes of stone and fabric remain visible areas for later art refinement.

## Implemented light and atmosphere

| Control | L1 | L2 |
| --- | --- | --- |
| Scene background and fog color | `#DAD6C2` | `#CADADB` |
| Hemisphere sky, ground bounce, intensity | `#FFF3D9`, `#A0A58B`, 1.53 | `#FFF3DF`, `#95947C`, 1.37 |
| Main directional sun color and intensity | `#FFF4DA`, 1.05 | `#FFEACB`, 1.44 |
| Additional directional fill | `#C5D3CC` at 0.14 | `#C5D3CC` at 0.14 |
| Scene fog range, both using Three.js Fog | 36–143 m | 36–143 m |

The main sun is at `[-24, 38, 18]` and the fill at `[12, 6, -16]`. The shared r187 WebGL renderer uses sRGB output, its default `NoToneMapping`, and exposure `1.0`. Shadow mapping is disabled for this experiment. Lambert material response, vertex colors, the geometry of the recesses and atmospheric fog provide the visible shading. The daylight comparison renders directly without a post-processing compositor. Selecting the style updates lights and colors, so each measured pair keeps its draw and triangle counts. [Landscape and light setup](../src/worlds/qingming-riverside/landscape-prototype.js) · [Shared WebGL viewport](../src/render-viewport.js)

## Sampled image and authored colors

The Phase 8.1 image analysis decoded the supplied JPEGs and took per-channel RGB medians from small identifiable regions. The samples record the present digital reproduction, including its visible surface color. The values below in the L1 and L2 columns are separately authored runtime sRGB parameters. Direct surface color, lamp tint, geometry, fog, and the renderer combine in the browser frame.

| Material cue | Phase 8.1 JPEG median | Runtime L1 | Runtime L2 |
| --- | --- | --- | --- |
| River mid-field and shallows | `#B2A987`, `#ABA282` | `#858E75`, `#9A9D78` | `#668880`, `#859979` |
| Wall stone or waterfront masonry | `#93917D` from the city wall | `#959284` | `#A39D87` |
| Bridge stone, recessed stone and ring trim | Stone hue informed by the arch crop | `#BFB295`, `#91816E`, `#CFBEA0` | `#C8B697`, `#8B795D`, `#DECEB1` |
| Roof base and tile ribs | `#A19979` from the gate roof | `#686D64`, `#828578` | `#56666A`, `#738285` |
| Pale wall plaster | `#CEC19A` | `#D2C5A3` | `#E1D1AE` |
| Timber beam, jade-painted column, and canvas | Warm timber and canopy contrast seen at the bridge market | `#6B5040`, `#5D7468`, `#C6B38D` | `#684334`, `#487969`, `#E1C599` |
| Market ground and path | `#C9B88E` | `#B0AA82`, `#B9A788` | `#A5A176`, `#BFAC88` |
| Near-bank leaf mass | `#7E8064` | `#788564` | `#748C57` |

Roof seams come from raised geometry, arch stone uses muted vertex variation, and the water shader supplies local shoreline and wake accents. The current choice preserves the broad warm composition while allowing the river to read as blue-green. Local fades, foot contact and the balance between the pale distance and stronger near accents are useful review points while walking. [Architecture material palette](../src/worlds/qingming-riverside/architecture-prototype.js) · [Arch and rails](../src/worlds/qingming-riverside/bridge-prototype.js) · [Water and boat colors](../src/worlds/qingming-riverside/river-prototype.js)

Open the Qingming prototype with `?painting=qingming-riverside&review=1`. Select C2, 50°, Water A, Medium, Batched and Review, then set the time to 6 seconds with motion paused. Compare L1 and L2 in the **Daylight** selector. The browser capture runner also places the camera at the matching bank and shop positions. [Browser capture runner](../tests/phase-10-visual.mjs) · [Gate 10 review](phase-10-instructor-review.md)
