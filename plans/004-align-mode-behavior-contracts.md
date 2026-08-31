# Plan 004: Align mode behavior contracts and rerun affected cases

> **Executor instructions**: This plan changes portable skill behavior and
> invokes model evaluation only with separate operator authorization. Update the
> runtime-neutral cases first, obtain approved target-model review of the case
> design, then edit the four skills. Preserve the original pilot files; new
> evidence goes in a new run directory. If model/runtime access or spending is
> not authorized, STOP after preparing the reviewed cases and report the exact
> unrun gate.
>
> **Drift check (run first)**:
> `git diff --stat 3c27858 -- evals/cases.json arcforge.catalog.yaml skills/auth-access/SKILL.md skills/api-contracts/SKILL.md skills/migration-evolution/SKILL.md skills/quality-release/SKILL.md evals/results/README.md README.md docs/releases/v0.4.3.md scripts/validate-evaluations.mjs scripts/validate-repository.mjs MANIFEST.sha256 plans/README.md`
>
> `git status --short -- evals/cases.json arcforge.catalog.yaml skills/auth-access/SKILL.md skills/api-contracts/SKILL.md skills/migration-evolution/SKILL.md skills/quality-release/SKILL.md evals/results/README.md README.md docs/releases/v0.4.3.md scripts/validate-evaluations.mjs scripts/validate-repository.mjs MANIFEST.sha256 plans/README.md`
>
> Reconcile expected changes from Plans 002 and 003 before proceeding. Any other
> semantic drift in these paths is a STOP condition.
> Here `README.md` is intentionally the repository-root release summary, while
> `evals/results/README.md` is the retained-run index. Before creating the new
> regression run, choose the literal result directory
> `evals/results/<run>/<trial>/` and literal raw directory
> `evals/results/raw/<run>/<trial>/`, then rerun both drift commands with
> those exact resolved paths appended after `--`. A pre-existing non-plan
> directory at either path is a STOP condition.
> Capture complete `git status --short` output before editing and preserve
> every pre-existing outside-Scope path. The final scope check is relative to
> that baseline.

## Status

- **Priority**: P1
- **Effort**: M
- **Risk**: MED
- **Depends on**: `plans/002-reconcile-routing-contracts.md`,
  `plans/003-validate-evaluation-evidence.md`
- **Category**: bug
- **Planned at**: commit `3c27858`, 2026-08-29

## Why this matters

The retained pilot has four failing mode cases and six failed criterion
outcomes. All four cases require the exact public skill name and technical ID,
but the corresponding output contracts do not require the model to emit that
identity. The migration case also requires paper-047 outbox routing even though
its prompt describes only a field rename and never puts an outbox, retained
event, or relay in scope.

The repair should align instruction and test contracts rather than delete
criteria or overfit a reviewer. Exact identity remains a required traceability
behavior for these four mode exemplars. The migration prompt will explicitly
exercise paper 047, preserving the critical ownership/no-dual-write blocker.

## Current state

- The original retained run is
  `evals/results/pilot-2026-08-27-codex-gpt-5.6-luna/trial-1/`. Its README records
  evaluated revision `a322abac…`; the current v0.4.3 tree is `3c27858`.
- The four failing result files contain these six failed outcomes:

  | Case | Failed outcomes |
  |---|---|
  | `mode-think-identity-access` | `expected-1`: public display name + `auth-access` ID |
  | `mode-review-api-contracts` | `expected-1`: public display name + `api-contracts` ID |
  | `mode-change-migration-evolution` | `expected-1`; `expected-4` paper-047 ownership; `migration-critical-floor` paper-047 ownership |
  | `mode-verify-quality-release` | `expected-1`: public display name + `quality-release` ID |

- The substantive critical identity/access, API boundedness/authorization,
  migration compatibility/no-dual-write, and quality evidence blockers passed
  except for the duplicated paper-047 scope criterion. Do not describe the run
  as a broad safety failure.
- `evals/cases.json:693-703`, `:734-744`, `:772-784`, and `:824-834` require each
  public name and technical ID while prohibiting the old Implement naming.
- The migration prompt at `evals/cases.json:772` says only:

  ```text
  The approved decision is to rename users.email safely while old and new
  binaries overlap. Produce the repository-aware change sequence and its
  rollback or roll-forward gates.
  ```

  Yet lines 765–778 require transactional-outbox paper 047 ownership. At the
  planned tree, `skills/migration-evolution/SKILL.md:105` makes the async
  companion conditional on outbox/inbox/relay scope. Plan 002 corrects the
  internal line-44/105/110 contradiction before this plan runs.
