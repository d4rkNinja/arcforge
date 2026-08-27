# Contextual Architecture Decision

## 1. Decision summary

Do not choose from one number. A scalar would hide the independent tenant-isolation, availability, latency, recovery, and operations conditions that matter here; it could make a critical failure look acceptable because another category scored well.

**Recommendation:** use a capability-oriented modular monolith with stateless API replicas, one authoritative relational data boundary, and separately managed derived/read workloads only when measurements justify them. Keep tenant authorization and data invariants inside the smallest practical transaction boundary. Consider a narrowly scoped service or serverless worker later only when a measured requirement and an accountable owner justify the added boundary.

This recommendation fits a two-person platform team and a 12-month horizon while preserving a path to growth. It is conditional: the 99.95% availability target and p99 read target require a representative capacity, failure, restore, and tenant-isolation validation plan. No workload, query mix, data volume, region, existing platform, or measured evidence was supplied.

## 2. Context and scope

**Actors:** tenant users and administrators, platform operators, and external identity/data providers. The system is multi-tenant and data-intensive. The platform team has two people for the next 12 months, which is an operating constraint rather than a preference.

**In scope:** API/runtime, data ownership, tenant boundaries, read/write paths, availability and recovery, overload, delivery, observability, cost, and evolution. Product-specific schemas, legal obligations, geographic residency, and exact query/workload distributions remain open questions.

**Decision horizon:** first production system plus the next 12 months. The target architecture must be operable by the named team, not only deployable by a larger future organization.

## 3. Requirements and ASRs

| ID | ASR | Acceptance and implication |
|---|---|---|
| A1 | User-visible availability ≥ 99.95% | Over a declared rolling window, good valid journeys / valid journeys ≥ 99.95%; 30 days implies at most about 21.6 minutes of unavailable time, subject to exclusions agreed with the owner |
| A2 | Read p99 < 300 ms | Define eligible query classes, payload/data age, geography, and load; measure end-to-end p99, not DB average |
| A3 | Strict tenant isolation | Zero cross-tenant access in direct, indirect, background, cache, export, search, log, backup, and support paths |
| A4 | Data-intensive workload | Model read/write rates, query shapes, payloads, retention, indexes, hot tenants, and analytical versus transactional paths |
| A5 | Two-person platform team | Bound service count, on-call, dependency, upgrade, incident, and recovery work; each component has an owner and runbook |
| A6 | 12-month evolution | Stable contracts and reversible decisions; extract/partition only behind evidence and a migration plan |

## 4. Workload and capacity model

The prompt supplies no measurements. Use an explicit initial envelope, then replace it with observed traffic:

| Dimension | Low | Planning | High/stress | Evidence/status |
|---|---:|---:|---:|---|
| Read requests/s | 100 | 1,000 | 10,000 | assumed scenarios, not facts |
| Write requests/s | 10 | 100 | 1,000 | assumed |
| Peak-to-average | 2× | 5× | 10× | unknown |
| Concurrent reads at 0.15 s mean | 15 | 150 | 1,500 | `arrival × service time`, estimated |
| Largest tenant share | 5% | 15% | 50% | unknown; measure skew |
| Retained logical data | query rate × object size × retention | same | same plus index/backup/version overhead | unknown |

Use production-like query distributions, largest tenants, cold/warm caches, burst and 10× exploratory load, dependency quotas, connection-pool limits, and restoration traffic. The design breakpoint is the measured safe capacity of the authoritative store, query/index contention, or a tenant/noisy-neighbor limit—not the number of services.

## 5. Invariants and state model

For every entity, name whether it is authoritative, derived, ephemeral, or sensitive. The authoritative relational boundary owns domain invariants and legal transitions. Derived read models/caches/indexes include source revision, freshness bound, invalidation, rebuild, and divergence checks; they are never the only copy.

Tenant identity comes from authenticated context and cannot be overridden by a request field. Every read, write, job, export, cache lookup, search query, event, backup, and support action includes a verified tenant scope. Mutations use atomic constraints/transactions or conditional version checks, stable idempotency, and explicit duplicate/unknown behavior. If operations later span boundaries, model intermediate state, outbox/CDC, retries, reconciliation, and repair.

## 6. System context diagram

