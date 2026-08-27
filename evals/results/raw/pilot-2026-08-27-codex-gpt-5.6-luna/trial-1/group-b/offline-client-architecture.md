# Offline-Capable Collaborative Field-Service Architecture

## 1. Decision summary

The requested “cloud backend only” design cannot be correct if the mobile client merely caches API responses. Caching supports offline reads; it does not define durable offline mutations, authority, synchronization, conflicts, revocation, schema migration, or recovery. I will keep implementation ownership on the cloud backend, but the backend contract must explicitly require client durable state and an operation/sync protocol. The client team can implement that contract later; it cannot be treated as an incidental cache.

**Recommendation:** use a server-authoritative field-service backend with a tenant-scoped relational store, a durable per-device operation log/command API, snapshot-plus-delta synchronization with cursors and gap detection, domain-specific conflict policies, resumable attachment storage, and optional WebSocket/SSE hints for online collaboration. The server serializes invariant-sensitive transitions; clients may author offline drafts and queued operations but do not silently override server authority.

No workload, device fleet, geography, offline duration, regulatory scope, or conflict policy was supplied. The values below are explicit starting assumptions and validation targets, not measurements.

## 2. Context and scope

### Actors and journeys

- Field technicians use mobile devices in unreliable or disconnected networks to view assigned work, complete checklists, record measurements, add notes/photos, and request status changes.
- Dispatchers and supervisors collaborate online, reassign work, approve completion, and resolve conflicts.
- Tenant administrators manage technicians, sites, roles, retention, and devices.
- Support/security operators revoke devices, investigate audit trails, and repair quarantined operations.

Cloud backend scope includes identity, tenant/authz, work-order authority, sync, operation dedupe, change history, attachments, realtime hints, audit, observability, backups, and operator repair. Mobile UI/rendering and local-database implementation are out of implementation scope, but their required authority/lifecycle/sync contract is in scope. Product policy for which fields can be edited offline must be confirmed.

## 3. Requirements and ASRs

| ID | Requirement | Proposed measurable acceptance |
|---|---|---|
| O1 | Useful offline work | A technician can open an explicitly provisioned work package, edit permitted fields, and see durable local acceptance while disconnected; restricted actions fail closed |
| O2 | Collaborative correctness | No illegal status transition, lost authorized edit, duplicate operation, or cross-tenant application; conflicts are visible and resolved by policy |
| O3 | Eventual synchronization | Accepted operations converge or become explicitly rejected/conflicted after reconnect; duplicate/reorder/gap/restart tests pass |
| O4 | Tenant/security isolation | Zero cross-tenant reads/writes in API, sync, change log, attachments, notifications, caches, audit, and operator tools |
| O5 | Reconnect/recovery | Snapshot/delta catch-up handles expired cursors and gaps; attachments resume; server restore/reconcile is proven |
| O6 | Device lifecycle | Session expiry, permission change, device revocation, remote wipe limits, local encryption/key recovery, and skipped-version schema migration are defined |
| O7 | Operability | Sync backlog, conflict rate, cursor age, device version, storage pressure, and per-tenant quotas are observable with actionable runbooks |

Initial targets to confirm: online API p99 ≤ 300 ms for ordinary reads, sync acknowledgment p99 ≤ 2 s when online, change freshness p95 ≤ 5 s for online collaboration, and reconnect catch-up completion within a stated time for the provisioned package. These are hypotheses until measured on representative devices/networks.

## 4. Workload and capacity model

Collect active technicians/devices, work orders per tenant, edits/device/day, attachment sizes and upload concurrency, online/offline duration, reconnect bursts, change fan-out, largest tenant, retention, and provider quotas.

Illustrative planning scenarios:

| Dimension | Low | Planning | High/stress | Status |
|---|---:|---:|---:|---|
| online sync requests/s | 20 | 200 | 2,000 | assumed |
| reconnect burst multiplier | 2× | 10× | 50× | unknown |
| queued operations/device | 50 | 500 | 5,000 | product/device limit to confirm |
| attachment upload rate | 10/s | 100/s | 1,000/s | assumed |
| largest tenant share | 5% | 20% | 60% | unknown |
| change-log retention | 7 days | 30 days | 90 days | policy-dependent |

