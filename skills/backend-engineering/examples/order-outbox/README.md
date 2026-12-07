# Concurrent order acceptance with an outbox and inbox

The order service accepts an order only if the owning database can reserve inventory and durably store the order and publication intent. The projected count may lag. The example injects ambiguous client and delivery outcomes and tests the resulting persisted state.

Run from this directory with Python 3.10 or later and its standard-library SQLite module:

```text
python -B -m unittest -v
```

## Contracts and assumptions

| Boundary | Contract |
|---|---|
| Request | The adapter has authenticated the caller, derived tenant membership and authorized order creation. This example starts behind that boundary. The identity is tenant, caller, and retry key for the create-order operation. Exact validated SKU and quantity form its request fingerprint. An equal replay returns the previous accepted order or terminal decline. A different input returns a conflict. |
| Order acceptance | A conditional quantity decrement and a nonnegative database constraint prevent overselling. The order, its result identity, and outbox intent share a commit. A full outbox rejects new requests before any stock change or terminal result. Existing results remain discoverable. |
| Publication | One active relay persists an attempt before sending to a separate database that models a broker. The relay can lose the result after broker acceptance. A later publication of the same event uses the same event identity. The relay marks “published” after acknowledgment and quarantines exhausted intent for operator review. |
| Projection | The event ID is unique in the inbox for this consumer. The inbox insert and projection update share a transaction in the third database. The independent broker acknowledgment follows that commit. |
| Bounds | The harness permits four unresolved obligations, including quarantine, and three publication attempts per event. Each invocation works on at most one delivery. SQLite write contention has a finite busy timeout. These are experiment settings. |

Separate database files make the boundary visible without external services. This choice demonstrates local transaction semantics and duplicate delivery. It assumes a single active relay. The relay interface lets a test inject a successful external commit followed by a lost reply.

The [implementation](order_outbox.py) contains the three schemas and transactional operations. The [tests](test_order_outbox.py) use disposable database files and inspect committed state independently of operation return values.

## Failure evidence

| Test | Checks |
|---|---|
| Two buyers for one remaining unit | The contenders start behind a barrier. One order succeeds, remaining inventory is zero, and only one intent exists. |
| One key sent twice and across caller or tenant scopes | The logical duplicate converges on one result, changed request input conflicts, and a correctly scoped independent operation does not replay another caller’s result. |
| Decline followed by new inventory | The original key replays the durable decline. A new operation identity can reserve replenished inventory. |
| Exception before commit | No order, intent, or stored terminal result commits. Retrying can reserve the stock. |
| Client reply lost after commit | Replaying the original key recovers the stored order ID; one order, one intent and one inventory decrement remain. The test wraps the local API, not an HTTP/network stack. |
| Broker acceptance without a reply, then consumer failure before acknowledgment | Two deliveries have the same event identity. Redelivery converges on one inbox entry and the correct durable count. |
| Publisher exhausts its attempt budget | Intent stays inspectable in quarantine and the relay no longer publishes it automatically. |
| Saturated outbox | New work is rejected without stock mutation. An older acceptance can still be discovered through the original key. |

A real deployment also needs deadline and retry scheduling, tenant-fair admission, an age and retry budget, and explicit retention for publication and deduplication data. Configure lease renewal or fenced ownership before adding another relay. For external consumer effects, prove provider-side idempotency or reconcile by durable effect identity before resending. Test real broker durability, provider semantics, alternative database engines, and recovery under sustained load. This local harness has no network, retention worker, or performance target.

## Research trace

- [022 Database Constraints](../../references/papers/primitives/022-database-constraints.md#3-correctness-model-and-production-invariants), [023 Database Transactions](../../references/papers/primitives/023-database-transactions.md#3-correctness-model-and-production-invariants), and [024 Concurrency Anomalies](../../references/papers/primitives/024-concurrency-anomalies.md#16-testing-and-verification-requirements) support authoritative quantity checks, local atomicity, and a controlled concurrency test.
- [036 Idempotency](../../references/papers/primitives/036-idempotency.md#3-correctness-model-and-production-invariants) supports durable, scoped identity and terminal-result replay.
- [047 Transactional Outbox / Inbox](../../references/papers/systems/047-transactional-outbox-inbox.md#16-testing-and-verification-requirements) supports atomic intent, duplicate publication, and effect-before-ack testing. This demonstrates the local boundary required by ARC-CRIT-001.
- [055 Resilience](../../references/papers/cross-cutting/055-resilience.md#15-normative-requirements) and [104 Backpressure](../../references/papers/cross-cutting/104-backpressure.md#16-testing-and-verification-requirements) ground bounded admission and retry under ARC-CRIT-003.
