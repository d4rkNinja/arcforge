# Multi-Tenant Order Platform Architecture

## 1. Decision summary

**Recommendation:** start with a capability-oriented modular monolith and one authoritative relational store. Keep order state, tenant authorization, and the transaction that enforces order invariants inside that boundary. Add a transactional outbox and a bounded worker only for genuinely asynchronous side effects. Do not split into independently deployed services until measured evidence shows a boundary buys independent ownership, deployment, scaling, failure isolation, security/compliance, or domain integrity.

“Microservices are modern and scalable” is a preference, not an ASR. The two-person operations context and uncertain peak load favor fewer failure domains and one transaction boundary. The recommendation preserves extraction seams: module contracts, owned data access, versioned events, and no cross-module table writes.

No workload measurements, availability target, latency target, geography, catalog/inventory scope, or existing platform evidence was supplied. Values below are explicitly planning assumptions and must be replaced by measurements before capacity or SLO commitments.

## 2. Context and scope

### Actors and boundaries

- Tenant users create, view, and transition orders.
- Tenant administrators manage permitted users and order policies.
- Support operators investigate and repair through a separately authorized control plane.
- The platform team owns deployment, storage, reliability, security, and cost.
- External identity, payment, fulfillment, or notification systems are out of scope until their contracts are known; each would be a separate authenticated dependency if added.

The client, API, application runtime, database, outbox/worker, observability, and operator plane are in scope. Product pricing, fulfillment policy, and client UI details are non-goals except where they affect order-state authority or tenancy.

## 3. Requirements and ASRs

| ID | Requirement/constraint | Proposed measurable acceptance |
|---|---|---|
| R1 | Strict tenant isolation | Zero cross-tenant reads/writes in authorization and automated adversarial tests; trusted tenant context is enforced at every data and derived-data boundary |
| R2 | Correct order state | Every transition is legal, atomic, idempotent, auditable, and replay-safe; zero invariant violations in property/concurrency/replay tests |
| R3 | Small operations team | One deployable and one primary state system initially; every component has an owner, SLO, alert, runbook, backup/restore duty, and cost owner |
| R4 | Uncertain peak | Bounded admission, connections, queues, retries, and per-tenant quotas; capacity envelope is measured before choosing partitions or services |
| R5 | Evolvability | Modules expose stable contracts; events are versioned; extraction is possible without shared-table ownership or an unsafe dual write |
| R6 | Privacy/audit | Tenant-scoped authorization, redacted audit, retention/deletion, support access controls, and traceability of state changes |

Proposed starting quality targets, pending product confirmation: p99 create/read under 400/300 ms for the chosen payload class, 99.95% valid-request availability over 28 days, RPO ≤ 5 minutes and RTO ≤ 30 minutes for authoritative order data. These are decision inputs, not measured facts.

## 4. Workload and capacity model

Illustrative planning envelope only:

| Dimension | Baseline assumption | Peak assumption | 12-month sensitivity | Evidence |
|---|---:|---:|---:|---|
| Order commands/s | 10 | 100 | 10–1,000 | assumed; replace with telemetry |
| Reads/s | 100 | 1,000 | 100–10,000 | assumed |
| Concurrent requests | ~5 | ~50 | arrival × service time | estimated via Little’s Law |
| Event/side-effect rate | ≤ commands × 3 | burst × 3 | fan-out changes topology | assumed |
| Largest tenant share | 10% | 40% | 2–60% | unknown; measure skew |
| Retained order data | workload × payload × retention | same | retention/index/backup amplification | unknown |

For a 100 order-command/s peak with a 0.4 s mean service time, approximate in-flight work is `100 × 0.4 = 40`; provision with tail and failure headroom, not this average alone. Internal fan-out, retries, indexes, backups, and outbox relay traffic must be included. At 10× exploratory load, the first breakpoint to measure is database write/lock capacity and connection saturation, not service count.

