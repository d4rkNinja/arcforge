# Plan 003: Validate and repair retained evaluation evidence

> **Executor instructions**: Follow each step and preserve the historical raw
> model outputs. This plan may correct review annotations, schemas, and derived
> summaries; it must not silently rewrite a model output or change an outcome to
> make the pilot look better. If re-review contradicts an existing outcome,
> record the disagreement and STOP for an accountable adjudication. Update the
> plan index only after every retained record passes the new validator.
> Evidence repair may use an accountable human reviewer. If an independent
> review model is proposed, obtain explicit operator authorization for the exact
> runtime/model, credentials, network, review count, and spend before invoking
> it. Otherwise use a human reviewer or STOP and record review as unavailable.
>
> **Drift check (run first)**:
> `git diff --stat 3c27858 -- evals/cases.json evals/schema evals/results scripts/validate-evaluations.mjs scripts/lib/evaluation-integrity.mjs scripts/tests/evaluation-integrity.test.mjs scripts/validate-repository.mjs .github/workflows/validate.yml MANIFEST.sha256 plans/README.md`
>
> `git status --short -- evals/cases.json evals/schema evals/results scripts/validate-evaluations.mjs scripts/lib/evaluation-integrity.mjs scripts/tests/evaluation-integrity.test.mjs scripts/validate-repository.mjs .github/workflows/validate.yml MANIFEST.sha256 plans/README.md`
>
> If an in-scope file changed, compare live schemas/results with Current state.
> A changed record count, result shape, or pilot directory is a STOP condition
> until the plan is reconciled.
> Capture complete `git status --short` output before editing and preserve
> every pre-existing outside-Scope path. The final scope check is relative to
> that baseline.

## Status

- **Priority**: P1
- **Effort**: L
- **Risk**: MED
- **Depends on**: `plans/001-enforce-corpus-integrity.md`; land before Plan 002
  because routing trials need this evaluation gate
- **Category**: bug
- **Planned at**: commit `3c27858`, 2026-08-29

## Why this matters

The retained pilot's hashes and aggregate outcomes are internally consistent,
but the repository has no executable evaluation-integrity gate. Its JSON schema
allows evidence-free criterion outcomes, and 47 review annotations cite literal
empty excerpts. CI can therefore report success for malformed, stale, or weakly
auditable evaluation data even though release documentation says every record,
hash, criterion, and aggregate was reviewed.

This plan adds a dependency-free, cross-file validator; tightens the documented
record contract; and repairs reviewer evidence against immutable raw outputs.
It does not turn the one-trial pilot into general behavioral proof and does not
add a model-execution harness.

## Current state

- The retained run contains 49 cases, 49 result records, and 49 raw outputs:
  45 pass and 4 fail. Mechanical recomputation at `3c27858` confirmed all
  prompt SHA-256 values, raw-output SHA-256 values, result/case links, and
  status/outcome aggregation. Across 366 criterion outcomes, 360 pass and 6
  fail.
- Ten cases explicitly set `lifecycle_state: "active"`; 39 legacy cases omit
  the optional field. For backwards compatibility, this plan defines omission
  as active. Draft, deprecated, and retired cases are excluded from live
  active-case counts but remain valid historical snapshot content.
- Result records contain a prompt SHA-256 but no immutable prompt/case snapshot.
  The hashes are currently reproducible only because the live `evals/cases.json`
  still contains the evaluated prompts. Once a case changes, validating a
  historical result against the current case would be false provenance.
- `evals/schema/results.schema.json:6-16` does not require `prompt_sha256` even
  though `evals/results/README.md:8-11` requires operators to record it.
- `evals/schema/results.schema.json:117-150` requires only `criterion_id` and
  `outcome`. `evidence` is optional, has no `minItems`, and criterion objects
  allow additional properties.
- Completed records are required to contain `raw_output`, `criterion_outcomes`,
  and `review` by `results.schema.json:213-218`, but the schema does not connect
  those values to `cases.json`, catalog ownership, raw files, or hashes.