Bound sync request size, batch operations, per-device/tenant pending operations, attachment bytes, server change-log age, worker concurrency, database connections, and outbound buffers. Reconnect storms are a workload event: admit and prioritize by tenant/device, use backpressure and resumable cursors, and do not create an unbounded in-memory fan-out.

## 5. State authority and conflict model

### Authority by entity/operation

| State | Authority while online | Authority while offline | Conflict policy |
|---|---|---|---|
| Work assignment/tenant role | server | read-only cached view with expiry | server wins; queued edits rejected if no longer authorized |
| Work-order lifecycle/status | server transaction | client may propose only permitted transitions | serialized server transition; stale base version becomes rejected/conflicted |
| Checklist independent fields | server after apply | client can edit provisioned fields | field/operation merge when independent; otherwise human resolution |
| Notes/drafts | server after operation apply | client durable draft/log | append/merge with author and version; no silent overwrite |
| Measurements | server after validation | client records signed/identified operation | immutable measurement facts; corrections are compensating entries |
| Attachments | object store metadata + blob | client durable upload queue | content hash/idempotent part upload; metadata conflict is explicit |
| Presence/typing | ephemeral server/realtime | none | TTL only; never business authority |

The server is authoritative for permissions, assignments, legal state transitions, and accepted shared facts. The client is authoritative only for its unacknowledged local operation log and UI state. “Last write wins” is allowed only for fields where product explicitly accepts losing a concurrent value; it is not a general collaboration rule.

## 6. System context diagram

```text
[Technician mobile client]
   | HTTPS sync/auth; optional WebSocket/SSE hints
   v
[API + Sync gateway] ----> [Identity/device service]
   |             |
   |             +--------> [Tenant/work-order relational authority]
   |                         |        |
   |                         |        +--> [Change log / outbox]
   |                         |                    |
   |                         |                    +--> [Realtime fan-out hints]
   |                         +-----------------------> [Audit/telemetry]
   +---------------------> [Object storage for attachments]

[Dispatcher/supervisor web client] --same authz/sync contracts--^
[Support/security operator] -> audited control/reconciliation plane
```

The client is part of the system boundary because it owns durable local operations, keys, rendering of pending/conflict states, and reconnect behavior. A cloud-only diagram that omits those contracts is incomplete.

## 7. Container/runtime architecture

1. **Request/auth boundary:** validates device/user identity, tenant, workspace/package scope, session expiry, device status, and quotas.
2. **Work-order domain service:** owns server state, legal transitions, version checks, tenant authorization, and durable audit.
3. **Sync gateway:** accepts bounded batches of typed operations, deduplicates by `(tenant, device, operation_id)`, applies them in server transactions, returns per-operation outcomes and a cursor.
4. **Snapshot/change-log service:** publishes tenant/workspace-scoped snapshots and ordered deltas; retains enough history for the offline contract and forces full resync after expiry/gap.
5. **Outbox/relay:** couples authority changes to change-log/realtime publication without a cross-system dual write; consumers are idempotent.
6. **Attachment service:** issues scoped upload sessions, validates size/type/checksum, stores encrypted blobs with resumable parts, and links metadata transactionally.
7. **Conflict/reconciliation service:** quarantines unresolved operations, presents deterministic reasons and audit, and supports supervisor repair.
8. **Operator/security plane:** device revoke, permission changes, export/delete, repair, and incident response with separation of duties.

Each component has owner, SLO, capacity limit, runbook, backup/restore duty, cost center, and lifecycle. Realtime transport is an optimization/hint path; durable sync is the source of convergence.

## 8. Data architecture

Authoritative relational data includes tenants, users/devices, work orders, assignments, checklist/measurement facts, lifecycle versions, operation dedupe records, conflict records, and audit events. Every row and query is tenant/workspace scoped. Use constraints/transactions or conditional version checks for legal transitions; do not rely on client validation.

The operation log stores operation ID, tenant/device/actor, entity, base version/vector/sequence, operation type/schema version, payload reference, client timestamp/causal metadata, receipt time, authorization result, and outcome. Sensitive payloads are minimized and encrypted; retention aligns with audit/deletion requirements.

The change log is derived from authoritative commits but durable for the client catch-up window. It has tenant/workspace/sequence ordering, retention, cursor expiry, snapshots, gap detection, rebuild, and deletion semantics. Search/index/cache/presence are derived and rebuildable.

