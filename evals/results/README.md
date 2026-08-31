# Evaluation Results

Behavioral trials are evidence records. Copy `result.template.json` for each
trial, preserve the complete raw output at the referenced path, compute its
SHA-256 digest, and record the runtime/model identity exactly as reported by the
runtime.

Every retained trial must first copy the complete evaluated `evals/cases.json`
to `evals/results/<run>/trial-N/cases.snapshot.json`. Each result binds that
immutable source with:

```json
"case_snapshot": {
  "path": "evals/results/<run>/trial-N/cases.snapshot.json",
  "sha256": "<LF-normalized SHA-256 of the complete snapshot>"
}
```

Compute `prompt_sha256` from the decoded prompt string in that snapshot after
CRLF-to-LF normalization, with no JSON quotes and no appended newline. Unrun
records require the same snapshot and prompt binding so the intended trial
remains reproducible.

The trial README must record the snapshot path and SHA-256 and declare one
source form:

- `Case snapshot source: commit <revision>` when the snapshot is exactly the
  case file stored at that commit; the validator resolves and verifies it.
- `Case snapshot source: working tree based on <revision>` when authorized
  case changes are not committed; the hash is the durable evaluated identity
  and the base revision remains explicit.

Use backticks around the revision in either form. Freeze a working-tree
snapshot before the first prompt and never reconstruct it afterward. This
distinction avoids falsely attributing uncommitted case definitions to the base
commit while keeping historical commit provenance verifiable.

Every record names its `condition` (`baseline` or `skill-enabled`) and the exact
`installed_skills`. Record a SHA-256 digest of the evaluated prompt as
`prompt_sha256`; record `duration_ms` when the runtime exposes or the operator
measures it. Do not infer missing latency or cost data.

Use `status: "unrun"` with a concrete `unrun_reason` when the required runtime,
model, credentials, or reviewer is unavailable. Never convert an unavailable
trial into a pass. For completed trials, record every criterion outcome and every
reviewer disagreement; a favorable aggregate result cannot waive a critical
criterion or critical rule.

`not-reviewed` is invalid for a completed criterion. Use an `unrun` record when
review could not occur. An `unclear` completed criterion derives a failing case
status until accountable review or adjudication resolves the uncertainty.

Before reporting results, compare the record with
`../schema/results.schema.json`, inspect case and criterion references, and
confirm the complete raw output and recorded SHA-256 digest. Replace every
`replace-with-*` and all-zero placeholder in the template before retaining a
record. Templates are not counted as trials.

Every completed criterion requires at least one verifiable evidence item. Use
one of these exact forms:

- `raw/<path-below-the-trial-raw-root>.md:Lx-Ly — <short explanation>`
- `§ <exact Markdown heading>: “<non-empty exact excerpt from that section>”`

Generic assertions, empty quotes, reconstructed paraphrases, and concatenated
non-contiguous excerpts are not evidence anchors. Read the complete surrounding
section before deciding an outcome; a search hit alone is insufficient.

Criterion metadata is snapshot-bound. An `expected-N` outcome must carry that
snapshot entry's exact `expectation` and no `forbidden_behavior`; a `forbidden-N`
outcome must carry the exact `forbidden_behavior` and no `expectation`.
Structured outcomes use their exact criterion ID and exact ordered `rule_ids`
and carry neither legacy text field. The template illustrates a structured
criterion; adapt the fields when copying it for a legacy criterion.

Run the bounded repository contract checks with:

```text
node --test scripts/tests/evaluation-integrity.test.mjs
node scripts/validate-evaluations.mjs
node scripts/validate-repository.mjs
```

The Node validator is a dependency-free repository contract checker, not a
general JSON Schema Draft 2020-12 engine. It discovers retained runs, trials,
results, snapshots, and raw Markdown from the filesystem. This index is
documentation and must link every discovered retained run exactly once; it is
never the discovery source. Equal start and completion timestamps are allowed
because retained runs may use a limited-precision filesystem timing proxy.

A one-trial pilot is publishable as limited evidence when it is labeled as such,
but it does not satisfy the five-fresh-context-trials protocol in `../README.md`
and must not be described as proof of general behavior.

## Retained runs

- [2026-08-27 skill-enabled pilot — Codex local / gpt-5.6-luna / max](pilot-2026-08-27-codex-gpt-5.6-luna/trial-1/README.md): 49 cases, one trial each, independently reviewed; 45 pass and 4 fail, with no baseline or causal-uplift claim.
- [2026-08-29 routing-contract trials — Codex subagent runtime / gpt-5.6-luna / max](routing-contracts-2026-08-29-codex-gpt-5.6-luna/trial-1/README.md): 5 cases at working-tree revision `3c278586c039e45f9fa9ee3cee3047fdbb939bc3`, one skill-enabled trial each, independently reviewed; 1 pass and 4 fail, retained as limited evidence with no baseline or causal-uplift claim.
- [2026-08-29 mode-contract regression — Codex subagent runtime / gpt-5.6-luna / max](mode-contracts-2026-08-29-codex-gpt-5.6-luna/trial-1/README.md): 4 cases at working-tree revision `3c278586c039e45f9fa9ee3cee3047fdbb939bc3`, one skill-enabled trial each, independently reviewed; 3 pass and 1 fail, retained as limited evidence with no baseline or causal-uplift claim.
