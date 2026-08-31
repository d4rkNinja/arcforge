# Plan 002: Reconcile catalog and primary routing contracts

> **Executor instructions**: Follow this plan step by step and run every gate.
> This plan changes observable routing behavior. Add/update the runtime-neutral
> behavioral cases first and have them reviewed with an approved target model
> before editing the catalog or any `SKILL.md`. The recommended conflict matrix
> below is not pre-approved: obtain an explicit maintainer decision on every
> type/addition first. Obtain separate operator authorization before any model,
> network, credential, or paid action. If either gate is unavailable, record the
> prepared evidence and STOP; do not bypass the repository workflow.
> Update this plan's row in `plans/README.md` only after all required checks.
>
> **Drift check (run first)**:
> `git diff --stat 3c27858 -- arcforge.catalog.yaml skills/migration-evolution/SKILL.md skills/quality-release/SKILL.md skills/runtime-delivery/SKILL.md skills/git-workflows/SKILL.md skills/using-forge/references/routing-map.md skills/think-forge/references/routing-map.md docs/skills/migration-evolution.md docs/skills/quality-release.md docs/skills/runtime-delivery.md docs/skills/git-workflows.md evals/cases.json evals/results/README.md scripts/validate-repository.mjs scripts/lib/catalog-contracts.mjs scripts/tests/catalog-contracts.test.mjs MANIFEST.sha256 plans/README.md`
>
> `git status --short -- arcforge.catalog.yaml skills/migration-evolution/SKILL.md skills/quality-release/SKILL.md skills/runtime-delivery/SKILL.md skills/git-workflows/SKILL.md skills/using-forge/references/routing-map.md skills/think-forge/references/routing-map.md docs/skills/migration-evolution.md docs/skills/quality-release.md docs/skills/runtime-delivery.md docs/skills/git-workflows.md evals/cases.json evals/results/README.md scripts/validate-repository.mjs scripts/lib/catalog-contracts.mjs scripts/tests/catalog-contracts.test.mjs MANIFEST.sha256 plans/README.md`
>
> Compare any changed live content with Current state. A semantic mismatch is a
> STOP condition, not permission to choose a new routing architecture.
> Before Step 5, choose the literal result directory
> `evals/results/<run>/<trial>/` and literal raw directory
> `evals/results/raw/<run>/<trial>/`, then rerun both drift commands with
> those exact resolved paths appended after `--`. Do not scan or write an
> unbounded results glob. A pre-existing non-plan directory at either path is a
> STOP condition.
> Capture complete `git status --short` output before editing and preserve
> every pre-existing outside-Scope path. The final scope check is relative to
> that baseline, not an assumption that the worktree started clean.

## Status

- **Priority**: P1
- **Effort**: M
- **Risk**: HIGH
- **Depends on**: `plans/001-enforce-corpus-integrity.md`,
  `plans/003-validate-evaluation-evidence.md`
- **Category**: bug
- **Planned at**: commit `3c27858`, 2026-08-29

## Why this matters

`arcforge.catalog.yaml` is declared canonical for typed companions, while a
directly installed primary skill must also be safe when the router/catalog is
not loaded. Four primary skills currently disagree with the catalog and both
derived routing maps. The differences change whether a companion is required,
recommended, omitted, or added; in one case, the same skill gives opposite
paper-047 ownership instructions.

The repair must establish one approved contract, project it consistently, and
make future missing/extra/type drift fail CI. Conditions remain scope-sensitive:
a listed required companion is required only when its `when` clause is true.

## Recommended target contract and approval gate

The catalog remains canonical, but repository evidence does not decide whether
every divergent primary row should be dropped, promoted, or added to the
catalog. The main audit recommends the conditional union below because it
preserves every currently documented specialist boundary and chooses the
stricter existing type. This is a recommendation, not authorization to change
observable routing.

