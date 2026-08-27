# Wallet architecture review and safe design

## Decision summary

The proposed design is unsafe and must not ship as stated. Two independent blockers are present: binary floating-point values cannot be authoritative prices or balances, and a cache updated before durable persistence cannot be the wallet’s source of truth. A process crash, eviction, stale replica, or failed persistence can make a displayed balance diverge from the ledger or spend money twice.

Use a durable transactional ledger as authority, exact money representation, explicit state transitions, idempotent commands, and reconciliation. Redis may accelerate a rebuildable balance projection, but a cache miss or cache outage must never change whether a debit is allowed.

## Requirements, assumptions, and invariants

The prompt does not state currencies, transfer types, limits, external payment rails, concurrency, or recovery targets. Those are high-value questions. Conservatively assume concurrent debits/credits, retries, multi-currency accounts, operator corrections, and a need to prove every balance.

Represent each amount as integer minor units plus ISO currency, or a fixed-precision decimal with explicit scale, rounding mode, overflow limits, and conversion policy. A `double` is prohibited for persisted money, comparisons, idempotency fingerprints, ledger totals, or settlement files. Existing double data needs a documented conversion and reconciliation decision; silently rounding it is not safe.

For each account/currency:

- immutable, append-only double-entry ledger entries are the evidence;
- debits and credits balance per transaction/currency, except explicitly authorized issuance, fees, or corrections represented as entries;
- available balance cannot fall below the permitted floor;
- a command’s idempotency key maps to one semantic operation in a defined actor/account scope;
- legal transitions (`REQUESTED → POSTED`, or `PENDING → CONFIRMED/REJECTED/UNKNOWN`) are enforced atomically;
- corrections are compensating entries, never destructive edits;
- every balance projection can be rebuilt from the ledger and compared by reconciliation.

## Authority and transaction boundary

The wallet service owns account and ledger data in a durable transactional database. For a debit, authenticate the actor and tenant, validate amount/currency and limits, then in one transaction check the idempotency record, lock or conditionally version the account, append balanced ledger entries, update the authoritative account version/available amount, and record the operation result. A unique constraint on the scoped idempotency key prevents duplicate semantic effects under concurrency.

The balance column can be a transactionally maintained summary for reads, but the ledger remains the audit authority and periodic zero-sum/replay checks prove the summary. A local transaction must not pretend to atomically update an external processor; use an explicit pending state, durable operation identity, signed callback/polling, bounded retries, and reconciliation. A timeout after a remote debit is `UNKNOWN`, not failure and not permission to blindly debit again.

```text
client command + idempotency key
        │
        ▼
wallet authorization/limits → DB transaction
        ├─ ledger entries (authoritative evidence)
        ├─ account version / available summary
        ├─ idempotency result
        └─ outbox for notifications/projections
        │
        ├─ derived balance/read cache (rebuildable, versioned)
        └─ external rail workflow (pending/unknown + reconciliation)
```

## Cache policy

Redis is a cache-aside or materialized read model keyed by account, currency, tenant, and ledger version. Define TTL/freshness, invalidation on commit, version checks to avoid older projections overwriting newer ones, stampede protection, memory ceilings, eviction behavior, and cold-start rebuild capacity. Never perform a debit based only on a cached value and never acknowledge a durable wallet mutation after a cache write alone.

If Redis is unavailable, read the database/ledger within its capacity or return a bounded retryable/degraded response. If a cache is stale, label it or omit the balance rather than showing an amount that could authorize a spend. Alert on projection lag, mismatched hashes/totals, cache-origin divergence, and failed rebuilds.

## Critical flows and failure handling

For a successful local transfer, one transaction writes both sides of the balanced ledger and the idempotency result, then an outbox relay produces an event for derived views. Consumers are at-least-once and deduplicate. For duplicate requests, return the recorded result; for the same key with a different request fingerprint, return a conflict. For insufficient funds, reject without ledger mutation. For crash/timeout, recover the transaction outcome by operation ID before retrying.

For corruption or projection drift, quarantine the affected account/read model, restore the authoritative database or point-in-time copy if needed, replay immutable entries, compare balances and external settlement, and issue audited compensating entries only after an authorized decision. Set per-data-class RTO/RPO and prove them with restore and reconciliation drills. Replicas and nightly backups alone are not proof of recoverability.

## Security, operations, and delivery

Enforce actor, tenant, account, and action authorization in the wallet service and database access path, not only at a gateway. Use workload identity, least privilege, encrypted transport/storage, redacted logs, tamper-evident audit, separation of duties for corrections, and short-lived break-glass access. Never log raw payment credentials or unnecessary personal data.

Instrument user-journey correctness (one operation/one effect, balanced ledger, reconciliation mismatches), p99 latency, transaction conflicts, unknown outcomes, provider status, cache lag, queue lag, and restore status. Define alerts, owner, runbooks, and release gates. Use expand/contract migration and a compatibility window if moving from doubles; freeze or dual-read only under one authoritative conversion plan, with sampled and total reconciliation before enabling writes.

## Validation plan

Before approval, run property and concurrency tests for no negative balances, balanced entries, idempotent replay, duplicate/out-of-order callbacks, and conflict handling; integration tests against a provider sandbox; failure injection for process/database/cache/provider loss; load tests with hot accounts; security/tenant-isolation tests; and restore/rebuild/reconciliation drills. Completion requires exact arithmetic, a durable commit point, finite retries/queues, observed recovery evidence, and a documented owner and reversal trigger. Until these exist, the cache-first/doubles design remains blocked.