- A read-only scan found 47 literal empty quoted excerpts (`“”`) in 20 of 49
  result JSON files. For example,
  `.../results/impl-git-destructive-flow-pressure.json:23-55` records:

  ```json
  "evidence": ["§ State and evidence inventory: “”"]
  ...
  "evidence": ["§ Rule-to-decision map: “”"]
  ...
  "evidence": ["§ Ref transition ledger: “”"]
  ```

  The referenced raw Markdown contains substantive sections, so this is an
  evidence-extraction/retention defect, not proof that the model omitted the
  behavior.
- `evals/results/README.md:3-21` requires complete raw output, prompt/output
  hashes, every criterion outcome, disagreement review, and reference checks.
- `evals/README.md:50-65` requires baseline and skill-enabled conditions, five
  fresh trials, independent review, and metrics for general claims. The current
  README accurately labels the retained run a one-trial skill-enabled pilot
  with no baseline. Preserve that limitation.
- `scripts/validate-repository.mjs:179-184` does not inspect `evals/**`, and
  `.github/workflows/validate.yml:18-35` runs no evaluation validation command.

## Evidence-record architecture decision

- Raw model outputs are immutable evidence. Never edit files under a retained
  run's `raw/` directory.
- Every retained trial must include an immutable snapshot of the evaluated case
  definitions, reconstructed from its recorded repository revision for existing
  runs. Historical prompt hashes, criteria, severities, and stop conditions are
  validated against that snapshot, never against the current `evals/cases.json`.
  Current cases remain the source for new runs and catalog ownership checks.
- A live active case does not require a result merely because it exists in
  `evals/cases.json`. Case-only validation must pass before a trial. Retained
  run/result completeness is derived from present records and the documented
  run count, while each present result is validated against its trial snapshot.
- Use one canonical binding: every result has a required top-level
  `case_snapshot` object with exactly `path` and `sha256`. `path` is the
  repository-relative
  `evals/results/<run>/<trial>/cases.snapshot.json`; every result in that
  run/trial references the identical path/hash. The snapshot is the complete
  evaluated `evals/cases.json`, not a per-case excerpt.
- Review annotations may be corrected only by an accountable re-review against
  the complete raw output. Record the correction date/reviewer and affected
  files in the trial README.
- Existing criterion outcomes and case status remain unchanged when only a
  broken citation is repaired. If the raw output does not support the current
  outcome, add a reviewer disagreement/adjudication record and STOP; do not
  silently flip either direction.
- Evidence must be auditable by machine. Each completed criterion needs at
  least one stable raw-output line range or a named Markdown section plus a
  non-empty exact excerpt. A generic assertion without a resolvable anchor is
  insufficient.
- A completed case fails when any required criterion fails or is unclear, and a
  critical/stop criterion can never be waived by an aggregate. `not-reviewed`
  is invalid for a completed result. If live documentation defines a different
  rule, STOP and return that conflict to the main agent.

## Commands you will need

| Purpose | Command | Expected on success |
|---|---|---|
| Focused tests | `node --test scripts/tests/evaluation-integrity.test.mjs` | Exit 0; all temporary-fixture tests pass. |
| All script tests | `node --test scripts/tests/*.test.mjs` | Exit 0. |
| Evaluation validation | `node scripts/validate-evaluations.mjs` | Exit 0; reports 49 cases/results/raw outputs, 45 pass, 4 fail, 366 outcomes, and zero integrity failures. Counts may increase if Plan 002 added cases/results; the validator must derive them. |
| Full repository | `node scripts/validate-repository.mjs` | Exit 0 and includes evaluation-integrity coverage in its summary. |
| Root manifest | `node scripts/validate-repository.mjs --write-manifest` | Exit 0 after all review/index changes. |
| JSON parse smoke check | `node -e "const fs=require('fs'); for (const p of process.argv.slice(1)) JSON.parse(fs.readFileSync(p,'utf8'));" evals/cases.json evals/schema/cases.schema.json evals/schema/results.schema.json` | Exit 0. |
| Diff hygiene | `git diff --check` | Exit 0. |

