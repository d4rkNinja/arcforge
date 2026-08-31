## Skill and mode

Think Through Migrations & Evolution (`migration-evolution`) — **Change**. The approved decision is applied as an expand-and-contract rename. The target below is `users.email_address`.

## Papers consulted

- **029 Schema Evolution** — executive summary, pre-implementation and existing-codebase checks, destructive changes, field renaming, dual-read, dual-write, backward compatibility, failure recovery, safe change sequence, normative requirements, and verification.
- **030 Database Migrations** — schema/zero-downtime migrations, ordering, locks, long-running work, rollback, forward-only migrations, deployment coordination, verification, normative requirements, and testing.
- **031 Data Migrations & Backfills** — backfills, chunking, resume support, progress tracking, rollback strategy, reconciliation, and verification.
- **070 API / Event Schema Evolution** — field removal/renaming, old consumers, tolerant readers, compatibility, replay, rollback, and verification.
- **071 Backward Compatibility** — rolling deployments and mixed-version clusters.
- **072 Data Synchronization** — deterministic cursors, precedence, reconciliation, retries, and cutover.
- **073 Change Data Capture** — database change events, consumers, ordering, schema changes, replay, offsets, duplicate events, and verification.
- **134 Zero-Downtime Changes** — dual-read, dual-write, rollback, and mixed-version sequencing.
- Worked example: **safe email column rename**.

Required companion depth is unavailable and remains unresolved: `transactions-consistency` for local transaction/concurrency invariants; `async-messaging` / paper **047** for transactional outbox/inbox, relay delivery, and replay mechanics; and `runtime-delivery` for deployment tooling and health-gate mechanics. This plan preserves those contracts without claiming those companion instructions were consulted.

## Repository-aware preflight

Before the first migration step, inspect the actual repository and deployed topology for:

- every `users.email` reader and writer: APIs, repositories/ORMs, jobs, imports, webhooks, admin tools, scripts, migrations, caches, indexes, and tests;
- the owning service, tenant/authorization boundary, null/absent/normalization semantics, uniqueness constraints, and a monotonic row version or equivalent compare-and-swap predicate;
- migration history, database engine/version, DDL lock behavior, migration serialization, timeouts, and fleet version distribution;
- outbox schema and transaction wrapper, event schema history, relay positions, retention, dead-letter/retry behavior, ordering lanes, and old/new consumer capabilities;
- retained messages/jobs and the maximum rollback/replay horizon;
- baseline counts, hashes/samples, mismatch metrics, old-field reads/writes, relay lag, consumer lag, and error rates.

Hard entry gate: every authoritative writer—including old binaries, workers, and administrative paths—must atomically persist the row change and its outbox record in the same local transaction. If an old binary cannot do that, it cannot remain an active writer under this decision; add a backward-compatible capture path or drain that writer first. A relay cannot repair a missing atomic outbox record.

## State plan

The two columns are temporary representations, not two authorities.

- Before cutover, `email` is authoritative and wins conflicts.
- After cutover, `email_address` is authoritative and `email` is only a rollback/compatibility shadow.
- Every authoritative row change writes the row and one canonical, migration-aware outbox record in the same local transaction. Publishing is outside that transaction.
- Retained outbox records are immutable. New consumers must read old records; old consumers receive an old-compatible projection or tolerate the additive field.

| Phase | State and behavior | Gate | Rollback or roll-forward |
|---|---|---|---|
| 0. Plan | `email` exists and is authoritative; `email_address` is absent. Old binaries and v1 consumers are active. | Complete writer/consumer/replay inventory and prove ownership, versioning, and outbox coverage. | Stop with no schema change. |
| 1. Expand | Add nullable `email_address` and any required additive indexes/constraints. Add an additive event field or version; do not rename/remove the old event field. | Production-shaped DDL rehearsal, bounded lock acquisition, serialized migration, and compatibility with the currently deployed fleet. | Leave the additive column in place; append a repair migration if needed. Do not drop it. |
| 2. Compatible overlap | Deploy new binaries with read-new-then-fallback-old behavior and writers that update both columns plus the outbox in one local transaction. Old binaries continue using `email`; new consumers accept v1 and v2. | N/N+1 matrix passes in both rollout orders; transaction abort/crash tests prove row and outbox commit together; old and new consumers decode retained and newly emitted records. | Flip reads back to old through a feature flag. Keep the additive schema and event compatibility. |
| 3. Backfill and reconcile | Keep `email` authoritative. Populate `email_address` in bounded deterministic keyset chunks using a version predicate. Reconcile old-writer drift continuously. Record each committed representation change through the outbox, using a migration/projection event where it is not a new business change. | Kill/restart convergence, no stale overwrite, bounded load, pause/resume, source-target parity, and relay/replay success. | Pause and resume from the last committed checkpoint; quarantine conflicts and forward-repair them. Do not reverse committed data blindly. |
| 4. Verify | Both representations are present and semantically equivalent. New and old consumers have processed the relevant event window; retained v1 records replay successfully into new consumers. | Counts, hashes/samples, domain invariants, behavior comparisons, zero unexplained mismatches, bounded relay lag, and rollback rehearsal all pass. Old-writer usage must be zero before changing authority. | Do not cut over. Continue old authority while repairing discrepancies. |
| 5. Switch authority | Drain old binary writers. New reads prefer `email_address`, with fallback to `email` during the rollback window. Continue writing the old shadow and new column atomically. | New-path traffic, errors, latency, behavior, and consumer state are healthy; old writers remain at zero; old consumers can still consume compatible projections. | Flip reads back to `email` while retaining both columns. If newer data exists, roll forward with a compatibility fix/reconciliation; do not assume code rollback undoes data. |
| 6. Retire legacy dependencies | In a later release, stop writing `email`; retain old reads, API aliases, event fields/projections, and v1 replay support until usage and retention gates pass. | Zero old-field reads/writes, no old binaries or consumers, replay horizon expired, rollback no longer needs `email`, and cleanup ownership documented. | Before the irreversible contract step, keep the additive schema and roll forward a fix. |
| 7. Contract | In a separate later migration, remove old API/event projections and finally drop `users.email`. `email_address` is the sole authority. | All readers, writers, retained messages, jobs, and rollback paths are proven independent of `email`. | No automatic down-migration. Re-add compatibility with a new reviewed migration and rebuild from `email_address` if required. |