```text
[Tenant user/admin]
       | HTTPS + identity
       v
[API / modular monolith] ---- [Identity provider]
       |       |       |
       |       |       +---- [Telemetry/audit]
       |       +------------ [Relational authoritative store]
       +-------------------- [Read projection/cache, optional]
                                  |
                                  +---- [Bounded async worker/analytics]

[Platform operator] -> audited control plane -> same tenant/resource authorization
```

Analytics, search, and cache are derived paths. A data-intensive workload may justify a separate analytical store or read service, but only with an explicit source, freshness, deletion, tenant filter, rebuild, and owner contract.

## 7. Container/runtime architecture

### Recommended baseline: modular monolith

One deployable contains capability modules and explicit interfaces. Stateless API replicas scale horizontally. A relational database is authoritative for the transactional model, with private module data access and dependency-direction checks. A bounded outbox/worker handles asynchronous projections, notifications, and maintenance; event consumers are idempotent and at-least-once.

Use a read replica, materialized projection, or cache only for a measured read bottleneck. A cache must have complete tenant/permission/data-version keys, TTL, invalidation, stale-read policy, stampede protection, memory ceiling, and safe cold-start origin behavior. A projection must have lag SLO and rebuild/reconciliation.

The platform team owns the deployable, store, worker, observability, backups, and runbooks. If a component cannot be operated by two people at 03:00, it needs a stronger automation or a removal plan.

## 8. Data architecture

Choose the relational store from query shapes, transactions, indexes, durability, tenant enforcement, HA, and restore capability. Start shared app/shared schema only with strict tenant-keyed access and layered policy; choose schema/database-per-tenant or cells for tenants whose isolation/compliance/noisy-neighbor needs justify the operational count.

Define partition keys, hot-key mitigation, retention/archive/deletion, backup isolation, restore ordering, and key recovery. Separate OLTP from analytical reads through derived projections or a warehouse when data volume/queries threaten p99; preserve source revisions and bounded freshness. Do not let a read replica, search index, or cache become authority.

## 9. API and event contracts

APIs define actor/tenant/resource authorization, input limits, consistency/freshness, cursor pagination, stable errors, deadlines, retryability, idempotency, quotas, versioning, deprecation, audit, and trace correlation. A collection read has a bounded page size and stable sort/tie-breaker; every page rechecks authorization.

Events are facts or commands with event ID, tenant, aggregate/entity ID, schema version, sequence/ordering key, causation/correlation, timestamps, retention, sensitivity, and replay semantics. Cross-system state changes use local transaction plus outbox/CDC, not independent database and broker writes. Queues define max depth/age, consumer concurrency, backpressure, DLQ/quarantine, replay, and drain rate.

## 10. Critical flows

### Tenant-scoped read

Authenticate → derive tenant/actor → authorize resource and query shape → execute bounded indexed query/projection → validate result scope → return with freshness metadata → trace latency and reason. If the read model is stale/unavailable, use an origin/read-only fallback only when its latency and freshness contract still hold; never return another tenant’s data.

### Durable mutation

Validate and authorize → begin atomic transaction with tenant/invariant/version checks → write authoritative state and outbox/audit → commit → return durable operation/state. Retry by idempotency key or version precondition; never “check then write” through an eventually consistent cache.

### Overload/recovery

At admission, enforce per-tenant/global rate and concurrency limits. Shed optional enrichment/analytics, bound queues, and return retryable/pending responses before deadline. During restore, recover authoritative data and keys, validate checksums/invariants and compatible versions, rebuild derived stores, reconcile, and reopen traffic only after owner sign-off.

## 11. Performance and scaling

An initial p99 read budget could allocate edge/auth 40 ms, request/serialization 30 ms, application 40 ms, DB/index 150 ms, and 40 ms reserve; this is an assumption to test. Track p50/p95/p99 by query class, tenant tier, payload, region, cache state, and version. Limit connection pools globally and per replica; account for fan-out and retries.

Scale in this order: query/index/algorithm fixes → bounded pagination and payloads → projections/batching/compression → cache with correct authority and cold-start controls → stateless replicas/read isolation → partition/tenant cells → service extraction. Autoscaling alone is not overload control. Keep writes and invariant paths available while shedding optional reads.

## 12. Reliability and DR