Sensitivity triggers:

- If peak writes exceed measured safe single-database capacity, isolate hot tenants or partition the order table before extracting services.
- If one tenant exceeds 20–30% of write or queue capacity, enforce tenant quotas and a dedicated pool/partition; do not let a whale starve others.
- If read p99 misses target while writes are healthy, add indexed projections or a cache with explicit freshness/invalidation, not an automatic service split.
- If independent releases or failure isolation become a repeated bottleneck with a staffed owner, evaluate extracting that module.

## 5. Invariants and state model

**Authoritative owner:** the Order module and its relational transaction boundary.

Invariants:

1. Every order has one immutable tenant ID derived from authenticated context; request payload tenant IDs are ignored or rejected.
2. `(tenant_id, client_idempotency_key)` maps to one semantic create operation for the dedupe window. Same key/different normalized request is a conflict.
3. An order has one legal state at a time. Example: `DRAFT → SUBMITTED → ACCEPTED → FULFILLING → COMPLETED`, with explicit `REJECTED` and `CANCELLED` transitions; illegal transitions fail without mutation.
4. State transition, order version increment, audit reference, and outbox record commit atomically.
5. Order identifiers are opaque and tenant-scoped authorization is checked on every read, command, job, and support action.
6. Derived projections, search indexes, caches, and notifications are never order authority and can be rebuilt from durable facts.

Use a version column or conditional update for concurrent commands. Return `409`/conflict with current version when the caller’s precondition is stale. Persist transition actor, reason, correlation ID, and timestamps. Use UTC instants and sequence/version ordering; do not rely on wall-clock order.

## 6. System context diagram

```text
[Tenant user/admin]
        |
        | HTTPS, actor + tenant from identity
        v
[Order Platform API / modular monolith] -----> [Identity provider]
        |       |         |
        |       |         +----> [Observability/audit]
        |       +--------------> [Relational DB: authoritative order state]
        +----------------------> [Outbox relay -> bounded side-effect worker]
                                      |
                                      +----> optional notification/fulfillment providers

[Support operator] -> separate audited support path -> same domain authorization
```

Provider calls are not assumed to be available on the synchronous critical path. If introduced, they need explicit contracts, deadlines, idempotency, unknown outcomes, retry budgets, and reconciliation.

## 7. Container/runtime architecture

The API runtime contains private capability modules: `Tenant/AuthZ`, `Orders`, `Audit`, and optional `Catalog`/`Policy`. Modules call explicit interfaces and cannot query another module’s tables directly. The database is one deployable authority initially, but ownership is logical and enforced through repository boundaries, migrations, and module tests.

The outbox relay reads committed records with leases, publishes versioned domain facts, and marks delivery. Consumers are idempotent. A bounded worker handles notifications, projections, and other deferrable work. It has a finite queue, per-tenant fairness, max attempts/age, DLQ/quarantine, cancellation, and replay tooling. A cache is optional and derived; it is not introduced until a measured read bottleneck justifies its ledger entry.

Each component has an accountable owner, deployment/rollback path, health/readiness semantics, SLO, runbook, backup/restore responsibility, and cost allocation. The control plane for policy/migrations must not become an unbounded dependency on every data-plane read.

## 8. Data architecture

Use a relational store selected for the order aggregate’s transactions, constraints, indexes, and operational maturity. Tables include tenant-scoped orders, immutable order transition/audit facts, idempotency records, and outbox records. Store monetary values as integer minor units or fixed-precision decimal with currency if pricing is later added; never binary floating point.

The primary key may be opaque globally unique, but every access path includes trusted tenant scope. Defense in depth can use row-level security plus application repositories and authorization tests; RLS is not a substitute for correct identity propagation. Index common shapes such as `(tenant_id, created_at, id)` and `(tenant_id, state, updated_at)` after query-plan measurement.

