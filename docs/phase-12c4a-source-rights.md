# Phase 12C.4A · Qingming source, permissions and offline previews

Checked on 2026-12-15 (Asia/Taipei). **Use the project’s own six-region illustration in the distributable website and verification ZIP.** The 22 exhibition JPEGs, every preview derived from them, gallery pages and screenshots containing them stay in ignored local storage. The positioning system works with either background.

## What the museum offers

The National Palace Museum, Taipei identifies [Open Data item 3782](https://digitalarchive.npm.gov.tw/opendata/Pub/Detail/3782?dep=P&mode=full) as 清院本清明上河圖　卷, dated 1736, by 陳枚、孫祜、金昆、戴洪 and 程志道. Its [collection record](https://digitalarchive.npm.gov.tw/Collection/Detail?dep=P&id=3782) distinguishes the painted silk from the mounting. The [instructor-selected reference](https://theme.npm.edu.tw/selection/Article.aspx?sNo=04000988) remains the website link.

The [museum’s Open Data terms](https://theme.npm.edu.tw/opendata/%E6%95%85%E5%AE%AEOpen%20Data%E5%B0%88%E5%8D%80%E5%9C%96%E5%83%8F%E8%88%87%E6%96%87%E5%AD%97%E6%8E%88%E6%AC%8A%E8%A6%8F%E7%AF%84.pdf#page=1) allow resizing and redistribution of qualifying collection downloads. The low-resolution option (about one megapixel) carries [CC0](https://creativecommons.org/publicdomain/zero/1.0/), with attribution optional. The medium option (about six megapixels) carries [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), requiring appropriate credit, a license link and notice of modifications. Avoid implying museum endorsement.

**Actual file check.** The browser research tool exposed the catalog and license labels. The download controls returned an HTML page through that tool. Direct requests from the project machine to the Open Data detail, collection and IIIF endpoints returned Access Denied. The [official paintings dataset](https://data.gov.tw/dataset/169551) was accessible. Its [JSON](https://odapi.npm.gov.tw/data/open/api/v1/digitalCollection/paintings.json) matched `故畫00111000000` to 3782 and 35.6 × 1152.8 cm. It lists an icon and a preview up to 600 px on the longer side. The preview request also returned Access Denied. No verified downloadable full painting was obtained through these routes.

The owner supplied the local files from the [museum exhibition](https://theme.npm.edu.tw/exh105/RiverQingming/ch/selectionZoom/img3.html). Acquisition date, individual download URLs and permission to redistribute these specific reproductions remain unknown. The museum item number and similar pixel counts cannot establish the license for an exhibition JPEG. See [earlier provenance research](research/qingming-riverside/11-rights-and-provenance.md).

Before activating an official replacement, obtain the actual files through the designated Open Data control. Record the selected license, acquisition URL and date, filenames, SHA-256, dimensions and artwork coverage. Check each crop and landmark alignment against the new source. Include credits with the site and ZIP. For a verified medium image, credit the five creators above, link the source and license, document the actual cropping and resizing, and include the [museum’s prescribed credit](https://digitalarchive.npm.gov.tw/opendata/Pub/Detail/3782?dep=P&mode=full) “清院本清明上河圖　卷。國立故宮博物院，台北，CC BY 4.0 @ www.npm.gov.tw”.

## Offline generation

From the checkout on Windows with PowerShell 7 and System.Drawing, run

```powershell
pwsh -NoProfile -File ./scripts/handscroll/thumbnail.ps1
```

The [generator](../scripts/handscroll/thumbnail.ps1) reads `research-data/qingming-riverside/npm-original/img3_1.jpg` through `img3_22.jpg` and checks the [source hashes, dimensions and crop data](research/qingming-riverside/phase-12c4a-tiles.json). All 22 JPEGs passed, totaling 151,172,408 bytes. None has an EXIF orientation tag. Each is 2,036 px tall. Tiles 1–21 are 3,080 px wide and tile 22 is 3,024 px wide.

Read from 1 on the right (countryside) to 22 on the left (imperial garden). Place the original pixels in screen order 22 to 1 without mirroring. Inspection of the endpoints and vertical color boundaries supports keeping these half-open horizontal intervals, measured from each tile’s left edge.

| Tile | Keep | Reason |
|---|---|---|
| 1 | [0, 1700) | Exclude the separate poem and decorated mounting on the right |
| 2–21 | [0, 3080) | Keep the continuous scenes |
| 22 | [743, 3024) | Exclude left brocade and retain inscriptions and seals on the painted silk |

Keep full height. The 67,704 px strip becomes 65,581 px. Convert source x to a left-origin fraction with `u = (screenX + x - x0) / 65581`. Clamp only within painted content. Round shared boundaries once per output scale.

For each adjacent pair the generator measures mean absolute luma error on 63 scan lines at every candidate overlap from 1 through 512 px. Tiles 2/3 and 14/15 suggest 4 px repeats (errors 0.62 and 0.66 on a 0–255 scale). No width of 16 px or more scored below 11.98. The test assumes no vertical shift and cannot exclude missing pixels or registration differences. Preserve internal edges since the two likely repeats combined amount to less than one output pixel even at 8,192 px.

## Private output and repeatability

The ignored `.review-output/phase-12c4a/artwork/` contains three high-quality bicubic JPEGs at quality 92, untrimmed 1,500 px gallery previews in `tiles/01.jpg` through `22.jpg`, and `measurements.json`. Two runs on Windows with PowerShell 7.7.0 returned exit 0 and identical measurement files including all 25 JPEG hashes. Encoder versions may affect the bytes. The linked inventory records the three output hashes and 21 seam measurements.

| File | Pixels | Bytes |
|---|---:|---:|
| 2048.jpg | 2048 × 64 | 50,041 |
| 4096.jpg | 4096 × 127 | 185,023 |
| 8192.jpg | 8192 × 254 | 698,245 |

The smallest image covers a 1,024 CSS px strip at device pixel ratio 2. The middle image offers more sampling headroom for larger screens. The widest consumes 3.8 times the middle image’s bytes. Compare in the actual review frame before choosing a default. No browser needs to decode the original 22 high-resolution files.
