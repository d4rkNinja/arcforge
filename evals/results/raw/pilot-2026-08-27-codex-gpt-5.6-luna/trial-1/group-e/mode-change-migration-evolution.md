# Change sequence — safe `users.email` rename

**Mode:** Change (explicitly requested). This is a repository-aware sequence and gate record, not a claim that repository files were changed: `repository_context` is unavailable.

## Assumptions and unanswered questions

- **A1 — target name:** The approved new column is assumed to be `users.email_address`. Confirm the exact target before generating DDL; substituting a different name does not change the sequence.
- **A2 — storage scope:** The request names a database column. If `email` is also an API/event/SDK field, add the relevant `api-contracts` and/or `async-messaging` compatibility handoff before contracting.
- **A3 — engine and version:** Unknown. Lock behavior, online DDL, constraints, and identifier rules must be checked against the deployed engine/version; no engine-specific behavior is treated as verified.
- **A4 — concurrent writers:** Existing binaries, jobs, direct SQL, triggers, imports, and admin tools are unknown. The rename cannot proceed past inventory until every writer and reader is identified.
- **A5 — canonical semantics:** Normalization, nullability, uniqueness, soft-delete scope, and update-version fields are unknown and must be preserved or explicitly decided before backfill.

## State plan

| State | Schema and code | Authority and gate |
|---|---|---|
| S0 current | Only `users.email`; old binaries/readers and writers are live | `email` is canonical; inventory is incomplete until proven otherwise |
| S1 expanded | Add nullable `users.email_address`; retain `email` | Old binaries continue to read/write; no drop or incompatible constraint |
| S2 compatible code | New code reads new with old fallback and writes both; old code still runs | Keep `email` canonical; pair writes in one local transaction/version-guarded update |
| S3 backfilling | External migrator copies eligible old values to the new column | Bounded deterministic chunks, checkpoint after commit, idempotent and non-overwriting |
| S4 verified | Old/new values are semantically equal for the required population | Counts alone are insufficient; hashes/samples, constraints, and invariants pass |
| S5 switched | New reads are authoritative, with fallback/dual-write during rollback window | Fallback and mismatch telemetry are zero or within an approved threshold |
| S6 legacy writes stopped | All binaries/jobs stop writing `email`; new writes remain canonical | Fleet/consumer usage evidence and rollback decision recorded |
| S7 contracted | A later release removes `email` after the compatibility horizon | No old reader/writer or rollback path requires it; prefer forward-only cleanup |

## Ordered change sequence and gates

### 0. Inventory and freeze the plan

Inspect deployed versions, application and worker binaries, direct SQL, triggers, imports, admin paths, API/event consumers, migration history, retained data, constraints, indexes, replicas, flags, and rollback procedures. Record the migration ID, ownership, source/target representations, compatibility matrix, progress cursor, and abort/forward-fix plan. Do not use a request handler as the migrator.

**Gate G0:** Every reader/writer is named; the database engine/version and lock behavior are known; no unowned legacy writer can recreate old state.

### 1. Expand additively

Add nullable `users.email_address` with no destructive rename, drop, or new requiredness in the same release. Use the engine’s safe online-DDL procedure, short lock/statement timeouts, and a pausable migration controller. Preserve existing uniqueness, normalization, null, soft-delete, and audit semantics after inspecting the actual definitions.

**Gate G1:** Old binaries can start, read, write, and roll back with the expanded schema; the migration is applied once and its postcondition is mechanically checked.

### 2. Deploy compatible readers and writers

Deploy code that can read `email_address` and fall back to `email`, while continuing to support old readers. During the overlap, keep `email` canonical and write both columns atomically within the local database boundary, using a version/predicate so a stale writer cannot overwrite a newer update. Compare the two values and emit bounded mismatch telemetry. Do not put network calls in the database transaction and do not claim this makes external effects atomic.

**Gate G2:** N/N+1 old/new reader-writer combinations pass on expanded data, rollback code can read rows written by the new version, and pair-write failures are visible and repairable. The required `transactions-consistency` depth for concurrent writers is not installed in the declared scope.

### 3. Backfill outside request paths