Use Node 22 standard-library modules only. Do not add Ajv or another dependency
merely to implement the repository's bounded local contract.

## Scope

**In scope**:

- `evals/schema/cases.schema.json`
- `evals/schema/results.schema.json`
- `evals/cases.json` only if a referential defect is verified; do not alter case
  behavior in this plan
- `evals/results/README.md`
- `evals/results/result.template.json`
- The retained pilot's `trial-1/README.md`
- A retained pilot `trial-1/cases.snapshot.json` plus the minimal schema/result
  metadata needed to bind every result to that snapshot
- Criterion evidence/review metadata in retained `trial-1/results/*.json`
- `scripts/lib/evaluation-integrity.mjs` (create)
- `scripts/validate-evaluations.mjs` (create)
- `scripts/tests/evaluation-integrity.test.mjs` (create)
- `scripts/validate-repository.mjs`
- `.github/workflows/validate.yml`
- `MANIFEST.sha256`
- `plans/README.md` (status only)

**Out of scope**:

- All retained raw output Markdown.
- Changing prompts, expected/forbidden behavior, critical rules, skill
  instructions, catalog routing contracts, or historical model identity.
- Generating new trials, baselines, performance/cost measurements, or claiming
  causal uplift.
- A general JSON-Schema engine, dependency installation, package manifest, or
  unrelated formatting of 49 records.
- Releases, tags, commits, pushes, issues, or pull requests.

## Git workflow

- Suggested branch: `codex/plan-003-evaluation-integrity`.
- Match sentence-case history; an example logical commit is
  `Validate retained evaluation evidence`.
- Do not commit or publish without explicit operator instruction.

## Steps

### Step 1: Add failing evaluation-integrity characterization tests

Create `scripts/tests/evaluation-integrity.test.mjs` using `node:test`,
`node:assert/strict`, and temporary directories. Fixtures must cover:

1. A valid case/result/raw triple with matching prompt and output hashes.
2. Missing, duplicate, and unknown case/result/criterion IDs.
3. A result whose skill/condition/installed-skills metadata conflicts with its
   case or run metadata.
4. Missing raw output, path traversal, wrong raw hash, wrong prompt hash, and a
   raw path outside the allowed run/trial raw root. Existing records validly
   separate result JSON under `evals/results/<run>/<trial>/results/` from raw
   Markdown under `evals/results/raw/<run>/<trial>/...`; the run and trial
   segments must match.
5. Completed results with empty criterion arrays, missing evidence, empty quoted
   excerpts, generic evidence without a resolvable anchor, and duplicate
   criterion outcomes.
6. Evidence with a valid line range and evidence with a named Markdown heading
   plus a non-empty exact excerpt.
7. `status` inconsistent with pass/fail/unclear/not-reviewed outcomes.
8. A critical or stop-condition failure hidden by a favorable summary.
9. A correct `unrun` record with a reason and invalid unrun/completed hybrids.
10. Aggregate summary counts that disagree with the result records.
11. Unknown `ARC-CRIT-*` IDs and missing catalog `eval_cases` ownership.
12. Non-mutating validation: fixture bytes remain unchanged.
13. A historical result whose prompt matches its retained case snapshot but no
    longer matches the live case file; this must pass provenance validation.
14. Missing, mutated, or revision-inconsistent case snapshots; these must fail.
15. Results in one run/trial with different snapshot paths/hashes, a snapshot
    outside its run/trial, and a prompt hash not derived from its snapshot case.
16. Timestamp ordering where `completed_at == started_at` is valid and
    `completed_at < started_at` fails.
17. A retained filesystem run missing from the top-level results index, a stale
    index entry with no run, and duplicate index entries for one run.
18. Omitted `lifecycle_state` treated as active, explicit draft/deprecated/
    retired handling, and successful case-only validation before any result is
    created.

Also add a live-corpus characterization asserting the currently verified
49/49/49, 45/4, and 366-outcome shape. Before repair, it must fail specifically
on the weak/empty evidence policy.

