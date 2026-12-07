# Diagnostic execution and evidence registration

## Start with safe local verification

Run `node "<skill>/scripts/assess.mjs" --root .` in the authorized project. It scans recognized host paths, checks supported skill metadata and local targets, inspects bounded strict JSON for syntax and known capability declarations, calculates static footprint, and registers actual results. `--only` selects individual recognized paths; non-observation in a focused scan does not establish absence. Use `--trusted-git` automatically only when the local Git executable and project Git configuration are already trusted. A Git marker or clean status does not establish recovery of dirty or untracked work.

Inspect the resulting profile and checks immediately. A detected feature is a local candidate, not proof of runtime activation. Inspect relevant settings and supported versions without printing sensitive values or executing discovered commands. Resolve the semantic checklist with the current session: instruction precedence and obligations, overlapping ownership, placement, scoped examples, version-dependent claims, privacy controls, and authorized memory. Use the existing diagnostic references. Run existing relevant trusted local tests when their source, scope, dependencies, and side effects are understood and safe; use an isolated fixture where needed. The bundled runner does not execute repo-provided commands, hooks, MCP, or arbitrary test scripts.

## Register observations as the work happens

Append each safe observation to `before.diagnostics.registry` or `after.diagnostics.registry` in a private assessment draft. For example, after actually tracing an instruction layer:

```json
{
  "id": "CD-local-scope",
  "criterionIds": ["IN-01"],
  "checkId": "scope",
  "evidenceType": "SEMANTIC_INSPECTION",
  "basis": "Root instructions for the frozen project task scope",
  "sampleSize": 1,
  "evidenceReferences": ["AGENTS.md", "CD-scan"],
  "phase": "baseline",
  "method": "semantic",
  "artifact": "AGENTS.md",
  "check": "Trace the effective root instruction layer",
  "result": "PASS",
  "observations": {
    "scope": "The root instruction applies to the observed task; no override applies to the sampled path."
  },
  "limitations": ["Covers the observed harness and task scope."],
  "verifiedAt": "2026-12-07T14:00:00.000Z"
}
```

Use the actual UTC timestamp. `criterionIds` takes one rubric ID for a scoring record or an empty array for supporting checks. Bind scoring records to the exact atom, phase, method, evidence type, sample size, stable basis and phase-local evidence or artifact IDs. Use project-relative locators or `.`. Pool the sample once for each atom; a targeted finding check is not a project-wide PASS. Methods: `static`, `semantic`, `runtime`, `trusted-test`, `independent-review`, `behavioral`. Do not manufacture a PASS from an empty findings list, a changed file, an unrelated test, a simulated activation, or a setting that merely exists. A confirmed missing required security control can be a semantic FAIL; a PASS for enforced authority requires effective runtime evidence.

Confirm capability overrides with concrete local or owner evidence. `REQUIRED_BUT_MISSING` means the active project actually requires it. `UNSUPPORTED` requires an observed version or platform limitation and cannot waive a mandatory control. `OUT_OF_SCOPE` must refer to the authorized boundary; access denied inside scope is UNKNOWN. Discovery markers are not an exhaustive inventory of runtime-specific extensions or global settings.

Run `assess.mjs --seal draft.json`. The tool rebuilds criterion outcomes and verification records from the registry, rather than accepting hand-edited project scores. Inspect every `CHECK_NOT_EXECUTED`. Re-run safe missing checks on the same phase and scope, recover real observations already made, or record why the remaining check could not execute. Do not rescan after the edit and pass those bytes off as a baseline. Use explicit UNKNOWN reasons for unavailable runtime, access, tools, budget, trials, missing evidence, execution failure, or necessary clarification. Details matter: include the missing evidence or blocker in the limitations. Incomplete audits can be rendered as partial reports but must not be described as complete.

## Compare observed repairs

Freeze the original profile and preservation ledger. Rerun `assess.mjs --root . --phase after` and attach the returned snapshot and applied change ledger to the draft. Rerun trusted checks that cover the actual edit, register after observations, and independently verify preservation. A disappeared link is not a verified repair. Cite an after registry record with the same artifact and the finding ID in `observations.finding`; map it to the finding's criterion. Capability changes are disclosed. Set the same `diagnostics.comparisonBasis` only if scope, method, task cases, model, harness and execution conditions actually match, and match each atomic record's `basis`. Without that evidence the comparison is unavailable. Do not widen the scan or modify security settings just to increase coverage.
