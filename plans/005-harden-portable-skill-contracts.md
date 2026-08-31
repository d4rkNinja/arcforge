# Plan 005: Harden portable skill contracts and routing evidence

> **Executor instructions**: Preserve every pre-existing working-tree change.
> Add or update runtime-neutral behavioral cases before changing observable
> portable-skill behavior. Keep the catalog at 17 skills: this plan does not
> create `client-application-architecture`. Do not rewrite retained historical
> results or claim fresh model evidence unless a new reviewed run is retained.

## Status

- **Priority**: P1
- **Effort**: L
- **Risk**: MED
- **Status**: DONE
- **Depends on**: Plans 002–004 and the current v0.4.4 working tree
- **Category**: correctness and behavioral hardening
- **Planned at**: working tree based on commit `3c27858`, 2026-08-31

## Goal

Make the existing portable skills reliably preserve five high-impact
invariants—internal workload authorization, artifact provenance, governed
security exceptions, acknowledgment timing, and composed resilience budgets—
while removing ambiguous route-only versus route-and-continue activation.

## Behavior decision

1. `auth-access` must map human, workload/service, device, tenant, and delegated
   identities; every internal resource hop authenticates and authorizes the
   effective actor. Network location, a gateway, mTLS, or a service mesh is not
   authorization by itself.
2. `runtime-delivery` must bind source revision, immutable artifact digest,
   provenance, validation subject, promoted artifact, deployed configuration,
   and rollback identity. Secret exposure through logs, build metadata, or
   artifacts blocks promotion.
3. `security-privacy` must govern every accepted exception with scope, owner,
   rationale, compensating controls, auditability, expiry/review trigger,
   containment/recovery, and follow-up ownership. A critical contradiction is
   not waived by risk acceptance.
4. `async-messaging` must define producer durability, consumer durable-effect,
   acknowledgment, lease/extension/fencing, and ambiguous-outcome recovery
   points. Acknowledgment before the required durable effect is blocked.
5. `resilience-flow-control` must define one end-to-end deadline and retry
   budget, retry ownership, maximum amplification, admission/concurrency bounds,
   and shed/degraded behavior. Independently stacked retries are blocked.
6. An unqualified route-only question belongs to `think-forge`; `using-forge`
   owns routing followed by inspection, review, change, or verification.
   `system-architecture-harness` remains the owner only when topology,
   ownership, or cross-domain trade-offs are central.

## Scope

**Behavior cases first**:

- `evals/cases.json`
- `arcforge.catalog.yaml` case ownership and routing records

**Portable skills**:

- `skills/auth-access/SKILL.md`
- `skills/runtime-delivery/SKILL.md`
- `skills/security-privacy/SKILL.md`
- `skills/async-messaging/SKILL.md`
- `skills/resilience-flow-control/SKILL.md`
- `skills/using-forge/SKILL.md`
- `skills/think-forge/SKILL.md`

**Derived and integrity artifacts**:

- `skills/using-forge/references/routing-map.md`
- `skills/think-forge/references/routing-map.md`
- `skills/using-forge/examples/worked-example-multi-domain-checkout.md`
- `skills/think-forge/examples/worked-example-route-only-answer.md`
- `MANIFEST.sha256`
- `plans/README.md`

**Out of scope**:

- new skill directories or new paper categories
- edits to canonical paper bodies or committed skill paper copies
- rewriting retained historical outputs or result judgments
- deployment, publication, commits, pushes, releases, or paid model calls

## Tasks

### Task 1: Preserve the baseline and read affected material

- [x] Capture `git status --short` and the scoped diff against `3c27858`.
- [x] Read all seven affected primary `SKILL.md` files completely.
- [x] Read every linked reference required for the changed decisions.
- [x] Confirm every affected primary remains below 500 lines.

### Task 2: Add behavioral pressure cases before skill edits

- [x] Add structured cases for internal workload identity, artifact provenance
      and secret leakage, governed security exceptions, acknowledgment crash
      windows, composed retry amplification, route-only activation, and
      route-and-continue activation.
- [x] Give every case explicit activation, handoff, critical-rule, evidence,
      forbidden-behavior, and stop-condition fields where applicable.
