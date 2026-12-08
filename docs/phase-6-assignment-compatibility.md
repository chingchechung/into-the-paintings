# Phase 6 assignment compatibility

Into the Paintings reads the existing Maze Lab public assignment v1/v2 exports and manifest v1 without conversion. The browser validator returns normalized copies. The offline Python validator applies the same acceptance rules to explicitly selected files. Both produce field-specific diagnostics. The native JavaScript module and Python code were independently written. [Component provenance](phase-6-component-provenance.md)

## Public contract

| Data | Required rules |
| --- | --- |
| Manifest v1 | Numeric `schemaVersion: 1` and `units`, with zero to twelve entries. Each entry has only `unitId`, `title` and `file`. IDs are unique `S01`–`S12`, the title is nonblank, and `file` is the exact corresponding `Sxx.json` basename. |
| Unit v1 or v2 | Numeric `schemaVersion: 1` or `2`, `unitId`, nonblank `title`, supported `googleFormUrl`, and exactly four or five questions. The ID must match the filename and the normalized title must agree with the current manifest. |
| Question | Ordered `Q01`–`Q04` and optional fifth `Q05`. Both `questionVideoUrl` and `explanationVideoUrl` are required. `title`, `prompt` and `explanationText` are optional strings and may be blank. Unknown fields are rejected at every level. |
| Answer v1 | Exactly four ordered A–D choices and one exact `correctOption` label. |
| Answer v2 | Three or four ordered choices, and one or more distinct labels in `correctOptions`. D requires a fourth choice. A learner chooses exactly one label, and any accepted label passes. |

The round trip preserves question, choice and accepted-label order as well as internal whitespace and the instructor's language. Unit titles, optional display text, options, video/Form links and manifest entry titles are trimmed with ECMAScript whitespace rules. IDs, filenames and answer labels retain their exact spelling. There is no migration between versions. The tracked default manifest stays empty. [Maze contract v1](https://github.com/chingchechung/ece_hw_webproject/blob/70cc35d9ce828bcd5357f16fe85f303aa2d30cd9/docs/data-contract-v1.md) · [Maze contract v2](https://github.com/chingchechung/ece_hw_webproject/blob/70cc35d9ce828bcd5357f16fe85f303aa2d30cd9/docs/data-contract-v2.md)

Supported videos use lowercase HTTPS `youtube.com/watch` or `www.youtube.com/watch` with exactly one v parameter, or `youtu.be` with the ID in the path. Forms use lowercase HTTPS `forms.gle` or the approved `docs.google.com/forms` paths, with optional account prefix, optional `e/`, and `viewform` or `edit`. The validators preserve the published query, percent-escape, fragment, 11-character video ID and placeholder rules. They reject unsupported hosts, ports, user information and path variants. They check syntax locally, so media content, provider restrictions and availability require separate instructor verification. [Original v1 schema and URL rules](https://github.com/chingchechung/ece_hw_webproject/blob/70cc35d9ce828bcd5357f16fe85f303aa2d30cd9/schemas/assignment-v1.schema.json)

## Offline validation

Run the new read-only tool from the Into the Paintings repository with Python 3.12 or later. Supply exact filenames from the private export location. The tool checks the selected manifest and its listed local siblings, verifies titles/IDs and rejects symlinked listed files. It leaves other files alone and makes no network requests. Status 0 means success, 1 means validation failed, and 2 denotes a command-line usage error.

```powershell
py -3 -X utf8 tools/validate_assignments.py <path-to-S01.json> <path-to-manifest.json>
node --test tests/education-contract.test.mjs
```

Keep using the existing Maze Lab editor from its own checkout with `py -3.12 tools\assignment_editor.py`. Export the selected public units and then the public manifest from its normal interface. The output can be validated and used as-is. [Teacher publishing workflow](phase-6-teacher-publishing.md) · [Pinned original editor guide](https://github.com/chingchechung/ece_hw_webproject/blob/70cc35d9ce828bcd5357f16fe85f303aa2d30cd9/docs/assignment-editor-guide.md)

## Compatibility evidence

Six focused Node tests passed, including an independent JavaScript/Python comparison across **92 synthetic validation cases**. The 22 successful cases had matching normalized results. The remaining 70 were rejected by both implementations. The same independent corpus also matched the original pinned Maze browser and Python validator APIs, including normalized outputs. It covers both versions, 4/5 questions, three- and four-choice v2 questions, strict labels, optional UTF-8 text, unknown fields, manifests and supported/unsupported URLs. The independent CLI checks also verified missing, malformed, unlisted and title-mismatched files. Diagnostics use this project's phrasing and report the first error in each checked document. [Test and parity corpus](../tests/education-contract.test.mjs)

Using the unchanged pinned Maze `EditorModel` and `UnitDraft` export methods behind the GUI on Python 3.14.0, the authoring-model smoke test exported synthetic v1/4 and v2/5 units to a Unicode directory containing spaces. It retained disabled Q05 or D information in the draft model, kept it out of public JSON, and generated a mixed manifest. The original and new Python CLIs and the new JavaScript validator accepted all three actual export files without conversion. Real coursework, original source fixtures and provider links were untouched. Native Tk window interaction, Python 3.12 execution on this host and private course-export verification remain pending. [Original editor model](https://github.com/chingchechung/ece_hw_webproject/blob/70cc35d9ce828bcd5357f16fe85f303aa2d30cd9/tools/assignment_editor_model.py)
