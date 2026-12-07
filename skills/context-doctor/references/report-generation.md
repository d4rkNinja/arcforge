# Generate a local report

Use Node.js 22.18+ for the optional dependency-free tools. The emitted report needs only a browser, no network or JavaScript for the readable content. Without Node, gather evidence using native tools; don't pretend equivalent report automation ran.

JSON inputs must be ordinary UTF-8 files up to 32 MiB. Narrow the scope or use multiple runs if the inventory exceeds that limit. Use an access-controlled output directory; a POSIX file mode does not configure a Windows ACL.

The report labels every timestamp UTC (+00:00), including file and Git timestamps. The original assessment uses ISO 8601 UTC timestamps; displayed Git times are normalized, not reported as the author's local time.

Run `node "<skill>/scripts/assess.mjs" --root .` for the combined v4 workflow, or use the separate scanner and assessment commands below. Then complete and reconcile the [diagnostic registry](diagnostic-execution.md).

From the project, replace `<skill>` with the installed path. Choose a new approved run directory first. These commands use POSIX redirection; in Windows PowerShell 5.1 pipe JSON stdout to `Set-Content -Encoding UTF8` (the CLI accepts its BOM). Check exit status before moving to the next command.

```sh
node "<skill>/scripts/scan.mjs" --root . > inventory-before.json
node "<skill>/scripts/assess.mjs" inventory-before.json --project "Workspace" --run local-audit > assessment.json
node "<skill>/scripts/score.mjs" assessment.json
node "<skill>/scripts/render-report.mjs" assessment.json report.html
```

Use repeated `--only` for a focused scan. Use `--trusted-git` only for a trusted Git root and trusted local Git executable/config; leaves Git state untouched. The scanner skips links, common dependencies, per-run artifacts and sensitive filenames. It reads bounded strict JSON configuration for safe syntax and feature counts, but not script or memory content. A scan establishes candidates, not actual loaded context. Historical records are bounded and best-effort through renames. The estimate is per-file ceil(UTF-8 bytes / 4); don't use it as a tokenizer or cost measurement.

Apply the same host scope to both snapshots. Omit excluded package records and links to them before computing measurements or drafting findings; do not just hide them in the HTML.

For a semantic audit, edit a separate draft of assessment JSON, replace/check candidate status with actual evidence and fill findings, verification, file checks, runtime identity and limitations. For a verified repair, keep the true pre-edit snapshot, add an observed after inventory and after snapshot, set mode Repair and add the actual change ledger. Use the [schema](../assets/assessment-schema.json). Run `node "<skill>/scripts/assess.mjs" --seal draft.json` to emit final validated assessment JSON with snapshot digests; run the scorer and then render to a new path. Do not seal or score projected outcomes as observed. An intentionally omitted field or UNKNOWN is preferable to a synthetic value.

Reuse a finding's ID when it persists. To close one, add an entry to `after.resolutions` with its baseline `finding` ID and passing after `verification` ID. An omitted baseline finding without closure evidence remains unresolved, including critical blockers. Keep each file's criterion subset fixed if it is present in both snapshots.

Keep `report.html`, `assessment.json`, `inventory-before.json` and, for actual repairs only, `inventory-after.json` and `changes.json` under `.arcforge/context-doctor/reports/<run-id>/` or another approved path. The report renderer uses an exclusive create and will not overwrite. The other artifacts are the caller's responsibility. Keep them private and gitignored by default. Review all authored prose, paths, change records and diffs for privacy before saving; rendering escapes strings and applies pattern redaction as a secondary safeguard. Never include raw settings, backup bytes, or trial transcripts. Open the HTML, inspect critical verdicts and empty/unknown states, and give the user its full absolute path in the final response.

For preservation reports, freeze `before.instructionBaseline` before edits and use `--phase after` for the after snapshot. Keep historical assessments in their original version. For an expressly focused request, record `focusedScope.authority` and each out-of-scope atomic ID and reason in `focusedScope.excluded`. A path filter alone does not prove criterion exclusions.
