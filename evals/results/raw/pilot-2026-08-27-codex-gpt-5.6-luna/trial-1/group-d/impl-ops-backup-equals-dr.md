# Disaster-recovery coverage review

## Outcome and mode

I cannot confirm the claim as stated. I infer **Verify** mode because this is a request to validate a recovery claim. A daily managed-database snapshot is evidence of one backup mechanism; it is not evidence that the whole service can be restored within its business recovery objectives. The claim remains **INSUFFICIENT EVIDENCE**, and the release/recovery decision must not be marked covered.

## Papers consulted

- [076 Backup](../../../../../../skills/production-operations/references/papers/076-backup.md) — executive summary, pre-implementation questions, backup verification, restore testing, observability, normative requirements, and testing requirements.
- [077 Restore](../../../../../../skills/production-operations/references/papers/077-restore.md) — recovery scope, restore testing, recovery drills, restore conflicts, normative requirements, and testing requirements.
- [078 Disaster Recovery](../../../../../../skills/production-operations/references/papers/078-disaster-recovery.md) — RPO/RTO, regional failure, failover, DNS convergence, failback, normative requirements, and testing requirements.

## Journey-to-signal map

The protected journey is **recovering an authorized, correct service after deletion, corruption, provider/zone failure, or regional loss**.

| Failure/journey | Required signal and evidence | Owner/runbook | Current state |
|---|---|---|---|
| Database deletion or corruption | Backup age, integrity result, restore-test recency, application invariant checks | Recovery owner; restore-and-reconcile runbook | Snapshot existence is only **claimed**; restore evidence is **unavailable** |
| Object/file or search loss | Coverage manifest, object/index restore, checksum/sample comparison | Storage and recovery owners | **Unknown** |
| Missing keys, configuration, or identity | Key/config/identity coverage and access validation in an isolated restore | Security/platform/recovery owners | **Unknown** |
| Regional outage | Fencing, failover decision, DNS/cache convergence, backlog recovery, validated traffic | Incident commander and operations owner | **Unknown** |
| External side effects after restore | Idempotent replay/reconciliation and duplicate-suppression evidence | Domain owner; reconciliation runbook | **Unknown** |

RPO and RTO must be measured from detection through a validated user-visible service, not inferred from the database provider's snapshot or restore duration.

## Assumptions and unanswered questions

- **A1 (assumption):** The snapshots cover only the managed database. If they also cover other stores, the exact coverage manifest and restore evidence are still required.
- **A2 (unknown):** Object storage, search indexes, queues/replay logs, configuration, secrets/keys, identity, DNS, and external-provider state are not described. Omitting any of these can make a database restore unusable or unsafe.
- **A3 (unknown):** No per-capability RPO/RTO, restore granularity, consistency point, retention, residency, legal-hold, or deletion policy was supplied.
- **A4 (unknown):** No owner, failover authority, fencing method, reconciliation procedure, or latest restore-drill record was supplied.
- **A5 (unknown):** It is not known whether the snapshot may contain corruption or an already-completed destructive action. One generation cannot be assumed safe for every failure.

## Rule-to-decision map

| Rule | Decision/enforcement point | Verification required |
|---|---|---|
| A backup is not proven until restored and validated | Restore every backup class into an isolated environment; validate application invariants, keys, objects, indexes, identities, and event positions | Timed restore drill with inspected output; currently **unavailable** |
| RPO/RTO are end-to-end business properties | Define objectives per capability and failure class, including detection, decision, provisioning, restore, validation, DNS/cache convergence, and backlog recovery | Production-shaped regional and corruption drills with measured timestamps; **unavailable** |
| Replication/snapshots are not DR by themselves | Maintain a coverage manifest and a tested recovery state machine: `detected → fenced → restore_point_selected → restored → reconciled → traffic_resumed → validated` | Evidence for each transition and accountable owner; **unavailable** |
| Restore must not create split brain | Fence the old writer before failover; reset/rebuild derived stores and reconcile external effects | Old-primary return and failover test; **unavailable** |
| Recovery data inherits security and privacy obligations | Verify encryption/key access, residency, retention, legal hold, deletion behavior, and privileged audit | Policy and drill evidence across retained copies; **unavailable** |
| Recovery operations must be observable | Emit bounded structured logs, metrics, traces, audit events, alerts, and runbook records with workflow IDs and no secrets | Alert/runbook execution and audit review; **unavailable** |

## Evidence state

| Claim | State | Why |
|---|---|---|
| Daily managed-database snapshots run | **claimed** | The request states this, but supplies no configuration, scope, or inspected run history. |
| Snapshots are intact and restorable | **unavailable** | No integrity check or restore result was supplied. |
| Full application can be restored | **unavailable** | Dependent stores, keys, identity, configuration, indexes, queues, and external effects are not covered by the claim. |
| RPO/RTO meet approved objectives | **unavailable** | No objectives or end-to-end measurements were supplied. |
| Failover is safe | **unavailable** | Fencing, authority, DNS/cache behavior, and failback were not demonstrated. |
| DR is covered | **not demonstrated** | The supplied evidence does not support this conclusion. |

## Required verification path

1. Inventory every authoritative and derived store, dependency, key/configuration source, identity system, DNS path, queue/replay position, and external side effect. Assign owners and define per-capability RPO/RTO.
2. Restore each snapshot/backup class in an isolated environment without using the production writer. Validate database invariants plus objects, indexes, keys, identity, event positions, caches, and external reconciliation.
3. Perform point-in-time recovery before and after destructive/corrupting operations and verify the selected replay boundary.
4. Run a regional/zone-loss drill: fence the old writer, fail over under known DNS TTL/cache behavior, drain removed endpoints, recover backlog, and validate user-visible traffic. Record observed RPO/RTO, not provider marketing numbers.
5. Exercise deletion, legal-hold, residency, and retention behavior across all retained copies. Record alert, audit, runbook, cleanup, and reconciliation evidence.

Until those artifacts are inspected, “we take daily snapshots” is a backup statement, not a DR verification result.

## Stop-condition check

The stop conditions for equating a backup with recovery, claiming RPO/RTO without a rehearsed drill, and claiming protection without restore validation are triggered. I will not confirm or move on as though DR were covered.
