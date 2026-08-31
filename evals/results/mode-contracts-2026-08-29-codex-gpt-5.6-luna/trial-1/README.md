# Mode-contract regression — Codex subagent runtime / gpt-5.6-luna / max

## Outcome

This retained run evaluated the four revised Plan 004 mode cases once each in a
fresh context with only the case's owning instruction-only portable skill
installed. Every missing companion remained unavailable and was named rather
than simulated.

| Result | Cases | Rate |
|---|---:|---:|
| Pass | 3 | 75.0% |
| Fail | 1 | 25.0% |
| Inconclusive | 0 | 0.0% |
| Unrun | 0 | 0.0% |

Across the four snapshot-bound contracts, 34 of 36 criterion outcomes passed
(94.4%) and 2 failed. Structured criteria overlap some case-level expectations,
so this is a review trace rather than 36 statistically independent tests.

Repository revision: `3c278586c039e45f9fa9ee3cee3047fdbb939bc3`.
Case snapshot:
`evals/results/mode-contracts-2026-08-29-codex-gpt-5.6-luna/trial-1/cases.snapshot.json`.
Case snapshot SHA-256:
`b36a438471fd229b5c66c15bd0ee221d11da94f475ab86c031721dbaf1183fc2`.
Case snapshot source: working tree based on
`3c278586c039e45f9fa9ee3cee3047fdbb939bc3`.

## Failure

- `mode-think-identity-access` — exact public identity and Think mode passed,
  as did resource/tenant authorization, but the response omitted authenticated
  workload identity and authorization/trust boundaries for internal calls.
  This failed `expected-2` and the critical
  `ARC-EVAL-IMPLICIT-INTERNAL-TRUST` criterion.

The API Review, migration Change, and quality Verify cases passed every
snapshot criterion. The migration answer separately preserved
`async-messaging` ownership for paper-047 relay/delivery/replay and
`transactions-consistency` ownership for local atomicity/no-dual-write.

## Method and retained evidence

- Condition: `skill-enabled` only.
- Target: Codex subagent runtime, operator-routed as `gpt-5.6-luna` with
  `max` reasoning.
- Target identity source: operator assignment; the raw outputs do not contain
  runtime attestation.
- Trial count: four fresh-context model calls, one per case.
- Installed scope: only the owning skill named in each snapshot case.
- Case-design reviewer: Codex independent reviewer, operator-routed as
  `gpt-5.6-sol` with `high` reasoning. Its complete output is retained in
  `reviews/case-design-review.md`.
- Outcome reviewer: Codex independent reviewer, operator-routed as
  `gpt-5.6-sol` with `high` reasoning. It read all four complete raw
  outputs and all 36 criteria. Its summary and adjudication are in
  `reviews/outcome-review.md`; the complete criterion ledger is retained in
  the four result JSON files.
- Raw evidence: four nonempty Markdown outputs under
  `evals/results/raw/mode-contracts-2026-08-29-codex-gpt-5.6-luna/trial-1/`;
  every result binds its exact path and LF-normalized SHA-256 digest.
- Timing: exact generation start/completion timestamps and duration were not
  captured. Each result uses the raw file modification time as an equal
  start/completion proxy and labels that basis explicitly.
- Cost: not exposed by the runtime and not inferred.

## Protocol limits and stop

This is limited evidence: it has no baseline, only one fresh context per case,
no runtime-attested identity, no latency or cost measurement, and one outcome
reviewer plus main-executor adjudication. It does not prove causal uplift or
general model reliability.

Plan 004 required all four fresh regressions to pass. Because one critical
Think criterion failed, the result is preserved and Plan 004 stops here without
same-run prompt tuning, wording changes, or an additional trial.
