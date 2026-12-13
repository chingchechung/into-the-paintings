# Gate 12A.2 production evidence

Images are actual Chrome WebGL 2 frames from the isolated site. Paired views keep the same camera, population, L2 and Water B state, usually at six seconds. The fixed C2 Refined camera stays at `[-22.6, 4.521078860522236, 23.4]`, 50° FOV. The supplementary render uses Blender Cycles. [Frozen browser settings and per-frame receipts](chrome-evidence.json) · [Blender render](captures/blender-overview.jpg) · [Local run and rebuilding](../../../phase-12a-production.md)

| View | Procedural proxy | Complete production |
| --- | --- | --- |
| C2 Refined 1250 × 1000 | [Proxy](captures/c2-proxy-1250x1000.jpg) | [Production](captures/c2-production-1250x1000.jpg) |
| C2 Refined 1920 × 1080 | [Proxy](captures/c2-proxy-1920x1080.jpg) | [Production](captures/c2-production-1920x1080.jpg) |
| Near bank | [Proxy](captures/near-bank-proxy.jpg) | [Production](captures/near-bank-production.jpg) |
| Far bank | [Proxy](captures/far-bank-proxy.jpg) | [Production](captures/far-bank-production.jpg) |
| Near approach | [Proxy](captures/near-approach-proxy.jpg) | [Production](captures/near-approach-production.jpg) |
| Far approach | [Proxy](captures/far-approach-proxy.jpg) | [Production](captures/far-approach-production.jpg) |
| Crown | [Proxy](captures/crown-proxy.jpg) | [Production](captures/crown-production.jpg) |
| Market aisle | [Proxy](captures/market-proxy.jpg) | [Production](captures/market-production.jpg) |
| P1 close | [Proxy](captures/paving-proxy.jpg) | [Production](captures/paving-production.jpg) |
| R1 close | [Proxy](captures/railing-proxy.jpg) | [Production](captures/railing-production.jpg) |
| Intrados | [Proxy](captures/intrados-proxy.jpg) | [Production](captures/intrados-production.jpg) |
| Water B reflection | [Proxy](captures/reflection-proxy.jpg) | [Production](captures/reflection-production.jpg) |

[Cargo approaching](captures/cargo-approaching.jpg) · [Cargo entering](captures/cargo-entering.jpg) · [Cargo under the arch](captures/cargo-under-arch.jpg) · [Cargo leaving](captures/cargo-leaving.jpg)

[LOD0](captures/lod0-matched.jpg) · [LOD1](captures/lod1-matched.jpg) · [LOD2](captures/lod2-matched.jpg) · [Low Water A](captures/low-water-a.jpg) · [Clean View](captures/clean-view.jpg) · [Synthetic Q01 interaction](captures/question-q01.jpg)

## Materials

The geometry, UVs and camera are identical within each pair. The earlier material variant is a local comparison GLB. It uses the selected Phase 12A.1 periodic material recipes.

| View | Earlier material recipe | Refined production recipe |
| --- | --- | --- |
| P1 paving | [Earlier](captures/paving-before-materials.jpg) | [Refined](captures/paving-production.jpg) |
| R1 timber | [Earlier](captures/railing-before-materials.jpg) | [Refined](captures/railing-production.jpg) |
| M2 intrados | [Earlier](captures/intrados-before-materials.jpg) | [Refined](captures/intrados-production.jpg) |

## Measurement receipts

- [Blender sources and binary hashes](authoring.json) · [Reopened editable model](blender-reopen.json) · [Accepted runtime profile](bridge-profile.json) · [Deck, soffit, boat sweeps, texture inventory and Khronos](production-validation.json)
- [Local archive inventory](runtime-inventory.json) · [ZIP SHA-256](SHA256SUMS.txt) · [Byte comparison and bootstrap assignment audit](static-audit.json) · [Static mounts and MIME](static-mounts.json)
- [Functional and regression results](regression-results.json) · [Chrome timings](chrome-measure.json) · [Edge timings](msedge-measure.json) · [Performance and limits](../../../phase-12a-production-performance.md)
