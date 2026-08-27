# Safe change plan: order acceptance across Postgres, Kafka, and Redis

Mode inference: **Change**. The requested “one go” write cannot be a single atomic transaction across three independently owned systems; no repository or runtime evidence was supplied.

## Papers consulted

- `transactions-consistency` papers 023 Database Transactions, 036 Idempotency, and 048 Distributed Transactions.
- Worked example `worked-example-order-creation-outbox.md` — the same Postgres/Kafka/Redis boundary and safe outbox design.

`async-messaging` is required for outbox/consumer delivery and `resilience-flow-control` is required for retry/timeout/backpressure mechanics, but the pilot scope is the named skill. Those companion depths and all runtime proof are pending; ARC-CRIT-001 (unsafe dual write) is not waived.

## Invariants and owners

1. **Accepted order:** Postgres is authoritative; an accepted order and its inventory reservation (if local) and durable event intent commit atomically. Writers are HTTP requests, retries, jobs, admins, and old binaries; enforce idempotency and state predicates in Postgres.
2. **Event publication:** Kafka eventually receives one logical order event per committed outbox row under at-least-once delivery. Kafka publication is not part of the Postgres commit and must be replay-safe.
3. **Cache:** Redis is derived and disposable. It must never decide order authority, authorization, or inventory. Its value is invalidated/versioned and rebuilt from Postgres.
4. **Duplicate requests:** The idempotency key is scoped to tenant/customer + operation, bound to a canonical request fingerprint, reserved atomically, and retains the committed result long enough for the retry/redelivery horizon.

## Decision and rule map

| Rule | Decision | Enforcement point | Forced-interleaving test |
|---|---|---|---|
| No uncoordinated dual write (MUST) | Insert order + local invariant writes + outbox row in one Postgres transaction | Same transaction; unique outbox/order identity | Crash before/inside/after commit: no event for rolled-back order; committed outbox survives relay crash |
| Idempotency (MUST) | Key + request fingerprint; same request replays stored response, mismatch is conflict | Unique index/atomic reservation in Postgres | Barrier-forced concurrent duplicates produce one order and identical response |
| Inventory race safety | Conditional decrement/ reservation under correct isolation and check | Postgres transaction/constraint | 100 concurrent orders against limited stock: no oversell |
| Kafka delivery | Relay claims outbox with bounded lease, publishes at-least-once, records status after publish; consumers dedupe | Outbox relay and consumer inbox/effect boundary | Crash after publish before ack: one visible effect |
| Redis authority | Invalidate on committed change; rebuild/version on read; tolerate loss | Post-commit invalidation or versioned key | Redis outage/stale fill never changes Postgres result |
| Ambiguous request timeout | Query/replay by idempotency key; never blind-create | API outcome lookup | Disconnect before/after commit converges on one outcome |

## Why the original request is unsafe

Postgres cannot atomically commit a Kafka publish or Redis write. Writing Postgres then Kafka can lose the event; Kafka then Postgres can expose rolled-back state; a Redis write can be stale or lost. A distributed transaction/2PC would add coordinator, availability, timeout, recovery, and provider-compatibility obligations without making cache authority useful. The smallest safe design keeps the strong invariant inside Postgres and makes external effects durable, replayable, idempotent, or derived.

## Failure and recovery semantics

- Before local commit: roll back; no externally visible event or cache authority exists.
- After commit before relay: order is accepted, event is pending; outbox lag is observable and the relay retries within a finite policy, quarantining poison records.
- After Kafka publish before relay acknowledgment: duplicate publication is possible; use stable event ID and idempotent consumers rather than claim exactly-once end to end.
- Redis unavailable or evicted: serve authoritative Postgres within bounded capacity/degraded mode; do not fail open on authorization.
- Unknown client response: return stored order/result on the same key. A timeout never proves rollback.

## Compatibility, ownership, and rollout

Inventory current order writers, schema, Kafka consumers, Redis key builders, retained messages, and deployment versions. Add outbox/inbox fields and tolerant consumers first; dual-read/observe, then switch authority; keep old consumers safe for new event versions; retire legacy writes only after usage is zero. Record event schema version, tenant, causation/correlation, order ID, and source revision; do not put secrets or mutable full records in payloads. Reconcile committed orders, outbox, Kafka offsets/effects, and cache entries with an owned repair job.

## Verification status

No code, database, broker, cache, or tests were supplied. All checks are **unrun**: barrier concurrency, crash injection at each boundary, duplicate consumer delivery, outbox backlog/DLQ, Redis loss/stale fill, timeout-after-commit, mixed-version consumers, and reconciliation. Completion requires those tests plus the required `async-messaging` and `resilience-flow-control` reviews; the direct dual-write proposal remains blocked until then.

