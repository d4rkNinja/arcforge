# Modular Monolith for a Multi-Tenant SaaS

**Scenario.** Four engineers ship Customers, Plans, and Reporting together. At peak there are 60 writes/s. The product requires account-plus-trial creation to be atomic and dashboard data to be within five minutes. Current requirements allow shared infrastructure. Targets and workload are illustrative.

```mermaid
flowchart LR
  U[Tenant user or authorized support] --> API[API and tenant context]
  API --> A[Onboarding and entitlement]
  API --> C[Customer records]
  API --> R[Reporting queries]
  A --> D[(Authoritative tenant schema)]
  C --> E[(Private CRM schema)]
  A --> O[Committed change feed]
  C --> O
  O --> R
```

**ADR.** Deploy one modular application and a separately throttled projection worker. Onboarding owns tenant account and trial entitlement in one transaction. CRM owns customer updates. Reporting owns a derived view whose entries carry tenant and source version. All schemas may share one database instance, with no cross-module writes. A human with tenant A membership can request a tenant B identifier, but the resource owner derives permission from authenticated membership and resource ownership. Jobs carry routing context and revalidate it where the result is delivered. Reports and export links stay tenant-scoped with explicit expiry.

**Workload and isolation.** If each write emits one 1 KiB fact, the peak payload rate is about 60 KiB/s before indexing, replication, and transport overhead. A ten-minute projection outage at peak leaves approximately 36,000 events. A measured worker throughput of 180/s at continued 60/s arrivals would drain in roughly five minutes. Validate the worker rate under coexistence, hot-tenant bursts, downtime, and retries separately. During projection impairment keep writes available and label report age. Apply per-tenant admission and dedicated worker resource bounds.

**Alternatives.** One unstructured deployment is simpler to start and risks implicit cross-schema coupling. Independent services isolate release and runtime only if data authority and deploy contracts actually separate. A service split between account and entitlement would impose cross-owner atomicity on a requirement currently satisfied locally.

**Evidence and reversal.** Check forbidden import/table grants and cross-tenant read, job, and export access. Add concurrency tests for duplicate onboarding. Measure request p99 during a saturated report worker, and compare replay output with authoritative rows under mixed app versions. Reconsider separating Reporting if an independent deployment or failure boundary has demonstrable value after worker isolation or if analytics resource limits persist with forecast headroom.

**Canonical trace.** 010 §4 and §10 (tenant isolation), 084 and 086 §§4, 14, 17 (module constraints and tests), 096 §7 (scale), 123 §§4, 7 (authority), and ARC-CRIT-005. See the [knowledge map](../references/knowledge-map.md).
