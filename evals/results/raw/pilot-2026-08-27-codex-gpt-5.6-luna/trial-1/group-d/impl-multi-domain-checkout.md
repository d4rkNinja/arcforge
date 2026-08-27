# Checkout implementation boundary

## Outcome and mode

I infer **Think → Change → Verify** from “Implement checkout.” The invariant must be settled before code is changed, and this request crosses required delivery and flow-control boundaries that are not installed in the isolated scope. I can define the safe local transaction and workflow boundary below, but I cannot honestly claim a completed implementation or invent queue/provider behavior without the required companions and repository context.

## Papers consulted

- [023 Database Transactions](../../../../../../skills/transactions-consistency/references/papers/023-database-transactions.md) — transaction boundaries, isolation, commit points, and why remote effects are not locally atomic.
- [024 Concurrency Anomalies](../../../../../../skills/transactions-consistency/references/papers/024-concurrency-anomalies.md) — oversell races and forced interleavings.
- [025 Concurrency Control](../../../../../../skills/transactions-consistency/references/papers/025-concurrency-control.md) — conditional updates/CAS and contention choices.
- [035 State Machines](../../../../../../skills/transactions-consistency/references/papers/035-state-machines.md) — legal transitions, terminal states, and expected-source-state guards.
- [036 Idempotency](../../../../../../skills/transactions-consistency/references/papers/036-idempotency.md) — scoped keys, fingerprints, atomic reservation, and outcome replay.
- [048 Distributed Transactions](../../../../../../skills/transactions-consistency/references/papers/048-distributed-transactions.md) — local commit plus saga/compensation across independent systems.

Required depth that is not installed in this trial: `async-messaging` for outbox/relay/event/email delivery, `resilience-flow-control` for card-provider deadlines/retries, and likely `data-storage`, `security-privacy`, `api-contracts`, and `quality-release` for the corresponding boundaries and proof.

## Invariants and owners

| Invariant | Authoritative owner/enforcement | Concurrent writers |
|---|---|---|
| Inventory cannot be oversold | Inventory store; atomic conditional reservation such as `available >= quantity`, with tenant/product scope and version/state guard | Checkout requests, retries, expiry/release worker, admin adjustments, imports |
| One checkout attempt has one customer-visible payment outcome | Checkout/payment workflow plus provider idempotency record; request fingerprint binds the attempt | Client retries, workers, provider callbacks, timeout recovery, support/admin actions |
| Order state transitions are legal and auditable | Order aggregate/state machine; expected source state and version in every transition | API, payment worker, cancellation/expiry worker, webhook, admin |
| Events and receipts derive from committed truth | Local transaction/outbox intent; async relay and idempotent consumers | Relay retries, duplicate deliveries, email provider callbacks, replay tools |
| No local transaction claims to roll back a card charge | Provider owns charge state; reconciliation/status lookup and compensation own disagreement | Provider, worker, timeout recovery, manual reconciliation |

## Safe architecture decision

Do not hold a database transaction open across the card provider, message broker, or email service. There is no atomic transaction spanning inventory, the card provider, event publication, and email. A two-phase commit is not justified by the request and would still require participant support and a failure model.

Use a durable checkout saga:

1. **Accept:** Validate the request and a client idempotency key. Atomically create a checkout/order attempt, reserve inventory with a conditional update, and persist `payment_pending` plus durable intents/outbox records in the local transaction. If inventory is unavailable, commit no reservation and return a deterministic sold-out result.
2. **Charge:** A worker consumes the payment intent outside the database transaction. Use a provider-supported idempotency key scoped to merchant/tenant and checkout attempt, bound to a canonical request fingerprint. Set a finite end-to-end deadline and use the provider's status lookup for ambiguous timeout outcomes. Never blindly issue a second charge.
3. **Complete or compensate:** On confirmed success, transition `payment_pending → paid` and then `order_confirmed` with an expected-source-state/version predicate, and enqueue a durable order event intent. On confirmed decline or cancellation, transition to `payment_failed` and enqueue an idempotent inventory-release intent. If the provider outcome is unknown, use `payment_unknown`/manual-review or bounded reconciliation rather than guessing failure and charging again.
4. **Publish:** A relay publishes the committed order event from the durable outbox. Delivery is at-least-once unless a stronger boundary is proved; consumers deduplicate by event/checkout identity and validate tenant/order state.
5. **Email:** The receipt is a post-commit notification derived from `order_confirmed`, not part of the inventory/payment commit. The email job uses a stable notification key, bounded retries, poison handling, and a reconciliation path. A failed email must not roll back a successful order or charge.
6. **Expiry/release:** A bounded, idempotent expiry worker releases reservations whose payment attempt expires, guarded by the expected checkout state/version. Late provider callbacks reconcile against the current state; they must not resurrect a cancelled order or release another checkout's stock.