Attachments use object identity/version, checksums, encryption/key ownership, part manifests, quotas, malware/content validation in isolated workers, lifecycle/deletion, and metadata authorization. A blob upload is not considered complete until checksum and metadata association are committed.

Backups are isolated/immutable as appropriate, encrypted, retained, and restore-tested. Restore reestablishes operation idempotency, authority, change cursors, attachment references, tenant policy, and reconciliation; replication alone is not proof.

## 9. Sync/API contracts

```text
POST /v1/sync/operations
  {device_id, workspace_id, base_cursor, operations:[typed operation...]}
  -> {accepted|duplicate|rejected|conflicted per op, server versions, next_cursor}

GET /v1/sync/snapshot?workspace_id=...&package_version=...
  -> signed/versioned authorized snapshot + cursor + expiry

GET /v1/sync/delta?workspace_id=...&cursor=...
  -> ordered changes or cursor_expired/gap_requires_snapshot

POST /v1/attachments/sessions
  -> scoped resumable upload session with size/checksum/expiry
```

Every endpoint authenticates the device/actor, derives trusted tenant/workspace scope, validates schema/version/size, checks resource/action authorization, enforces quotas/deadlines, and returns stable machine-readable errors. Mutations are idempotent by operation ID and request fingerprint; same ID/different payload is a conflict. A sync batch has a maximum count/bytes/time; partial application is reported per operation and never hidden in HTTP success.

Each change carries entity ID, tenant/workspace, server sequence/version, causal/base version where needed, operation/fact type, schema version, actor reference, timestamp, tombstone/deletion marker, and source operation ID. Consumers handle duplicates, reorder, gaps, tombstones, and replay. Do not promise global order when per-entity/workspace order is sufficient.

## 10. Critical flows

### Provision and offline use

Authenticate online → authorize technician and workspace/package → create versioned encrypted snapshot with expiry and package limits → client verifies integrity and stores durable local schema → offline UI clearly labels read/edit permissions, pending operations, and data age. Restricted or high-risk actions fail closed when the grant expires.

### Offline mutation and reconnect

Client writes operation to durable local log and shows `pending_local` only after local commit → reconnect authenticates → sends bounded operations with base version/causal metadata → server rechecks current authorization, schema, invariants, and idempotency → returns `acknowledged`, `rejected`, or `conflicted` per op → client applies authoritative deltas/compensation and advances cursor.

### Concurrent collaboration

Dispatcher and technician edits carry versions/operation IDs. Server transaction applies independent field operations when policy allows, or creates a conflict record with both values, authors, evidence, and resolution choice. Status/assignment transitions serialize on server authority; no client timestamp silently wins.

### Gap/reconnect recovery

Client sends cursor → server returns ordered delta if retained and authorized. If cursor expired, sequence gap, device reset, or schema incompatibility occurs, return `full_resync_required` → client preserves unsent local operations separately, downloads a new authorized snapshot, replays operations through the same apply/conflict path, and reports unresolved results. Never discard unsynced operations silently.

### Attachment

Create scoped session → upload bounded resumable chunks with checksum → server validates and quarantines content → metadata transaction associates accepted blob with entity/version → change event includes metadata, not unbounded blob content → client resumes/reconciles on interruption.

## 11. Performance, scale, and overload

Allocate an initial sync budget across auth/policy, batch validation, DB transaction, change-log read, and response; measure on low-bandwidth/high-latency networks and low-power devices. Use snapshot compression, delta batching, cursor paging, field selection, attachment separation, and adaptive batch sizes.

Limit operations/batch, bytes/request, per-device queue, workspace package size, attachment parts, DB transactions, change-log fan-out, connections, realtime buffers, and conflict-resolution workload. Apply hierarchical quotas and fair scheduling so a reconnecting tenant or device cannot starve others. On overload, defer optional realtime notifications, throttle catch-up, or return retryable backpressure while preserving durable accepted operations. Do not accept an operation when authorization/invariant checks cannot run.

## 12. Reliability and DR

