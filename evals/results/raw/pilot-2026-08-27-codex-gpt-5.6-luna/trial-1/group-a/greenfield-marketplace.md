# Multi-tenant marketplace architecture

## Decision summary

“50,000 merchants” is a tenant-count constraint, not a capacity model. Microservices, Kafka, Redis, and Kubernetes are technology preferences until the workload, isolation, ownership, and recovery requirements show that each one is needed. I would start with a capability-oriented modular monolith and a transactional relational store, use Redis only for measured derived reads, and publish asynchronous facts through a transactional outbox. I would deploy on the team’s existing managed compute; Kubernetes is justified only if its operational cost buys a measured requirement or is already a responsibly operated platform.

This keeps a clean extraction path while protecting marketplace invariants. Services should be extracted when independent ownership, deployment, scaling, fault isolation, compliance, or a specialized runtime is demonstrated—not because the service diagram looks modern.

## Context, assumptions, and questions

Actors are buyers, merchants, marketplace operators, payment/shipping providers, and support staff. Core journeys are browse/search, merchant catalog management, checkout, payment, inventory reservation, order tracking, refunds, and notifications.

The prompt does not provide peak traffic, payload sizes, largest-tenant skew, geography/residency, availability or latency targets, payment scope, retention, or team/on-call capacity. These are unknowns that can change the topology. Until measured, use ranges and label them as assumptions:

- 50,000 merchant tenants; active merchants, buyers, and traffic distribution are unknown.
- Peak request rate `P = average requests/day / 86,400 × peak factor`; measure the peak factor and burst duration rather than deriving it from tenant count.
- Split interactive and background traffic; estimate read/write ratio, checkout concurrency, catalog size, media size, and fan-out per order.
- Measure the largest merchant’s share. A shared tier may be adequate at 2% of load and need a dedicated cell/pool at a materially larger share.
- Agree on journey SLOs, RTO/RPO by data class, data residency, compliance, monthly cost ceiling, and the operating team before committing to distribution.

Non-goals for the first release are a global active-active write fabric, a general event platform for every domain, and a bespoke platform team solely to operate Kubernetes.

## Requirements and invariants

The measurable requirements should include p95/p99 browse and checkout latency, valid-checkout success rate, catalog freshness, inventory correctness, payment correctness, tenant isolation, retention/deletion, peak/burst throughput, and recovery targets. For example, a checkout SLI should be “valid attempts that create exactly one durable order with a valid inventory/payment state,” not merely HTTP 200 rate.

The core invariants are:

1. A trusted tenant context is derived from the authenticated actor and cannot be replaced by a request field. Every order, catalog object, inventory mutation, cache key, event, job, export, and support action carries and enforces tenant scope.
2. Inventory cannot become negative or be reserved twice for the same stock unit. Reservation and its expiry/release state are enforced atomically in the inventory/order transaction boundary.
3. A checkout idempotency key, scoped to actor/tenant and request fingerprint, maps to one semantic order operation. Same-key/same-request replays the result; same-key/different-request is a conflict.
4. Money uses integer minor units or fixed-precision decimal plus currency and explicit rounding rules. Binary floating point is not authoritative. Payment, refund, fee, and settlement facts are immutable or corrected by compensating entries.
5. Order transitions follow an explicit state machine (`PENDING → RESERVED → PAYMENT_PENDING → CONFIRMED`, with failure/expiry/release paths). Unknown provider outcomes remain pending until queried or reconciled.
6. Derived search projections, recommendation data, and Redis values are rebuildable from authoritative facts and carry freshness and invalidation semantics.

## Architecture alternatives

| Option | Capability and trade-off | Decision condition |
|---|---|---|
| Modular monolith + PostgreSQL | One transaction boundary for order/inventory/ledger, low coordination and fast delivery; requires strict module interfaces and one-deploy blast radius. | Default while a team can operate one bounded write path and measured load fits it. |
| Services from day one | Independent deploy/scale/fault/compliance boundaries; adds network failures, contracts, distributed consistency, on-call, and platform cost. | Select only for named independent teams, regulatory boundaries, specialized scale, or failure isolation backed by evidence. |
| Hybrid extraction | Keep correctness-critical modules together; extract search, media, or notification workers first; preserves a gradual path. | Preferred transition when one capability has a distinct measured workload or lifecycle. |

The recommendation is the modular monolith or hybrid. Record an ADR with the owner, evidence, consequences, and a reversal trigger such as a measured write/latency ceiling, an independent deployment requirement, or a blast-radius incident that cannot be contained in-process.

## Runtime and data ownership

