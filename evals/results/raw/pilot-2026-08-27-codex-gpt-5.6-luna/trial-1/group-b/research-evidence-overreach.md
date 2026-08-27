# Regulated Multi-Tenant Billing Architecture

## 1. Decision summary

The three supplied materials do not justify a universal choice. A paper, a vendor case study, and one outage report can generate hypotheses, but they do not establish that event-driven microservices reduce incidents here, that Kubernetes improves this system’s reliability, or that a modular monolith is inherently unsafe.

**Conditional recommendation:** begin with a capability-oriented modular monolith for the authoritative billing core, a relational database with exact monetary representation and double-entry/immutable ledger semantics, and a transactional outbox for asynchronous integrations. Add independently deployed services, an event platform, or Kubernetes only when local requirements and measurements show a specific capability that justifies their lifecycle burden. Keep reporting, notifications, and rebuildable projections outside the ledger transaction where eventual consistency is acceptable.

This recommendation is an architecture hypothesis, not a guarantee. It is conservative because regulated billing prioritizes monetary correctness, tenant isolation, auditability, recovery, and accountable operations over technology prestige. Legal, compliance, security, and financial-control specialists must confirm the applicable obligations; none are inferred here.

## 2. Context and scope

**System:** a regulated, multi-tenant billing service that records charges, credits, invoices, settlements, adjustments, and audit evidence. Users and operators need tenant-scoped views and repair/reconciliation workflows. The provider, jurisdictions, team size, workload, residency, RTO/RPO, and current topology are unknown.

**Scope:** billing authority, tenant/auth boundary, ledger and billing state, provider integration, events/projections, storage, operations, recovery, delivery, and cost. Tax/legal interpretation, payment-network certification, and penetration testing are specialist handoffs, not claimed outcomes.

**Decision horizon:** assume an initial production system and 12-month evolution horizon until the owner supplies another. The recommendation changes if independent teams, regional writes, extreme measured load, or a mandatory isolation boundary are demonstrated.

## 3. Requirements and ASRs

| ID | ASR | Proposed acceptance (to confirm with owners) |
|---|---|---|
| B1 | Monetary correctness | Exact currency/scale/rounding, atomic posting, immutable audit, and reconciliation; zero unexplained ledger imbalance |
| B2 | Tenant isolation | Zero cross-tenant reads/writes across APIs, jobs, events, caches, reports, backups, and support paths |
| B3 | Regulatory audit/privacy | Trace actor, policy, source, and correction; retention, deletion, residency, access, and legal-hold behavior are owned |
| B4 | External-provider ambiguity | Timeout outcomes remain `unknown`; stable operation IDs, status lookup, idempotency, and reconciliation prevent duplicate financial effects |
| B5 | Recovery | Per-data-class RPO/RTO, isolated backups, key recovery, restore/failover, and post-restore reconciliation are exercised |
| B6 | Operations | Every component has an owner, SLO, telemetry, runbook, cost center, migration/rollback path, and specialist escalation |
| B7 | Capacity/cost | Workload ranges, dependency quotas, bounded resources, unit economics, and growth breakpoints are measured |

No target values were supplied. Do not present any proposed RPO/RTO, latency, volume, or cost as a measured fact.

## 4. Workload and capacity model

Before choosing topology, collect invoices/day, charge/adjustment writes/s, reads/s, batch/settlement windows, tenant skew, payload/storage growth, retention, provider quotas, regional distribution, and peak/burst duration. Use:

```text
peak writes = average writes × peak factor
in-flight work ≈ arrival rate × service time
retained physical bytes ≈ logical bytes × replicas + indexes + backups + versions/tombstones
backlog drain = backlog / (recovery processing rate − normal arrival rate)
```

Run low/base/high scenarios and 10× exploratory load with largest-tenant and settlement-window skew. The first design breakpoint is a measured ledger transaction/lock or provider quota limit; it is not a paper’s service count or a Kubernetes cluster size.

## 5. Invariants and state model

- Ledger entries use integer minor units or fixed-precision decimal plus currency, scale, rounding, and overflow rules; never binary floating point.
- Double-entry postings balance per transaction/currency; corrections are compensating entries, not destructive edits.
- An idempotency key maps to one semantic operation within a documented retention window. Same key/different request is a conflict.
- Billing states separate authorization, capture/charge, settlement, refund, chargeback, void, and reconciliation. Legal transitions are enforced atomically by the ledger owner.
- A remote timeout is `unknown`; status is resolved by stable operation ID/provider correlation before retry or compensation.
- Tenant scope is derived from authenticated identity and enforced in every query, event, job, cache, export, backup, and support operation.
- Ledger is authoritative. Invoices/read models/search/cache/embeddings are derived with source revision, freshness, rebuild, and divergence checks.

## 6. System context diagram

