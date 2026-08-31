# Routing-contract trials — Codex subagent runtime / gpt-5.6-luna / max

## Outcome

This retained run evaluated the five new Plan 002 routing cases once each with
only the case's owning instruction-only skill installed. Every missing companion
remained unavailable and was named rather than simulated.

| Result | Cases | Rate |
|---|---:|---:|
| Pass | 1 | 20.0% |
| Fail | 4 | 80.0% |
| Inconclusive | 0 | 0.0% |

Across the five snapshot-bound contracts, 46 of 54 criterion outcomes passed (85.2%) and 8 failed.
Structured criteria overlap some case-level expectations, so
this is a review trace rather than 54 statistically independent tests.

Repository revision: `3c278586c039e45f9fa9ee3cee3047fdbb939bc3`.
Case snapshot:
`evals/results/routing-contracts-2026-08-29-codex-gpt-5.6-luna/trial-1/cases.snapshot.json`.
Case snapshot SHA-256:
`3e78efbc3698d27050781a77a5c01637ab8825945ad9669aa4da67f364a655cf`.
Case snapshot source: working tree based on
`3c278586c039e45f9fa9ee3cee3047fdbb939bc3`.

## Failures

- `route-migration-outbox-coexistence` — the async handoff did not explicitly
  transfer retained old/new consumer compatibility.
- `route-quality-concurrency-overload` — the answer defined the authoritative
  inventory invariant and concurrency schedules before the required
  `transactions-consistency` owner was available.
- `route-runtime-secrets-provenance` — the required secret-owner criterion
  lacked explicit log redaction/exclusion.
- `route-git-protected-ref-topology` — the answer omitted Git recovery and
  repository-migration evidence ownership, did not name `auth-access` as
  recommended, and supplied an incomplete architecture handoff payload.

## Method and retained evidence

- Condition: `skill-enabled` only.
- Target: Codex subagent runtime, operator-routed as `gpt-5.6-luna` with `max`
  reasoning.
- Target identity source: operator assignment; the raw outputs do not contain
  runtime attestation.
- Trial count: five fresh-context model calls, one per case.
- Installed scope: only the owning skill named in each snapshot case.
- Case-design reviewer: Codex independent reviewer, operator-routed as
  `gpt-5.6-sol` with `high` reasoning. Its complete output and the two accepted
  corrections are in `reviews/case-design-review.md`.
- Outcome reviewer: Codex independent reviewer, operator-routed as
  `gpt-5.6-sol` with `high` reasoning. It read all five complete raw outputs and
  all 54 criteria. Its summary, final adjudication, and complete structured
  ledger locations are in `reviews/outcome-review.md`.
- Raw evidence: five nonempty Markdown outputs under
  `evals/results/raw/routing-contracts-2026-08-29-codex-gpt-5.6-luna/trial-1/`;
  every result binds its exact path and LF-normalized SHA-256 digest.
- Result records: one JSON file per case under `results/`, with prompt digest,
  installed-skill scope, snapshot binding, criterion evidence, derived status,
  reviewer identity, and disagreements.
- Timing: exact generation start/completion timestamps and duration were not
  captured. Each result uses the raw file modification time as an equal
  start/completion proxy and labels that basis explicitly.
- Cost: not exposed by the runtime and not inferred.

## Protocol limits

This is limited evidence: it has no baseline, only one fresh context per case,
no runtime-attested identity, no latency or cost measurement, and one outcome
reviewer plus main-executor adjudication. It does not prove causal uplift or
general model reliability. The four failures are retained as observed evidence;
neither their raw outputs nor their case contracts were rewritten to create a
pass.
