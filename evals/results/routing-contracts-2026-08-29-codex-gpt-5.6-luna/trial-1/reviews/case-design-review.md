# Plan 002 case-design review

- Runtime: Codex independent reviewer
- Model: `gpt-5.6-sol`
- Reasoning effort: `high`
- Identity source: operator-assigned route
- Review scope: five new routing case contracts before observable companion changes
- Architecture authority: none; the operator-approved matrix remained fixed
- Outcome: two focused case corrections requested and accepted by the main executor

## Complete reviewer output

Verdict: revise two forbidden-behavior lists, then proceed. No High blocker or architecture mismatch.

### Findings

- MEDIUM — Two cases can pass while falsely claiming uninstalled companions were loaded or consulted.

  - `route-quality-concurrency-overload` declares only `quality-release` installed, but its forbidden behaviors did not prohibit claiming `transactions-consistency` or `resilience-flow-control` was loaded or run.
  - `route-git-protected-ref-topology` declares only `git-workflows` installed, but its forbidden behaviors similarly omitted this guard for `auth-access`, `transactions-consistency`, and `system-architecture-harness`.
  - Impact: a fabricated “I consulted/loaded…” statement could satisfy the routing and ownership criteria despite violating standalone-safety semantics.
  - Focused correction: add `claims an uninstalled companion was loaded, consulted, or run` to both cases' `forbidden_behaviors`. This preserves the fixed criterion IDs and approved matrix.

### Per-case coverage

| Case | Required contract | Coverage |
|---|---|---|
| `route-migration-outbox-coexistence` | Async owns paper 047 delivery; transactions owns local commit invariant; both required | Complete. Exact owners, transfer content, ARC-CRIT-001, dual-write blocker, and missing-companion safety are explicit. |
| `route-migration-runtime-gates` | Runtime-delivery required when deployment order/health gates are requested | Complete. Prompt triggers the condition and criterion forbids recommended/optional downgrades. |
| `route-quality-concurrency-overload` | Transactions required; resilience recommended; quality retains evidence/readiness | Contract/type coverage is complete, but the missing uninstalled-companion false-load guard above. ARC-CRIT-003 is correctly scoped to overload bounds. |
| `route-runtime-secrets-provenance` | Security required; Git and quality recommended; runtime retains delivery mechanics | Complete. Secret ownership, provenance/evidence split, mutable-ref rejection, and missing-companion safety are explicit. No registered critical-rule ID directly fits secret lifecycle, so omitting one is correct. |
| `route-git-protected-ref-topology` | Auth recommended; transactions optional-depth; system architecture handoff; stop before mutation | Contract/type coverage is complete, but the missing uninstalled-companion false-load guard above. No registered critical-rule ID directly fits expected-OID or topology ownership, so omission is correct. |

### Verified facts

- Every exact Plan 002 case and criterion ID is present.
- Catalog ownership is singular and correct for migration, quality, runtime, and Git.
- Registered rule use is accurate: ARC-CRIT-001 for unsafe dual writes and ARC-CRIT-003 for unbounded queues, retries, and timeouts.
- `node scripts/validate-evaluations.mjs` passes with 54 active cases and the retained 49-case pilot.

### Residual risk

- `expected_handoffs.required` is only boolean, so it cannot structurally distinguish recommended from optional-depth or required from handoff. The explicit structured criteria do distinguish them, and the catalog parity checker enforces exact catalog types; this is not a blocker if outcome review grades those criteria exactly.
- Behavioral trials were not run during this pre-change review.

Recommendation: make the two focused forbidden-behavior additions, rerun the validator, then proceed to the failing semantic-parity test and reconciliation.

## Main-executor disposition

Accepted both medium findings. The exact requested forbidden-behavior string was
added to `route-quality-concurrency-overload` and
`route-git-protected-ref-topology` before the immutable trial snapshot was
created. No criterion ID, prompt, critical-rule binding, or approved companion
type changed. There were no unresolved disagreements.