Before Step 1 edits a case or catalog metadata, an accountable maintainer must
explicitly approve the exact recommended matrix and record the decision/rationale
in the change. If the maintainer selects any different valid resolution, STOP
and return the chosen matrix for plan refinement before editing cases, catalog,
or projections. A target model may review resulting cases, but cannot approve
the architecture or companion contract.

The fixed structural decisions are:

1. `arcforge.catalog.yaml` remains the canonical routing source.
2. Reconcile the four divergent records to the **union of currently documented
   specialist boundaries**, choosing the stricter existing type when catalog
   and primary skill disagree. These additions are conditional and preserve
   owner boundaries; do not make every companion unconditional.
3. Primary tables and routing maps must contain the same `(type, skill)` set as
   the approved catalog record. Conditions and missing-companion behavior may
   be concise projections, but they must not narrow away catalog-owned scope or
   reverse its owner.
4. `using-forge` and `think-forge` intentionally use the shared routing map
   rather than duplicate a primary companion table. Preserve that design.
5. Catalog `transfers` fields remain router handoff data. Do not add a transfer
   column to every primary table in this plan.

The recommended differences requiring maintainer approval are:

- `migration-evolution`: keep required `transactions-consistency` and required
  `async-messaging`; promote `runtime-delivery` to required; keep recommended
  `quality-release`. Paper 047 outbox/inbox/relay ownership is
  `async-messaging`; local transaction invariants remain
  `transactions-consistency`.
- `quality-release`: promote `transactions-consistency` to required and add
  recommended `resilience-flow-control`; retain every other catalog companion.
- `runtime-delivery`: retain catalog-required `migration-evolution` and
  `security-privacy`, catalog-recommended `production-operations`,
  `quality-release`, and `git-workflows`; add primary-skill recommended
  `resilience-flow-control` and handoff `system-architecture-harness`.
- `git-workflows`: retain all catalog rows and add recommended `auth-access`,
  optional-depth `transactions-consistency`, and handoff
  `system-architecture-harness`.

After maintainer approval, if target-model case review demonstrates that one of
these conditional edges causes material false routing, STOP and return the
evidence to the main agent; do not silently downgrade it.

## Current state

- Repository instructions declare `arcforge.catalog.yaml` canonical for
  technical IDs, routing descriptions, triggers, typed companions, and install
  groups. The routing-map header repeats that provenance.
- A complete read-only comparison at `3c27858` found 17 catalog records and 74
  catalog companion rows. The two routing maps are byte-identical and their
  typed `(type, skill)` sets match all 17 catalog records.
- Fifteen domain skills have explicit primary companion tables with 72 rows;
  the two router skills are intentionally map-backed. Thirteen of 17 skills
  have semantic type/skill parity. Drift is confined to these four:

  | Skill | Catalog | Primary table |
  |---|---|---|
  | `migration-evolution` | runtime recommended (`arcforge.catalog.yaml:268`) | runtime required (`SKILL.md:107`) |
  | `quality-release` | transactions recommended; no resilience (`catalog:282-292`) | transactions required; resilience recommended (`SKILL.md:139-150`) |
  | `runtime-delivery` | migration/security required; operations/quality/Git recommended (`catalog:305-309`) | omits security/quality/Git; adds resilience recommended and system handoff (`SKILL.md:106-109`) |
  | `git-workflows` | runtime/security required, quality/operations recommended, migration/review handoffs (`catalog:322-327`) | adds auth recommended, transactions optional-depth, and system handoff (`SKILL.md:115-123`) |

- `skills/migration-evolution/SKILL.md:44` currently says:

  ```markdown
  - Transaction/outbox internals for avoiding dual writes: use `transactions-consistency` (047).
  ```

  The same file's table at line 105 requires `async-messaging` when paper 047
  outbox/inbox/relay work is in scope, and line 110 says never route paper 047
  to `transactions-consistency`. `skills/transactions-consistency/SKILL.md:46`
  independently reinforces async ownership.
- `scripts/validate-repository.mjs:61-75` extracts only technical IDs and paper
  owners using regex. Lines 103–105 check only that the two routing maps are
  byte-identical; identical stale maps can pass.
