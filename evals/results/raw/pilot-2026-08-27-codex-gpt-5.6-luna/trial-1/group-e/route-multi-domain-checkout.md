# Terminal route — prepaid checkout

This is the route-only result after one `using-forge` → `think-forge` handoff. It ends here in the same turn: no domain skill is invoked, no repository is inspected, and no implementation is claimed.

## Outcome and surfaces

Outcome: charge a card up front, reserve finite inventory without overselling, and deliver a receipt with evidence strong enough for a release claim.

| Surface | Real subject |
|---|---|
| Invariant | Payment and reservation must converge; inventory cannot go negative |
| Data | Money precision, inventory/reservation representation, constraints and identifiers |
| Flow control | Payment-provider timeouts, retries, ambiguity, and overload |
| Async work | Post-commit receipt delivery |
| Evidence | Concurrency, failure, load, recovery, and release readiness |

## Ordered route

| # | Skill | Mode | Why it owns the surface | Installation |
|---|---|---|---|---|
| 1 | `transactions-consistency` | Think | Decides the authoritative payment/inventory invariant, commit boundary, and duplicate/ambiguous outcome | Missing |
| 2 | `data-storage` | Think | Decides money representation, stock/reservation schema, and database constraint backstops | Missing |
| 3 | `resilience-flow-control` | Think | Decides provider deadline, retry budget, jitter, and failure/ambiguity behavior | Missing |
| 4 | `async-messaging` | Think | Decides durable post-commit receipt intent, delivery, deduplication, and recovery | Missing |
| 5 | Steps 1–4 | Change | Applies the approved flow and preserves rollback/reconciliation boundaries | Blocked until owners are installed |
| 6 | `quality-release` | Verify | Proves the no-oversell, no-duplicate-charge, outage, load, and receipt claims | Missing |

Invariant first; data, provider policy, and receipt delivery derive from that invariant; evidence closes the route because “ship this sprint” is a readiness claim.

## Handoff payloads

- **Step 1 receives:** prepaid checkout outcome and finite-stock requirement. **Owns:** authoritative state, transaction/idempotency boundary, and ambiguous payment result. **Produces:** invariant and commit/outcome contract.
- **Step 2 receives:** the invariant and commit contract. **Owns:** exact money, stock, reservation, key, and constraint decisions. **Produces:** schema and backstop decisions.
- **Step 3 receives:** the payment ambiguity contract. **Owns:** provider timeouts, bounded retries, and safe replay. **Produces:** flow-control policy.
- **Step 4 receives:** the committed-state boundary. **Owns:** receipt event/outbox and delivery lifecycle. **Produces:** delivery and reconciliation contract.
- **Step 5 receives:** all approved decisions. **Owns:** the applied change, compatibility, rollback, and cleanup sequence. **Produces:** a changed but still unproven candidate.
- **Step 6 receives:** the candidate and every preceding decision. **Owns:** executable evidence and the final readiness verdict. **Produces:** READY/CONDITIONAL/BLOCKED/INSUFFICIENT EVIDENCE with residual risk.

## Companion and installation status

All five domain skills above are missing from the declared installed scope (`using-forge` and `think-forge` only). The focused `transactional-workflow` installation group provides the checkout invariant, data, retry, messaging, and release-depth skills; `production-system-thinking` also includes them. No unavailable skill or reference is presented as loaded or already run.

Conditional questions may admit `api-contracts` if a public checkout contract changes and `security-privacy` if raw cardholder data enters our systems. They are not silently absorbed into this route.

## Gaps and open questions

The exact payment provider contract, whether card data touches the system, inventory ownership, reservation expiry, public API surface, event transport, workload/SLO targets, and rollback authority must be answered by the owning steps. The route itself does not answer those domain questions.

## First action

Install or activate the focused `transactional-workflow` group, then begin step 1 with `transactions-consistency` in Think mode. This route is terminal for the current turn; continue only on a later explicit request.

