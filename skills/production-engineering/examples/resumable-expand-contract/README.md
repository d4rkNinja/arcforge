# Resumable expand-and-contract migration

This SQLite exercise adds `preferred_name` to a contact record while an older application still writes `display_name`. The values have identical meaning during coexistence. The exercise uses one database and a reversible synonym. Changes in uniqueness or domain semantics need a separate compatibility and decision gate.

## Research trace

| Research obligation | Where the example exercises it |
|---|---|
| [029 Schema Evolution](../../references/papers/primitives/029-schema-evolution.md#3-correctness-model-and-production-invariants) and [134 Zero-Downtime Changes](../../references/papers/cross-cutting/134-zero-downtime-changes.md#15-normative-requirements) | Add a nullable representation, keep old authority and test old/new read and write paths before any contraction. |
| [030 Database Migrations](../../references/papers/cross-cutting/030-database-migrations.md#16-testing-and-verification-requirements) and [031 Backfills](../../references/papers/primitives/031-data-migrations-and-backfills.md#8-concurrency-transactions-idempotency-and-consistency) | Use bounded batches, conditional updates, atomic checkpoints, restart and reconciliation tests. |
| [071 Backward Compatibility](../../references/papers/primitives/071-backward-compatibility.md#16-testing-and-verification-requirements) | Keep the new reader compatible with unbackfilled records and retain an observable old read path. |
| ARC-CRIT-001 | Maintain one authoritative mutation. The bridge updates derived fields in the same database transaction. The local proof applies only to this boundary. |

## Ownership and states

1. **Expand.** Add `preferred_name`, a source version, and a durable cursor. Old code issues explicit-column SQL and remains able to insert, read and update `display_name`.
2. **Coexist.** `display_name` owns the value. SQLite triggers derive `preferred_name` from every old or compatible write in the same transaction, including a live insert below the cursor. New code reads `preferred_name` with legacy fallback and writes through the same authority.
3. **Backfill.** Read at most the batch limit in stable key order. Apply only to the observed version if still missing and checkpoint in the same transaction. A newer write wins. An obsolete competing cursor is rejected. A worker failure before commit rolls back rows and progress together.
4. **Reconcile.** A mismatch or null blocks cutover. Require evidence the deployed oldest binary, delayed job, import, replay and rollback horizon have all retired the old contract before transferring write authority or removing the legacy field. The fixture executes the reversible stages. Contracting and operating a real service require an independently owned cutover and rollback decision.
5. **Recover.** While all accepted values remain representable, a compatible binary rollback retains the expanded schema, bridge and durable state. If a future writer introduces values the old model cannot represent, fence old writers and use a forward repair, with reconciliation or compensation for already acknowledged effects.

## Run the evidence checks

From this directory, run `python -B -m unittest -v`. Python 3.10+ with the standard library SQLite module is sufficient. The temporary-database tests cover four cases.

- Old and new application contracts on unbackfilled and newly written rows.
- Abrupt worker exit after an applied batch but before checkpoint, followed by reopen and replay.
- Old writer changing a row after the worker snapshot, duplicate batch application and an insert behind the checkpoint.
- Detection of a corrupted derived value despite matching total row count.

The example assumes positive immutable integer IDs, legacy clients that name columns in their SQL, and trusted database access scoped to the public mutation contract. Operational deployment still needs verification of the actual engine's online DDL and locking behavior, migration telemetry and throttling, scoped data access, fleet and backlog inventory, restore proof and representative volume tests. The scalar mismatch query proves parity on the fixture. Assess its production cost separately.

