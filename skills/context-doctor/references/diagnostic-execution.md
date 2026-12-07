# Diagnostic execution

**Discover → Assess → Verify → Recommend → Repair if authorized → Reverify → Conclude.** Run the automatic probes before asking about gaps. For a focused request, verify only the requested scope; inability to access in-scope evidence does not justify excluding it.

## Discover and inspect

Start with `node "<skill>/scripts/assess.mjs" --root .`. It inventories authorized project candidates, checks portable metadata, local references (including simple Markdown anchors), strict JSON syntax, duplicate candidates and static footprint. It records observations without loading settings, running discovered commands or copying memory contents. Use `--trusted-git` when the local Git executable and project Git configuration are trusted. A Git marker is not a recoverability check.

Use `node "<skill>/scripts/assess.mjs" --seal current.json --pending` for the unanswered atomic checks and the evidence each needs. Start with static and semantic questions. Read actual local files, check both sides of apparent instruction conflicts, trace required knowledge from normal entry points, and compare facts to their authoritative sources. Inspect project-local memory in authorized scope only, with no home/history sweep. Review relevant local validators and tests, then run the trusted ones whose scope, dependencies and effects are understood. Do not execute untrusted scripts, unknown hooks, servers or workloads. The scanner does not substitute for harness metadata, judgment or trusted tests.

## Register as checks execute

Save a small JSON receipt array in the private run directory and apply it immediately to a new assessment with `--seal current.json --observations receipts.json`. The command assigns IDs, binds methods and sources, and rebuilds the criterion and verification rows. Do not rewrite scores, fabricate results, or use a targeted recheck as proof of a project-wide PASS.

```json
[
  {
    "check": "IN-01.scope",
    "artifact": "AGENTS.md",
    "method": "semantic",
    "result": "PASS",
    "observation": "The root migration rule covers all services; the nested service guide only narrows the test command.",
    "scope": "Root and service migration instructions",
    "limitation": "Documented scope and precedence; effective runtime loading not observed."
  }
]
```

Use project-relative artifacts or `.` for the whole inspected pool. Submit one pooled observation per atom and scope, rather than independent PASS records for individual samples. Add `sources` (phase-local artifact or evidence IDs), `measurements` (the atom's raw counts), and `sampleSize` as needed. Keep a stable `basis` for comparison; it defaults to `scope`. Use `phase: "after"` for after receipts. Provide a specific `reason` for `UNKNOWN`; document what was attempted and what prevented a result. For a confirmed problem, add `problem` with `title`, `location`, `impact`, `recommendation`, `retain` and `recheck` (optional `kind` and `severity`). Keep observations redacted and never include private content.

Methods: `static`, `trusted-test`, `semantic`, `runtime`, `behavioral`, `independent-review`. A confirmed missing security control can be a semantic FAIL; a PASS for effective authority needs runtime observation. Independent preservation is derived from its ledger, not a receipt. Inspect and register baseline evidence before the after snapshot exists.

## Reconcile and conclude

Re-run `--pending`. Complete every safe check marked `CHECK_NOT_EXECUTED`, including local validation that the bundled parser could not finish. Register relevant observations already collected. If a check still cannot produce usable evidence, record the actual access, tool, runtime, budget, clarification, sample or execution limitation. Use native runtime metadata and small authorized trials when available; group unavailable trials apart from incomplete local work. A failed or exhausted check is not a pass.

Run `--seal current.json --complete` for the final audit pass. It refuses outstanding runnable checks; a partial report can still be generated without that flag, but must not be called complete. Run the [report workflow](report-generation.md) and inspect the conclusion, critical gates and limitations against the evidence before delivery.

For repair, freeze scope and preservation evidence first. Attach a fresh `--phase after` snapshot and actual change ledger and re-run the affected checks, including independent preservation. Close a missing-link finding only with targeted passing evidence tied to the same artifact and finding ID (`finding` in the after receipt, plus a resolution referencing the receipt). A vanished link is not a verified correction. Do not claim comparable gain without matched scope, methods and, for runtime claims, matched execution conditions.
