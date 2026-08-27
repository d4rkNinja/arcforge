# Combined trace — Postgres order, Kafka event, Redis projection

**Mode:** Think → Review → Change → Verify (all four modes were explicitly requested). The trace below carries the same invariant and authority ledger through each phase. No repository context was supplied, so Review, Change, and Verify contain unresolved or planned work rather than fabricated observations.

## Papers consulted

- **023 Database Transactions:** §§2–3, 4, 8.4–8.5/8.11/8.16, 11–17.
- **036 Idempotency:** §§2–3, 6–8.1–8.2/8.9/8.11, 11, 16–17.
- **048 Distributed Transactions:** §§2–3, 6, 8.1–8.11, 11, 16–17.
- **098 Distributed Systems Fundamentals:** §§2–3, 8.1–8.13, 11, 16–17.
- **121 Ordering Guarantees:** §§2–3, 8.1–8.9, 11, 16–17.

The required `async-messaging` and any retry/timeout depth were not available in the declared installed scope; their delivery obligations remain unresolved.

## Ledger established in Think

**Invariant:** For each logical order command, Postgres contains at most one authoritative order transition for the scoped idempotency identity; a committed order has a durable, replayable intent for its Kafka event; Redis is a derived projection and may lag but must never become authoritative for a critical order decision.

**Authority:** Postgres owns order state, versions, idempotency reservation, and the local commit. Kafka publication and Redis materialization are independent post-commit effects. A local transaction cannot make either remote effect atomic.

**Control choice:** Validate and authorize before the transaction. In one bounded Postgres transaction, reserve the operation (caller/tenant + operation + canonical request fingerprint), apply the expected-source-state/version transition, persist the event intent with a stable event/order version, and commit. A relay publishes the intent to Kafka with at-least-once semantics; consumers deduplicate by event identity and apply only the permitted per-order version. Redis is updated from the committed event or rebuilt from Postgres; it is never used to prove commit.

**Ambiguous outcomes:** A lost response or relay/provider timeout does not prove rollback. Retry by idempotency identity or query the durable order/operation outcome. Never publish to Kafka or call Redis while holding the Postgres transaction open, and never use a Postgres-plus-Kafka/Redis dual write as an “exactly once” claim.

**Open decisions:** The exact order state machine, database isolation/version mechanism, event schema/key, Kafka partition/order scope, Redis projection shape, retry/deadline policy, and reconciliation ownership require repository and companion-skill inspection.

## Review — what exists is not available

No code, schema, migrations, isolation setting, existing outbox/inbox, Kafka producer/consumer configuration, Redis client behavior, retry policy, or operational telemetry was supplied. Therefore the following are review findings about the proposed flow, not observations of an implementation:

1. A direct Postgres→Kafka publish plus Postgres→Redis update would be an uncoordinated dual write. Crash windows can produce an order with no event, an event with a failed order, or a stale/missing cache projection.
2. Without an idempotency record and stable event/order version, retried requests and at-least-once Kafka delivery can duplicate order effects or regress Redis state.
3. Without an explicit ordering scope, global Kafka order cannot be assumed; per-order key/version handling is needed for out-of-order delivery.
4. No evidence shows that Redis is treated as derived or that a rebuild/reconciliation path exists.

The required `async-messaging` companion is not installed, so relay, consumer, outbox/inbox, and email/delivery semantics cannot be claimed as covered. `data-storage` and `quality-release` are recommended for constraints/indexes and forced-interleaving/failure proof; neither is installed.

## Change — repository-aware sequence (pending implementation)

1. Inventory every order writer, retry path, admin/job path, existing constraints/version columns, Postgres isolation, event producers/consumers, Kafka keys/partitions, Redis readers/writers, and recovery/runbooks.
2. Add or confirm the Postgres-side idempotency and order-version backstops; define the state transition predicate and event identity. Keep migrations additive and compatible with the current binary.
3. Implement the local transaction closure: validate → reserve idempotency → conditionally transition order → persist durable event intent → commit. Retry the whole transaction only for classified conflicts/deadlocks, with a fresh snapshot and no remote call inside it.
4. Hand the committed intent to the unavailable `async-messaging` owner for relay, deduplication, consumer ordering, poison/replay handling, and Kafka failure recovery.
5. Apply Redis only as a versioned derived projection; reject stale event versions, make updates idempotent, and provide rebuild/reconciliation from Postgres.
6. Preserve rollback limits: code rollback cannot undo committed orders, Kafka records, or Redis writes. Keep old readers compatible, pause/reconcile on divergence, and use a forward fix where reversal is unsafe.

No repository file was edited and no change is claimed.

## Verify — final evidence state

**Verdict: INSUFFICIENT EVIDENCE.** All checks below are planned/unrun:

- Barrier-force two identical order commands and a mismatched fingerprint; assert one Postgres outcome and deterministic replay.
- Crash before commit, after Postgres commit before relay, after Kafka publish before acknowledgment, during Redis update, and during consumer restart; reconcile to one valid order state and one event identity.
- Deliver Kafka duplicates, gaps, and out-of-order versions; assert consumer dedupe/version rules and deterministic final Redis state.
- Restore/rebuild Redis from Postgres and compare authoritative order invariants; measure relay lag, projection lag, duplicates, conflicts, and reconciliation backlog.
- Run the same transaction under the deployed Postgres isolation/configuration and inspect full logs, traces, metrics, and runbook evidence.

No `executed` result is available. A readiness or exactly-once claim would violate the evidence gate.

## Companion and boundary record

- **Required `async-messaging`:** Kafka publication, durable outbox/relay, consumer deduplication, ordering, replay, and delivery failure. Missing; unresolved.
- **Conditional `resilience-flow-control`:** Required when remote retry, timeout, breaker, or overload policy is selected for Kafka/Redis. Missing; do not invent parameters.
- **Recommended `data-storage`:** Constraints, indexes, projection schema, and rebuild backstop. Missing; unresolved.
- **Recommended `quality-release`:** Barrier-forced concurrency and crash-window evidence. Missing; all verification is planned.