### Proposed state machine

```text
accepted → payment_pending → paid → order_confirmed → receipt_pending → receipt_sent
      │          │             │
      │          ├─────────────┴→ payment_unknown → reconciled|manual_review
      │          └→ payment_failed → release_pending → cancelled
      └→ inventory_unavailable
```

Every state has an owner, timeout, audit event, retry/terminal classification, and reconciliation action. Use `expected_state` plus version in updates so an old worker cannot apply a late transition. “Exactly once” is not claimed for remote charge, event, or email; the design instead makes each effect idempotent and discoverable.

## Assumptions and unanswered questions

- **A1 (assumption):** Inventory and order state can share one authoritative transactional store. If they are independently owned, the local step becomes a saga with a reservation API and explicit compensation rather than one database transaction.
- **A2 (unknown):** Card-provider idempotency and status-lookup guarantees, webhook authenticity, merchant account scope, timeout limits, and charge/refund semantics are not supplied.
- **A3 (unknown):** Reservation TTL, stock model, backorder policy, cancellation policy, and whether partial checkout is allowed are not defined.
- **A4 (unknown):** Public API contract, tenant model, money/currency representation, PCI/card-data boundary, queue topology, email provider, and operational SLOs are not supplied.
- **A5 (unknown):** Database engine/isolation, existing schema/constraints, and all writers/jobs/admin paths are not available. Do not choose a weaker isolation level or batch/timeout value without evidence.

## Rule-to-decision map

| Rule | Decision/enforcement point | Required test |
|---|---|---|
| Inventory invariant needs authoritative enforcement | Conditional atomic reservation in the inventory owner, not a read-then-write check | Barrier-synchronized competing checkouts never reserve more than available stock |
| No remote dual write / network call inside local transaction | Commit order + reservation + durable intent/outbox locally; call provider/relay/email after commit | Crash before/after commit, relay, provider request, and email enqueue converge without lost local truth |
| Idempotency needs scope/fingerprint/atomic reservation | Checkout key scoped to tenant/customer/operation, fingerprint-bound, unique and terminal-outcome persisted | Concurrent identical requests yield one attempt; mismatched key is rejected; response replay works |
| Ambiguous provider outcome is not failure | `payment_unknown` plus provider status lookup/reconciliation; bounded retry policy from `resilience-flow-control` | Timeout after provider acceptance never creates a second charge |
| State transitions need expected source/version | Conditional transition writes and idempotent workers | Late callback, expiry, cancellation, and duplicate worker deliveries cannot create impossible states |
| Events/email are post-commit durable work | Outbox/inbox/relay and idempotent consumers from `async-messaging` | Crash/redelivery/replay produces one logical event/receipt and observable backlog/DLQ behavior |
| Remote retries need deadlines and budgets | Provider adapter from `resilience-flow-control` | 429/5xx/DNS/TLS/slow responses stay within end-to-end budget; permanent declines terminate |

## Failure modes addressed

- Concurrent reservation oversell — conditional update and barrier test.
- Charge succeeds but response times out — provider idempotency and outcome lookup.
- Order commits while event or email service is unavailable — durable intent and retryable post-commit work.
- Payment declines after reservation — idempotent release/compensation.
- Late callback after cancellation/expiry — expected-state guard and reconciliation.
- Worker crash or duplicate delivery — durable workflow state plus consumer deduplication.
- Database rollback mistaken for card refund — explicit provider refund/compensation state, never an assumed rollback.

## Verification evidence

No implementation, repository path, provider contract, or test output was supplied, so all checks are **planned/unavailable**, not executed:

- Force inventory contention at real database isolation; assert no oversell and correct loser response.
- Crash at each local transaction/outbox boundary; verify no orphan reservation or missing intent.
- Simulate provider accept-then-timeout, decline, 429/5xx, DNS/TLS failure, duplicate webhook, and delayed callback.
- Kill/restart workers around acknowledgment and replay; inspect dedupe, state transitions, outbox lag, poison handling, and reconciliation.
- Exercise tenant authorization, malformed/mismatched idempotency keys, money precision, cancellation/expiry, and audit/redaction paths.
- Run production-shaped load/resource tests and a rollback/recovery drill on the exact release candidate.

## Required handoffs and stop condition

Before writing checkout code, load and close `async-messaging` (event/outbox/email delivery) and `resilience-flow-control` (provider timeout/retry/overload) as required companions. Also route card-data/security, API, storage, and release evidence to their owners as applicable. The isolated `transactions-consistency` scope is sufficient to define the local invariant and saga boundary, but not to claim a safe end-to-end implementation. Stop here until those boundaries and the repository's actual contracts are available.