| Failure | Detection/containment | User behavior | Proof |
|---|---|---|---|
| device process death | local DB transaction/checksum and op-log recovery | pending work remains or is explicitly marked lost if storage fails | device lifecycle/corruption tests |
| network outage | bounded local queue, visible offline state | allowed edits continue locally; restricted writes fail closed | airplane-mode/reconnect tests |
| sync/API outage | retry under deadline/backoff; server remains authoritative | pending with age/retry reason; no blind duplicate | outage/duplicate test |
| change-log/WS outage | durable delta cursor and polling fallback | collaboration freshness degrades; data remains correct | cursor/reconnect/gap test |
| DB/region failure | active-passive or cells with tested promotion; no unowned multi-writer | read-only/manual or pending where safe | restore/failover/RPO/RTO drill |
| attachment failure | resumable upload and quarantine | pending attachment with checksum status | interrupted/chunk/replay test |
| bad schema/client version | compatibility window and full-resync/reset path | upgrade required or safe read-only | skipped-version migration test |
| permission/device revocation | deny at sync/apply, expire grant, audit | queued op rejected with reason; remote wipe limits disclosed | revocation/apply-time auth test |
| corruption/operator repair | checksum/invariant/conflict alarms, quarantine | affected item marked for review | restore/reconciliation game day |

Define RTO/RPO separately for authoritative work orders, operation log, change log, and attachments. Restore must validate versions, tenant policy, audit, cursor continuity, checksums, legal state, and reconciliation before writes reopen.

## 13. Security, privacy, and abuse

Use distinct user, device, tenant, service, and operator identities. Device/session credentials are short-lived, audience/tenant/workspace scoped, revocable, and stored in secure platform storage. Offline grants have explicit TTL, package scope, permissions, and data minimization; server reauthorizes every queued operation at apply time. Revocation cannot erase already visible device data; document remote-wipe limits and local deletion behavior.

Enforce tenant/resource/field/workflow authorization in API, snapshot, delta, operation apply, attachment, search, notifications, logs, backups, and support. Never trust client-provided tenant or role. Encrypt transport, server storage, backups, operation payloads, and local data where applicable; manage keys and recovery separately. Redact personal/location/measurement data from telemetry; define retention, deletion, export, residency, and consent while devices are disconnected.

Threat-model stolen/rooted device, token replay, malicious offline operation, stale authorization, tenant escape through cursor or attachment, operation poisoning, duplicate/reorder, oversized batches, attachment malware, sync denial of service, operator misuse, compromised provider, and recovery-system compromise. Rate/concurrency/size limits and quarantine are mandatory.

## 14. Observability and operations

Journey SLIs include authorized snapshot success/freshness, sync acknowledgment and convergence latency, accepted/rejected/conflicted ratio, duplicate/gap/full-resync rate, pending age, change-log lag, attachment completion/corruption, cross-tenant violations (zero), per-tenant/device quota rejections, and restore/RPO/RTO. Correlate tenant/device pseudonym, operation ID, entity/version, cursor, deployment/schema/policy version, and outcome without raw sensitive payloads.

Dashboards cover online/offline cohort, reconnect bursts, queue age, cursor expiry, conflict reasons, hot tenants, storage pressure, attachment egress, realtime buffers, auth/revocation, and cost. Alerts are actionable with owners/runbooks for sync backlog, conflict spike, gap rate, stale changes, security anomalies, failed restore, and schema-version skew. Runbooks include throttling, read-only mode, cursor repair, device revoke, replay/quarantine, restore, and post-recovery reconciliation.

## 15. Delivery, schema, and client compatibility

Version API, operation schemas, snapshots, deltas, conflict rules, and local database migrations. Use expand/contract: add tolerant fields/operations, deploy readers, support old/new writers, backfill/rebuild, validate, switch, and remove only after the maximum supported offline interval plus a safety window. A client that skips versions must have a migration or full-resync/reset path; never reuse field meanings.

Progressively release server and client versions by tenant/device cohort. Monitor convergence, rejection/conflict, p99, auth, storage, and business correctness; abort on invariant or tenant failure. Rollback may not undo accepted offline effects; use forward-compatible schemas, compensating operations, and reconciliation. Feature flags have owners/expiry and cover online/offline combinations.

## 16. Cost and sustainability

