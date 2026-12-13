# Phase 12C.1 · Model, material and texture lifetime

The [manager](../review/phase-12c1/modular-manager.js) runs only in the experimental Qingming review. It uses the accepted embedded-file reader, the [landmark texture cache implementation](../src/worlds/qingming-riverside/landmark-textures.js) and a **separate cache instance**. No shared objects in the production landmark manager change ownership. Once the sample families appear, the whole renderer can therefore report six more texture objects than the control.

## How a placement becomes visible

1. A spatially eligible placement asks for its current variant and detail. The profile is deterministic. These particular dimensions are unique, so a complete variant key is the placement ID and level. The bounded prototype admits at most 30 keys and two in-flight fetch/decode jobs. A need that disappears while waiting in the queue is dropped. A job already in flight may finish into the bounded cache.
2. The accepted fetcher rejects external buffers and images, malformed data and unapproved extensions. The experimental manager checks family, variant, level, pivot, orientation and role set. Offline validation separately checks every shipped file and every placement. If the first load is pending the procedural rows remain. During a level change an existing sample can remain until the new level is ready. On failure that placement reverts to its original rows.
3. The texture cache compares embedded PNG content and sampling properties. It closes redundant decoded images and reference-counts each retained set. A second step shares the compatible PBR material by role, shader properties and texture identities. Color variation already lives on the vertices and instances. Only one stock screen geometry survives across placements and cells. Unique metric bodies retain their own vertex data.
4. A cell owns its current merged arrays and any instance matrix/color buffers. On a signature change those are detached and disposed. The mesh cache owns stock geometry and shared materials. No individual batch can close a texture another batch needs. Leaving all cells releases active batches. Source resources remain until the painting stops.
5. On stop the manager aborts the controller, detaches active meshes, restores proxy rows and releases geometry, materials and the per-model texture leases. A late decoder checks the abort signal before adoption and disposes the unused scene. The inspection base and event listeners also have explicit cleanup.

## Observations

| Measured condition | Variants loaded | Source geometries | PBR materials | Geometry array bytes | GLB bodies |
|---|---:|---:|---:|---:|---:|
| Fresh C2 view | 0 | 0 | 0 | 0 | 0 |
| R3 street benchmark | 5 | 21 | 4 | 979,016 | 2,120,640 |
| End of ten-view circuit | 9 | 37 | 6 | 1,740,840 | 3,797,164 |
| Separate gallery capture tour | 29 | 117 | 6 | 4,932,640 | 11,553,012 |
| After explicit pagehide | 0 | 0 | 0 | 0 | 0 |

The [Chrome gallery tour](evidence/phase-12c1/gallery/chrome.json) exercised 29 distinct files without re-requesting one. It did not visit `city-shop-174-lod2`. All 30 files passed offline GLB and geometry checks. A separate test entered the riverside scene and dispatched `pagehide` with a retained read-only observer to verify cleanup. A real painting selection during a held request replaced the document. The old JavaScript heap cannot be inspected after that replacement. The suite observed no sample requests in Starry Night or in a plain Qingming page. [Edge evidence](evidence/phase-12c1/gallery/msedge.json) · [Late completion and reentry tests](../tests/phase-12c1.test.mjs)

The tour reduced 174 decoded texture references to six objects and six image sources, with 29 model leases per image. Estimated RGBA8 plus mipmaps equals **2,097,152 bytes**, compared with 58 MiB if each GLB kept its six objects. Three.js reported 20 whole-scene textures at the two Review views versus 14 in the ordinary site. These are resource counts and array lengths. Decoder peaks, JavaScript bookkeeping, driver memory and duplicate GPU buffers can add to them.

At automatic R3, A and C both materialize 1,005,920 bytes of active vertex/index arrays. B reports 979,016 geometry bytes including the borrowed stock section and 1,520 instance bytes. The difference is small at this scale. In the timed circuit nine samples transferred 3,797,164 body bytes plus local HTTP accounting. A complete ordinary-building extension of the same file strategy is expensive even when texture retention is bounded.

## Packaging choices for review

| Option | Benefit | Cost or condition |
|---|---|---|
| Complete embedded GLBs, used here | One local request per variant and detail, self-contained validation and failure | The full set contains 30 copies of the six PNGs, totaling 6,597,330 image bytes. Decode work precedes sharing. |
| Common component GLB | Fetch repeated stock parts once and build multiple placements from transforms | Tighter dependency on component versions and readiness. A large common file may download many unseen parts. Keep unique full-width roofs separate. |
| Local common PNGs and variant meshes | One 219,911-byte image set plus independently loaded metric bodies | Requires a narrowly scoped ordinary loader with explicit local file allowlisting, sampling checks, missing-map fallback, nested-path and teardown tests. The accepted production loader currently expects embedded maps. |

For a first production trial, propose the third option with a small static role table and variant IDs separated from placement IDs. Keep the original accepted loaders intact. Batch by cell and role, retain the source arrays under a byte limit and test selective instancing only where many identical larger components recur. Use [the route estimate](phase-12c1-world-scaling-estimate.md) to decide when an eviction test becomes necessary. No external HTTP dependency, new decoder, streaming engine or production configuration has been introduced.
