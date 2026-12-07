# Phase 2 geographic data

The playable hillside, road and village use authored elevations. The farthest background ridge uses a measured Alpilles skyline as one input to its composition. Phase 2 obtained a 70 km² section of IGN bare-earth terrain at 5 m output spacing and converted it into 81 lightweight skyline samples. Phase 2.1 preserved the exact source under the ignored local path `research-data/IGN/RGE_ALTI/original-dem.bil` and retained the temporary original. Runtime rendering uses the checked-in profile and has no geographic service dependency.

![Geographic reference window with transect and controlling ridge points](evidence/phase-2/geography-reference.svg)

## Source, coverage and rights

| Field | Verified information |
| --- | --- |
| Producer and product | Institut national de l’information géographique et forestière (IGN), RGE ALTI® v2.0 DTM. The acquired layer is the live mainland Lambert-93 WMS `RGEALTI-MNT_PYR-ZIP_FXX_LAMB93_WMS`. IGN describes its RGE ALTI product as 1 m and 5 m sampling of ground elevations. [IGN product record](https://www.data.gouv.fr/datasets/rge-alti-r) · [IGN raster capabilities](https://data.geopf.fr/annexes/ressources/wms-r/altimetrie.xml) |
| Edition and update | The official D013 catalogue lists the exact departmental 5 m archive edition as 2022-12-16, listing updated 2023-10-23. That listing offers one 386,213,692-byte department archive. The smaller acquired extract comes from the live mainland service. The response did not include a tile edition, Last-Modified or ETag. The official RGE ALTI catalogue lists a revision on 2026-10-01. The raster snapshot is identified by retrieval timestamp and byte hash. [D013 edition](https://data.geopf.fr/telechargement/resource/RGEALTI/RGEALTI_2-0_5M_ASC_LAMB93-IGN69_D013_2022-12-16) · [IGN catalogue record](https://data.geopf.fr/csw?REQUEST=GetRecordById&SERVICE=CSW&VERSION=2.0.2&OUTPUTSCHEMA=http%3A%2F%2Fstandards.iso.org%2Fiso%2F19115%2F-3%2Fmdb%2F2.0&elementSetName=full&ID=IGNF_RGE-ALTI) |
| Coverage | Lambert-93 west/south/east/north bounding box `842500, 6294500, 852500, 6301500`, or 10 × 7 km. The geographic envelope is approximately 4.7686–4.8948° E and 43.7331–43.7981° N. It includes the plain north of town, the town center, Saint-Paul-de-Mausole, nearby Alpilles slopes and ridges, and part of the southern foothills. The marked town and monastery coordinates are approximate sampling anchors. [Municipal planning report](https://www.mairie-saintremydeprovence.com/wp-content/uploads/documents/presentation-plu-partie_1.pdf#page=129) · [Saint-Paul heritage record](https://pop.culture.gouv.fr/notice/merimee/PA00081452) |
| Reference systems and format | RGF93 / Lambert-93 (EPSG:2154) in metres; mainland IGN 1969 normal heights (NGF-IGN69). The WMS response is one band of little-endian floating-point elevations, 2,000 columns × 1,400 rows, northwest first. The requested bounding box and grid dimensions define 5 m sampling in both axes. [IGN content specification, pp. 7–9](https://data.geopf.fr/annexes/ressources/documentation/DC_RGEALTI_2-0.pdf#page=9) |
| Accuracy and native source | The separate IGN quality-mask WFS returned nine intersecting features. All report a 1 m source class, laser topographic or topographic/bathymetric acquisition, with nominal `Emq < 30 cm`. These describe provider source classes. The extraction has 5 m output cells and its 5 m raster does not independently verify a particular local vertical error. The live service response cannot be equated byte-for-byte with the dated departmental ASC archive. [Exact IGN quality-mask query](https://data.geopf.fr/wfs/ows?SERVICE=WFS&VERSION=2.0.0&REQUEST=GetFeature&TYPENAMES=ELEVATIONGRIDCOVERAGE.HIGHRES.QUALITY%3Asource_fra&COUNT=20&BBOX=842500,6294500,852500,6301500,EPSG%3A2154&outputFormat=application%2Fjson) |
| Acquisition result | GET at 2026-12-06 12:26:55 UTC (20:26:55 Asia/Taipei), HTTP 200, `image/x-bil; bits=32`, 11,200,000 bytes. File `into-the-paintings-phase2-ign-842500-6294500-5m.bil`. SHA-256 `f328dd5657cd20fb4041887fcfc08c0bcc0e0afb35a547813a7c441077395be6`. [Exact WMS extraction URL](https://data.geopf.fr/wms-r/wms?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetMap&CRS=EPSG%3A2154&BBOX=842500,6294500,852500,6301500&WIDTH=2000&HEIGHT=1400&LAYERS=RGEALTI-MNT_PYR-ZIP_FXX_LAMB93_WMS&STYLES=normal&FORMAT=image%2Fx-bil%3Bbits%3D32) |
| Licence and credit | Licence Ouverte / Open Licence 2.0 permits extraction, transformation and redistribution under attribution and source-update conditions. Credit for the diagrams and runtime profile: **IGN (Institut national de l’information géographique et forestière), RGE ALTI® v2.0; catalogue revision 2026-10-01; Géoplateforme extraction 2026-12-06; transformed by Into the Paintings; Licence Ouverte 2.0.** [Product record](https://www.data.gouv.fr/datasets/rge-alti-r) · [Licence Ouverte 2.0](https://www.data.gouv.fr/pages/legal/licences/etalab-2-0) |

Source/terms were checked on 2026-12-06 (Asia/Taipei) before acquiring the raster. Local PowerShell network access initially failed to resolve `data.geopf.fr` in the sandbox. The approved network call verified the Atom catalogue and WMS layer. The candidate `wcs-r/wcs?SERVICE=WCS&REQUEST=GetCapabilities` returned HTTP 404. A 20 × 20 cell pilot of the official Lambert-93 layer returned HTTP 200 with 1,600 bytes of plausible float heights. The bounded WMS extraction met the study's 5 m spacing requirement without fetching the department archive. Copernicus GLO-30 remained a fallback candidate. It represents a digital surface model, including above-ground features. [Géoplateforme WMS Raster guide](https://cartes.gouv.fr/aide/fr/guides-utilisateur/utiliser-les-services-de-la-geoplateforme/diffusion/wms-raster/) · [Copernicus DEM specification](https://dataspace.copernicus.eu/explore-data/data-collections/copernicus-contributing-missions/collections-description/COP-DEM)

## Measurements

All 2,800,000 cells in the bounded extract passed the finite-value and local plausible-height checks. Sampled values ranged from **7.55 to 391.17 m IGN69**. Bilinear sampling of the pixel-centre grid produced this 6.45 km reference transect, with 260 points at intervals of at most 25 m. Distances are plan distances in Lambert-93.

| Sample anchor | East (m) | North (m) | Distance along transect (km) | Height (m IGN69) |
| --- | ---: | ---: | ---: | ---: |
| Northern plain | 847,350 | 6,301,250 | 0.00 | 38.99 |
| Saint-Rémy town center | 847,420 | 6,300,555 | 0.70 | 56.64 |
| Saint-Paul-de-Mausole | 847,765 | 6,299,235 | 2.06 | 105.99 |
| Transect peak | — | — | 4.68 | 251.02 |
| Southern foothills | 847,650 | 6,294,850 | 6.45 | 114.62 |

The same IGN altimetry service separately returned 56.78 m at an approximate town coordinate and 106.03 m near the monastery using its mainland 1 m point resource. This checks the interpretation of the WMS sample order and scale across different sampling positions. That response reported a source-lookup limitation rather than a local error estimate. [IGN altimetry API guide](https://cartes.gouv.fr/aide/fr/guides-utilisateur/utiliser-les-services-de-la-geoplateforme/calcul-altimetrique/) · [Exact altimetry point query](https://data.geopf.fr/altimetrie/1.0/calcul/alti/rest/elevation.json?lon=4.831343%7C4.83528%7C4.851&lat=43.788652%7C43.7767%7C43.75&resource=ign_rge_alti_par_territoires&measures=true)

For the angular profile, the script sets the town-center observer at 58.29 m IGN69, including a 1.65 m eye offset. For each Lambert grid bearing from 140° through 220° at 1° intervals, it samples the maximum vertical angle between 1.8 and 5.0 km at 5 m steps. The controlling points are 1.94–3.87 km away and 171.64–389.01 m above IGN69. The angle ranges from **2.46° to 5.66°**. At 180° the controlling point is 2.12 km away, 212.14 m high and 4.15° above the observer's horizontal. This is a DTM skyline estimate for the selected window, clipping range and eye position. Trees, buildings, nearer hills and terrain beyond the window may alter an actual view.

![Ground transect and angular profile through the same DEM](evidence/phase-2/geography-profiles.svg)

## Geographic-to-artistic transformation

Phase 3 adjusts only the nearest authored ridge band for the opening composition. The 81 IGN-derived samples, far ridge transform and source hash are retained and pass the existing derivation and ridge comparison. [Phase 3 fixed composition adjustments](phase-3-world-layout.md#fixed-composition-adjustments)

The measurements and both source drawings retain north-up Lambert-93 geography. In the fictional world, local metres use +Y up and a provisional painting view toward −Z. Source bearings from geographic southeast through southwest are ordered left to right when looking south. This order is carried into the −Z view, where left is negative X. The composition changes the apparent facing direction and distance proportions. No georeferencing applies to the village meshes, road network, player collision or Original Painting View.

The profile generator applies the symmetric five-sample weight sequence `1, 2, 3, 2, 1`, renormalized near endpoints. The smoothed angles span 2.55°–5.38°. It converts bearing to `x = (bearing − 180°) / 40°` and linearly normalizes smoothed height to 0–1. The 81 normalized pairs are rounded for storage. [Derived profile module](../src/world/alpilles-profile.js)

The world ridge module uses stylized bands at nominal radii **310 m, 450 m and 610 m**. Authored relief supplies the first two bands and the far band's base form. The far band samples the normalized profile at `x = scene azimuth / 0.67 radians`, subtracts 0.33 from the normalized height and multiplies the difference by 74 m before adding it to the authored base. The contribution tapers with smoothstep from 0.48 to 0.67 radians on both sides of the view. The opposite directions and visible near hills come from authored geometry. Crown positions also have up to 7 m of radial variation. The following diagram compares original angles with crown vertex heights from the actual farthest ridge mesh on separate linear scales. [Runtime ridge module](../src/world/ridges.js)

![Measured geographic skyline and actual scene ridge crown](evidence/phase-2/geography-world-comparison.svg)

The annotated scene sector contains 39 sampled crown columns with heights **47.74–97.57 m**. The large drop near the east edge of the scene plot reflects the authored fade as the real-world profile gives way to the surrounding hills.

This modern terrain supports the regional contrast between low plain, cultivated foothills and limestone skyline. The evidence does not establish an 1889 road network, foliage distribution, construction footprint or an actual view of the painted town from the asylum. No modern street data and no historical map raster were imported. [Phase 0 geography and history](research/02-geography-and-history.md) · [MoMA artwork record](https://www.moma.org/collection/works/79802)

## Reproducing the evidence

From the repository root, verify the local archive and the existing generated files. The Python script resolves the default raster relative to its own location. An explicitly supplied path can be relative to the shell working directory or absolute.

```powershell
Get-FileHash -Algorithm SHA256 -LiteralPath research-data/IGN/RGE_ALTI/original-dem.bil
python scripts/geography/derive_alpilles.py --check
python scripts/geography/derive_alpilles.py research-data/IGN/RGE_ALTI/original-dem.bil --check
node scripts/geography/compare-ridges.mjs --check
```

The offline generator uses Python's standard library and verifies exact input size, SHA-256 and sensible value bounds. Its evidence contains the map, profiles and a small machine-readable sample record, with no raw DEM cells retained as a grid. The comparison script uses the existing pinned Three.js dependency and the actual ridge mesh generator. [Python generator](../scripts/geography/derive_alpilles.py) · [Mesh evidence generator](../scripts/geography/compare-ridges.mjs) · [Measurements and source metadata](evidence/phase-2/geography-samples.json)

Run both generators without `--check` to regenerate their outputs from the matching source. Keep `SHA256SUMS.txt`, `SOURCE.md` and `metadata.json` alongside the raster during project moves and backups. Git clones omit this local directory. If a backup is lost, download from the URL above into a separate file and compare its size and SHA-256 before accepting it as an exact recovery. A different digest identifies a separate live-service snapshot and requires its own provenance and review.

## Checks completed

- `Invoke-WebRequest` retrieved the exact WMS, quality WFS and altimetry point queries above with HTTP 200. `Get-FileHash -Algorithm SHA256` matched the raster recorded in this report.
- `python scripts/geography/derive_alpilles.py <local-bil-path>` and its `--check` repeat exited 0. The 81 horizontal positions span −1 through +1 in strictly increasing order. Heights fall between 0 and 1, inclusive.
- `node scripts/geography/compare-ridges.mjs` and its `--check` repeat exited 0. XML parsing validated all three SVGs. A local headless Chrome render showed all three charts, including labels, legends and footer credits.
- Phase 2.1 verified the preserved copy from both the default and explicit relative input paths. The local geographic suite also checked the ignored files and the static build. [Phase 2.1 results](phase-2.1-results.md)