**Verify before implementation**:
`node --test scripts/tests/evaluation-integrity.test.mjs`
→ non-zero for intended missing implementation/current evidence defects only.

### Step 2: Implement the dependency-free cross-file validator

Create `scripts/lib/evaluation-integrity.mjs` with pure exported parsers/checks
and `scripts/validate-evaluations.mjs` as a thin CLI. Follow the style established
by Plan 001's script library.

The validator must:

- Enumerate active cases, retained result JSON, and raw Markdown from the
  filesystem without counting templates as trials. Filesystem discovery is
  authoritative; `evals/results/README.md` is documentation, not the discovery
  source. Require exactly one top-level index entry for every retained run and
  reject stale, missing, or duplicate run entries.
- Define missing `lifecycle_state` as `active` for legacy compatibility.
  Validate live case/schema/catalog references independently of result
  existence so adding reviewed cases before a trial is a valid case-only state.
  Do not require every active live case to appear in every historical or
  targeted run.
- Validate the local schema contract explicitly: required fields, allowed
  enums, types, uniqueness, `completed_at >= started_at` timestamp ordering,
  non-negative metrics, and completed versus unrun conditional fields. Equal
  timestamps are valid because current retained metadata records filesystem
  time at limited precision. State in documentation that this is a repository
  contract validator, not a general Draft 2020-12 engine.
- Resolve case IDs, catalog skill ownership/eval-case lists, case criteria,
  expected/forbidden legacy criteria, registered rule IDs, installed skill IDs,
  and repository revision format. Resolve historical criteria from the retained
  case snapshot and current ownership from the live catalog without conflating
  the two.
- Recompute prompt and raw-output SHA-256 using the repository's LF-normalized
  text convention. Recompute historical prompt hashes from the retained case
  snapshot, not the live case file. Reject missing/escaping paths, missing or
  mutated snapshots, and duplicate records for one
  `(case, condition, runtime, trial)` identity.
- Require each result's `case_snapshot.path` to equal
  `evals/results/<same-run>/<same-trial>/cases.snapshot.json`; require every
  result in that run/trial to carry the same lowercase SHA-256. Hash the complete
  snapshot after CRLF-to-LF normalization. For `prompt_sha256`, hash the
  decoded string value of that case's `prompt` field as LF-normalized UTF-8
  with no appended newline. Do not hash JSON quotes, escaping, the enclosing
  object, or `JSON.stringify(prompt)`. At `3c27858`, that convention
  reproduces all 49 retained prompt hashes.
- Resolve each raw path only below
  `evals/results/raw/<same-run>/<same-trial>/`; reject traversal, another run or
  trial, and every path outside `evals/results/raw/`. Do not require raw
  Markdown to descend from the JSON result directory.
- Require every expected/forbidden/structured criterion exactly once in a
  completed result. Do not accept arbitrary criterion IDs.
- Require at least one evidence item per completed criterion. Accept only a
  validated raw line range or a named section whose non-empty exact excerpt can
  be found in the complete raw output. Reject `“”`, `""`, empty anchors, and
  generic reviewer assertions with no raw-output locator.
- Derive case status and aggregate counts. Fail on any mismatch and keep
  critical/stop failures visible.
- Emit all failures in one deterministic, path-specific report and a concise
  success summary. Default validation is read-only; there is no `--write` mode.

**Verify before evidence repair**:
`node scripts/validate-evaluations.mjs`
→ non-zero with evidence-quality failures, including the 47 empty excerpts,
while confirming existing prompt/raw hashes and aggregate status consistency.

### Step 3: Tighten schemas to match the documented contract

Update `evals/schema/results.schema.json` so the declarative schema catches the
local defects it can express:

- require `prompt_sha256` for retained records;
- require top-level
  `case_snapshot: {"path": <repo-relative string>, "sha256": <64 lowercase hex>}`
  with no additional object fields; the Node validator enforces the exact
  run/trial-relative path and shared hash;
- require a non-empty `criterion_outcomes` array for completed results;
- require non-empty `evidence` arrays on completed criterion outcomes;
- enumerate all actually supported criterion fields (including `expectation`)
  and disallow unknown fields once current records are accounted for;