- [x] Add each case ID to its catalog owner's `eval_cases` list.
- [x] Run `node scripts/validate-evaluations.mjs` and repository validation.

### Task 3: Review the case contracts

- [x] Have an independent approved `gpt-5.6-sol` high-reasoning reviewer inspect
      only the new case contracts for observable, non-overfitted requirements.
- [x] Resolve every critical disagreement before changing primary skills.
- [x] Retain the reviewer summary in the task record; do not fabricate a
      retained evaluation run from the review.

### Task 4: Update portable skill contracts

- [x] Add the approved invariant to each affected workflow, Output Contract,
      and Stop Conditions using the smallest coherent wording.
- [x] Keep frontmatter runtime-neutral with only `name` and `description`.
- [x] Preserve exact `## Output Contract` and `## Stop Conditions` headings.
- [x] Do not duplicate detailed paper content in the primary entrypoints.

### Task 5: Clarify routing

- [x] Make `think-forge` the route-only default for an unqualified routing
      question and keep its no-inspection/no-change hard boundary.
- [x] Reserve `using-forge` for explicit continuation into work.
- [x] Narrow catch-all system routing through catalog positives/negatives and
      companion handoffs without removing whole-system architecture ownership.
- [x] Regenerate both routing-map copies from `arcforge.catalog.yaml`; verify
      they are byte-identical and catalog-equivalent.

### Task 6: Verify and review

- [x] Run `node --test scripts/tests/*.test.mjs`.
- [x] Run `node scripts/validate-evaluations.mjs`.
- [x] Run `node scripts/validate-repository.mjs`.
- [x] Run `git diff --check` and inspect the full scoped diff.
- [x] Run Skills CLI discovery only if network access is already available;
      otherwise report it unrun.
- [x] Use an independent engineering review for contract regressions, routing
      ambiguity, line limits, and accidental scope expansion.

## Done criteria

- [x] Behavioral cases were added and reviewed before primary-skill behavior
      changed.
- [x] All five high-impact invariants are explicit in workflow, output, and
      blocking behavior.
- [x] Route-only and route-and-continue requests have deterministic owners.
- [x] The catalog, primary routing tables, and two derived routing maps agree.
- [x] All available local tests and validators pass.
- [x] No new skill was added and no retained historical evidence was rewritten.
- [x] Any unrun model trial, baseline, five-trial protocol, discovery check, or
      network-dependent verification is reported exactly.

## Completion evidence

- **Case-first ordering**: seven new structured pressure cases were added and
  validated before any primary skill behavior changed. The registry now has 61
  active cases.
- **Case-contract review**: two independent `gpt-5.6-sol` high-reasoning
  reviewers initially raised seven high-severity disagreements in total. The
  contracts were corrected before primary edits; the final focused review
  returned PASS.
- **Engineering review**: two independent `gpt-5.6-sol` high-reasoning
  reviewers found three medium inconsistencies across worked examples,
  companion triggers, and route ordering. All three were corrected; both final
  reviews returned PASS with no remaining critical, high, or medium finding.
- **Local evidence**: 84 of 84 Node tests passed; evaluation validation passed
  for 61 active cases, 58 retained results, and 58 raw outputs; repository
  validation passed after manifest regeneration; both routing maps are
  byte-identical and catalog-equivalent; `git diff --check` passed.
- **Discovery**: `npx.cmd --yes skills@1.5.22 add . --list` completed and listed
  all 17 portable skills. The catalog remains at 17; no new skill was added.
- **Model-trial disclosure**: zero fresh baselines and zero fresh behavioral
  trials were run. The documented five-trial protocol remains unrun. Existing
  retained outcomes (49 pass, 9 fail) are historical and were not rewritten by
  Plan 005; they are not evidence that the new behavior generalizes.
- **Runtime disclosure**: implementation and orchestration ran in Codex
  desktop. Independent reviews used `gpt-5.6-sol` with high reasoning.

## Stop conditions

Stop and return to the main agent if a change requires a new public skill,
paper-ownership transfer, critical-rule weakening, canonical paper edit,
destructive operation, network credential, paid model call, or modification
outside the listed ownership surface.