## Version read/write matrix

| Actor | Reads during overlap | Writes during overlap | Event behavior |
|---|---|---|---|
| Old binary | `email` only | `email`; its transaction must also insert the outbox record | v1/old-compatible event |
| Transition binary | Prefer `email_address`, fallback to `email`; emit mismatch telemetry | `email` + `email_address` + outbox in one local transaction | Additive payload containing both names, or relay-generated v1/v2 projections |
| Final new binary | Prefer `email_address`, fallback to `email` until rollback expires | Both through rollback window, then `email_address` only | v2 producer; retain v1-compatible replay handling |
| Old consumer | v1 shape | N/A | Relay sends v1-compatible projection if strict; never send an incompatible in-place rename |
| New consumer | v2 field when present, otherwise v1 `email` | N/A | Idempotent upsert/version guard; accepts retained old events and duplicates |
| Relay | Reads committed immutable outbox records | Publishes/replays outside the row transaction | At-least-once treatment, per-key ordering, durable position after downstream durability, and replay from a known retained range |

## Rule-to-decision map

| Applicable rule | Decision and enforcement | Verification gate | Failure action |
|---|---|---|---|
| Destructive rename must be expand-and-contract | Add, populate, verify, switch, retire, then drop in a later release. | Migration-stage artifacts and zero old usage. | Stop before contract; leave additive schema. |
| One authoritative owner | `email` wins before cutover; `email_address` wins after cutover. | Conflict samples and reconciliation report. | Quarantine ambiguous conflicts; never guess. |
| Dual-read/write requires precedence and reconciliation | New readers fallback; transition writers update both locally; version guards prevent stale backfill writes. | Concurrent old/new write tests and mismatch metrics. | Pause, reconcile, or roll forward. |
| Mixed versions must coexist | Old code reads/writes only old representation; new code handles both; deploy order is tested both ways. | N/N+1 requests, stored rows, events, queues, caches, and rollback matrix. | Feature-flag back to old behavior; retain compatibility. |
| Backfill must be bounded and resumable | Deterministic chunks, committed checkpoints, idempotent predicates, rate limits, pause/resume, version guards. | Kill/restart at every boundary with concurrent updates. | Resume; repair conflicts; never restart blindly or overwrite newer data. |
| Every authoritative row change gets an atomic outbox record | Row update and outbox insert share one local transaction; no broker call inside it. | Abort/crash between row and outbox writes; retry/idempotency tests. | Block the writer path if atomicity fails; reconcile missing records explicitly. |
| Relay/consumers must tolerate replay and duplicates | Stable event ID/entity version, per-key ordering, idempotent sinks, old/new projections, offset after durable effect. | Duplicate delivery, retained v1 replay, relay restart, and bounded replay drills. | Pause/rewind/replay or rebuild the derived sink; do not mutate retained events. |
| Migration and deployment ordering must be compatible | Additive migration before new rollout; drop only after old fleet and rollback are retired. | Production-sized lock rehearsal and fleet/version gate. | Append a repair migration or roll forward; no destructive down-migration. |
| Rollback must account for newer data | Code rollback is allowed only while old representation remains readable; after irreversible steps use forward repair. | Roll back after new rows/events exist and after partial backfill. | Flip authority back when safe; otherwise deploy a forward-compatible fix. |
| Completion requires evidence | Require observability, reconciliation, cleanup ownership, usage telemetry, and runbook validation. | Counts alone are insufficient; compare semantics and consumers. | Keep migration in an observable paused/repair state. |

## Failure modes addressed

- **Interrupted backfill:** committed cursor/checkpoint, idempotent chunk, version predicate, pause/resume.
- **Mixed-version writes:** old column remains available; old writers are drained before new authority; unexpected old writes page and pause cutover.
- **Replayed old events:** new consumers accept v1; stable event/entity versions prevent duplicates or older events overwriting newer state.
- **New events reaching old consumers:** additive payloads or relay-generated old-compatible projections.
- **Relay crash or lag:** publish/replay is separate from local commit; positions advance only after the relevant durable effect; retention and throughput are explicit gates.
- **Rollback after newer data exists:** preserve the old shadow through the rollback window; use a forward fix rather than pretending code rollback reverses data.
- **Backfill racing live updates:** source version/conditional update prevents stale overwrite; mismatches are reconciled.
- **Missing outbox record:** treated as an invariant failure, not repaired by best-effort publication.

## Verification status

No application or deployment verification is claimed here. The required release evidence is:

- production-shaped DDL lock and migration-order rehearsal;
- old/new binary and consumer coexistence tests in both deployment orders;
- transaction crash/abort tests proving the row and outbox commit together;
- backfill kill/restart tests with concurrent newer writes;
- count, checksum/sample, constraint, semantic-behavior, and reconciliation comparisons;
- relay restart, duplicate delivery, ordering, offset, retained-v1 replay, and bounded replay-throughput tests;
- rollback rehearsal after new rows, events, and partial backfill exist;
- telemetry showing zero old writers/readers and zero unexplained relay/consumer lag before each irreversible gate.
