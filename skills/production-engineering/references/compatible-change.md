# Compatible production change

Use when deployed versions, retained messages, old clients, or copied state must coexist. Treat the transition as a production system with its own owner, state, limits, controls, and retirement date.

## Make coexistence explicit

| State | Authority and compatibility | Evidence to advance |
|---|---|---|
| Expand | Introduce additive schema or contracts with legacy meaning intact. Inventory actual API, scheduled work, import, replay, direct database, administrative, and oldest-client behavior. | Old workloads pass against expanded state. Measure DDL locks, I/O and replica lag. |
| Populate or shadow | Keep the existing system authoritative. Populate the new representation with bounded batches or replay. Prevent shadow traffic from causing billing, email or other live effects. | Restart proof, semantic parity, no duplicate business effects, lag below a named bound during the observation window. |
| Switch reads | Shift by stable cohort or tenant when complete. Make fallback observable with a sunset date. Halt if fallback, invariant violations or user-facing errors cross their limits. | Compare correctness and latency on representative, versioned traffic, including mixed deployments. |
| Transfer writes | Identify the old and new owners and enforce their boundary at the commit point. Drain or fence old writers, prove parity through the final watermark, then permit the target to accept writes. | Confirm only the current authority can accept effects, including delayed jobs and partitioned old processes. |
| Contract | Remove legacy readers, fields, events and migration-only controls after telemetry proves nonuse through the consumer/replay/rollback horizon. | Prove the forward repair path and retire compatibility explicitly. |

The table illustrates a common decomposition. A bounded maintenance window can be safer when data transforms cannot coexist or the engine would block live traffic. Independent updates of two systems can diverge after partial failure. Use one authoritative transaction, with an outbox or committed CDC position if a second system must receive the effect (ARC-CRIT-001). A nullable field may preserve parse compatibility while changing absent-value behavior. Test old and new readers, writers and replay consumers against semantics, including enum expansion, defaults, unknown fields and old signed payloads.

## Backfill, synchronization and ripcords

- Checkpoint a stable key range and change token. A batch must not advance its durable checkpoint before its effects are committed or replay-safe. Use a conditional write or target compare-and-set keyed by an authoritative version, so a stale scan cannot overwrite newer live data. Bound rows, bytes, lock waits, retry attempts and disk growth.
- For snapshot plus CDC, record their join point exactly. State the delivery and ordering scope, duplicate policy, skew budget, tombstone retention, conflict precedence and the safe action when source log retention overtakes the consumer. Pause on rising lag, lock waits, overloaded storage, or growing drift. Verify missing rows, unexpected rows, deletes, versions and representative business invariants. Equal row counts alone miss swapped or stale values.
- Treat dynamic flags as versioned operational configuration. Define target cohorts, default behavior, order of evaluation, expiry and auditable change authority. A feature flag can pause exposure but does not replace authorization or undo writes.
- For legacy integration, isolate identifier and protocol translation in an adapter with declared ownership and round-trip loss semantics. Capture hidden batch, export, support and external dependencies before retiring the adapter.
- For bulk import/export and cleanup, pin scope and authorization, report per-unit outcomes, avoid trusting uploaded or previously signed data outside its current use context, quarantine bad input, and apply retention, legal holds and bounded verification. Rediscover data eligible for deletion from the authoritative state immediately before deleting it.

## Cutover is a state decision

Record current state, transition owner, old/new candidate and config identities, affected clients, cutover condition, abort owner and stop signals. Before incompatible state exists, routing and binary rollback may be possible if the remaining state is readable and side effects are reconciled. After the new path acknowledges an old-version-incompatible value, keep admission paused or the new writer fenced as necessary and use an owned forward repair, compensating workflow or an explicitly accepted restore with loss analysis. Never describe a route, deployment, or Git revert as reversal of external or committed state.

The [resumable expand-and-contract example](../examples/resumable-expand-contract/README.md) exercises a local same-transaction bridge. A migration with two datastores needs distinct commit and reconciliation evidence.

## Research basis

- Papers 029–031, correctness and testing, establish reversible expansion, version-safe resumability, and domain-level parity before contraction.
- Papers 068–073, compatibility, state/version, synchronization and offset subtopics, establish controlled exposure, version semantics and recoverable copy or replay.
- Papers 134–136, rollout and legacy lifecycle, govern cutover, adapter retirement and handling of mixed versions. Papers 074, 075, 125 and 124 support bulk workflow, scoped cleanup and reconciliation. Paper 047 supplies the local commit boundary for an outbox.
- The table and thresholds are ArcForge synthesis. Use the [knowledge map](knowledge-map.md) to locate exact obligations and select based on the runtime and data invariant.

