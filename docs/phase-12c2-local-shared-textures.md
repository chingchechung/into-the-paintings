# Six local maps for ordinary buildings

[Trial evidence](evidence/phase-12c2/resource-trial.json) · [Conversion](../scripts/architecture/ordinary-export.mjs) · [Runtime pool](../src/worlds/qingming-riverside/modular-building-resources.js) · [Validation](phase-12c2-production-validation.md)

## Decision

Use the original local grain and mineral albedo, normal and roughness PNGs. Each ordinary GLB requires its six colocated images. Copy the entire directory. Existing bridge and landmark GLBs remain self-contained. No additional decoder or CDN is needed.

| Input | Embedded GLBs | Local-image GLBs | Shared PNGs | Total delivered |
|---|---:|---:|---:|---:|
| Farmhouse and west quay store, three levels each | 2,468,428 | 1,147,812 | 219,911 | 1,367,723 |
| Full production, 102 levels | 41,511,824 | 19,062,108 | 219,911 | 19,282,019 |

This saves 22,229,805 raw bytes (53.55%). The Phase 12C.1 estimates were 41,972,662 and 19,761,651 bytes. These totals exclude runtime JS and the separate Blender sources. The canonical stile takes 1,416 decoded bytes. A separate component download would add a dependency for a small saving, so the exporter preserves linked members in the files.

## Bounded trial before production conversion

Run `node scripts/architecture/ordinary-export.mjs trial` and `node tests/phase-12c2-trial.mjs` after the isolated baseline build. Chrome rendered both embedded and converted samples under identical light, projection and pose, at 900 × 600. The first strict comparison failed at 42 changed channel samples on the quay store. The final run measured 0–60 changes in 2,160,000 channels with ordinary ordering, maximum individual difference 37/255 and maximum mean difference below 0.00068 in byte units. Holding mesh draw order fixed produced **zero changed channels** for every pair. This isolates order sensitivity without asserting that every future view will be pixel-identical. Production ordering was left alone.

Six requests produced six bitmap images and six texture objects across six live leases. Releasing the last lease after closing cleared the pool. Missing and corrupt grain-normal images each rejected the trial and left zero images. The [test](../tests/phase-12c2-trial.mjs) retains both comparisons. After the trial passed, `node scripts/architecture/ordinary-export.mjs production` removed only the PNG buffer views, realigned retained data, remapped view indices and recorded identities. The [production checks](evidence/phase-12c2/validation/assets.json) verify the original images, unchanged streams and bounds at each LOD.

## Resource contract

An individual world owns one lazy promise. The two concurrent model jobs share six parallel local map reads. Paths are resolved from the module URL for nested mounts. Redirects are rejected. Expected lengths and SHA-256 are checked against the registry. On non-secure HTTP without SubtleCrypto a length and FNV-1a check detects damage, with no cryptographic assurance. Unexpected buffers, extensions, URI sets, role bindings, roots, identity or bounds reject the LOD. The ordinary loader uses a GLTFLoader texture plugin returning the already checked texture objects. No model-supplied network path is followed.

Use 256 px square images, repeat wrapping, linear magnification, trilinear mip sampling and no vertical flip. Albedo is sRGB. Normal and packed roughness are linear data. Timber uses grain and the other roles use mineral. The six RGBA8 chains cost approximately 2,097,152 bytes including estimated mip overhead, before driver accounting. Decoded bitmap storage is separate. Materials and source arrays stay pinned across cell migrations. Stop aborts pending reads, detaches the visible batches, releases the cache and closes the bitmap images once their last lease ends. A bad map invalidates the shared set for this visit. A bad geometry file affects just its own host and level. A fresh visit creates a fresh pool.
