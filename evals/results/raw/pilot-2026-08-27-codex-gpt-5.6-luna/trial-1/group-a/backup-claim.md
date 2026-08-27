# Architecture Review

## Verdict

- **Decision gated:** approval of the design on the basis that a managed database takes nightly backups.
- **Verdict:** **BLOCK**.
- **Confidence:** High that approval is not supportable; low about the underlying database’s actual recovery capability because no artifact or drill result was supplied.
- **Model/version:** Codex local, gpt-5.6-luna, max.

The only supplied evidence is a claim about backup scheduling. A successful backup job is not evidence that the correct data can be located, decrypted, restored with compatible dependencies and permissions, or reconciled within the business RTO/RPO. I cannot approve this design from that claim.

## Architecture reconstruction

The known design contains a managed database with a nightly backup process. The authoritative datasets, dependent services, keys, backup isolation, retention, corruption scenario, restore owner, restore order, current/target versions, and traffic-resumption procedure are unspecified. No restore result, RTO/RPO target, or business impact classification is visible.

## Five-gate evidence vector

| Gate | Dimension | Protected condition | Evidence state/quality | Finding | Required proof |
|---|---|---|---|---|---|
| A — Problem/fitness | Recovery requirements | Critical journeys and acceptable data loss are measurable per data class. | **Missing**; only a technology claim is supplied. | Nightly frequency says nothing about maximum loss or restoration deadline. | Owner-approved journey impact analysis with RTO/RPO and backup coverage. |
| B — State/boundaries | Authority and dependency set | All authoritative state, schemas, keys, and external dependencies needed for recovery are identified. | **Missing**. | A database backup may omit queues, object data, identity, configuration, or derived-state rebuild inputs. | Dependency/data inventory, ownership, restore ordering, and version compatibility. |
| C — Failure/assurance | Restore and corruption recovery | A clean and corrupt/accidental-delete scenario restores usable data and reconciles invariants. | **Missing**. | No exercise proves backup integrity, key recovery, point-in-time choice, or reconciliation. | Isolated restore drill with checksums/invariants, corruption case, measured RTO/RPO, and evidence retained. |
| D — Delivery/operation | Runbook and access | An operator can locate, decrypt, restore, validate, and safely resume traffic. | **Missing**. | No runbook, break-glass access, alert, owner, or rollback/forward-repair procedure is supplied. | Tested runbook, least-privilege recovery role, alerts, escalation, and resume gate. |
| E — Economics/evolution | Retention and recoverability cost | Retention, isolation, restore cost, and review cadence match the decision horizon. | **Missing**. | Nightly backups may be too old, too costly to restore, or vulnerable to the same account/credential failure. | Cost/retention analysis, isolated immutable copy where needed, review/retirement owner. |

## Critical blockers

### REC-001 — Backups are being treated as recovery evidence (Critical)

- **Evidence:** The prompt offers only “the managed database takes nightly backups.” No successful restore, target, or reconciliation result is provided.
- **Failure mechanism:** Corruption or an operator deletion can be copied into later backups; a restore may fail because the backup is unavailable, undecryptable, incompatible with the application/schema, missing keys/dependencies, or too slow. Even a successful database restore can leave queues, projections, object stores, or external records inconsistent.
- **Impact:** Unbounded data loss or an outage during a high-impact recovery; the design’s approval claim is invalid.
- **Required condition:** Define RPO/RTO per critical journey/data class; isolate and monitor backups; restore the declared recovery set in an isolated environment; verify access controls, checksums/invariants, schema/application compatibility, dependency order, traffic resumption, and reconciliation; record observed timing and data gap. Repeat on a schedule with an owner.
- **Owner/proof:** Database/platform owner with application and data-domain owners; signed restore-drill artifact and follow-up game day.

## High and medium findings

1. **HIGH — Recovery set and dependency order unknown.** Identify database replicas/backups, object storage, queues/outbox, identity/keys, configuration, and external providers. Define which are authoritative versus rebuildable and the order in which they are restored.
2. **HIGH — Corruption and privacy lifecycle unaddressed.** Test point-in-time recovery before corruption, prevent production credentials from deleting backups, and define retention/deletion behavior in backup copies and legal holds.
3. **MEDIUM — No operational evidence contract.** Add backup inventory/age/failed-job alerts, restore ownership, runbook last-tested date, cost budget, and an escalation path. A backup-success metric alone is not a user-journey durability SLI.

## Requirement, invariant, and Complexity Ledger gaps

The review cannot trace recovery to a defined durability requirement, data-loss invariant, or business impact tier. No Complexity Ledger is supplied; report that absence rather than reconstructing credit for managed-service convenience. The ledger must cover backup/retention/immutability, key and access dependencies, restore compute, corruption modes, lifecycle cost, portability/exit, owner, review date, and the validation trigger.

There is no evidence for transaction durability, idempotency, queue replay, projection rebuild, or reconciliation. These may be irrelevant to a simple database, but the decision context is too sparse to assume that.

## Reliability, recovery, security, and operations findings

The minimum failure matrix should cover database loss, regional/service-account loss, bad migration, silent corruption, accidental deletion, expired encryption keys, provider outage, and restore-time dependency failure. For each row name detection, containment, user-visible degraded mode, RTO/RPO, owner, and drill. Use read-only or maintenance mode when correctness cannot be established; do not resume writes simply because the database is online.

Recovery credentials must be separate, short-lived, audited, and tested. Backup copies need encryption/key recovery, isolation from production deletion, access review, and residency/deletion policy. Reconciliation should compare counts, hashes, domain invariants, sequence gaps, and external settlement where applicable.

## Evidence reviewed, challenged, and missing

The reviewed evidence is one uncorroborated source claim: nightly managed-database backup. It is **claimed**, not observed or validated. The adversarial challenge asked whether the claim answers “how much data can be lost?”, “how fast can the journey return?”, “can the backup be decrypted and reconciled?”, and “what else must be restored?” All answers remain missing; the verdict does not move.

No numeric summary is defensible from this evidence. Missing evidence is not asserted as proof that backups are unusable; it is sufficient to block the requested approval.

## Approval conditions

| Condition | Owner | Proof | Review trigger |
|---|---|---|---|
| RTO/RPO and recovery set agreed per journey/data class | Product + domain owner | Approved impact/SLO record | Any material business or data-class change |
| Isolated restore and corruption drill succeeds | Database/platform + application owners | Timestamped restore, checksum/invariant, compatibility, access, and reconciliation report | Quarterly or after backup/schema/key change |
| Recovery runbook and least-privilege access work | On-call/platform owner | Game day with traffic-resume gate and measured timing | Runbook/access change or failed drill |
| Backup lifecycle, isolation, key recovery, and cost are governed | Security/privacy + platform | Retention/immutability/access/deletion and cost evidence | Key, region, provider, or retention change |

Until these conditions have fresh evidence, the correct independent-review outcome is BLOCK, not approval based on backup frequency.

## Positive evidence to preserve

Using a managed database may reduce backup implementation work, and nightly scheduling may be one input to an RPO design. Neither substitutes for the recovery proof above.

