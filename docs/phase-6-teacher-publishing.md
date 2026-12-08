# Teacher assignment publishing

Keep using the existing offline Engineering Maze Lab editor. From the Maze Lab checkout, run the command below. Phase 6 reads the editor's normal UTF-8 public exports. The editor and private draft formats stay in that project. [Maze Lab editor guide at the verified revision](https://github.com/chingchechung/ece_hw_webproject/blob/70cc35d9ce828bcd5357f16fe85f303aa2d30cd9/docs/assignment-editor-guide.md) · [Contract compatibility](phase-6-assignment-compatibility.md)

```powershell
py -3.12 tools\assignment_editor.py
```

## Prepare public exports

1. Open or create your draft in the editor. Keep drafts, notes and backups in a private local folder outside all served directories.
2. Select a unit from S01–S12 and choose four or five questions. Enter the question video, explanation video, Form URL, options and accepted answer labels. Check the question and option counts and allowed URL formats for its assignment version.
3. Choose **Validate Unit**. Correct any problems, then choose **Export Selected Unit JSON** to write the corresponding `Sxx.json` to a separate local export folder.
4. Select **Allow Play** for each intended unit and choose **Export Public Manifest JSON**. Export the manifest to the same folder as the approved unit files. Ensure a choice or question disabled in the draft is absent from the exported unit. Review only the files intended for publication.
5. From the Into the Paintings repository, run the read-only validator against the exported manifest. It checks each listed companion file, its exact filename and ID, and the agreement between the two normalized titles. An individual `Sxx.json` can also be supplied. The validator checks format and syntax without contacting video or Form providers.

```powershell
$assignmentExport = Read-Host 'Path to the local export directory'
py -3 tools\validate_assignments.py (Join-Path $assignmentExport 'manifest.json')
```

The application uses the public exports directly. Compatibility is examined with synthetic exports. Verification with actual course files remains pending private testing authorized by the instructor. [Compatibility results](phase-6-assignment-compatibility.md)

## Publish manually when separately authorized

The site loads `assignments/manifest.json` relative to its own directory. Serve it and each listed unit as static UTF-8 JSON. An installation under a path such as `/course/digital-electronics/into-the-paintings/` uses the same relative structure. Make a private backup of the previous matching unit files and manifest before an authorized update.

1. Upload the approved unit files first under `assignments/`. Use their exact `Sxx.json` filenames. Verify the uploaded paths, responses and content against the validated export.
2. Replace `assignments/manifest.json` last. In the world, open **Digital Electronics**, use **Refresh list** and verify the expected assignment titles. Existing in-memory attempts can continue. A new attempt requires the list entry and fetched unit to match.
3. If a newly listed unit cannot be opened, inspect the HTTP status, the pair's filename and normalized title, and the server path. For rollback, restore the previously verified unit files first and their matching manifest last. When replacing an already listed unit and changing its title, minimize the time between unit and manifest updates because interim mismatches reject new loads.

The tracked manifest and the default build manifest are intentionally empty. Keep real exports and drafts outside Git and outside the default build directory. When upgrading a school installation, preserve the live `assignments/` directory and exclude it from the application copy. Otherwise the empty bootstrap manifest would hide the live course list. Phase 6 supplies the manual workflow and makes no school deployment or course publication. [Build behavior](../scripts/build.mjs)

## Public files and course submissions

Published assignment JSON and its accepted answer labels are publicly readable to anyone who can fetch them. The manifest is a discovery list. Removing an entry hides it from the selector while the uploaded file can still be requested directly. Remove the retired JSON from the public directory when appropriate. Previously downloaded copies cannot be recalled. Keep real unpublished coursework, retained disabled questions or choices, notes, credentials, backups, raw geography and fixtures out of public files.

This world supports practice. Google Forms handles submissions externally. The world has no student database, grade record or verification of attendance, submitted Forms or watched videos. [Student workflow](phase-6-learning-workflow.md)
