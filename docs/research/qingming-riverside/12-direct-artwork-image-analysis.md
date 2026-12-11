# Phase 8.1 direct artwork image analysis

On 2026-12-11 (Asia/Taipei), Phase 8.1 inspected the owner-supplied exhibition images of the Qing Court *Along the River During the Qingming Festival* (清明上河圖（清院本）). The closing inscription records the first year of Qianlong and names the five court painters, Chen Mei, Sun Hu, Jin Kun, Dai Hong, and Cheng Zhidao. These features and the imagery match National Palace Museum collection item 3782, dated 1736. [Collection record](https://digitalarchive.npm.gov.tw/Collection/Detail/3782?dep=P) · [Owner-supplied exhibition source](https://theme.npm.edu.tw/exh105/RiverQingming/ch/selectionZoom/img3.html)

## Local reference coverage

| Check | Result |
| --- | --- |
| Original files | 22 JPEGs, totaling 151,172,408 bytes |
| Dimensions | Images 1–21 are 3080 × 2036 px. Image 22 is 3024 × 2036 px. |
| Validation | All 22 decoded successfully and were visually inspected. Each original has a unique SHA-256 value. |
| Order and coverage | Read right to left, from image 1 to 22. All six proposed regions are present, together with the opening and closing inscriptions and mounting edges. |
| Derived research | 140 images, 15 annotated landmarks, and 21 examined seams. |

The 21 seams support the reading order. Exact pixel registration, any overlap at the edge of a tile, and the full physical extent of the mounting remain uncertain. The originals sit under `research-data/qingming-riverside/npm-original/`, and the analysis, crops, and reports under `research-data/qingming-riverside/image-analysis/`. The owner identified the exhibition viewer as the source. The text browser could only verify the museum exhibition entrance and collection record during analysis. Redistribution terms for these exact files remain unverified. The local images, derived crops, inventories, and other image materials stay in the ignored `research-data/` directory, outside Git and production packaging. [Exhibition entrance](https://theme.npm.edu.tw/exh105/RiverQingming/ch/index.html) · [Rights and provenance](11-rights-and-provenance.md)

The references support continuous-world planning, greyboxing, composition studies, and initial asset modeling. Current work can use the existing library without procuring additional museum imagery. Detailed modeling may need supplementary references for hidden structural joints, architectural profiles, clothing construction, and transportation fittings. A higher-resolution view of the same painted area may help with small visible marks. Obstructed geometry or uncertain construction may require a separately documented view or comparable historical reference.

## Spatial and asset findings

| Region | Visible cues and planning consequences |
| --- | --- |
| R1 · Rural landscape | Field paths, gentle slopes, a small crossing and a theater crowd transition into riverside activity. Allow the land uses to overlap through the change of scene. |
| R2a · Riverside settlements and docks | Quay steps, moored boats and shoreline paths create a gradual lead-in to the market. |
| R2b · Rainbow Bridge market | `img3_8.jpg` and `img3_9.jpg` show a single-opening stone arch, a curved deck, rails, rows of stalls, ramps, and associated boat and towline activity. Retain the near-bank walkable approach as a composition candidate. |
| R3 · City gate and commercial streets | Include the short crossing before the gate in spatial studies. `img3_11.jpg` shows an arched portal with a studded leaf and adjacent walls. The city also has domed and round-window building variants. |
| R4 · Songzhu Hall, large wooden bridge, and working waterfront | `img3_15.jpg` shows the separate wooden bridge with a relatively flat central deck, sloped approaches, multiple timber supports and diagonal bracing. Account for the nearby small crossings in later studies. Individual building identifications and routes need separate confirmation. |
| R5 · Jinming Pool and gardens | Preserve the red-column ceremonial gateway, quay and long wall at the transition. The visible proximity of the quay and pool supports a spatial transition. A continuously navigable link from the commercial river remains unverified. |

Rainbow Bridge remains the approved subject for the future Qingming Original Painting View. Camera pose, lens, construction details, crossing geometry, water levels, and route dimensions remain open for prototype review. Keep 840 m as the first centerline greybox, with 620 m and 1,100 m as alternatives. The distances are candidates pending review. [Handscroll sequence](02-complete-handscroll-analysis.md) · [Spatial proposal](03-spatial-world-layout.md) · [Bridge composition](04-rainbow-bridge-and-hero-assets.md)

Preserve the previously approved dynamic-object categories. The large ox-drawn cart and horned draft team, Bactrian camels, and garden deer-like groups are evidence for additional candidates to assess in a later phase. Horse-drawn cart construction needs its own source evidence. **Auspicious Clouds and Ruyi Motifs (祥雲與如意紋)** remains the approved visual direction for later Qingming educational integration. [Dynamic objects](07-pedestrians-and-dynamic-objects.md) · [Marker design](09-education-and-marker-design.md)