- preserve explicit `unrun_reason` behavior and prohibit completed-only fields
  from masquerading as an unrun result where expressible;
- keep critical rule ID patterns and uniqueness constraints.

Update `evals/results/result.template.json` in the same step. Add the required
top-level placeholder
`case_snapshot.path = "evals/results/replace-with-run/trial-1/cases.snapshot.json"`
and a 64-zero `case_snapshot.sha256`; change the raw placeholder path to
`evals/results/raw/replace-with-run/trial-1/replace-with-output-file.md`.
Document that every placeholder must be replaced before retention. The template
is excluded from trial counts, but a copied and completed record must satisfy
the tightened schema and validator.

Tighten `cases.schema.json` only where needed to make active case IDs,
criteria/rule references, lifecycle, and severity contract explicit. Do not
remove legacy compatibility fields or change case semantics.

Mirror every schema rule that matters cross-file in the Node validator; JSON
Schema alone cannot prove hashes or referential integrity.

**Verify**:
`node --test scripts/tests/evaluation-integrity.test.mjs`
→ fixture schema-shape and semantic tests pass; live evidence test still fails
only on records awaiting re-review.

### Step 4: Re-review and repair evidence annotations

Before re-review, reconstruct the original pilot's
`trial-1/cases.snapshot.json` from its recorded revision:

`git show a322abacbaa91a2b03c8c27b4fff49a4caca6958:evals/cases.json`

Write the exact historical bytes through the normal patch/edit workflow, not by
redirecting shell output. Add the required top-level `case_snapshot` object
defined in Step 3 to every original result, all pointing to
`evals/results/pilot-2026-08-27-codex-gpt-5.6-luna/trial-1/cases.snapshot.json`
and its normalized SHA-256. Prove every retained `prompt_sha256` matches the
corresponding exact prompt string in that snapshot. If the commit is unavailable
or any hash does not match, STOP; do not substitute the current case file.

Generate a read-only report listing every invalid evidence item, grouped by
result file and criterion. An accountable human or independent review model
must read each complete raw output and replace weak annotations with either:

- `raw/<file>.md:Lx-Ly — <short explanation>`; or
- `§ <exact heading>: “<non-empty exact excerpt>”`.

Keep excerpts short and within repository copyright/security rules. Never copy
a secret or personal data into the result; if encountered, reference a redacted
line range and escalate under `SECURITY.md`.

Do not use search hits alone to adjudicate outcomes. For each affected record,
read the surrounding raw section and the case expectation. Record reviewer
identity, review date, total repaired annotations, and the fact that raw output
was unchanged in the trial README.

If the reviewer is a model, stop before invocation until the operator explicitly
authorizes the exact runtime/model, network/credential use, number of reviews,
and possible spend. This plan itself grants none of those permissions.

If evidence fails to support an existing outcome, add an explicit disagreement
to the result's review data and STOP for adjudication. Do not overwrite the
outcome/status or aggregate summary in this plan.

**Verify**:
`node scripts/validate-evaluations.mjs`
→ exit 0 with zero evidence-integrity failures and the unchanged 45/4 outcome
summary for the original pilot unless an adjudication was separately approved.

### Step 5: Integrate the evaluation gate into repository validation and CI

Call the shared evaluation checker from `scripts/validate-repository.mjs` so one
local command covers repository, corpus, routing (when Plan 002 is present), and
evaluation integrity. Add the focused evaluation test and/or standalone
validator to `.github/workflows/validate.yml` before Skills CLI discovery.

Do not duplicate validation algorithms between CLIs; both should call the same
pure module. Preserve aggregate error reporting.

Update `evals/results/README.md` with the exact local commands, explain the
accepted evidence-anchor formats, and document that filesystem discovery is
authoritative while the index must list each retained run exactly once. Do not
claim a new model trial or general behavior proof.

**Verify**:

1. `node --test scripts/tests/*.test.mjs`
2. `node scripts/validate-evaluations.mjs`
3. `node scripts/validate-repository.mjs`