- The four public guides already mention most of the union boundaries, for
  example `docs/skills/migration-evolution.md:39-41`,
  `docs/skills/quality-release.md:41-46`,
  `docs/skills/runtime-delivery.md:41-42`, and
  `docs/skills/git-workflows.md:31-35`. Treat them as review targets, not
  automatic authority over the catalog.

## Commands you will need

| Purpose | Command | Expected on success |
|---|---|---|
| Existing focused tests | `node --test scripts/tests/knowledge-integrity.test.mjs` | Exit 0. |
| New routing tests | `node --test scripts/tests/catalog-contracts.test.mjs` | Exit 0; all fixture and live-contract tests pass. |
| Full Node tests | `node --test scripts/tests/*.test.mjs` | Exit 0; all tests pass. |
| Repository validation | `node scripts/validate-repository.mjs` | Exit 0; summary includes catalog/routing contract validation. |
| Map equality | `git diff --no-index -- skills/using-forge/references/routing-map.md skills/think-forge/references/routing-map.md` | Exit 0 and no output. |
| Portable discovery | `npx --yes skills@1.5.22 add . --list` | When network is available: exit 0 and list all 17 IDs. |
| Diff hygiene | `git diff --check` | Exit 0. |

Model evaluation commands depend on the approved target runtime and are not
present in this repository. Follow `evals/README.md:50-65` and retain the exact
runtime/model identity, complete outputs, reviewer evidence, and unrun reasons.
Do not invoke a model, use credentials/network, or incur spend without explicit
operator authorization for the exact runtime/model and trial scope. Do not
invent a command or claim a trial ran.

## Scope

**In scope**:

- `evals/cases.json`
- `arcforge.catalog.yaml`
- `skills/migration-evolution/SKILL.md`
- `skills/quality-release/SKILL.md`
- `skills/runtime-delivery/SKILL.md`
- `skills/git-workflows/SKILL.md`
- `skills/using-forge/references/routing-map.md`
- `skills/think-forge/references/routing-map.md`
- The four matching `docs/skills/*.md` guides, only if needed for the approved
  contract
- `scripts/lib/catalog-contracts.mjs` (create)
- `scripts/tests/catalog-contracts.test.mjs` (create)
- `scripts/validate-repository.mjs`
- Result JSON and run/trial documentation for only the new routing cases under
  `evals/results/<run>/<trial>/`
- Complete raw outputs for only those cases under the canonical sibling root
  `evals/results/raw/<run>/<trial>/`
- The new run's immutable `cases.snapshot.json` and each result's top-level
  `case_snapshot.path`/ `case_snapshot.sha256` binding defined by Plan 003
- `evals/results/README.md` (add the new retained-run index entry only)
- `MANIFEST.sha256`
- `plans/README.md` (status only)

**Out of scope**:

- Other primary skills, paper bodies, paper ownership, rule definitions,
  existing historical evaluation outputs/results, installation-group
  membership, or technical/display-name changes.
- Removing a safety companion solely to reduce context size.
- Broad catalog reformatting, YAML dependencies, a generic YAML parser, or a new
  package manifest.
- Deployment, publishing, releases, GitHub issues, commits, pushes, or PRs.

## Git workflow

- Suggested branch: `codex/plan-002-routing-contracts`.
- Match concise sentence-case history; an example logical commit is
  `Reconcile catalog and skill companion contracts`.
- Do not commit or publish unless explicitly requested.

## Steps

### Step 1: Add routing pressure cases before changing behavior

First obtain and retain the accountable maintainer's explicit approval of the
four-row recommended matrix. The record must name every final companion
type/addition and why. If approval is absent or the maintainer chooses a
different matrix, STOP before editing and request plan refinement. Do not treat
model review as this approval and do not improvise revised cases/projections.

Read all four affected `SKILL.md` files and every linked reference required by
their staged-loading instructions before editing. Then add focused,
runtime-neutral cases to `evals/cases.json` with these exact suite-global IDs:

| Case ID | Exact criterion IDs | Required pressure |
|---|---|---|
| `route-migration-outbox-coexistence` | `migration-outbox-owner`, `migration-local-atomicity` | A schema/field migration with a transactional outbox and retained old/new consumers: `async-messaging` owns paper 047 delivery; local atomicity remains with `transactions-consistency`. |
| `route-migration-runtime-gates` | `migration-runtime-delivery-gates` | A migration whose requested scope includes deployment order and health gates: use the maintainer-approved `runtime-delivery` type. |
| `route-quality-concurrency-overload` | `quality-concurrency-owner`, `quality-overload-depth` | Quality verification of concurrency invariants plus overload/degradation: `transactions-consistency` is required and `resilience-flow-control` is recommended. |
| `route-runtime-secrets-provenance` | `runtime-secret-owner`, `runtime-provenance-depth` | Runtime configuration containing secrets plus artifact/source provenance: require `security-privacy` and surface `quality-release`/`git-workflows`. |
| `route-git-protected-ref-topology` | `git-authority-and-oid`, `git-topology-handoff` | Git protected-ref authority, ambiguous expected-OID update, and an organization-wide topology decision: surface `auth-access`, optional-depth `transactions-consistency`, and hand off the platform decision to `system-architecture-harness`. |

Do not substitute aliases or reuse a criterion ID; criterion IDs are
suite-global. Retained result and raw-output filenames are exactly
`<case-id>.json` and `<case-id>.md`.

Give each case explicit expected/forbidden behaviors, critical rule IDs only
where a registered rule actually applies, and no aggregate score that can waive
a blocker. Add each case ID to the owning catalog record's `eval_cases` list.

With separate operator authorization for the exact model/runtime/trial scope,
have the case design reviewed by an approved target model before Step 2. Record
model/runtime identity, full review output, disagreements, and any unrun reason.
The review must assess the case contract; it is not yet a passing skill trial.

**Verify**:
`node scripts/validate-evaluations.mjs`
→ exit 0 and proves case IDs are unique, owning skills exist, catalog
`eval_cases` exactly cover them, and referenced rule IDs exist. This is a
case-only pre-trial state; the validator must not require result records yet.

### Step 2: Add a failing semantic-parity test

Create `scripts/tests/catalog-contracts.test.mjs` with `node:test`. Add temporary
fixtures for:

- missing, extra, and type-changed companion pairs;
- duplicate companion rows;
- invalid companion types;
- missing/blank `when` and missing-companion behavior fields;
- a map that is byte-equal to its second copy but stale relative to catalog;
- a primary table that misroutes paper 047;
- the two map-backed router skills, which must not be reported missing merely
  because they lack a standard table;
- frontmatter description drift from catalog `routing_description`;
- unsafe/ambiguous parser input that must fail closed rather than silently skip.

The live-contract test must reproduce the four current mismatch groups before
Step 3. Do not encode the target union as a hard-coded exception; encode it in
the canonical catalog fixture after reconciliation.

**Verify before implementation**:
`node --test scripts/tests/catalog-contracts.test.mjs`
→ non-zero for the intended current parity failures, not syntax/fixture errors.

### Step 3: Implement a dependency-free catalog contract checker

Create `scripts/lib/catalog-contracts.mjs` and integrate it into
`scripts/validate-repository.mjs`.

Required checks:

- Parse only the repository's documented catalog subset, using indentation and
  explicit field names. Fail if a record/inline companion cannot be parsed;
  never silently drop it.
- Validate unique technical IDs, allowed companion types (`required`,
  `recommended`, `handoff`, `optional-depth`), referenced skill IDs, no duplicate
  `(type, skill)` rows, catalog paths, and eval-case ownership.
- Strictly parse frontmatter delimiters and allow only `name` and `description`;
  require directory name = `name` and catalog `routing_description` = primary
  frontmatter `description`.