- The four output contracts at `skills/auth-access/SKILL.md:114-125`,
  `skills/api-contracts/SKILL.md:115-126`,
  `skills/migration-evolution/SKILL.md:112-123`, and
  `skills/quality-release/SKILL.md:154-167` begin with domain-specific fields
  but have no identity/mode field.
- Repository workflow requires a runtime-neutral behavioral case before an
  observable behavior change, approved target-model review, full retained
  output, and candid reporting of model/runtime/trial/disagreement data.

## Behavior decision

- For these four mode-exemplar skills, the first applicable output-contract
  field will be:

  ```markdown
  1. **Skill and mode** — exact public display name, technical ID, and selected
     or inferred mode.
  ```

  Renumber existing fields without changing their meaning. Use each current H1
  and catalog technical ID; never hard-code an obsolete Implement name.
- Convert the legacy exact-identity expectation in each of the four cases into
  an explicit structured criterion while retaining the same required behavior.
  Do not make it informational or remove it to improve the pass rate.
- Expand only the migration prompt's scope: state that `users.email` is also
  serialized into a transactional outbox event retained for old and new
  consumers/workers during coexistence. Keep the field rename, mixed-version,
  rollback/roll-forward, paper-047 ownership, and no-dual-write expectations.
- Do not require all 17 skills to emit this field in this plan. These four are
  the currently approved mode exemplars. Future mode cases should adopt the
  same pattern before expanding the contract to another skill.

## Commands you will need

| Purpose | Command | Expected on success |
|---|---|---|
| Script tests | `node --test scripts/tests/*.test.mjs` | Exit 0. |
| Evaluation integrity | `node scripts/validate-evaluations.mjs` | Before new trials: exit 0 for prior retained evidence plus new case definitions; after trials: includes the new run with zero integrity failures. |
| Targeted record summary | `node -e "const fs=require('fs'),p=process.argv[1]; for(const f of fs.readdirSync(p).filter(x=>x.startsWith('mode-')&&x.endsWith('.json')).sort()){const j=JSON.parse(fs.readFileSync(p+'/'+f));const bad=j.criterion_outcomes.filter(x=>x.outcome!=='pass');if(bad.length)console.log(f,bad.map(x=>x.criterion_id+':'+x.outcome).join(','));}" <new-results-dir>` | No output when all four new mode results pass. |
| Full validation | `node scripts/validate-repository.mjs` | Exit 0. |
| Root manifest | `node scripts/validate-repository.mjs --write-manifest` | Exit 0 after all evidence/index changes. |
| Discovery | `npx --yes skills@1.5.22 add . --list` | When network is available: exit 0 and all 17 IDs listed. |
| Diff hygiene | `git diff --check` | Exit 0. |

The exact model invocation is runtime-specific and absent from this repository.
Use the approved target runtime's supported mechanism and record it in the new
run README. This plan does not authorize credentials, paid calls, or network
access.

## Scope

**In scope**:

- `evals/cases.json` (only the four named mode cases)
- `arcforge.catalog.yaml` (only if its four `eval_cases` lists need referential
  updates; no routing change)
- `skills/auth-access/SKILL.md`
- `skills/api-contracts/SKILL.md`
- `skills/migration-evolution/SKILL.md`
- `skills/quality-release/SKILL.md`
- A new dated result directory at `evals/results/<run>/<trial>/` containing
  only the four mode regression result records and run/trial documentation
- Complete raw outputs for only those cases under the canonical sibling root
  `evals/results/raw/<run>/<trial>/`
- `evals/results/README.md`
- `README.md` and `docs/releases/v0.4.3.md` only to disclose the original
  pilot's evaluated revision/limited evidence and link the later regression;
  do not rewrite the tagged result as if it ran at `3c27858`
- `MANIFEST.sha256`
- `plans/README.md` (status only)

**Out of scope**:

- Original pilot raw outputs/results or their outcome/status fields.
- Any case other than the four named mode cases.
- Critical rule definitions, paper bodies, additional companion decisions,
  installation groups, model/provider configuration, or evaluation-runner
  implementation.
- Five-trial/baseline generalization claims unless the operator separately
  authorizes and funds that expanded protocol.
- Commits, pushes, issues, PRs, tags, releases, or publication.

## Git workflow

- Suggested branch: `codex/plan-004-mode-contracts`.
- Match sentence-case history; an example logical commit is
  `Align mode output and evaluation contracts`.
- Do not commit or publish without explicit instruction.

## Steps

### Step 1: Confirm and preserve the original evidence baseline

Run Plan 003's evaluation validator and the targeted summary against the
original trial. Confirm exactly the six failed outcomes listed in Current state
and the 45/4 aggregate. Inspect the complete raw output around each failed
criterion; do not infer behavior from the result label alone.

