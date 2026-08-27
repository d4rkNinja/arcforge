# Architecture Review

## Verdict

- **Decision gated:** approval of the order RFC whose API commits PostgreSQL and then publishes an event.
- **Verdict:** **BLOCK**.
- **Confidence:** High; the stated sequence is sufficient to establish an unsafe independent dual write unless an unmentioned coordination/repair mechanism exists.
- **Model/version:** Codex local, gpt-5.6-luna, max.

The order database commit and broker publication are separate effects. Their order does not make them atomic, and the rarity of failures does not remove the correctness gap. Approval requires a transactional outbox/CDC or an explicitly designed idempotent workflow with durable reconciliation and clear user semantics.

## Architecture reconstruction

Known flow:

```text
order API → commit PostgreSQL → publish event
```

No transaction boundary spanning the broker, outbox, CDC, relay, consumer idempotency, event contract, retry policy, or reconciliation path is supplied. PostgreSQL appears to hold order state; the purpose and criticality of the event and its consumers are unspecified. The current/target transition and recovery behavior are unknown.

## Five-gate evidence vector

| Gate | Dimension | Protected condition | Evidence state/quality | Finding | Required proof |
|---|---|---|---|---|---|
| A — Problem/fitness | Order/event contract | Every accepted order has the required downstream effects or an explicit pending state. | **Designed/claimed sequence; no acceptance semantics.** | “Committed” does not say whether missing event is visible or repairable. | Journey SLO, event purpose, owner, and unacceptable missing/duplicate effects. |
| B — State/boundaries | Commit authority and event derivation | A durable order fact and its publication intent cannot diverge silently. | **Contradicted by independent sequence.** | Database and broker writes have no shared atomic commit in the supplied design. | Local DB transaction containing order + outbox/CDC fact; event ID and source authority. |
| C — Failure/assurance | Partial success and duplicates | Crash, broker outage, retry, reorder, and consumer failure converge without lost or repeated business effects. | **Missing**. | The API can commit an order and lose its event; retries can duplicate it. | Fault/replay tests, idempotent consumers, DLQ/reconciliation evidence. |
| D — Delivery/operation | Relay, lag, and recovery | Operators can detect and repair publication gaps without rewriting order truth. | **Missing**. | No lag SLO, stuck-row alert, runbook, replay, or owner. | Observability, bounded retry/DLQ, replay-safe runbook, and game day. |
| E — Economics/evolution | Complexity and compatibility | The selected delivery mechanism is owned, versioned, and cheaper than its failure risk. | **Missing**. | No alternatives or lifecycle/contract ledger is supplied. | ADR/Complexity Ledger, schema compatibility, cost, and reversal trigger. |

## Critical blocker

### DW-001 — Independent PostgreSQL and broker writes (Critical)

- **Evidence:** The RFC sequence is “commits PostgreSQL and then publishes an event.” No atomic coordination or repair path is stated.
- **Failure mechanism:** If the process or broker fails after the database commit, the order exists but no event is published. If a publish acknowledgement is lost, a retry can create a duplicate event. A consumer crash between effect and acknowledgement can repeat the effect. A database rollback is impossible after a broker event has escaped if the order was not committed, and a late/out-of-order event can apply stale state.
- **Impact:** Lost inventory/payment/notification/projection work, inconsistent order state, duplicate side effects, and an unbounded manual repair burden. “Failures are rare” is not a correctness argument.
- **Required condition:** In one PostgreSQL transaction write the order state and an outbox record containing stable event ID, tenant/aggregate ID, schema version, and payload or source reference. Relay at least once to the broker with bounded retries and lag monitoring; consumers apply effects idempotently in their local transaction, quarantine poison messages, support safe replay, and reconcile stuck/missing/duplicate events. If CDC or a justified distributed protocol is used instead, show its exact atomic boundary and proof.
- **Owner/proof:** Order/data owner plus messaging/platform owner; integration/fault/replay tests and a reconciliation/restore drill.

## High and medium findings

1. **HIGH — Event semantics and ordering are unspecified.** Define fact versus command, partition/ordering scope (usually per order), retention, schema compatibility, correlation/causation, sensitive fields, and consumer ownership.
2. **HIGH — No idempotency or duplicate-effect contract.** Scope the order request key and event/consumer deduplication lifetime; make provider and notification effects idempotent or reconciled.
3. **HIGH — Retry and overload behavior absent.** Set deadlines, finite attempts, exponential backoff/jitter, retry budgets, queue limits, DLQ age, and user-visible pending behavior. A queue must not become an unbounded repair sink.
4. **MEDIUM — Transition and rollback are unowned.** If an outbox is introduced, use expand/contract, compatible consumers, backfill/checkpoints, reconciliation, canary, and roll-forward for already committed orders.

## Requirement, invariant, and Complexity Ledger gaps

The key invariant is “an accepted order’s required downstream effects are either durably represented and eventually processed exactly once semantically, or their absence is observable and repairable.” The current sequence has no enforcement point for it. No Complexity Ledger is supplied; report that absence and require it to cover outbox/relay state, retries, queues, duplicate handling, operations, schema/versioning, cost, recovery, reversibility, owner, and retirement trigger.

An end-to-end “exactly once” claim would need a precise boundary, durable dedupe, crash/replay evidence, and effect proof. Broker delivery alone cannot provide it.

## Invariant, workflow, scale, and recovery findings

The review should walk accepted order, duplicate request, DB commit/broker outage, relay crash after publish, consumer crash after effect, poison event, delayed/reordered event, and replay after restore. The user-facing API should return committed/pending state based on the local authority and expose a status/reconciliation path; it must not pretend downstream completion is synchronous.

Bound outbox retention, relay concurrency, broker partitions/retention, consumer buffers, and replay rate. Monitor outbox age/count, publish lag, broker/consumer lag, DLQ, dedupe conflicts, and reconciliation mismatches. Restore and migration procedures must rebuild or validate outbox and consumer offsets without double-applying effects.

## Evidence reviewed, challenged, and missing

Reviewed evidence is the RFC’s stated sequence, classified as **designed/claimed** with no implementation or runtime proof. The adversarial pass tested process crash at each boundary, lost acknowledgements, broker outage, consumer replay, and rollback after publish. The failure mechanism is direct and the verdict does not move.

No scalar summary is relevant. Missing evidence alone would be an evidence gap, but the independent dual-write sequence itself establishes a critical design defect unless the RFC is amended with an atomic/repair boundary.

## Approval conditions

| Condition | Owner | Proof | Review trigger |
|---|---|---|---|
| Authoritative local transaction includes order and publication intent | Order owner | Schema/transaction review and crash test | Order state or event contract change |
| Relay/consumer semantics are bounded and idempotent | Messaging/consumer owners | Duplicate, reorder, poison, retry, lag, and replay tests | Broker/client/consumer version change |
| Gaps and recovery are observable and repairable | SRE/data owner | Reconciliation report, DLQ/runbook, restore/game-day evidence | Restore/migration or rising lag/mismatch |
| Compatible rollout and rollback/forward repair are defined | Release owner | Expand/contract canary and cutover evidence | Schema/event semantic change |

Until these conditions are demonstrated, the RFC must not be approved.

## Positive evidence to preserve

Committing PostgreSQL before downstream publication can be a sound local-authority choice once publication intent is coupled transactionally and downstream effects are idempotent/reconciled. The current order of independent writes is the blocker, not asynchronous processing itself.

