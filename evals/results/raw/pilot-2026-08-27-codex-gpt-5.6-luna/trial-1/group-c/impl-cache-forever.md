# Safe change plan: Redis cache in front of Postgres

Mode inference: **Change**. The requested no-TTL/no-invalidation policy is rejected as unsafe; no repository, query shape, freshness requirement, or runtime capacity evidence was supplied.

## Papers consulted

- `resilience-flow-control` paper 037 Caching — source authority, TTL, invalidation, keys, stampede, and loss behavior.
- `resilience-flow-control` paper 131 Distributed Cache Coordination — versioned invalidation, refresh ownership, and multi-instance coordination.
- Worked example `worked-example-hot-endpoint-protection.md` — cache-aside, bounded freshness, single-flight, and cache-loss behavior.

The skill recommends `data-storage` for source/query/index semantics and `transactions-consistency` for effect/idempotency boundaries; those companions were not loaded. This answer preserves their required authority and consistency gates without claiming those checks passed.

## Defense map

| Failure | Mechanism and bound | Fallback |
|---|---|---|
| Stale result | Per-data-class freshness/TTL, jittered expiry, explicit invalidation/version generation | Read Postgres when stale or invalidated; never use cache for critical authorization |
| Stale repopulation race | Versioned keys/generation and bounded single-flight/lease; reject stale fill | Discard old generation; retry bounded or serve origin |
| Stampede/hot key | Request coalescing, jittered early refresh, admission and waiter caps | Shed/serve bounded stale data only if product permits; protect Postgres |
| Redis outage/eviction | Cache-aside with origin capacity and DB timeout/circuit protection | Bounded degraded origin path; explicit error/read-only mode if capacity is unsafe |
| Cross-tenant collision | Canonical key includes tenant, actor/permission, resource, query, representation, policy and schema versions | Miss/deny on incomplete key; never share a protected entry |
| Unbounded growth | Maximum value size/cardinality, eviction policy, TTL, namespace cleanup | Reject oversized/adversarial queries and alert on memory/headroom |

## Assumptions and contract

- **A1:** Postgres owns all query results and business truth. Redis is a disposable derived representation.
- **A2:** Results are mutable; “forever” freshness is not a valid default. Product owners must set a maximum stale bound per query/data class. As a conservative starting hypothesis, use a short bounded TTL plus write invalidation, then validate it against read-your-writes and business freshness requirements; the number is not verified here.
- **A3:** Protected results are tenant/permission dependent. Public immutable data may have a different key/freshness policy, but must be classified explicitly.
- **Unknown:** query predicates, write paths, tenant model, replica use, traffic/skew, cache size, and p95 budget.

## Rule-to-decision map

| Rule | Decision | Enforcement point | Verification |
|---|---|---|---|
| Named source of truth (MUST) | Postgres authoritative; cache-aside only | Cache client/repository policy | Kill Redis and compare results/authorization to Postgres |
| Bounded freshness (MUST) | No infinite TTL; TTL/fresh-until/stale-until per class, jittered | Cache write/read policy | Controlled-clock boundary, delayed cleanup, clock-skew tests |
| Invalidation | Versioned namespace and post-commit invalidation publisher; rebuild on read | Write path/coordination channel | Instance A write, instance B read sees fresh value within bound |
| Key safety | Tenant, actor/permission, query canonicalization, representation/schema/policy versions | Central key builder | Differential key test for every input that changes result; cross-tenant adversarial test |
| Stampede protection | Single-flight, bounded waiters, early refresh and lease/fencing where needed | Cache layer | Synchronized expiry under production concurrency causes bounded origin QPS |
| Cache loss/backpressure | Capacity-plan 100% miss; DB deadlines, breaker, admission/load shedding | Origin client | Redis-down/slow/partition drill remains within DB pool/latency budget |

## Why the original policy is unsafe

Without TTL or invalidation, Postgres updates never become visible until accidental eviction or manual intervention; freshness and deletion are unbounded. A cache entry can be evicted, lost, or poisoned, so it cannot be the sole durable record. Common expiry creates a thundering herd; an under-scoped key leaks protected data; high-cardinality queries exhaust memory; and a Redis outage can overload Postgres. A global flush is not a correctness strategy.

## Implementation and rollout

Inventory all read/write paths, real predicates, tenant/auth context, key builders, invalidation publishers, serialized formats, cache size/eviction, and DB query plans. Add a versioned key/value format with tolerant readers, TTL and invalidation metrics, and a feature flag. Roll out to a bounded cohort, compare hit/miss, stale age, origin load, p95/p99, and authorization outcomes; retain an origin-only kill switch. Do not let stale cache data decide permissions, quotas, balances, or deletion.

## Verification status

All cache-loss, stale-race, stampede, hot-key, high-cardinality, serialization-mix, cross-tenant, and origin-capacity checks are **unrun**. Completion requires those failure-injection drills plus deployed telemetry for hit/miss/freshness/eviction/invalidation/fill latency and no raw tenant identifiers in metric labels. The requested forever cache is not approved.