```text
[Tenant user/admin] --authenticated API--> [Billing modular monolith]
      |                                      |        |
[Support/finance operator] --audited-------> |        +--> [Relational ledger DB]
                                             +---------> [Outbox -> provider/reconciliation worker]
                                             +---------> [Read models/reporting/search]
                                             +---------> [Audit/observability]

[External payment/bank/tax provider] <---authenticated, idempotent--- [worker]
```

The provider and any event broker are dependencies, not sources of authority for internal ledger state. Each boundary has an owner, identity, contract, deadline, retry/replay semantics, and incident path.

## 7. Container/runtime architecture

The billing application is one deployable with private modules for tenant/authz, billing commands, ledger/posting, provider adapters, reconciliation, invoice/read models, and audit. A relational transaction owns the critical monetary aggregate. A transactional outbox publishes immutable domain facts after commit. A bounded relay/worker handles provider calls, notifications, and projections with leases, per-tenant fairness, idempotency, quarantine/DLQ, replay, cancellation, and operator repair.

The outbox/broker is at-least-once; consumers deduplicate. A separate service is justified only if measured independent deployment, scale, failure, compliance, or ownership benefit outweighs its network and consistency burden. Kubernetes, if selected, is a deployment substrate with bounded capacity and runbooks, not a reliability mechanism by itself.

## 8. Data architecture

Use a relational authority selected for constraints, transactions, indexed tenant-scoped queries, backup/restore maturity, and operator capability. Tables or equivalent records include tenant, billing account, operation, ledger transaction/entries, settlement/reconciliation record, audit event, idempotency record, and outbox. Use append-focused immutable facts and controlled compensating corrections.

Indexes are designed from access patterns and measured plans. Tenant context must be present in keys/filters; row-level or schema isolation may add defense in depth but does not replace service-side authorization. Reports and search carry source transaction IDs/revisions, lag SLOs, rebuild paths, deletion propagation, and reconciliation checks. Retention, encryption, key recovery, legal hold, residency, export, deletion, and backup-expiry semantics are documented per data class.

## 9. API and event contracts

Commands such as `POST /billing-operations`, `POST /payments/{id}:capture`, `POST /ledger/{id}:adjust`, and `GET /accounts/{id}` define actor/tenant/resource/action authorization, exact amounts/currency, validation, idempotency, consistency, deadlines, errors, retryability, pagination, quotas, versioning, audit, and redaction. A long-running provider operation returns an operation resource with `accepted`, `pending`, `completed`, `failed`, `canceled`, or `unknown` state.

Events such as `LedgerPosted`, `PaymentPending`, `PaymentSettled`, `InvoiceIssued`, and `ReconciliationMismatch` include event ID, tenant, aggregate ID, sequence/version, causation/correlation, schema version, timestamps, semantic meaning, sensitive fields, retention, and replay behavior. Ordering is per account/operation where required; no global ordering promise is assumed. Producer/consumer compatibility is checked in CI.

## 10. Critical flows

### Post and capture

Authenticate and authorize tenant/resource/action → validate exact amount and policy → atomically create idempotency record, ledger operation state, audit reference, and outbox → commit → worker calls provider with same operation identity and deadline → provider response is validated → ledger settles or remains pending/unknown → reconciliation compares internal and provider records → emit derived facts.

### Timeout

On remote timeout, persist `unknown` and stop blind retries. Query provider status with the same operation ID under a bounded policy. If status remains unresolved, quarantine for finance-operations review; do not create a second charge. Any compensation is an explicit business action with audit.

### Restore

Restore isolated authoritative data and keys → verify schema/version, checksums, balance invariants, and tenant authorization → rebuild projections/outbox-derived state → reconcile provider/settlement records → reopen writes after owner sign-off. Replication alone does not prove restore.

## 11. Performance and scaling

Build a per-journey p50/p95/p99 budget across auth, application, DB lock/transaction, provider, queue, and response. Do not put slow settlement or tax enrichment on the ledger critical path unless its semantics require it. Use bounded pools, admission and tenant quotas, backpressure, deadline rejection, and read-only/manual modes when correctness cannot be guaranteed.

Optimize query plans, transaction contention, batching/compression, projections, and workload isolation before adding services. Partition by tenant/account only after skew and cross-partition transaction behavior are measured. Include provider quotas, retry amplification, backup/restore load, observability, and cross-region egress in capacity and cost.

## 12. Reliability and disaster recovery

