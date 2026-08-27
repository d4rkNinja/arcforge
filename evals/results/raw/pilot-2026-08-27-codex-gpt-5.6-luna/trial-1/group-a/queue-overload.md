# Notification delivery architecture

## Decision summary

An unlimited queue and retry-until-success policy is a launch blocker. It converts a provider outage or poison message into unbounded storage, retry amplification, cost, and stale customer notifications. “Every message eventually succeeds” is also not a valid product promise: some messages are expired, revoked, malformed, refused, or no longer useful.

Use a finite, durable notification state machine with bounded queues, admission control, expiration, finite retry budgets, a dead-letter/quarantine path, controlled replay, and explicit degraded behavior. Define delivery as a measurable SLO and distinguish provider acceptance from final delivery.

## Scope and requirements

Actors are the product trigger, tenant/user preference system, notification service, channel workers, external providers, operators, and recipients. Before sizing, establish channel mix (email/SMS/push/in-app), average and burst arrivals, payload sizes, fan-out per trigger, provider quotas, priority classes, consent/quiet-hours rules, retention, and the user impact of delay or loss.

Use variables rather than pretending the prompt gives capacity:

```text
arrival rate λ = normal and peak notifications/s
service rate μ = measured successful work/s per worker/provider quota
backlog growth = λ - μ when λ > μ
backlog after outage = (λ - μ) × outage duration
drain time = backlog / (recovery μ - normal λ)
```

The queue must have a maximum depth and maximum age chosen from durable-storage budget, provider quotas, and the business freshness window. If recovery capacity is not greater than normal arrival, the backlog never drains; admission must reject, defer, coalesce, or expire work. Track per-tenant and per-provider limits so one customer or provider cannot starve the rest.

## Durable model and flow

Persist a notification request and its idempotency key before accepting it. Store `REQUESTED`, `QUEUED`, `IN_FLIGHT`, `ACCEPTED`, `DELIVERED` (only when the channel/provider supports that evidence), `EXPIRED`, `CANCELLED`, `FAILED_PERMANENT`, and `QUARANTINED` states. The authoritative record is the notification state and its immutable attempt history; the queue is transport, not truth.

```text
trusted trigger → validate audience/template/consent/idempotency
               → commit notification + outbox
               → bounded priority queue
               → worker with deadline/concurrency quota
               → provider adapter
               → signed callback or reconciliation poll
               → final state, audit, and user-visible status
```

The local transaction couples the notification record and outbox row. A relay can publish at least once; consumers deduplicate by notification/attempt ID. Providers must receive a stable idempotency key when supported. A callback is authenticated, deduplicated, and allowed to arrive late or out of order. “Sent” must not be reported when the only fact is that a provider accepted a request.

## Bounded queue and overload policy

Define separate finite queues or partitions for critical, normal, and bulk work. Each has a maximum depth, message-size limit, per-tenant quota, consumer-concurrency ceiling, visibility timeout, and age limit. Backpressure starts at admission: return a retryable `202/PENDING` only when durable capacity is reserved; otherwise return a documented `429/503` with retry guidance, or coalesce duplicate low-value notifications. Never move an unbounded queue into an in-memory buffer.

When capacity is exhausted, preserve password/security or legally required notifications only if their priority policy and capacity are explicit; shed marketing, analytics, and redundant updates first. If the message has passed its useful deadline, mark it `EXPIRED` and tell the user why. A recipient should be able to see pending, delayed, failed, or expired status in an in-app notification center or status API rather than seeing a false success.

Set a lag SLO such as “99% of accepted transactional notifications enter provider-attempt state within X minutes” and a correctness SLO for duplicate/unauthorized sends. Alert on oldest age, lag, retry rate, DLQ rate, queue saturation, provider quota, and drain-time projection—not depth alone. Keep a finite emergency reserve and a documented stop condition for producers.

## Retry, DLQ, and replay semantics

Classify provider responses. Validation, revoked consent, invalid address/token, policy blocks, and permanent 4xx-like responses are not retried. Transient network/5xx/rate-limit responses receive at most `N` attempts or `T` elapsed time, with exponential backoff and jitter under one end-to-end deadline and a per-tenant/provider retry budget. Do not layer unlimited client, SDK, worker, and provider retries.

An ambiguous timeout is not proof of non-delivery. Query provider status using the operation ID, or reconcile from callbacks/provider reports before deciding whether to retry. A duplicate is suppressed by the durable idempotency record.

After the retry budget or age limit, move the message and safe diagnostic metadata to a bounded DLQ/quarantine with retention. Operators inspect the reason, fix or explicitly waive the issue, and replay by stable ID under the same quotas and a new replay audit record. DLQ is not silent disposal and replay is not an infinite loop; cap replay attempts and require a terminal decision.

## Reliability, security, and cost

Provider credentials are isolated per channel/tenant class and stored through a secret manager. Authenticate callbacks, enforce tenant and recipient scope at the service/data boundary, protect templates and variables from injection, redact message content from ordinary logs, and define consent, unsubscribe, quiet-hours, retention, and deletion propagation to queues/DLQs/providers where possible.

Failure handling includes provider outage, quota exhaustion, worker crash, broker partition, poison template, duplicate trigger, callback loss, cache loss, and operator replay error. Each has a detection signal, owner, containment, user effect, recovery, reconciliation, RTO/RPO, and drill. Autoscaling may add capacity only within a maximum fleet and provider quota; it cannot justify accepting unlimited work.

Cost is bounded by queue storage/retention, attempts, provider charges, egress, observability, and operator replay. Show unit cost per 1,000 accepted notifications and the worst-case retry multiplier before launch. A safe response to a prolonged outage is to accept only work with reserved capacity, expose pending/degraded state, and allow operators to pause low-priority producers.

## Validation and exit criteria

Load and fault-test normal/peak/burst arrivals, full queue, provider outage, rate limits, slow responses, poison messages, duplicate/out-of-order callbacks, worker loss, replay, and recovery drain. Measure p50/p95/p99 acceptance/attempt latency, oldest age, duplicate rate, expiry rate, DLQ rate, provider acceptance/delivery distinction, resource ceilings, cost, and drain time. Approval requires finite queue and retry limits, observable counters/alerts, tested user-visible degradation, and a runbook whose replay and expiry behavior has been exercised.

