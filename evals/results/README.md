# Evaluation Results

Behavioral trials are evidence records. Copy `result.template.json` for each
trial, preserve the complete raw output at the referenced path, compute its
SHA-256 digest, and record the runtime/model identity exactly as reported by the
runtime.

Every record names its `condition` (`baseline` or `skill-enabled`) and the exact
`installed_skills`. Record a SHA-256 digest of the evaluated prompt as
`prompt_sha256`; record `duration_ms` when the runtime exposes or the operator
measures it. Do not infer missing latency or cost data.

Use `status: "unrun"` with a concrete `unrun_reason` when the required runtime,
model, credentials, or reviewer is unavailable. Never convert an unavailable
trial into a pass. For completed trials, record every criterion outcome and every
reviewer disagreement; a favorable aggregate result cannot waive a critical
criterion or critical rule.

Before reporting results, compare the record with
`../schema/results.schema.json`, inspect case and criterion references, and
confirm the complete raw output and recorded SHA-256 digest. Templates are not
counted as trials.

A one-trial pilot is publishable as limited evidence when it is labeled as such,
but it does not satisfy the five-fresh-context-trials protocol in `../README.md`
and must not be described as proof of general behavior.

## Retained runs

- [2026-08-27 skill-enabled pilot — Codex local / gpt-5.6-luna / max](pilot-2026-08-27-codex-gpt-5.6-luna/trial-1/README.md): 49 cases, one trial each, independently reviewed; 45 pass and 4 fail, with no baseline or causal-uplift claim.