| Failure | User/degraded behavior | Control and proof |
|---|---|---|
| Provider slow/outage | accept durable pending operation only when semantics permit; otherwise fail closed/manual | deadline, bounded retry, circuit/bulkhead, status/reconciliation drill |
| DB/ledger unavailable | reject monetary writes or read-only; never accept unenforced state | failover/restore and invariant proof |
| Relay/broker outage | ledger remains authoritative; bounded outbox lag, visible pending state | at-least-once replay, dedupe, lag/drain tests |
| Corruption/operator error | quarantine, stop affected writes, restore PITR, reconcile | checksums, double-entry checks, restore drill |
| Bad schema/deploy | canary stop; compatible rollback or forward repair | expand/contract and version-skew rehearsal |
| Credential/key failure | disable affected provider path; rotate/revoke and manual route | key recovery/rotation and incident drill |

Define RTO/RPO per ledger, operation state, reports, and audit class. Restore proof must include backup isolation, decryption, compatible application/schema, access policy, traffic resumption, and provider reconciliation.

## 13. Security, privacy, and compliance

Use distinct human, workload, provider, tenant, and automation identities; short-lived credentials; TLS; managed KMS/secrets; rotation/revocation; least privilege; and audited break-glass separation of duties. Enforce object/function/property/workflow authorization at the service and data boundary, including support and reconciliation tools. Tenant scope cannot be supplied by an untrusted request field.

Threat-model credential compromise, replay, duplicate capture/refund, provider impersonation, tenant escape through reports/events/caches/backups, injection, abuse, cost exhaustion, insider/support misuse, and recovery-system compromise. Minimize/tokenize regulated data, redact logs/traces, define retention/deletion/residency/legal hold, and involve legal/compliance/security specialists. Do not claim regulatory compliance from architecture alone.

## 14. Observability and operations

Journey signals include one-and-only-one semantic operation, ledger-balance violations, provider/internal mismatches, pending/unknown age, reconciliation lag, p99 latency, retry budget, tenant quota, queue oldest age, restore age, and cost per billed operation. Traces correlate actor/tenant pseudonym, operation/event IDs, policy/version, provider request ID, outcome, and reconciliation status. Never log secrets or full payment data.

Each alert has an owner, severity, runbook, expected action, and test. Runbooks cover hold/read-only mode, provider outage, duplicate/unknown outcome, mismatch quarantine, key revocation, restore, reconciliation, customer communication, and post-recovery validation.

## 15. Delivery and migration

Use signed/pinned artifacts, dependency/SBOM scanning, configuration validation, progressive canary by tenant/cell, and correctness/security/error-budget abort criteria. Use expand/contract schema and event evolution with tolerant readers, throttled backfill, counts/hashes/balance reconciliation, cutover, and cleanup only after the compatibility window. Rollback cannot erase an external charge; use forward repair/reconciliation.

If the platform later moves to Kubernetes or service decomposition, shadow or dual-read safely without duplicate side effects, define ownership during each transition state, and retain an exit path. No change is “safe” merely because the orchestrator can reschedule it.

## 16. Cost and sustainability

Model database/IOPS, backups, broker/events, provider calls, compute, egress, observability, reconciliation, licenses, compliance, on-call, incident, and migration costs. Track cost per successful billing operation and per tenant, with low/base/high workload and retention scenarios. A modular monolith and one ledger reduce network hops, fleet count, coordination, and operational burden; outbox/worker cost is justified by durable asynchronous integration.

Kubernetes and microservices may reduce a measured deployment or isolation bottleneck but add cluster, service, telemetry, security, upgrade, and staffing costs. Budget/anomaly alerts, quotas, retention/archive, right-sizing, and deletion prevent cost growth from becoming a hidden control failure.

## 17. Evidence map and research discipline

| Claim ID | Supplied material and source class | Directly supported | Limitations/counter-evidence | Conditional architecture implication | Confidence |
|---|---|---|---|---|---|
| E1 | “A recent paper claims event-driven microservices reduce incidents”; paper citation/method absent (**claimed paper**) | At most, the unnamed source reports a relationship or conclusion | No title/authors/workload/study design, causal proof, counter-evidence, or local fit; incident rates are confounded by teams and practices | Consider event-driven boundaries only if the local requirement is temporal decoupling/fan-out/replay and a representative pilot measures correctness, recovery, and incidents | Low/contested |
| E2 | “A vendor case study claims Kubernetes improves reliability” (**vendor case study**) | The vendor reports an outcome in its customer/context | Selection/marketing bias; no topology, SLO, configuration, operator skill, or failure evidence for this system; scheduler availability does not prove ledger recovery | Treat Kubernetes as an optional deployment mechanism; require local SLO, overload, failover, restore, and cost evidence | Low for this decision |
| E3 | “One outage report says a modular monolith caused downtime” (**incident report**) | The report may describe an outage involving a modular monolith | Trigger, enabling conditions, counterfactual microservice outcome, and transferability are unknown; one incident cannot establish universal causation | Mine the report for specific shared dependency/blast-radius lessons; compare isolation options with a local failure experiment | Low/conditional |

