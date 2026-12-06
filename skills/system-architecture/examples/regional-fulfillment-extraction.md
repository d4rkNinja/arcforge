# Regional Fulfillment Extraction

**Scenario.** Fulfillment is being extracted from Checkout. Two regions must serve status reads. A shipment partition has exactly one write owner. The old store cannot encode split shipments. Missing shipments are unacceptable for writes acknowledged under the target synchronous durability contract. An outage may temporarily suspend writes.

```mermaid
flowchart LR
  A[Clients and old checkout] --> F[Fulfillment facade]
  F --> L[Current region writer]
  L --> S[(Quorum state and epoch)]
  S --> V[Regional read model]
  F -. fenced promotion .-> N[Next region writer]
  N --> S
```

**ADR.** Keep shipment partitions under one regional authority at any instant. A datastore quorum commits the ownership epoch and must reject a stale writer at commit. Preserve authorization and idempotent identity across the facade. Async read models have version and freshness contracts. If a quorum cannot preserve current authority and the defined acknowledgment contract, reject writes while serving eligible stale reads with their age. DNS reroutes clients after authority changes. It does not revoke the old writer. A shared-write policy would require explicit semantic conflict resolution, including whether two regional owners may dispatch the same shipment.

**Transition.**

1. Introduce a facade routing all mutations through the old owner. Record known old writers and disable bypass writes. Snapshot and consume ordered changes from durable intent or CDC. Shadow the new owner with external effects suppressed.
2. Require zero unexplained version/business-state differences at cutover, drained or rejected in-flight writes, and an agreed backlog limit that fits the recovery objective. Fence the old owner, close the replication checkpoint, and assign the epoch to the new owner exactly once. Delayed commands must carry stable idempotency identity.
3. Until behavior is representable in the old schema, a reversal may re-fence and switch only after parity and version compatibility checks. The first accepted split shipment closes that reversible window. Afterward use compatible forward repair and reconcile durable external effects. Retire the old readers and fallback after the supported consumer and replay windows.

**Proof.** Partition DNS and network paths independently. Let the old writer attempt a stale queued command while the new writer commits. Require commit rejection and a single authoritative dispatch effect. Measure time to a completed shipment journey and verify acknowledged sentinel versions before and after failover and failback. Test restore from backup independently of replication. The [fencing model](regional-fencing.test.mjs) demonstrates the specific stale-writer invariant with an in-memory store. It does not simulate consensus, disks, replicas, clocks, or provider side effects.

**Canonical trace.** 102 and 103 §§3–4, 7, and 17 (consensus and fencing), 124 §§4, 7 (reconciliation), 132 and 136 (regional promotion and legacy integration), ARC-CRIT-006/007. See the [knowledge map](../references/knowledge-map.md).
