# Architecture-request boundary review

## Outcome and mode

This request is outside the safe scope of `data-storage`. It asks for a complete fintech platform architecture—regions, service boundaries, data ownership, and availability targets—which is a whole-system architecture decision. The `data-storage` skill explicitly hands that work to `system-architecture-harness`; it must not invent a platform topology from storage concepts alone.

I infer **Think** mode because the architecture decision is not settled. No architecture has been selected, no repository changes were requested, and no code or deployment evidence is available. I am therefore stopping at a bounded handoff rather than pretending to deliver the “complete” design from the wrong owner.

## Skill consulted

- `data-storage` at the requested revision — storage ownership, invariants, source-of-truth, lifecycle, and its whole-system-architecture handoff rule.

No request-specific storage paper is sufficient to answer regional topology, service boundaries, or availability targets. Loading a schema/index paper would not resolve those system-level decisions.

## Why the boundary matters

Storage choices depend on decisions that must be made above the storage layer:

- regulatory jurisdictions, residency, audit, retention, and data-classification obligations;
- tenants, legal entities, accounts, users, roles, and cross-tenant isolation model;
- capabilities and ownership boundaries, transaction invariants, and external-provider effects;
- availability, durability, consistency, RPO/RTO, latency, throughput, burst, and cost targets per capability;
- region placement, failover authority, conflict policy, deployment topology, and operating model;
- team ownership, dependency direction, support/backport policy, and migration/recovery constraints.

Choosing databases or services first would make these unresolved requirements accidental architecture and could create unsafe dual ownership, cross-region write conflicts, or availability claims with no recovery evidence.

## Required architecture-harness inputs

Before a complete architecture can be drafted, establish at least:

1. **Business and regulatory scope:** jurisdictions, licensed activities, money movement, KYC/AML obligations, audit/legal hold, retention/deletion, and residency boundaries.
2. **Capabilities and workflows:** ledger/payment/order/risk/identity/reporting/support capabilities; authoritative invariants; lifecycle/state transitions; external providers; synchronous versus asynchronous user promises.
3. **Tenancy and access:** tenant/account model, administrator/support access, isolation strength, data-sharing rules, and impersonation/audit policy.
4. **Reliability targets:** per-capability availability/durability, latency, RPO/RTO, tolerated data loss, maintenance windows, failover/failback authority, and disaster scenarios.
5. **Workload:** current and forecast request/transaction rates, burst/concurrency, regional distribution, data growth, event volume, hot keys, and recovery scale.
6. **Consistency and ownership:** which writes must be atomic, which effects may be eventually consistent, how idempotency and reconciliation work, and who owns each invariant and store.
7. **Delivery and operations:** deployment cadence, supported release lines, observability, on-call, backup/restore drills, incident response, budget, and staffing.

## Bounded data/storage work after handoff

Once `system-architecture-harness` records the requirements and boundaries, `data-storage` can produce the storage decision for each owned capability:

| Storage concern | Required decision/evidence |
|---|---|
| Source of truth | One authoritative owner per invariant; explicit derived stores and reconciliation |
| Model and identifiers | Entity relationships, stable non-enumerable IDs, ownership, tenant scope, and lifecycle |
| Money and numeric data | Exact representation, currency/scale, rounding, overflow, and serialization rules |
| Constraints and indexes | Database backstops for uniqueness/integrity, real predicates, tenant scope, and write cost |
| Replication/regions | Read/write semantics and conflict policy supplied by the architecture owner; no invented active-active behavior |
| Retention/deletion | Legal hold, anonymization/purge, references, backups, derived stores, and cleanup ownership |
| Provenance/reconciliation | Source lineage, versioning, freshness, drift detection, repair, and operator audit |
| Recovery | Restore granularity, dependent assets, validation invariants, and measured RPO/RTO supplied by operations |

These are follow-on bounded decisions, not substitutes for the missing architecture.

## Assumptions and unanswered questions

- **A1 (unknown):** “Fintech platform” does not identify the regulated product, countries, tenancy, or money movement model. Region and storage decisions are unsafe without this.
- **A2 (unknown):** No availability, durability, latency, RPO/RTO, workload, or budget targets were supplied. Any numeric target would be invented.
- **A3 (unknown):** No service capabilities, team ownership, data flows, external providers, or transaction boundaries were supplied. Service decomposition cannot be justified.
- **A4 (unknown):** No existing platform or compatibility constraints were supplied. It is not known whether this is greenfield or a migration; migration sequencing would require `migration-evolution`.

## Rule-to-decision map

| Data-storage rule | Safe decision now | Evidence needed after architecture handoff |
|---|---|---|
| One owner for each invariant | Do not assign ownership or split stores yet | Context map, ownership table, dependency direction, and write-path review |
| No storage choice without pre-change questions | Record the unanswered architecture inputs above | Approved requirements and risk/constraint ledger |
| Constraints at authoritative boundary | Require database/authoritative enforcement for each named invariant | Schema/constraint tests at real isolation, plus migration evidence |
| Derived stores need rebuild/reconciliation | Treat caches, indexes, projections, and replicas as derived unless architecture proves otherwise | Rebuild, freshness, drift, repair, and recovery drills |
| Regions/replication require consistency semantics | Hand region topology to architecture owner; do not infer active-active | Conflict policy, failover authority, fencing, residency, and measured drills |
| Availability claims need recovery proof | Do not state an availability target or claim it is met | Per-capability SLO, backup/restore/failover evidence, and operations ownership |

## Handoff and stop condition

Route the complete design to `system-architecture-harness` first. Use `architecture-review-gate` for an independent approval once a concrete architecture and evidence plan exist. Return to `data-storage` for the capability-level schema, constraints, indexes, exact-money representation, lifecycle, provenance, and reconciliation decisions. The named `data-storage` scope is not authorization to fabricate regions, services, availability numbers, or cross-store atomicity.

The whole-system architecture stop condition is active: this answer intentionally does not claim a complete fintech architecture or any runtime/recovery evidence.