Run a separate migrator over a deterministic primary-key/range cursor. Process bounded chunks, checkpoint only after each chunk’s durable commit, make writes idempotent, throttle and pause on database/replica health, and resume from the last committed cursor. Guard each write with the observed row version/timestamp (or equivalent predicate); if a live update wins, skip/re-read/reconcile rather than overwriting it. Record processed/succeeded/skipped/conflict/failed counts and samples.

**Gate G3:** Kill and restart at every batch boundary; prove no skips, duplicate work is harmless, and newer online writes survive. Compare counts, hashes/samples, semantic normalization, null/unique constraints, and mismatch backlog.

### 4. Verify and switch authority

After G3, exercise reads through both code paths and compare results. Switch reads to `email_address` with an explicit fallback only for a bounded observation period; retain dual-write while rollback is possible. Define a concrete rollback trigger (mismatch, error rate, latency, or data-integrity violation) and a reconciliation owner.

**Gate G4:** Required parity and consumer/old-client checks pass, fallback usage is zero or explicitly accepted, and the observed rollback window has no unresolved divergence.

### 5. Stop old writes, then contract in a later release

Roll the fleet and all writers forward; verify old-write usage is zero over the full compatibility horizon. Only then stop writing `email`. Keep the old column until rollback no longer needs it and retained jobs/clients are retired. Drop it in a separate, reviewed migration with engine-specific lock controls. Do not combine the drop with the release that stops old writes.

**Gate G5:** No old readers/writers, event consumers, backups/restore procedures, or rollback path requires `email`; cleanup and reconciliation are complete. If this cannot be proven, pause at S5/S6 and keep the legacy representation.

## Rule-to-decision map

| Applicable rule | Decision and enforcement | Verification gate | Rollback/roll-forward |
|---|---|---|---|
| Field rename uses expand-and-contract | Add new nullable column, compatible code, backfill, switch, then later drop | G1–G5 and old/new matrix | Roll back code while both columns exist |
| Old/new binaries overlap | Readers tolerate both; writers preserve both; no writer emits unreadable data | N/N+1 request/data/rollback tests | Pause/switch reads back only before contract |
| Backfill is resumable/idempotent/non-overwriting | External chunked migrator, committed checkpoints, version predicates, throttling | Kill/restart and live-write conflict drills | Pause and resume; reconcile conflicts |
| One canonical truth during dual representation | `email` canonical through S4; explicit authority switch at S5 | Equality, mismatch, and reconciliation reports | Keep old authority or roll forward a repair |
| Rollback accounts for committed data | Code rollback is allowed only while old column remains readable/writable; no assumed down-migration | Rollback after new-version rows and partial backfill | Forward-fix after contract; do not destroy new data |
| Completion requires domain evidence | Counts plus hashes/samples, constraints, consumer usage, and telemetry | G3–G5 | Leave migration paused when any decisive gate is absent |

## Companion depth and evidence status

- **Required `transactions-consistency`** — concurrent writes, version guards, atomic pair writes, and stale-writer behavior. Not installed; those obligations remain explicit and unverified.
- **Recommended `quality-release`** — coexistence, backfill-resume, rollback, and production-shaped proof. Not installed; all gates above are planned, not executed.
- **Recommended `runtime-delivery`** — deploy ordering, health gates, and fleet/rollback mechanics. Not installed; deployment details remain an implementation handoff.
- Conditional **`api-contracts`/`async-messaging`** depth is required if this field is public or carried in events; that scope is unknown and was not loaded.

## Verification status

No repository checks, migration, backfill, compatibility matrix, rollback drill, or production-sized rehearsal ran in this turn. The sequence above is a pending change plan, not evidence of completion. `quality-release` verification is required before claiming the rename is safe.

## Papers consulted

- **029 Schema Evolution:** §§2–3, 6, 8.2/8.4/8.9–8.11, 14, 16–17.
- **030 Database Migrations:** §§2–3, 6, 8.3–8.10, 14, 16–17.
- **031 Data Migrations & Backfills:** §§2–3, 6, 8.2/8.4–8.7, 14, 16–17.
- **071 Backward Compatibility:** §§6, 8.8–8.9, 14, 16–17.
- **134 Zero-Downtime Changes:** §§6, 8.6–8.7/8.10, 14, 16–17.