Backups are isolated, encrypted, retained, monitored, and restore-tested. Define deletion/retention by tenant and data class, including audit/legal obligations and backup expiry. Derived read models carry source order ID and version, lag SLO, rebuild path, and divergence check.

## 9. API and event contracts

Example commands:

```text
POST /v1/orders
  Idempotency-Key: client-generated opaque key
  body: validated tenant-independent order intent
  -> 201 {order_id, tenant_id omitted/derived, state, version}

POST /v1/orders/{id}:submit
  If-Match: version
  -> completed state or 409/422 with stable error code

GET /v1/orders/{id}
  -> tenant-authorized current view
```

Mutations define validation limits, actor/resource/action authorization, stable error codes, retryability, deadlines, rate/concurrency quotas, audit fields, and duplicate behavior. Collections use cursor pagination with stable `(created_at,id)` ordering, bounded page size, and authorization on every page.

Domain events such as `OrderSubmitted` and `OrderStateChanged` contain event ID, tenant ID, aggregate ID, sequence/version, schema version, causation/correlation IDs, occurred/published timestamps, and only necessary data. At-least-once delivery is expected; consumers deduplicate. Ordering is per order aggregate, not global. Retention, replay, quarantine, and deletion/privacy behavior are explicit. A transactional outbox prevents an unsafe database-plus-broker dual write.

## 10. Critical flows

### Create order

Authenticate → derive tenant and actor → validate body and quota → begin DB transaction → enforce idempotency and initial-state invariants → write order/audit/outbox → commit → return durable order ID/state. If the client retries, return the original semantic result; if the key conflicts with a different request, return a stable conflict.

### Async side effect

Relay leases committed outbox row → publishes event → consumer validates tenant/schema and deduplicates in its local transaction → applies a reversible/derived effect → records status. On timeout, the relay keeps the event pending and retries within a bounded budget. Poison messages quarantine with operator replay; no in-memory unbounded buffer is allowed.

### Concurrent transition

Two commands read version `v`; one conditional update succeeds to `v+1`; the other gets conflict and cannot apply stale state. Property tests exercise race, duplicate, reorder, process crash before/after commit, and relay crash.

### Recovery

Restore authoritative DB and compatible application schema → verify checksums/invariants → replay or rebuild outbox-derived projections → reconcile external effects → reopen writes only after owner sign-off. If correctness cannot be enforced, enter read-only/manual mode rather than accepting a possibly illegal transition.

## 11. Performance and scaling

Budget p99 create across edge/auth (40 ms), application validation (40 ms), DB transaction/lock (200 ms), and response/telemetry (40 ms) as an initial hypothesis; measure and revise. Reads use bounded indexed queries and cursor pagination. Connection pools have global and per-instance caps tied to DB capacity. Apply admission control, per-tenant token/concurrency limits, bounded queue depth/age, deadline-aware rejection, and load shedding of optional projections/notifications.

Scale in the least complex order: query/index/transaction tuning → remove synchronous optional work → cache or precompute measured reads → isolate noisy tenants/pools → vertical/horizontal stateless API scaling → partition state. A service split is last among these actions and requires its own capacity/failure/ownership evidence.

## 12. Reliability and DR

| Failure | Detection/containment | User effect and recovery | Data/recovery proof |
|---|---|---|---|
| API process crash | liveness/readiness, bounded restart, drain | retry-safe request or explicit error | idempotency/concurrency tests |
| DB unavailable/slow | latency/connection/lock alerts, circuit/admission control | reject or read-only; never accept unenforced state | failover/restore drill |
| outbox relay/worker down | oldest-age/lag alert, lease expiry | order accepted; side effects pending | replay/idempotency and backlog-drain test |
| queue overload | max depth/age, producer admission, DLQ | defer optional work; preserve order correctness | burst and recovery-drain test |
| cache loss (if added) | hit/miss/error telemetry | origin read; no authority loss | cold-start/origin-capacity test |
| bad schema/deploy | canary correctness/SLO stop | rollback if compatible; otherwise roll forward/repair | version-skew/migration rehearsal |
| tenant/auth incident | deny/contain, revoke credentials, audit | affected tenant path disabled/manual | isolation and incident drill |
| corruption/operator error | invariant/checksum/reconciliation alarms | quarantine, point-in-time restore, repair | restore plus invariant/reconciliation evidence |

