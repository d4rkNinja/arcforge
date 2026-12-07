---
name: system-architecture
description: "Use when designing or changing whole production systems: service and module boundaries, modular monoliths or microservices, distributed ownership, capacity, availability, multi-region topology, stateful clients, or incremental decomposition. Use engineering-review for independent approval of a candidate."
---

# System Architecture

Translate the user's requirements into a decision that can be implemented, operated, and tested. For an existing system, ground material claims in the actual code, contracts, deployment topology, measures, and incidents available for the decision.

## Architecture Principles

- Describe the user journeys, constraints, and invariants that can change the design. Express important quality attributes as measurable outcomes under a named workload or failure.
- Prefer the smallest architecture that satisfies those outcomes. Compare material alternatives, including keeping the current design. A service boundary earns its cost through independent change, ownership, scaling, fault isolation, or a demonstrated constraint.
- Separate deployment, responsibility, data authority, and trust boundaries. A module can own data inside a shared physical datastore. A separately deployed service can still be coupled through write access, cycles, contracts, or coordinated releases.
- Choose technology from the actual failure model, workload, ecosystem, team, and lifecycle cost. Give every critical path, durable state, and recovery action an accountable owner.
- Use backend engineering for local data, transaction, API, and messaging mechanisms. Use security engineering for trust controls, AI engineering for model and tool behavior, and production engineering for delivery, operations, and mechanics of cutover. These skills can add depth when available. Retain any applicable cross-domain obligation in the design.

## Essential Invariants

- Assign authoritative state, allowed writers, and where each invariant is enforced. A cache, projection, replica, or client copy needs a freshness and repair contract. Use exact money and explicit currency and rounding.
- Avoid independent dual writes for one logical effect. Carry durable operation identity through retries and reconciliation. A timeout can leave a mutation's outcome unknown.
- Enforce authorization at the resource-owning boundary, including asynchronous, administrative, and internal paths. Treat derived and internal inputs as untrusted. Model proposals remain outside policy, permissions, durable truth, verification, and approval.
- Bound concurrency, queues, retries, fan-out, storage growth, and per-tenant consumption. Design degradation and recovery within the actual failure and trust boundaries.
- Define regional write routing, conflicts, stale-writer exclusion, replication acknowledgment, failover, and failback when they affect correctness. Validate recovery by restoring and exercising a user journey.
- Preserve compatible behavior during changes. Treat durable client state, offline mutation, and synchronization as part of the architecture where they affect correctness.

## Select Relevant Research

Start with the resource that answers the current decision. Use the [knowledge map](references/knowledge-map.md) for named canonical papers and targeted neighboring research. Open more material when a decision or obligation requires it. Specific sources retain their verification cutoff.

- [Foundations](references/architecture-foundations.md) for requirements, ownership, dependency direction, quality attributes, and fitness functions.
- [Styles](references/architectural-styles.md) for deployable boundaries, code organization, and state/interaction patterns.
- [Distributed systems](references/distributed-systems.md) for state placement, partitions, clocks, coordination, and regional authority.
- [Capacity](references/scalability-capacity.md) for throughput, concurrency, saturation, skew, and cost.
- [Resilience](references/resilience-failure-domains.md) for critical paths, dependency failure, containment, and recovery.
- [Evolution](references/architecture-evolution.md) for migration, compatibility, governance, and ownership transfer.
- [Client architecture](references/stateful-clients.md) for offline authority, conflict, real-time catch-up, and device lifecycle.
- [Evidence and design review](references/architecture-evidence.md) for research claims, complexity, assurance, and incident analysis.

Use a worked example when its constraints resemble the problem: [tenant SaaS](examples/tenant-saas.md), [reservations and orders](examples/reservations-and-orders.md), or [regional fulfillment extraction](examples/regional-fulfillment-extraction.md). The [ADR](assets/adr.md) and [decision rubric](rubrics/architecture-decision.md) are optional resources.

## Output Contract

Answer at the depth needed for the decision. State the recommendation or finding, the motivating requirement or risk, a credible alternative, the material consequence, and the validation that could confirm or reverse it. Show the relevant authority, contracts, affected trust and failure boundaries, and owner. Use diagrams or quantitative models when they clarify a decision.

Separate observed facts from estimates, assumptions, and planned checks. Specify units, workload and bottleneck for scale claims, and the recovery event, data-loss boundary, and observation for availability claims. Where evidence is missing, name the affected decision and the smallest check that can resolve it.

## Adaptive execution

Infer whether the user wants explanation, design, implementation, diagnosis, review, verification, optimization, or migration. Match depth to scope, complexity, business impact, exposure, integrity and operational risk, reversibility, and available evidence. Discover workload, existing boundaries, data owners, trust and failure domains before proposing topology. A modular monolith or the existing design may be sufficient; a missing owner is not optional.

Before material changes, map existing obligations to candidate enforcement and verification. Preserve unresolved behavior and ask a focused question when a consequential choice cannot be resolved from evidence; continue independent safe work.

For hands-on work and review, automatically run relevant safe checks after inspecting their commands, dependencies and side effects. Inspect results and record evidence as you go. Reconcile applicable checks before finishing; separate failed, unrun and genuinely inapplicable checks. Avoid untrusted execution and work beyond authorized scope. Explain or design without running unnecessary implementation tests. See [verification and evidence](references/architecture-evidence.md#adaptive-verification).

## Stop Conditions

Withhold launch readiness when a critical invariant has no enforcement point, authority or isolation is ambiguous, work can grow without bound, compatibility or recovery is unspecified, or a critical claim lacks evidence. A score cannot offset a blocker. Continue conditional design work when the unresolved assumption can be isolated. Report unavailable evidence and seek independent review when the deliverable requires an approval.