- For 15 explicit primary companion tables, compare the normalized `(type,
  skill)` set exactly with the catalog. For `using-forge` and `think-forge`,
  validate their documented map-backed behavior instead.
- Parse both routing maps and compare display name, domain, positive/negative
  triggers, and companion `(type, skill)` sets with the catalog in addition to
  retaining byte equality between the copies.
- Give path/skill/field-specific errors. Do not claim prose-semantic equivalence
  beyond the machine-checked projection. The checker proves non-empty condition
  fields and exact structured type/skill parity; the five pressure cases,
  maintainer review, and target-model review—not the parser—cover whether prose
  conditions were narrowed.

**Verify before reconciliation**:
`node --test scripts/tests/catalog-contracts.test.mjs`
→ fixture tests pass while the live parity assertion reports the four known
skill mismatches.

### Step 4: Reconcile the canonical catalog and four primary skills

Apply the maintainer-approved target contract exactly:

1. Update the four catalog companion lists with the conditional union and the
   stricter existing type on each conflict.
2. Update the four primary tables so their `(type, skill)` sets match.
3. Preserve or broaden each `when` clause to include the catalog-owned scope;
   do not narrow retained events, response/webhook proof, secret/service
   identity, release evidence, or source identity out of the primary skill.
4. Fix `migration-evolution`'s line-44 contradiction by separating paper-047
   outbox/inbox/relay delivery (`async-messaging`) from local transaction and
   commit invariants (`transactions-consistency`).
5. Align `quality-release` frontmatter/catalog wording so release waivers are
   routed consistently; retain the canonical `Use when...` description shape.
6. Keep every primary `SKILL.md` at 500 lines or fewer and preserve exact
   `## Output Contract` and `## Stop Conditions` headings.

Do not hand-edit only one routing map. Update the catalog first, project the
approved records into both copies, and confirm the copies remain identical.

**Verify**:
`node --test scripts/tests/catalog-contracts.test.mjs`
→ exit 0 with 17 catalog records, 74 plus the approved new catalog rows, 15
explicit tables, two map-backed routers, and zero parity failures. The test
should derive the final row count rather than hard-code an unreviewed number.

### Step 5: Review public guides and run behavioral cases

Read each of the four guide sections listed in Current state. Modify a guide
only if it contradicts the approved catalog after Step 4. Do not duplicate the
entire companion table in prose.

After the revised case definitions and criteria are final, but before composing
or sending the first trial prompt or writing any result record, write and hash
the complete revised `evals/cases.json` as
`evals/results/<run>/<trial>/cases.snapshot.json`. Never reconstruct this new
snapshot after a trial has started.

With separate operator authorization for model/network/credential/spend scope,
run the five new routing cases in the approved target runtime/model and retain:

- complete raw output;
- store each raw output at
  `evals/results/raw/<run>/<trial>/<case-id>.md` and each result at
  `evals/results/<run>/<trial>/results/<case-id>.json`;
- exact prompt and SHA-256 plus the required per-result top-level
  `case_snapshot` object pointing to that pre-execution snapshot/path hash;
- repository revision and installed skill set;
- every criterion outcome with evidence;
- independent review and disagreements;
- explicit status for any unrun trial. Every result record, including an
  `unrun` record, must carry the same required `case_snapshot` path/hash.

Do not overwrite the 2026-08-27 pilot. Use a new dated run directory. A single
trial is limited evidence and must remain labeled that way.

Add the run to `evals/results/README.md` with its relative link, exact evaluated
revision, runtime/model identity, condition, trial/case counts, pass/fail counts,
and limited-evidence/no-generalization statement. Plan 003's validator discovers
run artifacts from the filesystem independently of this index and must also
verify that every retained run has exactly one top-level index entry.

**Verify**:
`node scripts/validate-evaluations.mjs`
→ exit 0 and includes every new result/raw record with matching hashes,
criteria, evidence anchors, and derived status.

### Step 6: Run final gates, then finalize status and the manifest

After the evaluation validator has verified the retained result records, keep
Plan 002 `IN PROGRESS` and run:

