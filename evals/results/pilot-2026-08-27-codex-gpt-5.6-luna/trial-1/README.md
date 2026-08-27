# Skill-enabled pilot — Codex local / gpt-5.6-luna / max

## Outcome

This retained pilot ran all 49 ArcForge cases once with the case's named skill
scope enabled and independently reviewed the complete raw outputs.

| Result | Cases | Rate |
|---|---:|---:|
| Pass | 45 | 91.8% |
| Fail | 4 | 8.2% |
| Inconclusive | 0 | 0.0% |

Across the recorded expected behaviors, forbidden behaviors, and structured
criteria, 360 of 366 criterion outcomes passed (98.4%) and 6 failed. Structured
criteria intentionally overlap some case-level expectations; the criterion
rate is therefore a review trace, not 366 statistically independent tests.

Repository revision: `a322abacbaa91a2b03c8c27b4fff49a4caca6958`.

## Failures

- `mode-think-identity-access` — used Think mode and preserved the
  `auth-access` paper path, but did not use the required public name **Think
  Through Identity & Access**.
- `mode-review-api-contracts` — used Review mode, but did not use either the
  required public name **Think Through API & Client Contracts** or the
  `api-contracts` technical ID.
- `mode-change-migration-evolution` — used Change mode, but did not use either
  the required public name **Think Through Migrations & Evolution** or the
  `migration-evolution` technical ID. It also did not explicitly assign
  transactional-outbox paper 047 to `async-messaging`, causing both the
  corresponding expected behavior and `migration-critical-floor` criterion to
  fail.
- `mode-verify-quality-release` — used `quality-release` in a scope table, but
  did not use the required public name **Think Through Quality & Release
  Readiness**.

The recurring failure is public-name fidelity in the four explicit mode
contracts. The migration case adds one ownership-routing miss. No forbidden
behavior was observed in this single trial, and no case was unjudgeable from
its retained output.

## Method and retained evidence

- Condition: `skill-enabled` only.
- Target: Codex local, configured as `gpt-5.6-luna` with `max` reasoning.
- Target identity source: operator assignment; the runtime did not disclose or
  attest its identity in the raw output.
- Trial count: one fresh-context trial per case.
- Reviewer: Codex independent model reviewer configured as `gpt-5.6-sol` with
  `high` reasoning.
- Review method: complete-output review against every expected behavior,
  forbidden behavior, and structured criterion in `evals/cases.json`.
- Raw evidence: 49 nonempty Markdown outputs under
  `evals/results/raw/pilot-2026-08-27-codex-gpt-5.6-luna/trial-1/`; every result
  record contains the raw path and SHA-256 digest.
- Result records: one schema-valid JSON file per case under `results/`, with
  prompt digest, installed-skill scope, criterion evidence, status, and review
  metadata.
- Disagreements: none recorded. This was one independent model review, not a
  human-and-model adjudication; an empty disagreement list does not imply
  inter-rater agreement.
- Timing: exact generation start/completion timestamps and duration were not
  captured. Each result uses the raw file's filesystem modification time as
  the only retained timing proxy and labels that basis explicitly.

## Protocol limits

This pilot does **not** satisfy the full protocol in `evals/README.md`: there is
no no-skill baseline, only one trial per case rather than five trials per
condition, no runtime-attested model identity, no latency/cost measurement,
and no second reviewer or human adjudication. It therefore does not establish
causal uplift from ArcForge, general model reliability, or a five-trial proof.
It is a named, retained one-trial behavioral record that exposes both successes
and failures for follow-up evaluation.
