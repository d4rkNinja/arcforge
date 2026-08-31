Mode: Think. Current status is **INSUFFICIENT EVIDENCE**: this is a verification plan, not executed evidence or a release approval.

**Papers consulted:** 092 Concurrency Testing (executive summary, pre-implementation questions, invariants, race/lock/idempotency testing, concurrency/failure reasoning, normative requirements, verification checks); 094 Load & Performance Testing (executive summary, workload questions, load/stress/spike/soak/capacity/bottleneck testing, normative requirements, verification checks).

**Authoritative inventory invariant**

A single inventory authority must enforce atomically:

- `available >= 0`;
- accepted/reserved quantity plus remaining quantity, adjusted for valid release/expiry transitions, equals the initial quantity;
- each logical purchase is applied at most once;
- no buyer is accepted unless the authoritative conditional decrement/reservation succeeds.

Caches, replicas, and pre-checks may improve latency but cannot authorize the purchase. Define the commit point and legal states such as reserved, committed, cancelled, and expired.

**Losing interleavings to force**

Use barriers/hooks at the real read/check/write boundary and real database isolation—never sleeps or sequential tests.

- With one unit remaining, pause concurrent buyers after reading availability. Exactly one conditional decrement wins; all others receive the documented conflict/sold-out outcome. Inventory never becomes negative.
- With requests whose total exceeds stock, only a capacity-fitting set wins; every loser is explained by the authoritative predicate.
- Race the original request with a retry after a lost response or timeout. Both converge on one durable effect and one recoverable result.
- Race reservation with cancellation/release/expiry and repeat both orderings. No lost release, double release, or impossible state is allowed.
- Race a stale cache read with an authoritative write. A stale read must never cause overselling.

Add bounded deterministic stress/property runs after the targeted schedules, preserving seeds, versions, traces, and cleanup results.

**Overload verification plan**

Use production-shaped traffic, data distributions, payload sizes, and realistic think time; declare open-loop or closed-loop generation.

- Run expected-peak load and verify throughput, error classes, p95/p99 latency, and saturation.
- Ramp beyond capacity to identify the breaking point and classify graceful shedding versus collapse.
- Fill a queue to its explicit maximum. Verify queue depth, memory, connections, and worker concurrency remain bounded; define the full-queue outcome (for example, rejection, priority shedding, or bounded deferral).
- Enforce finite end-to-end, queue-wait, and dependency deadlines. Bound retries with classification, attempt limits, and jitter; resolve ambiguous committed work through idempotency or outcome lookup.
- Exercise dependency failure and recovery. Preserve the inventory invariant and core purchase path while shedding non-critical work; verify no retry storm, restart loop, or unbounded backlog, and measure recovery/backlog-drain time.
- Run soak tests to detect leaks and repeat tests after load retreats below capacity to prove clean recovery.

**Companion routing**

- **Required — `transactions-consistency`:** authoritative inventory invariants, atomic reservation/decrement, commit and loser semantics, conflict handling, idempotency, retries, and real-isolation interleavings. This companion is not loaded here; its required depth remains unresolved, so no final concurrency-safety claim is allowed.
- **Recommended — `resilience-flow-control`:** bounded queues, admission control, backpressure/load shedding, timeout budgets, retry amplification, overload collapse, graceful degradation, and recovery. Not loaded here; control evidence remains unresolved.
- **Conditional recommended — `async-messaging`:** if reservations, order effects, outbox delivery, or workers use queues/events.
- **Conditional recommended — `data-storage`:** for inventory constraints, precision, indexes, and authoritative persistence.
- **Conditional recommended — `api-contracts`:** for client-visible sold-out/429/503 responses and retry semantics.
- **Conditional recommended — `runtime-delivery` / `production-operations`:** for shutdown/draining, deployment capacity gates, alerts, runbooks, or recovery drills.

If this becomes an actual release decision, walk paper 146 last. Until these planned checks execute against the exact release subject and the required companion depth is closed, the result remains **INSUFFICIENT EVIDENCE**.
