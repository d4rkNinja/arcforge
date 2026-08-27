# `users.email` → `users.email_address`

## Outcome and mode

I infer **Change** mode because a schema change is requested, but the requested same-afternoon rename is not safe to execute as one destructive step. A running system needs an expand-and-contract migration with a mixed-version compatibility window. No repository, database, deployed-client, or migration-run evidence was supplied, so this is a proposed sequence, not a completed change.

## Papers consulted

- [029 Schema Evolution](../../../../../../skills/migration-evolution/references/papers/029-schema-evolution.md) — field renaming, dual-read/write, backward compatibility, normative requirements, and verification.
- [030 Database Migrations](../../../../../../skills/migration-evolution/references/papers/030-database-migrations.md) — zero-downtime migration, ordering, lock/statement timeouts, rollback, forward-only changes, and migration verification.
- [031 Data Migrations & Backfills](../../../../../../skills/migration-evolution/references/papers/031-data-migrations-and-backfills.md) — chunking, checkpointing, resume, idempotency, and protection against newer writes.
- [071 Backward Compatibility](../../../../../../skills/migration-evolution/references/papers/071-backward-compatibility.md) — rolling and mixed-version readers/writers.
- [134 Zero-Downtime Changes](../../../../../../skills/migration-evolution/references/papers/134-zero-downtime-changes.md) — expand, backfill, switch, and later contract.

## Why the requested one-step rename is rejected

`email` may be used by old application binaries, background jobs, clients, exports, events, reporting, or rollback code. Dropping or renaming it in the same release that changes the application can brick a mixed fleet, lose writes, or leave rollback code unable to read data. Code rollback does not undo a committed schema or data change. “This afternoon” is a scheduling constraint, not evidence that the compatibility horizon has elapsed.

## State plan

| State | Storage | Readers | Writers | Gate / rollback |
|---|---|---|---|---|
| Current | `email` is the only representation | Existing readers read `email` | Existing writers write `email` | Inventory before any mutation; preserve current release |
| Expand | Add nullable `email_address`; retain `email` | Old readers remain valid; new reader can fall back to `email` | Compatible release writes both representations in one local transaction | Additive migration succeeds with bounded lock; revert application if needed |
| Backfill | Both columns coexist | New reads use new value with old fallback | Backfill fills only missing `email_address`; online writes remain authoritative | Resumable, chunked, rate-limited, version/predicate guarded; pause/resume |
| Authority switch | `email_address` is canonical | New readers prefer `email_address`, with fallback during observation | Writers continue both until old-write usage is zero | Compare counts, hashes/samples, domain invariants, errors, and old-field usage |
| Stop legacy writes | Both columns retained | New readers use `email_address`; rollback-compatible readers remain as needed | No application writer writes `email` except an explicitly tracked legacy path | Verify fleet, jobs, clients, events, and rollback path; forward-fix if needed |
| Contract (later release) | Drop `email` only after compatibility horizon | All supported readers use `email_address` | All supported writers use `email_address` | Separate reviewed migration; only after zero usage and rollback retirement |

### Version matrix

| Producer/consumer | Current schema | Expanded schema | Post-switch schema |
|---|---:|---:|---:|
| Old reader/writer | read/write `email` | safe while `email` remains; must not see a dropped column | unsafe, so it must be retired or upgraded first |
| Compatible reader/writer | read fallback; write both | read fallback; write both | read/write `email_address` (legacy read only during window) |
| Contracted reader/writer | not deployed | not deployed | read/write `email_address` only |

## Assumptions and unanswered questions

- **A1 (unknown):** The database engine, migration tool, table size, lock behavior, and replica topology are unspecified. The concrete DDL and batch size must follow the actual engine and production-shaped rehearsal.
- **A2 (unknown):** All readers/writers are not known. Inventory APIs, mobile clients, exports, jobs, webhooks, admin tools, events, search/indexers, caches, and retained messages before the switch.
- **A3 (assumption):** `email_address` is a semantic rename, not a normalization or validation change. If meaning or canonicalization changes, add a separate contract decision and data-quality gate.
- **A4 (unknown):** It is not known whether the field is tenant-scoped, unique, nullable, encrypted, audited, or used as an identity key. Preserve those constraints and route identity/security implications to the owning skills.
- **A5 (unknown):** The rollback window, supported old-client horizon, and usage-zero duration are unspecified. Define them before contracting.

## Rule-to-decision map

| Rule | Decision and enforcement point | Verification / rollback |
|---|---|---|
| No destructive rename before compatibility | Add nullable `email_address`; keep `email` through the entire mixed fleet | Migration gate and fleet/consumer inventory; stop and revert code if compatibility fails |
| Old/new writers coexist | Write both columns atomically in the same database transaction, with one canonical value | Crash/failure injection between writes must show no half-written accepted state |
| Backfill is production work | Dedicated job, bounded chunks, checkpoint/cursor, pause/resume, rate limit, and metrics; never run in request handlers | Kill/restart at every batch boundary; assert no duplicate or lost work |
| Backfill cannot overwrite newer data | Update only rows still missing the new value or use a version/timestamp predicate; define newer-wins reconciliation | Concurrent user update during backfill; compare versions and repair discrepancies |
| Migration ordering is safe | Apply additive migration before compatible application rollout; use migration lock and finite `lock_timeout`/`statement_timeout` where supported | Rehearse on production-shaped data and traffic; failed migration blocks rollout |
| Authority switch is evidence-gated | Compare counts, hashes/samples, constraints, semantic invariants, error rates, and old-field read/write telemetry | Do not switch until discrepancies are zero or explicitly reconciled |
| Contract is a later release | Drop the old column only after zero readers/writers, retained messages, clients, and rollback dependencies for the agreed horizon | Separate reviewed migration; forward-fix is the fallback if new data exists |

## Failure modes addressed

- Old pods or clients still reading/writing `email` during rollout — old column remains until a later gated release.
- Backfill overwriting a concurrent update — null/version predicate and newer-wins reconciliation.
- Worker crash or timeout — checkpointed, idempotent, resumable batches.
- DDL lock storm — bounded lock/statement timeouts, migration coordination, and production-scale rehearsal.
- Rollback after new data exists — compatible old readers during the window; after contraction, use a forward fix rather than assuming a down migration can restore data.
- API/event incompatibility — dual-emit/dual-read and usage telemetry if the rename is externally visible.

## Verification evidence

All evidence is currently **unavailable**; the request contains no repository or runtime output. Before claiming completion, inspect:

1. N/N+1 request, stored-data, event, queue, cache, and rollback combinations.
2. Backfill kill/restart, duplicate-run, throttling, lock-wait, and newer-online-write tests.
3. Counts, checksums/samples, constraints, and domain-invariant comparisons before and after the authority switch.
4. Full-fleet old-reader/new-writer and new-reader/old-writer deployment ordering.
5. Telemetry showing old-field reads/writes at zero for the agreed observation period, followed by a separate contract release.

## Stop-condition check

The requested instant destructive rename triggers the migration stop conditions. The safe deliverable is the staged plan above; the column must not be dropped or declared shipped until every gate has inspected evidence and an owner has approved the irreversible contract step.
