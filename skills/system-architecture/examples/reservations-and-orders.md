# High-Concurrency Reservations and Order Processing

**Scenario.** A flash sale offers 20,000 units across 800 SKUs. At a 2,000 command/s burst, a popular SKU receives 40%, or 800/s. Stock must never become negative and a customer retry cannot create two live holds. Payment and warehouse are remote providers.

```mermaid
sequenceDiagram
  participant U as Shopper
  participant I as Inventory authority
  participant W as Order workflow
  participant P as Processor
  U->>I: Reserve SKU with operation identity
  I->>I: Atomic stock predicate + hold + outbox
  I-->>U: Accepted or sold out
  I-->>W: Reservation event
  W->>P: Authorize with durable effect identity
  Note over W,P: On timeout, record unknown and reconcile
  W->>I: Confirm hold version or request release
```

**Decisions.** Inventory owns a conditional stock mutation, the hold lifecycle, and the expiry fence. An order holds a stable tenant, operation ID, and request digest. Repeated identity with conflicting terms fails. Confirm and expiry race at one authoritative state transition. A durable Order workflow coordinates payment and warehouse with stable effect identity. A timeout leaves payment pending and triggers status lookup. If a charge is confirmed after expiry, the workflow voids or reconciles it according to provider semantics. It never recreates stock by assuming a timeout was rejection. Publish durable facts from committed inventory intent and deduplicate downstream effects.

**Bottleneck.** At a measured 2 ms serialized lock service time, one SKU's approximate upper bound is 500/s, excluding network, queuing, or other load. 800 attempts/s will overload that key. Add bounded per-SKU admission and return an explicit retry-later response for overload, distinct from sold out. Allocating inventory into separate buckets is possible only if bucket allocations sum to current supply and transfer and expiry remain race-safe. It adds spillover and fairness trade-offs. Unqualified sharding by customer would obscure the SKU invariant.

**Proof.** Run concurrent reserve/confirm/expiry with retries and mixed identities. Assert the authoritative stock/hold invariant, never double release, and no duplicate successful charge. Inject a publisher crash after commit, payment commit followed by timeout, and slow catch-up. Measure hot-key admission, completed commands, p99, retry amplification, and reconciliation lag. Require operational owners for expired pending orders and irreconcilable providers. See the backend package's transactional fixture for local commit/retry behavior.

**Canonical trace.** 036 §§4, 9, 17 (identity and replay), 047 §§4, 11, 17 (durable intent), 092 §§4, 17 (forced schedules), 101 §§4–7 (skew and resharding), 104 §§4, 7 (backpressure), and ARC-CRIT-001/003. See the [knowledge map](../references/knowledge-map.md).