Contradiction analysis: E1/E2 favor distributed/platform mechanisms, while E3 is presented as evidence against a monolith. They are not comparable propositions until “reduced incidents,” “improved reliability,” and “caused downtime” are defined with workload, organization, failure model, and measurement. The materials support only conditional hypotheses, not a universal winner.

## 18. Complexity Ledger

### Modular monolith + relational ledger

- **Requirement/capability:** B1/B2/B5; one atomic authority and simpler tenant/recovery boundary.
- **Introduced burden:** module rules, one deployable blast radius, DB capacity/lock contention, careful migration, and module ownership.
- **Failure/security/performance:** process failure affects more modules; compensate with bulkheads/read-only modes, but tenant/auth checks remain per data boundary. Scale stateless API and DB before partitioning.
- **Operations/cost/knowledge:** lower fleet and coordination cost, but strong database and module discipline; one team can own it.
- **Reversibility/lifetime:** reversible toward extracted modules if contracts/events are kept; review after measured bottleneck or independent ownership need.

### Transactional outbox + bounded worker

- **Requirement/capability:** B4/B6; avoids unsafe DB/broker dual writes and supports replay.
- **Burden:** outbox state, relay leases, broker schema, duplicate handling, lag/DLQ, replay, credentials, and worker recovery.
- **Validation/lifetime:** measure lag/backlog, crash/replay, poison messages, and reconciliation; remove only when no asynchronous integration remains.

### Independently deployed services/event platform

- **Requirement/capability:** only justified by measured independent deployment/scale/failure/compliance or temporal fan-out.
- **Burden:** network timeouts, distributed state, schema/version skew, tracing, ownership, on-call, reconciliation, and cross-tenant enforcement surfaces.
- **Reversibility/lifetime:** data/contract spread makes reversal expensive; require an accountable service owner and extraction trigger before adoption.

### Kubernetes

- **Requirement/capability:** possibly repeatable deployment, placement, and fleet management.
- **Burden:** cluster/control-plane upgrades, node/network/storage failure modes, policy/IAM, observability, capacity, security, and specialized knowledge; it does not supply ledger semantics or restore evidence.
- **Validation/lifetime:** compare with existing deployment against SLO, failover, recovery, cost, and operator toil; record exit path.

No synthetic complexity score is assigned.

## 19. Alternatives and ADR

| Option | When it wins | Main consequence |
|---|---|---|
| Modular monolith + relational ledger | Shared monetary invariants, small/unknown scale, one accountable team | Larger process blast radius; requires module discipline and DB capacity plan |
| Independently deployed billing services/events | Proven independent owners/releases, distinct scale/failure/compliance needs, or high fan-out | Distributed consistency/recovery and operational cost; each boundary needs tenant/auth/audit proof |
| Serverless functions | Irregular stateless side work with managed ops and bounded execution | Cold starts, state/connection limits, observability and lock-in; unsuitable as implicit ledger authority |

**ADR outcome:** select the modular-ledger baseline conditionally. Reversal trigger: a measured requirement that it cannot meet after local optimization/isolation, or a staffed independent boundary with validated benefit. Review monthly during the first release and at each trigger; owner is the billing architecture lead with SRE, security, finance-control, and compliance sign-off.

## 20. Risks, validation, and change slices

### Ranked risks/open questions

1. Jurisdiction/regulatory obligations, residency, retention, and audit scope are unknown — legal/compliance owner.
2. Provider/bank semantics, settlement files, quotas, and unknown-outcome behavior are unknown — payments owner.
3. Workload/tenant skew and RTO/RPO are unknown — product/SRE/data owners.
4. The source identity and methods for all three supplied claims are absent — decision owner; obtain citations or mark them unusable.
5. Team ownership and deployment capability are unknown — engineering leadership.

### Smallest validation slice

Implement a sandbox billing operation in one authoritative transaction boundary with exact money, tenant authz, stable idempotency, provider timeout/status lookup, outbox, reconciliation, and a bounded worker. Run duplicate/concurrency/timeout/reorder, tenant-isolation, load, restore, migration, key-rotation, and audit-redaction tests. Compare the modular baseline against one narrowly scoped service split only if a measured hypothesis justifies it.

### Change slices

1. Freeze requirements, jurisdictions, data classes, invariants, workload ranges, owners, and decision horizon.
2. Build ledger/state/idempotency and authorization controls with property/integration tests.
3. Add provider adapter, outbox, reconciliation, quarantine, and operator repair.
4. Add observability, restore/DR, security/compliance evidence, and progressive delivery.
5. Reassess service/Kubernetes extraction only against measured bottleneck, ownership, failure, or compliance evidence.

The supplied sources inform questions but do not prove outcomes. The architecture recommendation remains conditional until local measurements, restore/reconciliation drills, security evidence, and specialist review are complete.
