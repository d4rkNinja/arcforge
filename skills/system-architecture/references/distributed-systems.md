# Distributed Systems and State Ownership

**Use for** independently failing components, service discovery, coordination, authoritative writes, partitioning, replication, and multi-region operation.

## Failure and discovery

A local timeout establishes that the caller did not observe a result by its deadline. The remote operation may still be in progress or committed. Use durable operation identity, a status/reconciliation path, and explicit user-visible pending behavior for ambiguous mutations. Set deadlines across DNS, connection, TLS, acquisition, retries, work, and response. Discovery provides routing information, while workload identity and resource authorization establish trust and permission. Account for stale DNS, endpoint draining, long-lived connections, mismatched health probes, and a temporary loss of the control plane.

Assume messages can be delayed, reordered, duplicated, or lost across a failure boundary. Specify what needs global, per-entity, or causal order. Version effects at the owning resource. Use monotonic time for local elapsed deadlines. Wall-clock timestamps can be skewed or move backward. A lease constructed from a clock needs explicit clock assumptions and enforcement of a monotonic fencing token at the resource where stale effects are committed.

## Consistency and placement

Choose reads and writes separately. Linearizable reads support a current-authority invariant at a coordination cost. Session guarantees can preserve read-your-writes for one caller. A bounded-stale projection can serve reporting if the product tolerates lag and provides repair. Document which reads go to a leader, quorum, or replica and how lag and failover change behavior. During a partition a strongly consistent quorum design may reject a request that cannot reach a quorum. A topology allowing both sides to accept updates needs explicit conflict semantics that preserve the business invariant or explicitly weaken the product contract.

Choose a partition key from access paths, required atomicity, and skew. Specify which transactions stay inside a partition, how queries spanning partitions get bounded, and who owns routing and rebalancing. Partition-key cardinality alone says little about a hot SKU or a single large tenant. Replicate across independently failing domains, accounting for network and shared dependencies. Async replication trades acknowledged-write loss risk for latency. For synchronous replication define the commit quorum, durable acknowledgment, and where acknowledged data survives.

## Coordination and regional authority

Consensus orders values or operations under the chosen failure model. A majority protocol can preserve safety under partitions while losing liveness until a majority can communicate. For a three-voter group spread 2+1 across two regions, the two-voter region can continue alone and the one-voter region cannot. Place voters for the actual outage budget. A witness may help fencing without holding data and cannot by itself prove durability.

Compare single-region authority with regional reads, partitioned multi-region ownership, and shared-write conflict resolution. For the same invariant, identify the committer and require the target store to accept writes only from the current authority. DNS reroutes clients and may lag. A former writer can remain connected to storage. Enforce epoch or quorum at commit, cover in-flight and replayed effects, and make old writers fail closed. For ownership by partition, define how keys move, which changes are legal during transition, conflict reconciliation, and residency. Set RTO and RPO by journey and data class. Failback needs the same ownership proof as failover, plus reconciliation of the interval spent in degraded operation.

Prefer a local transaction for a single invariant. A cross-owner workflow can preserve authority through intent, idempotent effects, compensation, reconciliation, and audited manual repair. Cross-store atomicity requires an actual protocol with tested failure behavior. Use the backend skill's mechanisms when designing implementation details.

## Verification and provenance

Exercise stale discovery, split connectivity, leader loss, stale writer and clock jumps, lagging replicas, ambiguous acknowledgments, catch-up and resharding. Assert business outcomes and acceptance or refusal at the correct boundary. A protocol proof or model supports properties under explicit assumptions. Exercise the actual datastore, configuration, and recovery path separately.

Canonical 082–083 support routing and service identity. Canonical 098–103 and 132 support partial failure, consistency, sharding, quorum, fencing, and regional recovery. Canonical 123 covers source of truth. See the [knowledge map](knowledge-map.md). Foundational provenance includes [Lamport on logical clocks](https://lamport.azurewebsites.net/pubs/time-clocks.pdf) and [Ongaro and Ousterhout on Raft](https://raft.github.io/raft.pdf).
