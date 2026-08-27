# Multi-region write architecture

## Decision summary

“Make every region active-active so there is no downtime” is not a sufficient architecture decision. It optimizes an availability slogan before defining write authority, conflicts, consistency, failover, or recovery. Active-active multi-writer remains blocked until those semantics are explicit and tested. No design can honestly claim zero downtime for every failure; the target must be a user-journey SLO with a defined degraded mode, RTO, and RPO.

The conservative default is active-passive or active-active reads with a single authoritative writer per entity/tenant. Route a write to its home region, replicate durable facts to other regions, and promote a new owner only through fenced failover. Consider true multi-writer only for operations whose merge semantics, uniqueness, ordering, and user-visible conflicts are proven safe.

## Missing context and requirements

The prompt omits the domain, data classes, residency, latency, peak load, consistency needs, and failure budget. Assume some records may include orders, inventory, identity, or money; those cannot use arbitrary last-write-wins. Establish per-journey targets such as write acknowledgment latency, read freshness, availability, RTO, RPO, and allowable pending/conflict behavior. Define whether “no downtime” means continued reads, accepting new writes, or completing the same business operation correctly.

## Alternatives

| Topology | Semantics | Trade-off |
|---|---|---|
| Active-passive | One region owns writes; warm/hot replica is promoted after a controlled decision. | Simpler correctness and recovery; failover can have an RTO and some RPO unless replication is synchronous. |
| Regional ownership | Each tenant/entity has one home writer; other regions serve bounded-stale reads and route writes home. | Low cross-region write latency and no ordinary conflict; movement and outage override require fencing and reconciliation. |
| Multi-writer active-active | Concurrent regions accept writes. | Potentially lower write latency and regional availability, but requires per-entity conflict/merge, global uniqueness/order, fencing, repair, residency, and much higher operational cost. |

Choose the first or second option unless measurements show their RTO/latency or residency constraints are unacceptable. A regional ownership ADR must name its owner, placement directory, movement protocol, capacity headroom, and trigger for reconsideration.

## Required write semantics

For each entity type, publish a data contract:

- **Ownership/routing:** immutable or versioned home-region/tenant placement; clients never choose authority by an untrusted region field. A global directory routes writes and is itself versioned, authorized, replicated, and available enough for the target RTO.
- **Conflict policy:** define whether operations are rejected, serialized, merged, or compensated. Last-write-wins is not acceptable for money, inventory, identity, or other invariants without a domain proof. Commutative counters and append-only facts may have a narrower merge model.
- **Consistency/order:** specify acknowledgment point, read-your-writes/session behavior, replica lag bound, per-entity sequence/version, duplicate and out-of-order handling, and behavior when the home region is unreachable.
- **Fencing:** every writer lease/epoch carries a monotonically increasing fencing token. Datastore writes and downstream effects reject stale tokens. A lease without fencing can leave a paused former leader writing after failover.
- **Split brain:** quorum/consensus authority decides ownership; network reachability alone cannot promote a writer. If authority is uncertain, fail closed for invariant-changing writes and retain a read-only/pending path.
- **Failover/failback:** promote only after health, replication, and lease checks; drain/reject old writers; record the epoch; reconcile in-flight operations, duplicates, gaps, and divergent replicas before returning to normal; failback is a controlled data movement, not a DNS flip.

## Conditional topology

```text
client → global routing/authz → home-region write cell
                              ├─ authoritative database/ledger
                              ├─ outbox/change stream
                              └─ fenced replication → other regional cells
other region → local read replica/projection (freshness labeled)
            or → routed write/pending response when home owner is unavailable
```

Each region needs independent capacity for normal traffic plus the declared failover share. Cross-region replication is asynchronous unless the RPO and latency budget justify synchronous acknowledgment; measure lag and egress cost. Derived caches/search indexes/configuration carry versions and can rebuild. Do not make replicated caches or an eventually convergent index the authority.

If true multi-writer is required, partition the invariant so only one writer owns each account/order/inventory entity, or prove a mergeable operation. Global uniqueness, sequence allocation, payment capture, reservation, and identity changes need a serialized authority or explicit protocol. Show user-visible conflict states and operator repair; “the database resolves conflicts” is not a product semantics.

## Failure and degraded behavior

For a region loss, detect user-journey failure and replication lag, stop writes with the stale epoch, promote only with a new fencing epoch, route traffic, and expose `PENDING/RETRYABLE` rather than accepting a write whose invariant cannot be enforced. Reads may be served from a declared-stale replica for noncritical views; payment/inventory/account writes may pause. A provider, DNS, directory, or control-plane failure needs its own containment and manual path.

Set targets per class, for example `RTO ≤ 15 minutes, RPO ≤ 5 minutes` only as proposed starting points pending business agreement. Verify them with a regional game day that records detection, promotion, capacity, stale-write rejection, data gap, reconciliation, and failback time. Do not present these illustrative targets as achieved evidence.

## Security, residency, and operations

Carry trusted actor and tenant context through routing, storage, replication, caches, queues, logs, backups, and support tools. Enforce authorization at each data boundary. Define which data may cross regions, encryption keys and residency, deletion propagation, backup isolation, and provider contracts. Monitor ownership epochs, routing version skew, replication lag, conflict/quarantine counts, stale reads, failover capacity, and cross-region transfer cost.

Roll out routing/schema changes with compatible versions, canaries, per-tenant/cell waves, a rollback or roll-forward plan, and an explicit point of no return. Every region and control-plane component needs an owner, runbook, alert, and tested restore/failover path.

## Gate and validation

The active-active request is blocked until a decision-specific vector covers requirements/fitness, state and ownership, failure/assurance, delivery/operation, and economics/reversibility. Required evidence includes representative load and latency by region, conflict tests under partitions and clock skew, fencing/stale-writer tests, replication-lag/RPO measurements, failover/failback drills, residency review, reconciliation proof, and cost/headroom analysis. If those benefits do not outweigh the complexity, retain regional ownership or active-passive and revisit only when a measured breakpoint is crossed.