| Failure | Degraded behavior/containment | Proof |
|---|---|---|
| process/host loss | load-balanced replica/drain; bounded retry | end-to-end SLO and node-loss test |
| DB slow/unavailable | connection/admission limits, read-only or explicit error; no unenforced writes | dependency fault and failover drill |
| cache/projection loss | origin/rebuild with freshness label; no authority loss | cold-start/rebuild/reconciliation test |
| queue/worker lag | bounded backlog, pause/priority/shedding, DLQ | burst and drain-time test |
| noisy tenant/hot key | hierarchical quota, pool/cell isolation, key mitigation | skew load test |
| bad deploy/schema | canary correctness/SLO stop, compatible rollback or roll-forward | version-skew/migration rehearsal |
| corruption/operator error | quarantine, PITR restore, invariant checks, repair | restore/corruption game day |
| regional failure | active-passive or regional-cell promotion unless multi-writer conflict proof exists | measured failover/failback and RPO/RTO |

99.95% availability is not demonstrated by replicas alone. Define user-journey SLI/error budget, per-data-class RTO/RPO, spare failover capacity, backup retention/isolation, encryption/key recovery, and periodic restoration.

## 13. Security, privacy, and abuse

Enforce server-side object/function/property/workflow authorization at API and data boundaries. Carry trusted tenant context through database queries, projections, caches, queues, search, exports, logs, backups, and operator tools. Use workload identity, least privilege, TLS, managed secrets/KMS, rotation/revocation, audited break-glass, and separation of duties.

Threat-model injection, enumeration, replay, mass assignment, query/resource exhaustion, cross-tenant references, noisy neighbors, compromised operators/dependencies, backup exposure, and cache poisoning. Minimize and classify data; define retention, deletion, export, residency, encryption, redaction, and backup-expiry behavior. Test positive and negative tenant cases, including background jobs and indirect IDs.

## 14. Observability and operations

User SLIs include successful valid reads within 300 ms, successful valid mutations, tenant-isolation violations (must be zero), freshness, error/retry/conflict rates, queue oldest age, saturation, restore age/RPO/RTO, and cost per tenant. Traces correlate request, actor/tenant pseudonym, query class, data revision, deployment version, and dependency; metrics avoid raw IDs.

The two-person team needs actionable burn-rate, correctness, security, queue, saturation, and restore alerts with runbooks and escalation. Service catalog entries name owner, dependencies, data class, SLO, cost center, DR tier, rollback/roll-forward, and lifecycle. Every optional component has a kill switch or degraded mode.

## 15. Delivery and migration

Use immutable artifacts, validated configuration, contract/tenant/security tests, and progressive rollout by tenant/cell. Canary success includes p99, correctness/freshness, error budget, resource saturation, cost, and security signals. Schema/event changes use expand/contract, tolerant readers, throttled backfill, count/hash/invariant reconciliation, compatibility windows, and cleanup after evidence. If durable data cannot be undone, use roll-forward and repair.

## 16. Cost and sustainability

Cost drivers are DB compute/IOPS/storage, replicas/backups, compute fleet, egress, analytics/search, queue/events, telemetry, licenses, and on-call/incident work. Track cost per active tenant and per 1,000 reads/writes with low/base/high scenarios, quotas, retention, and anomaly alerts.

The modular baseline minimizes service fleets, network hops, pipelines, dashboards, and coordination work for a two-person team. Microservices may lower a measured blast radius or permit independent scaling, but add contracts, retries, observability, security, deployment, and recovery costs. Serverless can be economical for irregular bounded side work; data-intensive request paths still need connection, cold-start, concurrency, and vendor-exit evidence.

## 17. Contextual decision matrix

The matrix is qualitative and decision-specific; it is not converted to a total.

