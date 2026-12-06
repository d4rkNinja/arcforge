# Architectural Styles

Deployment topology, internal code organization, and interaction/state patterns answer different questions. Compose them when the requirements do. For example, a modular monolith can use hexagonal adapters for billing and CQRS projections for reporting while retaining one writer for invoices.

## Deployment boundaries

| Style | Good fit | Overhead and failure modes | Migration evidence |
| --- | --- | --- | --- |
| Traditional monolith | Small cohesive product with one team, simple workflows, and cheap whole-unit deployment | Shared release and blast radius, gradual coupling through shared internals | Start explicit modules when unrelated changes repeatedly interfere or ownership becomes unclear |
| Modular monolith | Distinct capabilities with frequent atomic operations, shared release cadence, and a small on-call team | One unit still shares resources and release; module grants, ports, and dependency checks enforce boundaries | Separate a capability when telemetry or delivery history demonstrates an independent scale, isolation, release, residency, or ownership need |
| Microservices | Stable capabilities with independently accountable teams and demonstrably different lifecycle or isolation needs | Partial failure, contract skew, retries, distributed state, and operational toil. Shared write schemas and cycles can create a distributed monolith | Extract a seam once its data and operation ownership is explicit; verify independent rollout, quota, recovery, and a simpler fallback |
| Service-oriented architecture | Coarse business capabilities integrate several products or administrative domains | Shared integration and governance can become a bottleneck, especially when a bus owns domain policy | Adopt contracts around independently governed business capabilities; simplify if choreography requires coordinated change for every journey |
| Serverless | Bursty work or bounded asynchronous tasks where managed scaling fits the workload | Quotas, cold paths, runtime limits, concurrency against downstream stores, and platform-specific retry behavior | Measure tail behavior, warm/cold cost, deadlines, and throttling. Long-running or steady workloads can favor a persistent worker |

## Internal code organization

| Pattern | Use when | Cost and check |
| --- | --- | --- |
| Layers | Policy, orchestration, interface, and persistence change at different rates | Indirection grows if every request crosses empty layers. Check allowed imports and absence of infrastructure types in core policy |
| Hexagonal architecture | Domain operations face multiple clients or external adapters and need isolated tests | Ports multiply when modeled around CRUD instead of domain contracts. Exercise production adapters against port semantics |
| Clean architecture | Policy must survive changes in frameworks and deployment adapters | extra DTOs, mapping, and build boundaries need a demonstrable policy seam. Verify dependency direction and versioned interface behavior |
| Vertical slices | Most changes follow a use case and one team owns each slice | Locality helps independent change, but copied authorization or invariants drift. Centralize genuinely shared policy and test cross-slice invariants |

## Interaction and state

- **Event-driven** isolates lifecycle and timing when consumers can tolerate lag. Require owner, event identity, ordering scope, compatibility, retention/replay bounds, missing-event detection, and repair. A hard synchronous correctness requirement does not become asynchronous merely by adding a broker. Use choreography for loosely independent effects and durable orchestration where there is one accountable workflow and explicit deadlines or compensation.
- **CQRS** separates change semantics from query shape or load. Begin with separate code paths and a shared authority if adequate. Separate projections need a freshness contract, visibility for stale/rejected state, and deterministic rebuild. Check read-your-writes needs before handing a lagging view to a user.
- **Event sourcing** makes the append-only event stream authoritative. Choose it when reconstruction and domain history justify upcasters, retention/privacy constraints, replay semantics, concurrency control, runtime cost, and operational recovery. An append-only audit log beside current authoritative state is often sufficient. Test rebuild and version compatibility from actual old events.

Treat deployment independence, invariant enforcement, recovery scope, total cost, and reversibility as distinct dimensions. Move to a different style when evidence shows a trade-off matters under the actual constraints. Use the [evolution reference](architecture-evolution.md) to make each transitional state safe.

**Research.** Canonical 084–089 support build/runtime boundary distinctions, transaction ownership, dependency checks, and migration. Canonical 046 covers event architecture and 123 distinguishes durable truth from derived views. See the [knowledge map](knowledge-map.md). Additional pattern provenance includes [Cockburn's Hexagonal Architecture](https://alistair.cockburn.us/hexagonal-architecture) and [Fowler's CQRS](https://martinfowler.com/bliki/CQRS.html). Pattern descriptions explain mechanisms and trade-offs. Local measurements determine suitability.
