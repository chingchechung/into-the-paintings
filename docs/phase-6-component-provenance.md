# Phase 6 component provenance

The instructor authorized contract interoperability and continued use of the external teacher editor. The reference versions were verified against their Git remotes for this phase. Access used partial, read-only no-checkout repositories and selected source blobs. The original code, editor and assets stay outside the Into the Paintings runtime and commit. [Earlier source register](research/SOURCE_REGISTER.md#e01)

| Reference | Exact inspected revision and use |
| --- | --- |
| Engineering Maze Lab, `chingchechung/ece_hw_webproject` | `70cc35d9ce828bcd5357f16fe85f303aa2d30cd9`, the requested pin and observed `main`. Public schemas, the v1/v2 writer and validator documentation, JavaScript rules and validator, Python data, editor/model/CLI source, and contract/authoring regression sources informed the behavioral specification. [Pinned tree](https://github.com/chingchechung/ece_hw_webproject/tree/70cc35d9ce828bcd5357f16fe85f303aa2d30cd9) |
| Engineering City Lab, `chingchechung/engineering-city-lab` | Stable `main` resolved to `27d620cd7e8d9a6b56f4428ee5f2cc2eca2aee3f`. The README, reuse, publishing, Phase 3 and deployment documentation, the native contract bridge, loader, session, selector, education UI and terminal/navigation sources, and contract/loader/browser regression sources describe the compatible single-attempt flow. [Verified main tree](https://github.com/chingchechung/engineering-city-lab/tree/27d620cd7e8d9a6b56f4428ee5f2cc2eca2aee3f) |

The following Git blobs match in those two revisions. These fingerprints identify contract evidence and were used for comparison.

| Reference file | Git blob ID |
| --- | --- |
| `schemas/assignment-v1.schema.json` | `b4722623aed72d6d42be7837d29c1dc9039c3d36` |
| `schemas/assignment-v2.schema.json` | `31c486ef18891c1f7b3e4eab344b17be52fc712d` |
| `schemas/manifest-v1.schema.json` | `15dd22d11bc7874e76e9e92b60112ebb26b55a70` |
| `js/assignment-rules.js` | `9ac2051af0f20ba3052342e475eae880396c4cdb` |
| `js/assignment-validator.js` | `6d1937657fd98b354616215101b1d4803791e716` |
| `tools/assignment_data.py` | `b750667bcad6f5bec0eacf9ac67b2917775d8dc4` |
| `tests/contract_cases.py` / `tests/contract_cases_v2.py` | `195ee358cbfdffc480adf1b4509d1a7b4d13dd11` / `6beb3deccadaf780fbe87b5b7e74ce6d6811de3d` |

## License and scope of use

Maze Lab has no root `LICENSE` at the pin. Its Showcase notices apply to the identified assets and dependencies. City Lab's MIT notice identifies the original Mr.doob city source. Its assignment provenance separately documents the instructor's specific 2026-10-24 approval for that project's Phase 2, including exact Maze files and listed adaptations. No permission specific to copying those components into Into the Paintings was established. Phase 6 uses the public data format and tested behavior. It does not distribute Maze/City schemas, source, tests or fixtures. [Maze Showcase notices](https://github.com/chingchechung/ece_hw_webproject/blob/70cc35d9ce828bcd5357f16fe85f303aa2d30cd9/showcase3d/THIRD_PARTY.md) · [City upstream MIT notice](https://github.com/chingchechung/engineering-city-lab/blob/27d620cd7e8d9a6b56f4428ee5f2cc2eca2aee3f/LICENSE) · [City assignment reuse record](https://github.com/chingchechung/engineering-city-lab/blob/27d620cd7e8d9a6b56f4428ee5f2cc2eca2aee3f/docs/assignment-reuse.md)

| Component | Provenance and dependency |
| --- | --- |
| Browser contract and offline validator | New native JavaScript and standard-library Python. URL recognition applies component-wise ASCII grammar to the raw URL spelling, independently of the reference's generated whole-URL regex. Public constraints and data normalization derive from the sources above. |
| Loader, practice state and learning controls | New project implementation. City Lab's allowlist, cancellation, retry and completion behavior informed the transaction and DOM design. Into the Paintings requires normalized unit/manifest title agreement in the browser, matching the existing reference publication validator. City terminals, movement/renderer source and assets are outside this project. |
| Teacher editor | Operational use from the existing Maze Lab checkout under its existing instructor workflow. No editor is built or bundled here. Selected original blobs were briefly materialized under ignored `.review-output` to verify their own export methods using newly generated synthetic data. |
| Question markers and demonstration content | Original project geometry, UI wording and fictional review data. Markers use existing Three.js and world anchors. The synthetic demo provides an internal completion message. No external media is bundled with it. |
| Ground magic circles · 2026-12-08 | Original geometric linework, glyph-like diamonds, rosette petals and light accents generated at runtime by the native Canvas API. One shared 256 × 128 RGBA atlas. The mesh samples the existing terrain and road-height offset. Authored and editable in this project. [Source](../src/education/magic-circles.js) |
| Synthetic parity and browser data | Independently authored test corpus under `tests/`. Syntactically supported provider strings exercise validation and mocked browser navigation only. Published directory builds include only the empty default manifest. |

Source references were accessed 2026-12-07 (Asia/Taipei). No student data, unpublished answer documents or private teacher drafts were opened or transferred. Real-use video and Form pages are external resources that learners explicitly open when eligible. [Assignment compatibility](phase-6-assignment-compatibility.md) · [City loader reference](https://github.com/chingchechung/engineering-city-lab/blob/27d620cd7e8d9a6b56f4428ee5f2cc2eca2aee3f/js/assignment-loader.js)

At the final Gate 6 check, the instructor manually verified their own public-format JSON and actual video and Form link opening. Phase 7 retests the contract with the pinned 92-case synthetic corpus. The candidate inventory includes the original learning code and synthetic in-app demos, with the empty public manifest as its only coursework file. [Gate 6 acceptance](decision-log.md) · [Candidate inventory](evidence/phase-7/packaging-inventory.json)
