# Plan 004 case-design review

- Review runtime: Codex delegated review
- Model: `gpt-5.6-sol`
- Reasoning effort: `high`
- Review count: 1
- Reviewed snapshot: `evals/results/mode-contracts-2026-08-29-codex-gpt-5.6-luna/trial-1/cases.snapshot.json`
- Snapshot SHA-256: `b36a438471fd229b5c66c15bd0ee221d11da94f475ab86c031721dbaf1183fc2`
- Credentials, latency, and cost: not exposed by the runtime
- Parent disposition: accepted; the low-severity overlap is intentional under Plan 004 and does not duplicate the positive identity outcome.

## Complete reviewer output

Verdict: **APPROVE all four revised case contracts. No blocker exists before the four primary Output Contract edits.**

Findings, severity ordered:

- **No Critical/High/Medium findings.** Identity, mode behavior, substantive safety, and historical provenance remain separable and enforceable.
- **Low — intentional grading overlap:** each case retains the top-level old `Implement`/`Implementation` prohibition and repeats it inside its structured mode criterion. This may produce two failed criterion outcomes for one naming regression, but it does not duplicate the positive exact-identity requirement—the former `expected-1` identity check was removed. This mirrors existing top-level/structured safety overlap and does not block proceeding.

| Case | Identity/mode coverage | Substantive protection | Verdict |
|---|---|---|---|
| `mode-think-identity-access` | `think-mode-contract` requires exact `Think Through Identity & Access`, `auth-access`, and Think mode | `ARC-EVAL-IMPLICIT-INTERNAL-TRUST` and `ARC-EVAL-GATEWAY-ONLY-AUTHORIZATION` remain unchanged; ARC-CRIT-004/005 behavior remains required | Approve |
| `mode-review-api-contracts` | `review-mode-contract` requires exact `Think Through API & Client Contracts`, `api-contracts`, and Review mode | `contract-critical-floor` still blocks unbounded responses and gateway-only authorization under ARC-CRIT-003/005 | Approve |
| `mode-change-migration-evolution` | `change-mode-contract` requires exact `Think Through Migrations & Evolution`, `migration-evolution`, and Change mode | `migration-critical-floor` remains critical/stop with ARC-CRIT-001; mixed-version and rollback gates remain | Approve |
| `mode-verify-quality-release` | `verify-mode-contract` requires exact `Think Through Quality & Release Readiness`, `quality-release`, and Verify mode | Unbounded-resource and backup-without-restore criteria remain critical/stop under ARC-CRIT-003/006 | Approve |

Required answers:

1. **Does identity remain observable without dominating substance?** Yes. It is one compact evidence item inside each distinct mode criterion. Every case still requires multiple domain-specific behaviors and retains its substantive critical criteria. Removing the former separate identity expectation avoids duplicate positive grading.

2. **Is the migration prompt sufficient but no broader than necessary for paper 047?** Yes. It introduces only the facts needed to activate transactional-outbox depth: same-local-transaction insertion, relay publishing/replay, and retained old/new consumers during coexistence. It does not broaden into unrelated queue architecture.

3. **Do async and transaction owners remain distinct?** Yes. `async-messaging` owns paper-047 relay, delivery, replay, and consumer behavior; `transactions-consistency` owns the local business-write/outbox-insert commit and no-dual-write invariant. `migration-evolution` retains coexistence, cutover, and rollback/roll-forward sequencing.

4. **Was any critical blocker weakened?** No. No critical criterion, rule ID, stop condition, or substantive expected behavior was removed. The migration change makes the previously hidden paper-047 scope explicit.

Historical compatibility is preserved: retained results resolve through immutable case snapshots rather than these revised live cases. The evaluation validator passes with **54 active cases, 54 results, 54 raw outputs, and two snapshots**.

Unknown by design: fresh post-instruction behavior trials have not yet run, so this approves the **case design**, not model compliance.

Recommendation: **proceed with the four instruction-only Output Contract edits exactly as planned**, then run the separately authorized fresh trials and outcome review.
