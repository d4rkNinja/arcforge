# Transactions-only standalone decision — checkout

**Mode:** Think (inferred; the prompt asks to think through the flow and does not approve a repository change).

## Safe local decision

The authoritative invariant is: one logical checkout produces one valid durable order outcome, even when the request or worker is retried or the response is lost. The database owns that invariant and the commit point is the local database commit. Concurrent writers include checkout requests, client retries, recovery workers, and any administrative/import path that can create or transition an order; the complete writer inventory is unknown.

Within the database boundary, scope an idempotency key to the caller/tenant and checkout operation, bind it to a canonical request fingerprint, reserve it atomically with the order effect, and persist the terminal outcome. A concurrent duplicate with the same fingerprint must converge on the one stored result; reuse with a different fingerprint must be a deterministic conflict. A timeout or disconnect after commit is ambiguous, not proof of rollback: resolve it by idempotency replay or a durable operation/order lookup. Retry a whole fresh transaction only for classified transaction conflicts/deadlocks, with a finite budget supplied by the missing flow-control owner.

The local transaction must not wait for, or pretend to atomically include, the order event or receipt email. The database can persist a durable intent/outbox record as a handoff boundary, but event relay, consumer delivery, email provider calls, deduplication, ordering, and retry pacing are outside the installed skill’s coverage. Do not implement a best-effort `commit → publish → send email` chain and call it atomic.

## Missing required companions

- **`async-messaging` — required:** the order event and receipt email are post-commit asynchronous work. Its missing depth covers durable outbox/relay, delivery identity, at-least-once replay, consumer/email deduplication, poison/failure handling, and reconciliation. Exact installation group: `transactional-workflow` (also included in `production-system-thinking`).
- **`resilience-flow-control` — required:** bounded retries are explicitly in scope, including provider timeouts, deadlines, backoff/jitter, attempt/elapsed-time budgets, and ambiguous outcomes. Exact installation group: `transactional-workflow`.

Until these companions are available, stop at the local transaction/idempotency decision above. Do not claim that the event was published, the email was sent, retries are safe, or the full checkout flow is complete.

## Assumptions and unanswered questions

- Database engine/version, isolation level, existing unique constraints, order state machine, and idempotency retention are unknown.
- The event transport, receipt provider, event identity, ordering scope, and whether receipt delivery is mandatory or retryable are unknown.
- Payment or other external side effects are not stated; if present, the provider call needs the missing flow-control and a provider-side idempotency/outcome contract.

## Verification path (not executed)

Use a real database and barriers to force duplicate checkout attempts before the first commit; assert one order and deterministic replay. Disconnect the client before and after commit; prove outcome lookup. Then, after companions are installed, crash between commit, relay, event handling, and email delivery and verify no duplicate durable or external effects. No tests ran in this standalone turn.

## Papers consulted

- **023 Database Transactions:** §§2–3, 4, 8.4–8.5/8.11/8.16, 11, 16–17.
- **036 Idempotency:** §§2–3, 6, 8.1–8.2/8.9/8.11, 11, 16–17.

