# Phase 12C.1 · Browser captures

Chrome 159.0.8154.58, 1600 × 900 at DPR 1. Review L2, Water B and fixed time 6. The Low views use Water A. [Capture configuration, full poses and placement levels](chrome.json) · [Edge movement and fallback checks](msedge.json) · [Gallery controls](interface.jpg)

![R3 street at walking height](street-walk-static.jpg)

## Isolated near detail and actual context

| Subject | Turntable | In-world details | Other levels |
|---|---|---|---|
| H1 rural | [Farmhouse](stage-village-farmhouse.jpg) | [Side](stage-village-farmhouse-side.jpg) · [Roof](stage-village-farmhouse-water.jpg) · [Timber](stage-village-farmhouse-close.jpg) · [Walking height](stage-village-farmhouse-walk.jpg) | [LOD1](stage-village-farmhouse-lod1.jpg) · [LOD2](stage-village-farmhouse-lod2.jpg) |
| H1 riverside | [Storage wing](west-storage-wing.jpg) · [Compact dwelling](west-river-dwelling.jpg) | [Landing](river-overview-static.jpg) | Automatic in the cluster |
| S1 waterfront | [Quay store](west-quay-store.jpg) · [Workshop](quay-side-workshop.jpg) | [Side](west-quay-store-side.jpg) · [Roof](west-quay-store-water.jpg) · [Shutters](west-quay-store-close.jpg) · [Walking height](west-quay-store-walk.jpg) | [LOD1](west-quay-store-lod1.jpg) · [LOD2](west-quay-store-lod2.jpg) |
| S1 city | [Narrow 153](city-shop-153.jpg) · [Wide 155](city-shop-155.jpg) · [Bare 174](city-shop-174.jpg) · [Short shade 182](city-shop-182.jpg) · [Posted 189](city-shop-189.jpg) | [Posted frontage](street-close-static.jpg) | Automatic in the cluster |

## Matched views in the full scene

| Location | Original | A · Individual | B · Instanced | C · Static |
|---|---|---|---|---|
| R2a forward | [Proxy](river-walk-proxy.jpg) | [A](river-walk-individual.jpg) | [B](river-walk-instanced.jpg) | [C](river-walk-static.jpg) |
| R2a reverse | [Proxy](river-reverse-proxy.jpg) | [A](river-reverse-individual.jpg) | [B](river-reverse-instanced.jpg) | [C](river-reverse-static.jpg) |
| R3 forward | [Proxy](street-walk-proxy.jpg) | [A](street-walk-individual.jpg) | [B](street-walk-instanced.jpg) | [C](street-walk-static.jpg) |
| R3 reverse | [Proxy](street-reverse-proxy.jpg) | [A](street-reverse-individual.jpg) | [B](street-reverse-instanced.jpg) | [C](street-reverse-static.jpg) |

[Decoded JPEG differences](jpeg-comparison.json) from [the comparison script](../../../../scripts/architecture/compare-modular.ps1). All JPEGs are actual browser output. The neutral light background and round plinth are restricted to the turntable.

| View | Riverside proxy / C | Commercial proxy / C |
|---|---|---|
| Overhead | [Proxy](river-overview-proxy.jpg) · [C](river-overview-static.jpg) | [Proxy](street-overview-proxy.jpg) · [C](street-overview-static.jpg) |
| Cross street or frontage | [Proxy](river-side-proxy.jpg) · [C](river-side-static.jpg) | [Proxy](street-side-proxy.jpg) · [C](street-side-static.jpg) |
| Detail | [Proxy](river-close-proxy.jpg) · [C](river-close-static.jpg) | [Proxy](street-close-proxy.jpg) · [C](street-close-static.jpg) |
| Water B | [Proxy](river-water-proxy.jpg) · [C](river-water-static.jpg) | [Proxy](street-water-proxy.jpg) · [C](street-water-static.jpg) |
| Low Water A | [Walking height](river-low.jpg) | [Walking height](street-low.jpg) |