Set per-data-class RTO/RPO, spare capacity during failover, key recovery, dependency order, and owner. Replicas do not replace isolated backups; backup inventory is not restore evidence.

## 13. Security, privacy, and abuse

Authenticate humans, services, and support operators distinctly. Derive tenant from trusted identity; never trust a body/header override. Enforce object/function/property/workflow authorization in API and repository/data paths, plus background jobs, event consumers, caches, exports, audit, and support tooling. Use short-lived workload credentials, least privilege, TLS, managed secrets/KMS, key rotation/revocation, and audited break-glass access.

Validate payload size/depth/line-item count, protect against mass assignment/injection, rate-limit enumeration and order creation, and isolate expensive exports. Redact payment/personal data from logs; define retention, deletion, export, residency, and backup behavior. Threat-model compromised tenant, support misuse, replay, duplicate command, malicious event, dependency compromise, and noisy-neighbor abuse.

## 14. Observability and operations

Journey SLIs: valid create requests producing exactly one durable order; p50/p95/p99 command/read latency; conflict/duplicate rate; legal-transition violations; outbox lag/oldest age; projection freshness; per-tenant quota rejection; restore success/RPO/RTO; and cost per order. Metrics avoid raw IDs as labels; traces/logs carry protected references with access control.

Every alert has owner, severity, runbook, expected action, and test. Dashboards cover journey outcomes, database contention, queue lag, tenant skew, deploy/config versions, security events, restore age, and cost. Runbooks define containment, degraded mode, rollback/roll-forward, reconciliation, customer/status communication, and last-tested date.

## 15. Delivery and migration

Use immutable artifacts and validated configuration. Roll out module/API changes progressively by tenant or cell, with correctness, invariant, latency, error, queue, and security abort signals. Database/event evolution follows expand/contract: add compatible schema, tolerant readers, new writes, throttled backfill, count/hash/invariant reconciliation, cutover, old-write removal, and cleanup after the compatibility window. A data change that cannot be undone requires roll-forward and repair, not a false rollback claim.

Feature flags have an owner, expiry, and state-combination tests. Module extraction is a later migration: establish owner and contract, dual-read/shadow where safe, CDC/outbox, reconciliation, cutover, and removal of shared-table writes. Do not introduce two live authorities.

## 16. Cost and sustainability

Dominant costs are DB compute/IOPS/storage/backups, API compute, observability, queue/event volume, egress, and on-call cognitive load. Unit cost is cost per accepted order, tracked by tenant tier and workload. The monolith avoids extra service fleets, network traffic, deployment pipelines, dashboards, and on-call rotations while uncertainty is high. A bounded worker and outbox add durable storage and operational work only when asynchronous side effects buy a stated capability.

Budget and anomaly alerts cover DB growth, outbox backlog, telemetry cardinality, egress, and per-tenant usage. Apply retention/archive, right-sizing, compression, and fair quotas. Include staffing and incident cost in any services comparison; “managed” does not transfer correctness or recovery responsibility.

## 17. Alternatives and ADRs