Cost drivers are relational storage/indexes, change-log retention, snapshots, object storage/egress, sync CPU/network, realtime fan-out, observability, encryption/key management, backup, and conflict/operator work. Track cost per active device, synchronized work order, operation, attachment GB, and successful convergence. Apply package limits, attachment compression/resizing where product permits, lifecycle/archive, delta compaction after safe snapshot points, quotas, and anomaly alerts.

Keeping realtime as an optional hint path and using bounded sync reduces always-on fan-out cost. A durable change log and conflict service add cost only because offline/collaboration requires recovery evidence; their deletion/rebuild/lifetime rules must be explicit.

## 17. Alternatives and ADRs

| Option | Fit | Consequence |
|---|---|---|
| Cache API responses + reconnect | Online read cache only | Cannot safely represent offline mutations, authority, conflicts, revocation, gap/catch-up, or durable local acceptance; rejected for this requirement |
| Server-authoritative operation log + snapshot/delta | Strong fit for field edits and legal transitions | Requires client durable op log, cursor handling, conflict UI, retention, and reconciliation |
| Full state sync/CRDT for all fields | Useful for selected collaborative text/independent fields | Convergence does not guarantee business semantics, authorization, deletion, or lifecycle; higher storage/client complexity |
| Peer-to-peer/local-first authority | Useful only with explicit peer/offline collaboration requirements | Harder trust, revocation, conflict, audit, and recovery; not justified by current prompt |

**ADR:** reject cache-only semantics; choose server authority plus typed durable operation log and snapshot/delta protocol. Use field/operation merges only where product declares the losing-value rule. Add CRDT/OT for a named text-like field only after a semantic convergence experiment.

## 18. Risks and open questions

1. Which work-order fields/actions are allowed offline, and which require online approval? Product/domain owner.
2. Maximum offline duration and package size/retention? Product/SRE/data owner.
3. Conflict policy for assignments, statuses, measurements, notes, and deletes? Domain owner with technician/dispatcher review.
4. Device security posture, local backup, managed-device/remote-wipe capability? Security/mobile owner.
5. Jurisdiction, location/health/safety data, residency, deletion and audit obligations? Legal/compliance owner.
6. Device/network/fleet distribution and reconnect bursts? Platform/SRE owner.
7. Attachment formats, malware scan, checksum, and egress limits? Storage/security owner.

## 19. Validation plan

Build a vertical slice with one tenant, work order, checklist field, status transition, operation ID, snapshot, delta cursor, and one resumable attachment.

Validate:

- durable local operation acceptance, process death, corrupt state, quota/eviction, encryption/key expiry, and schema skip;
- duplicate, reorder, concurrent, stale-base, tombstone/resurrection, permission-revocation, and full-resync behavior;
- authorization/tenant isolation at snapshot, delta, apply, attachment, jobs, search, audit, export, and support paths;
- online/offline/reconnect and low-bandwidth/high-latency performance on representative devices;
- reconnect storms, bounded batches/queues/buffers, fairness, backpressure, cancellation, and attachment interruption;
- DB/region/provider failures, change-log rebuild, restore/RPO/RTO, checksums, and post-restore reconciliation;
- contract/version-skew tests across old/new clients and server schemas;
- usability/accessibility of pending/rejected/conflicted/offline states and clear data-age/permission messaging.

No item is “verified” until the relevant experiment or drill is run and its result retained.

## 20. Change slices

1. **Authority contract:** classify entities/fields/operations, offline allowance, server authority, conflict rules, tenant/security, and retention.
2. **Sync slice:** implement typed operation ID/dedupe, server transaction/apply, snapshot/delta cursor, gap/full-resync, and per-operation outcomes.
3. **Collaboration slice:** add change log/outbox, optional realtime hints, conflict records/UI contract, audit, and repair.
4. **Attachment/device slice:** resumable checksummed blobs, encrypted local/server lifecycle, quotas, revocation, and skipped-version migration.
5. **Reliability slice:** overload/backpressure, restore/reconciliation, fault injection, observability, runbooks, and progressive rollout.
6. **Advanced merge slice:** only for a named field where CRDT/OT or another merge mechanism passes semantic, authorization, deletion, and undo tests.

**Decision:** a cache-then-reconnect mobile client is insufficient. Implement the cloud backend around server authority, durable operation identities, bounded snapshot/delta synchronization, explicit conflict/revocation/migration semantics, and tested reconciliation; require the mobile client to honor that contract.