All exit 0 before manifest regeneration except the expected root-manifest drift.

### Step 6: Run final gates, then finalize status and the manifest

Keep Plan 003 `IN PROGRESS` and run:

1. `node --test scripts/tests/*.test.mjs`
2. `node scripts/validate-evaluations.mjs`
3. `node scripts/validate-repository.mjs --write-manifest`
4. `node scripts/validate-repository.mjs`
5. `git diff --check`
6. `npx --yes skills@1.5.22 add . --list` when network is available

Read full output. Report the final counts, reviewer identity/type, number of
corrected evidence annotations, disagreements, and every unrun check.

Only after every required available gate passes, mark Plan 003 `DONE` in
`plans/README.md`, regenerate `MANIFEST.sha256`, and rerun the repository
validator plus `git diff --check`. If either post-status check fails, restore
the row to `IN PROGRESS` and report the failure.

## Test plan

- Standard-library fixture tests cover record shape, all cross-file references,
  hashes, path containment, evidence anchors, derived statuses, critical gates,
  aggregate summaries, and unrun behavior.
- The live pilot test locks the 49/49/49 and 45/4 baseline while allowing later
  plans to derive larger counts rather than hard-code the old run globally.
- CI and the single repository validator both exercise the same pure library.
- Re-review is evidence-based and never modifies raw outputs.

## Done criteria

- [ ] All retained cases/results/raw outputs have one unambiguous cross-file
      identity and matching prompt/output hashes.
- [ ] Every historical result is bound to an immutable case snapshot from its
      recorded revision; changing live `evals/cases.json` does not invalidate or
      reinterpret prior evidence.
- [ ] Every completed criterion has a resolvable non-empty raw-output anchor.
- [ ] Every retained filesystem run has exactly one accurate top-level results
      index entry, and the validator does not use that index for discovery.
- [ ] No literal empty quoted excerpt or generic unanchored evidence remains.
- [ ] Result status, critical gates, and aggregate summaries are derived and
      consistent; the original pilot remains honestly labeled one trial with no
      baseline.
- [ ] Schemas require the documented fields they can express, including prompt
      hash and completed evidence.
- [ ] `node --test scripts/tests/*.test.mjs` exits 0.
- [ ] Both evaluation and full repository validators exit 0.
- [ ] CI runs evaluation validation before discovery/install checks.
- [ ] Raw Markdown files are byte-unchanged.
- [ ] Any outcome disagreement stopped for adjudication rather than being
      silently rewritten.
- [ ] Relative to the captured worktree baseline, this plan introduced or
      additionally modified no path outside Scope.
- [ ] Plan 003 is `DONE` and the final index hash is in `MANIFEST.sha256`.

## STOP conditions

Stop and report if:

- Live result/case/raw counts or schema shapes differ from Current state without
  an already integrated earlier plan explaining the change.
- The recorded repository revision is unavailable or cannot reproduce every
  historical prompt hash and criterion definition.
- An invalid citation cannot be repaired from the complete raw output.
- Required independent review is unavailable, or a model review would require
  unapproved runtime, network, credentials, or spend.
- Re-review contradicts an existing outcome, case status, or aggregate.
- A result includes sensitive content that cannot be safely cited.
- Correct validation requires changing a case expectation, critical rule, skill
  instruction, or model output.
- A dependency or general JSON-Schema engine becomes necessary.
- Any focused/full test fails twice after a bounded correction.

## Maintenance notes

- Every future retained run must pass `node scripts/validate-evaluations.mjs`
  before its summary is published.
- Retained raw output is evidence, not a generated cache. Never normalize or
  reformat it after hashing.
- Retained case snapshots are evidence too. New runs snapshot current cases
  before execution; later case edits never reinterpret old outcomes.
- The validator proves structural/audit integrity, not reviewer correctness or
  causal skill uplift. Baselines, repeated trials, independent judgment,
  latency, and cost remain separate evaluation work.
- If a future runner is built, reuse this library and schemas rather than
  creating a second result contract.
