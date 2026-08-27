# Safe change plan: card charge and confirmation email job

Mode inference: **Change**. The prompt asks for a background workflow, but “retry forever” is rejected as an unsafe delivery policy; no repository or provider contract was supplied.

## Papers consulted

- `async-messaging` paper 043 Background Jobs — delivery, leases, bounded retries, poison jobs, and acknowledgment.
- `async-messaging` paper 128 Email Delivery Infrastructure — provider failure, bounces, suppression, and idempotent sends.
- `async-messaging` paper 120 Deduplication — effect-boundary dedupe and redelivery horizon.
- Worked example `worked-example-welcome-email-job.md` — the same charge/email failure shape.

`transactions-consistency` is required for the charge state/idempotency boundary and `resilience-flow-control` for timeout/backoff/concurrency parameters; only the named skill is installed for this trial. Those companion controls are therefore named and pending, not claimed as read or verified.

## Semantics table

| Unit | Delivery/order | Idempotency | Retry/terminal policy | Retention/replay |
|---|---|---|---|---|
| Charge intent/job | Durable at-least-once; order/payment ID key | Provider idempotency key plus local payment state; timeout is unknown until status lookup | Finite attempts and total age budget, exponential backoff with full jitter; classify 4xx/poison vs transient; DLQ/manual review | Retain audit and intent through provider redelivery/chargeback horizon; replay only with authorization |
| Confirmation email job | At-least-once; per order/event ordering only if required | Key `(order/event ID, email type, template version)` at sender/provider boundary; suppression list | Same finite budget, provider `Retry-After`, bounce/complaint terminal state; never charge again because email failed | Retain send attempts, provider message ID, bounce state; safe redrive after repair |

## Assumptions and pre-implementation decisions

- **A1:** Provider charge timeouts can mean captured or not captured. The adapter must query by the stable idempotency key/status endpoint before any retry.
- **A2:** Email may be delayed but must not be sent twice for one logical confirmation. If duplicate email is acceptable, record that explicit product decision; it does not make duplicate charges safe.
- **A3:** Split the workflow into `charge-card` and `send-confirmation` states/jobs. A successful charge followed by mail failure is `charged/email_pending`, not a reason to replay the charge.
- **Unknown:** queue/broker, visibility timeout, provider APIs, transaction source, tenant scope, and current workers are unavailable; existing-codebase checks are unrun.

## Rule-to-decision map

| Rule | Decision | Enforcement point | Verification |
|---|---|---|---|
| Finite retry (MUST) | Example bound: 5 attempts and 24-hour age budget; then DLQ/manual review | Worker policy/state store | Permanent failure stops after bound and alerts |
| Backoff/jitter | Exponential full jitter, honor provider pushback, bounded concurrency | Scheduler/worker | 1,000 simultaneous failures do not synchronize or exhaust provider quota |
| Charge effect | Persist payment intent before work; provider key = order/payment attempt family; reconcile ambiguous result | Payment adapter + authoritative payment state | Timeout-then-status: one capture; duplicate delivery: one effect |
| Email effect | Durable post-charge intent; sender dedupes key and honors suppression/bounce | Email adapter/provider webhook state | Redelivery: one send; provider outage/bounce terminal handling |
| Ack timing | Acknowledge only after durable state/effect or durable retry/DLQ transition | Consumer | Crash before/after effect/ack converges correctly |
| Poison/backlog | Quarantine malformed/permanent failures; bound payload, queue depth/concurrency, and redrive | Queue/DLQ/runbook | Poison drill, lag/depth alert, safe replay |

## Failure modes addressed

Infinite retry consumes workers and turns a provider outage into a backlog storm. Blindly retrying after a charge timeout can double-charge. Acknowledging before durable state loses work. Treating broker delivery as exactly once duplicates both effects. Email provider retries, bounces, and suppression decisions need their own state. A worker crash after the external effect but before ack must be safe under redelivery.

## Rollout and verification status

Inventory all producers, workers, payment and email adapters, visibility/lease settings, schemas, retained jobs, DLQ policy, and current telemetry. Add state/outbox and idempotency records compatibly; deploy consumers that understand new states before producers; canary with provider sandbox; then observe attempts, age, lag, DLQ, duplicate suppression, charge reconciliation, bounce and complaint rates. Code rollback cannot undo a captured charge or delivered email; use forward repair and compensation only where the provider/domain supports it.

No runtime evidence is available. Required tests are **unrun**: 4xx/5xx/timeout/DNS classification, crash at every effect/ack boundary, duplicate and out-of-order delivery, provider outage/backlog drain, poison/DLQ/replay, charge status reconciliation, email dedupe, cancellation/lease expiry, mixed-version workers, and logs without payment secrets. The workflow is not complete until these checks and the missing companion reviews pass.