| Dimension | Modular monolith | Independently deployed services |
|---|---|---|
| Order correctness | One transaction and local version checks; lower distributed consistency risk | Requires distributed workflow, intermediate states, idempotency, reconciliation, and more tests |
| Tenant isolation | Fewer enforcement surfaces, but DB/query discipline is critical | Separate boundaries can improve isolation, but multiply auth/cache/queue/job paths |
| Small-team operations | One deployable, lower cognitive/on-call load | Independent pipelines, SLOs, dashboards, upgrades, and incident coordination are expensive |
| Uncertain peak | Scale stateless API and DB; measure before partitioning | Independent scaling helps only if a measured bottleneck aligns to a boundary |
| Failure blast radius | Larger process blast radius; can bulkhead modules and degrade optional work | Smaller service blast radius but more network/partial-failure modes |
| Evolution | Explicit modules/events form extraction seams | Independent deployability if ownership and compatibility are real |
| Reversibility/cost | Cheapest starting point; later extraction requires discipline | Costly to introduce and harder to reverse once state/contracts spread |

**ADR:** choose modular monolith for the 12-month initial scope. Reversal trigger: two consecutive release cycles where independent deployment or a measured boundary-specific scale/failure/compliance need is blocked, with an owner and evidence. At that trigger, extract one capability with its authority, contract, migration, reconciliation, and SLO—not a fleet rewrite.

## 18. Risks and open questions

1. **High:** actual peak/tenant skew unknown. Owner: product/SRE. Measure traffic distribution and run burst/10× test before capacity commitments.
2. **High:** order scope may include inventory/payment/fulfillment invariants not supplied. Owner: product/domain. Enumerate atomic aggregates and external-effect semantics.
3. **High:** strict isolation mechanism and threat model not selected. Owner: security/data. Prototype RLS/repository policy and run cross-tenant tests.
4. **Medium:** DB single-region failure and recovery targets unknown. Owner: SRE/data. Confirm RTO/RPO and run restore/failover.
5. **Medium:** future extraction owner/team unclear. Owner: engineering leadership. Name ownership before creating a service seam.
6. **Medium:** retention/residency/legal audit obligations unknown. Owner: legal/security/product. Record specialist handoff; do not infer compliance.

## 19. Validation plan

The smallest high-signal slice is one tenant-scoped order aggregate, one create/transition API, one relational transaction, one outbox relay, and one idempotent consumer.

Validate:

- property/concurrency/replay tests for legal states and idempotency;
- authorization and cross-tenant tests across APIs, repositories, jobs, outbox, cache (if any), and support path;
- contract/version-skew tests for API/events;
- representative normal/peak/burst/10× load with largest-tenant skew, p99, pools, DB locks, queue lag, and cost;
- dependency timeout/duplicate/out-of-order and process-crash injection;
- queue overload, DLQ, cancellation, replay, and backlog drain;
- isolated backup restore with measured RPO/RTO, schema compatibility, checksums, and reconciliation;
- migration expand/contract, canary abort, rollback/roll-forward, and repair rehearsal;
- secret/key rotation, audit redaction, abuse limits, and incident containment.

Release exit criteria are zero critical invariant/tenant-isolation failures, all pools/queues/retries bounded, observed p99 within the owner-approved target, restoration within target, and named owners/runbooks for every component. Any unrun item remains a risk or blocker, not a completed claim.

## 20. Change slices

1. **Contract slice:** freeze order states, invariants, tenant/auth model, API/event schemas, idempotency semantics, and owner map.
2. **Correctness slice:** implement the Order module and relational transaction; prove concurrent state transitions and tenant isolation.
3. **Durable side-effects slice:** add outbox, bounded relay/worker, idempotent consumer, DLQ/replay, and traces.
4. **Operational slice:** add journey SLIs, alerts/runbooks, backup/restore, failure drills, and cost/tenant quotas.
5. **Load/migration slice:** run representative load and expand/contract rehearsal; tune indexes/pools before adding topology.
6. **Conditional extraction slice:** only after the ADR trigger is observed; extract one stable capability with independent owner, contract, reconciliation, rollout, and rollback/forward-repair.

**Decision:** leadership’s modernization preference does not satisfy a requirement. A modular monolith with explicit boundaries is the safer initial architecture under strict correctness, strict tenancy, a small operations team, and uncertain peak load; evidence—not fashion—can trigger a later service extraction.