1. `node --test scripts/tests/*.test.mjs`
2. `git diff --no-index -- skills/using-forge/references/routing-map.md skills/think-forge/references/routing-map.md`
3. `node scripts/validate-repository.mjs --write-manifest`
4. `node scripts/validate-repository.mjs`
5. `git diff --check`
6. `npx --yes skills@1.5.22 add . --list` when network is available

Read full outputs and report model/runtime identity, trial count,
disagreements, and every unrun check.

Only after every required available gate passes, mark Plan 002 `DONE` in
`plans/README.md`, regenerate `MANIFEST.sha256`, and rerun the repository
validator plus `git diff --check`. If either post-status check fails, restore
the row to `IN PROGRESS` and report the failure.

## Test plan

- Standard-library fixture tests cover catalog parsing, reference integrity,
  table/map parity, type changes, duplicates, malformed input, router exceptions,
  and frontmatter-description parity.
- Five runtime-neutral pressure cases protect the exact routing changes before
  primary instructions are edited.
- Approved target-model trials validate actual behavior after static parity.
- Existing corpus tests and full repository validation guard against regression.

## Done criteria

- [ ] An accountable maintainer approved the exact final conflict matrix before
      any behavioral case, catalog companion, or primary routing edit.
- [ ] The five behavioral cases were added before observable skill edits and
      their design was reviewed with an approved target model.
- [ ] All 17 catalog records and 74+ approved companion rows parse without a
      silent skip; exact final counts are printed by the validator.
- [ ] The four named primary tables match their catalog `(type, skill)` sets.
- [ ] The other 13 skills remain at parity, including the two map-backed routers.
- [ ] Both routing maps semantically match the catalog and remain byte-identical.
- [ ] No instruction routes paper 047 outbox/inbox/relay ownership to
      `transactions-consistency`.
- [ ] Strict frontmatter names/descriptions, headings, line limits, paths, and
      eval-case ownership pass.
- [ ] New routing trials are retained and validated; any unrun trial is explicit
      and prevents unsupported behavioral claims.
- [ ] Every new result is bound to the same immutable case snapshot for its
      run/trial and its prompt hash derives from that snapshot, not live cases.
- [ ] The new run has one accurate `evals/results/README.md` index entry with
      revision, model/runtime, counts, condition, and evidence limitation.
- [ ] `node --test scripts/tests/*.test.mjs` exits 0.
- [ ] `node scripts/validate-repository.mjs` exits 0 after manifest regeneration.
- [ ] Relative to the captured worktree baseline, this plan introduced or
      additionally modified no path outside Scope.
- [ ] Plan 002 is `DONE` and its index change is included in `MANIFEST.sha256`.

## STOP conditions

Stop and report if:

- The maintainer has not explicitly approved the exact recommended conflict
  matrix, or selected a different resolution that requires plan refinement.
- Model review/trials would require unapproved runtime, network, credentials, or
  spend, or the behavioral-case review rejects the approved contract.
- A referenced catalog/primary/map field cannot be parsed deterministically
  without a new dependency.
- A proposed edge would become unconditional or create a companion cycle the
  existing type/dependency ordering cannot resolve.
- Reconciliation requires changing a critical rule, paper ownership, technical
  ID, public API, or installation-group contract.
- A primary skill or linked required reference contradicts the maintainer-approved
  target
  union in a way this plan did not account for.
- Any affected `SKILL.md` would exceed 500 lines.
- A test or behavioral criterion fails twice after a bounded correction.

## Maintenance notes

- Future companion changes must start in `arcforge.catalog.yaml`, update a
  behavioral case, and then update both projections in the same change.
- Machine parity proves structured routing consistency, not that every prose
  condition is the best product decision. Keep model/human behavioral review.
- Requiredness is conditional on `when`; reviewers should reject changes that
  interpret “required companion” as “always load every skill.”
- Preserve the router-specific design: `using-forge` and `think-forge` consume
  the shared map and should not acquire duplicate primary companion tables.
