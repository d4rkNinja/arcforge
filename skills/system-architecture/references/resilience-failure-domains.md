# Resilience and Failure Domains

**Use for** dependency failure, critical paths, fault isolation, degradation, and recovery evidence.

## Identify the dependency that can stop a journey

Draw the runtime path from client to durable result. Identify synchronous requirements, async effects, identity, discovery, shared pools, storage, observability, and control-plane dependencies. Distinguish optional work from required work. A recommendations call in series with payment becomes critical even if its result is advisory. Move it off the request's blocking path or set a shorter budget with independent resources. Cache fallback is acceptable only when the stale data is valid for the operation and authorized for the caller.

Set journey SLIs and windows. A goal such as 99.95% successful checkout requests over 30 days implies an error budget of 0.05% of defined eligible requests. The roughly 21.6 minutes equivalent assumes a time-based SLI or uniform traffic. Serial dependency multiplication assumes independence and may understate common-cause failures. Include shared DNS, keys, operators, backup accounts, cluster capacity, and deployment or configuration in the dependency graph.

## Contain failure and bound amplification

- Give critical and optional work separate pools or admission limits. Bound queues, memory, in-flight requests, and per-tenant usage. Check that failover traffic will fit remaining capacity under realistic slowdowns.
- Allocate the downstream deadline from the journey budget, including connection, queue, execution, and return. Retry only eligible operations with a bounded retry budget and jitter. Centralize retry ownership or calculate multiplication across layers. On state-changing timeouts, expose pending or uncertain status and reconcile the durable operation.
- Pick degradation per dependency and journey. Prefer skipping optional enrichment, rejecting expensive work early, or preserving safe read-only service. A required authorization or financial write must fail closed where the invariant would otherwise be violated. Circuit breakers reduce repeated load and need a bounded probe or recovery policy.
- Check whether replicas, bulkheads, or backups fail independently. Trace data corruption, misplaced credentials, regional failure, bad deploys, and operator mistakes separately. Keep liveness independent of remote services where a dependency outage would cause restart cascades. Use readiness for actual routing and test what happens when all peers report unready.

## Recover and prove it

Separate transport retry from durable correctness recovery. Specify who detects and contains the fault, expected degraded response, replay/reconciliation, dependencies required to restore, and the measurable RTO/RPO. Test backup recovery in isolation with keys, schemas, access rights, data integrity, and representative application operations. Time from the agreed failure point through the recovered journey. Verify acknowledged sentinels and measure loss. During rollback, data and external effects may remain; check for a compatible rollback or a forward repair.

Simulate slow dependency and saturation together. Check user-visible latency and success or pending states, resource and retry ceilings, no duplicate effect, and recovery or reconciliation lag. Test containment with shared infrastructure and stale health state. Capture actual loss and recovery time and name the operator who owns residual risks.

**Research.** Canonical 055, 093, 097, 104, 076–078, and 139 connect degradation, failure experiments, isolation, flow control, and restore evidence. See the [knowledge map](knowledge-map.md). [Google SRE on cascading failures](https://sre.google/sre-book/addressing-cascading-failures/) supplies retry and overload patterns. Validate case-specific budgets and mechanisms under the deployed workload.

## Availability calculations

For an illustrative serial path where every component is required and failures are independent, multiply component availabilities. Model shared failure domains, redundancy and fallback explicitly instead of multiplying blindly. For a time-based SLO, allowed downtime = period × (1 − target fraction); a request-success SLO instead counts eligible requests. Document the workload and path, uncertainty and failure assumptions.