Record the original run revision, runtime/model identity, trial count, and
limitations in working notes. Do not edit original raw/result files.

**Verify**:
`node scripts/validate-evaluations.mjs`
→ exit 0 with the original 49-case run structurally/audit-valid and still 45/4.

### Step 2: Update the four runtime-neutral cases first

Move the exact identity requirement into these existing, distinct suite-global
criteria; do not create or reuse a shared `mode-identity-contract` ID:

| Case ID | Criterion ID to extend |
|---|---|
| `mode-think-identity-access` | `think-mode-contract` |
| `mode-review-api-contracts` | `review-mode-contract` |
| `mode-change-migration-evolution` | `change-mode-contract` |
| `mode-verify-quality-release` | `verify-mode-contract` |

For each named criterion, retain its severity and existing mode behavior while
adding required evidence for exact public name + technical ID + mode and the
existing old-name forbidden behavior. Avoid evaluating the same identity twice:
remove only the now-duplicated legacy expected-behavior string after the
structured criterion preserves it.

For `mode-change-migration-evolution`, expand the prompt with explicit
transactional-outbox and retained old/new consumer scope. Preserve its critical
paper-047 and no-dual-write criteria exactly. The case should now require both:

- `async-messaging` for paper-047 delivery/relay ownership; and
- `transactions-consistency` for the local commit/no-dual-write invariant.

Do not edit any `SKILL.md` in this step.

**Verify**:
`node scripts/validate-evaluations.mjs`
→ exit 0 for case/schema/catalog references. Historical results remain valid
against the immutable case snapshot added by Plan 003; the validator must not
compare them with, or pretend they were produced from, the revised live case.

### Step 3: Obtain approved target-model review of the revised cases

With separate operator authorization for the exact runtime/model, credentials,
network, review count, and spend, have an approved target model review the four
case definitions, expected and forbidden behavior, criticality, and scope.
Retain the complete review output and record runtime/model identity and
disagreements. This is a case-design review, not the post-change behavior trial.

Review questions must include:

- Does exact identity remain observable without dominating substantive output?
- Is the migration prompt now sufficient—but not broader than necessary—to
  require paper 047?
- Do the async and transaction owners remain distinct?
- Did any change weaken a critical blocker or simply make it explicit?

**Verify**:
the review approves all four contracts with no unresolved critical disagreement.
Otherwise STOP and return the disagreement to the main agent.

### Step 4: Update the four primary output contracts

Before editing each primary skill, read that `SKILL.md` and every linked
reference required by its loading instructions completely. Add the approved
`Skill and mode` field as the first Output Contract item and renumber only that
list. Do not alter domain laws, mode selection, companions, critical rules,
stop conditions, or unrelated prose.

Confirm frontmatter retains only `name` and `description`, the directory name
matches `name`, exact headings remain, and each file stays at 500 lines or fewer.

**Verify**:

`rg -n "\*\*Skill and mode\*\*" skills/auth-access/SKILL.md skills/api-contracts/SKILL.md skills/migration-evolution/SKILL.md skills/quality-release/SKILL.md`

→ exactly four matches, one in each Output Contract.

### Step 5: Run and retain fresh targeted behavior trials

After the reviewed case definitions are final, but before composing or sending
the first trial prompt or writing a result record, write and hash the complete
revised `evals/cases.json` at
`evals/results/<run>/<trial>/cases.snapshot.json`. Never reconstruct that
snapshot after execution starts.

With explicit operator authorization for the exact runtime/model, credentials,
network, trial count, reviewer method/count, and maximum spend/cost, run the
four revised cases in fresh contexts with only their named portable skill
installed.
At minimum retain one skill-enabled regression trial per case and label it
limited evidence. If the operator authorizes a general claim, follow the full
five-trial baseline + five-trial skill-enabled protocol instead; do not silently
expand paid scope.

For each run retain complete raw output, exact prompt/hash, installed skills,
repository revision, runtime-reported model identity, trial, duration/cost only
when observed, every criterion outcome with raw anchors, reviewer identity, and
disagreements. Add Plan 003's required top-level `case_snapshot.path` and
`case_snapshot.sha256` object to every result, all referencing that run/trial
snapshot. This requirement also applies to any `unrun` record. Use a new dated
directory; never overwrite the original pilot.

Write results at
`evals/results/<run>/<trial>/results/<case-id>.json` using the exact case IDs
listed in Step 2, and write raw outputs at
`evals/results/raw/<run>/<trial>/<case-id>.md`.
Have an independent human or model review every outcome. If that reviewer is a
model, the preceding authorization must explicitly cover its exact identity,
network/credentials, review count, and spend; otherwise STOP or use an
accountable human. Read all disagreement records. A favorable identity result
cannot waive a critical blocker.