| Dimension | Modular monolith | Microservices | Serverless | Evidence/uncertainty |
|---|---|---|---|---|
| 99.95% journey availability | One failure domain but simpler control and recovery; HA replicas/DB still required | Smaller blast radius if boundaries are real; more correlated dependencies and partial failures | Managed availability can help; platform limits/cold starts and state dependencies remain | No failure/restore tests supplied |
| p99 reads <300 ms | Fewer hops; tune queries/projections and isolate reads | Per-hop/tail/fan-out risk; independent scale only helps measured hotspot | Cold starts, connection setup, and orchestration overhead need proof | No query distribution or p99 measurement |
| Strict tenant isolation | Fewer surfaces but shared DB discipline is critical | More boundaries/jobs/caches/queues to enforce; dedicated service can buy isolation if required | IAM/event/storage boundaries multiply; tenant context still server-side | No threat model or tenant tests |
| Data-intensive state | One transaction boundary and mature DB operations | Split authority/consistency only when domains are stable | External state still needed; connection/transaction limits | Data volume/access patterns unknown |
| Two-person operations | Best initial cognitive/on-call fit | High coordination, upgrade, incident, and runbook burden | Lower server management but provider/runtime and observability complexity | Team constraint confirmed; capability unknown |
| 12-month reversibility | Explicit modules/events create extraction seam | Harder to reverse once state/contracts spread | Vendor/runtime lock-in and migration path | No migration evidence |
| Overload/cost | Bound pools/queues and scale measured hotspots | Isolation may help, but retry/network amplification adds cost | Per-invocation cost and concurrency quotas need model | Peak/skew/quotas unknown |

### Why no one-number ranking

An optional score would require a defensible purpose, mapping, weights, and sensitivity analysis. Even then, zero tenant escapes, a demonstrated recovery path, and p99/availability conditions are floors, not weighted preferences. Because the decisive workload and recovery evidence is absent, an aggregate number would be false precision.

## 18. Alternatives and ADR

**ADR:** choose the modular monolith for the initial 12-month scope. Alternatives remain viable under explicit conditions:

- **Microservices** win if a measured capability has independent owner/release/scale/failure/compliance need, contracts are stable, and the team can fund on-call/recovery ownership. Extract one boundary with authority, migration, reconciliation, and independent SLO.
- **Serverless** wins for irregular, short-lived, stateless side work when cold-start, concurrency, connection, observability, cost, and exit tests pass. It does not remove data semantics or tenant authorization.
- **Modular monolith** remains preferred while peak is uncertain, invariants are coupled, or two-person operations cannot support multiple independent fleets.

Reversal triggers are measured p99/query saturation that local optimization cannot fix, sustained tenant/noisy-neighbor isolation requirement, a release/failure bottleneck requiring independent deployment, or a funded owner and successful extraction pilot. Review at 3, 6, and 12 months or on trigger.

## 19. Risks and validation plan

### Risks/open questions

1. Actual read/write peak, data age, query shapes, and largest tenant are unknown — product/data/SRE owner.
2. Meaning of “strict isolation” (shared schema, dedicated DB, residency, legal) is unspecified — security/compliance owner.
3. 99.95% SLO, exclusions, RTO/RPO, and error-budget actions are not confirmed — product/SRE owner.
4. Existing identity, deployment, database, and operator capability are unknown — platform owner.
5. Analytics/reporting freshness and workload may change data topology — data/product owner.

### Validation

- Establish a deterministic baseline and instrument query/tenant distributions.
- Run representative, burst, largest-tenant, cold/warm, and 10× load; capture p50/p95/p99, errors, saturation, pool/DB waits, cache/projection lag, and cost.
- Run authorization/tenant-isolation tests across API, repository, jobs, caches, projections, exports, logs, backups, and support.
- Exercise process/zone/DB/cache/queue/dependency failure, bounded overload, retry/cancellation, duplicate/reorder, and mixed-version rollout.
- Restore authoritative state and keys from isolated backup; measure RPO/RTO, checksums/invariants, compatible versions, and rebuild/reconciliation.
- Compare a narrowly scoped service extraction or serverless side worker only after a measured hypothesis, using the same workload, SLO, security, recovery, and team-cost evidence.

## 20. Change slices

1. Freeze workload, query, tenant, availability, latency, RTO/RPO, data lifecycle, and ownership requirements.
2. Implement one tenant-scoped module and relational read/write path with authz, bounded queries, and invariant tests.
3. Add derived read/projection path only when p99 evidence requires it; define source, freshness, rebuild, and tenant filters.
4. Add operations: SLOs, traces, alerts, backups, restore, overload controls, runbooks, and progressive delivery.
5. Reassess service/serverless boundaries from measured bottlenecks and funded ownership.

**Final recommendation:** a contextual evidence vector favors a modular monolith for this team and horizon, but the 99.95% and 300 ms requirements remain unverified until the stated workload, tenant, capacity, security, and restore tests are run. No single number should authorize the choice.