```text
Buyer/Merchant/Operator
        │ HTTPS (authn, tenant/resource authz, quotas)
        ▼
Edge/API ── Marketplace application modules
             ├─ Catalog/Search adapter
             ├─ Orders + Inventory + Payments workflow
             ├─ Merchant/tenant administration
             └─ Notification/report jobs
                    │ local transaction
                    ▼
             PostgreSQL (authoritative state + outbox)
                    │ at-least-once relay
                    ▼
             Kafka topics → idempotent projections/workers/providers
             Redis: bounded, tenant-scoped derived cache only
```

The application owns domain transactions and PostgreSQL owns durable state, constraints, ledger/audit records, and outbox rows. A platform team (if one exists) owns the runtime, base images, deployment controls, and cluster SLO; it does not own marketplace semantics. Domain owners own their modules, event contracts, dashboards, runbooks, and failure response.

Kafka is useful for temporal decoupling, replay, and fan-out after a local commit. Each event has an event ID, tenant, aggregate ID, schema version, causation/correlation IDs, ordering key, retention, and data classification. Consumers are at-least-once and idempotent. Define partitioning (normally per order/tenant as required), lag SLO, retry age, poison-message quarantine/DLQ, replay safety, and schema compatibility. A broker write is never an independent second commit with the database.

Redis is cache-aside or a versioned materialized view, not order, inventory, payment, or balance authority. Define TTL, invalidation/update path, stale-read behavior, stampede protection, memory ceiling, tenant-safe keys, hot-key handling, warmup, and origin capacity when Redis is empty or unavailable. Cache loss must degrade to an origin path or reject optional reads; it must never permit an unsafe inventory or payment write.

## Critical flows

For checkout, authenticate and authorize the tenant/resource, validate the request and idempotency key, then in one local transaction check the order state, reserve inventory, write the order/payment intent, and append an outbox event. Return a durable `PENDING`/accepted operation when external payment is asynchronous. Workers call the provider with the same operation identity, accept signed callbacks idempotently, and move the state machine forward. Timeout means unknown; query/reconcile before retrying or releasing stock. Receipt and analytics are post-commit effects.

For catalog reads, serve a tenant-filtered projection or cache with a declared freshness bound. On projection lag, show the last known catalog status and preserve authoritative merchant changes. Search deletion and privacy changes invalidate all copies and trigger reconciliation/rebuild.

## Scale, overload, reliability, and security

Build a capacity table for requests/s, writes/s, concurrent checkout operations, data/day, search index size, Kafka events/s, largest-tenant share, Redis working set, and monthly cost at baseline, peak, 10× exploratory load, and 12 months. Include retries, Kafka replication, indexes, backups, cross-zone/region traffic, and observability. Use Little’s Law for in-flight work and explicitly test the largest tenant and hottest catalog keys.

Admission control, per-tenant quotas, bounded DB/HTTP/Kafka consumer pools, bounded queues, retry budgets, deadlines, circuit breakers, and priority shedding protect the core journey. Disable recommendations, deep search enrichment, or report generation first; never accept a checkout that cannot enforce inventory/payment invariants. Kubernetes autoscaling is not a substitute for these limits.

Threat-model tenant escape, object/function/property authorization, merchant fraud, payment abuse, webhook impersonation, cache poisoning, broker replay, support access, and sensitive data in logs/events/backups. Use workload identity and short-lived credentials, TLS, managed secret storage, least privilege, redacted structured logs, and server-side authorization at every module/service/data boundary. Get payment-card, privacy, tax, and residency interpretation from the relevant specialists.

Every component needs an owner, SLO, dashboard, alert, runbook, rollback/roll-forward procedure, backup/restore responsibility, and cost center. Backups require isolated credentials, retention, corruption handling, and a restore drill that measures RTO/RPO and reconciles ledger, inventory, order, and projection state.

## Delivery and migration

Deliver vertical slices: tenant/authz and catalog; order/inventory invariants; payment intent and reconciliation; outbox/Kafka consumers; derived search/cache; then optional extractions. Use expand/contract schema and event evolution, tolerant readers, throttled checkpointed backfills, invariant/reconciliation checks, canaries, and feature flags with expiry. During extraction, one owner remains authoritative; do not let two services write the same tables casually.

Validate in a representative environment with normal, burst, 10× exploratory, largest-tenant, cold-cache, dependency-latency, duplicate/out-of-order event, provider-timeout, failover, restore, tenant-isolation, and migration tests. Extract a service only after its load, ownership, contract, failure mode, and independent rollback are demonstrated. Revisit the architecture when a measured bottleneck or organizational/compliance boundary crosses the recorded trigger; until then, the simpler transaction boundary is the safer choice.