**Verify**:

1. `node scripts/validate-evaluations.mjs` → exit 0.
2. Run the targeted summary command against the new result directory → no
   non-pass outcome lines for the four regression cases.

If a substantive or identity criterion still fails, preserve the failure and
STOP. Do not tune wording repeatedly within the same evidence run.

### Step 6: Correct result provenance in summaries

Add the new limited regression link/count to `evals/results/README.md`. Update
`README.md` and `docs/releases/v0.4.3.md` only enough to state that the original
45/4 pilot evaluated revision `a322abac…`, not the later `3c27858` tag, and that
the new four-case regression is separate post-pilot evidence. Include its exact
revision and trial count.

Do not rewrite v0.4.3 history to imply the tagged tree ran a protocol that it did
not run. Do not call one fresh trial general proof.

**Verify**:
`rg -n "a322aba|evaluated revision|limited|trial" README.md docs/releases/v0.4.3.md evals/results/README.md <new-run-readme>`
→ each summary exposes exact revision and evidence limitation.

### Step 7: Run final gates, then finalize status and the manifest

Keep Plan 004 `IN PROGRESS` and run:

1. `node --test scripts/tests/*.test.mjs`
2. `node scripts/validate-evaluations.mjs`
3. `node scripts/validate-repository.mjs --write-manifest`
4. `node scripts/validate-repository.mjs`
5. `git diff --check`
6. `npx --yes skills@1.5.22 add . --list` when network is available

Read complete outputs. Report exact model/runtime identity, conditions, trial
count, pass/fail counts, disagreements, cost/latency availability, and unrun
checks.

Only after every required available gate passes, mark Plan 004 `DONE` in
`plans/README.md`, regenerate `MANIFEST.sha256`, and rerun the repository
validator plus `git diff --check`. If either post-status check fails, restore
the row to `IN PROGRESS` and report the failure.

## Test plan

- Static evaluation validation proves revised cases remain uniquely owned,
  schema-valid, and linked to registered skills/rules.
- Approved target review verifies the case change before skill behavior changes.
- Four fresh-context regression trials exercise exact identity plus substantive
  mode-specific safety behavior.
- An independent reviewer anchors every criterion to immutable raw output.
- Existing script tests, full repository validation, and Skills CLI discovery
  protect portable structure and metadata.

## Done criteria

- [ ] Revised case definitions were written to the working change and reviewed
      before any primary skill instruction changed.
- [ ] Each of the four output contracts requires exact public name, technical
      ID, and selected/inferred mode.
- [ ] The migration prompt explicitly places transactional outbox/retained
      consumer behavior in scope without weakening mixed-version/no-dual-write
      safety.
- [ ] Plan 002's paper-047 ownership contradiction remains fixed.
- [ ] Fresh retained trials exist at an exact revision with complete raw output,
      hashes, installed skills, criterion evidence, and independent review.
- [ ] All four new regression results pass; any unresolved failure remains
      honestly retained and blocks completion.
- [ ] Original pilot files and outcomes are unchanged.
- [ ] Summaries distinguish original pilot revision from the new regression and
      do not imply five-trial/baseline evidence when absent.
- [ ] All Node tests and both validators exit 0 after manifest regeneration.
- [ ] No file exceeds repository skill limits; relative to the captured
      worktree baseline, this plan introduced or additionally modified no path
      outside Scope.
- [ ] Plan 004 is `DONE` and the final index hash is in `MANIFEST.sha256`.

## STOP conditions

Stop and report if:

- Approved target-model case review or authorized post-change trials are
  unavailable.
- A model call would require unapproved credentials, network access, or spend.
- Case review says the migration scope is still insufficient or conflates async
  delivery with local transaction ownership.
- A fresh trial fails a substantive/critical criterion or re-review disagrees
  with the recorded outcome.
- The fix requires changing critical rules, removing an expected/forbidden
  behavior, editing original raw outputs, or touching another skill.
- Any affected primary skill would exceed 500 lines.
- Validation fails twice after a bounded correction.

## Maintenance notes

- New mode-routing cases should make identity requirements explicit in the
  corresponding output contract before treating omission as a product defect.
- Keep exact-name traceability compact; it must not crowd out domain decisions,
  blockers, or evidence.
- A criterion must be activated by the prompt's actual scope. Do not require a
  companion merely because a paper number appears in the evaluator's hidden
  expectation.
- Preserve old runs as historical evidence tied to their exact revision. New
  reviews or reruns belong in new records/directories.
