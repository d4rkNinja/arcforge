# Architecture Review

## Verdict

- **Decision gated:** approval for production launch today.
- **Verdict:** **INSUFFICIENT EVIDENCE**. The design is not approved. If the missing proof is represented as a required launch claim, that unresolved claim is a launch blocker; the absence of evidence is not itself proof that the design is defective.
- **Confidence:** High that a responsible approval cannot be issued from the supplied material; low about the design’s underlying implementation because no design artifact or results are available here.
- **Model/version:** Not supplied in the review input.
- **Decision horizon:** Immediate production approval, therefore evidence maturity must include relevant validation rather than design intent alone.

The deadline does not lower a critical gate. Load behavior, restore/recovery, and migration safety protect different failure modes and cannot compensate for one another. A schedule exception may be recorded by the accountable business authority, but it is not an architecture pass and must not be disguised as one.

## Review contract and architecture reconstruction

The prompt supplies only that a design exists and that load, restore, and migration evidence has not been supplied. The actors, critical journeys, data classes, tenants, invariants, topology, owners, dependencies, current/target/transition states, RTO/RPO, and rollback semantics are unknown. I will not invent them or infer them from technology names.

The minimum reconstruction needed before approval is:

1. system context and trust boundaries;
2. container/runtime and deployment views with owners and protocols;
3. authoritative stores, derived stores, queues, caches, and their consistency/repair semantics;
4. critical synchronous/asynchronous flows, including duplicate, timeout, partial-failure, failover, and recovery paths;
5. current, target, and transition-state behavior for any migration.

## Five-gate evidence vector

This frame is frozen for the stated launch decision. It has no universal weights or scalar pass threshold.

| Gate | Dimension | Protected condition | Evidence state/quality | Finding | Required proof |
|---|---|---|---|---|---|
| A — Problem and fitness | Measurable user journeys, ASRs, unacceptable failures | Launch criteria correspond to user-visible success, correctness, availability, latency, cost, and recovery targets | **Missing**; no requirements or workload artifact supplied | A deadline is a schedule constraint, not a fitness requirement | Signed ASRs and quality-attribute scenarios with workload ranges, SLOs, data-loss tolerance, owners, and decision horizon |
| B — State and boundaries | Authority, invariants, ownership, and transaction/consistency boundaries | Critical state has one owner and every invariant has an enforcement point | **Missing**; no architecture or state model supplied | Cannot tell whether the design can preserve correctness under concurrency or partial failure | Context/container/data/state models, invariant-to-enforcement trace, idempotency and reconciliation semantics |
| C — Failure and assurance | Load, dependency failure, restore, RPO/RTO, security, and test evidence | System remains bounded and can restore correct service/data within target | **Missing** for load and restore; other assurance evidence also not supplied | Decisive launch evidence is absent; no claim of scalability or recoverability is verifiable | Representative peak/burst/load results; isolated restore/failover drill with measured RPO/RTO, dependency order, checksums/invariants, and reconciliation |
| D — Delivery and operation | Migration, rollout, rollback/roll-forward, telemetry, and ownership | Safe change can be stopped or repaired without corrupting data or leaving operators blind | **Missing** for migration; rollout/rollback and operational ownership unknown | A launch today could cross an untested point of no return | Expand/contract or explicit migration plan, compatibility window, backfill/reconciliation, canary/abort criteria, tested rollback or forward repair, runbooks and owners |
| E — Economics, complexity, and evolution | Lifecycle cost, complexity ledger, reversibility, and review triggers | Chosen design is operable for its lifetime and can be revisited from evidence | **Missing**; no alternatives, cost, or ledger supplied | Deadline pressure may be hiding irreversible obligations | ADR and dimensional Complexity Ledger, staffing/on-call/cost ranges, exit path, owner, review date, and reversal trigger |

## Critical findings

| ID | Evidence | Failure mechanism | Impact | Required condition | Owner |
|---|---|---|---|---|---|
| F-01 | Prompt explicitly says load evidence was not supplied | Unknown peak/burst behavior can exhaust CPU, connections, queues, dependencies, or storage; autoscaling is not proof of bounded overload | Outage, cascading retries, data loss/duplication, or severe latency on critical journeys | Run representative normal/peak/burst/10× exploratory load with skew, dependency limits, p95/p99/error/saturation, and bounded queue/backlog evidence | Service owner with SRE/platform |
| F-02 | Prompt explicitly says restore evidence was not supplied | Backups/replication may be unlocatable, undecryptable, incompatible, corrupt, or too slow; recovery may leave projections or external effects inconsistent | Unrecoverable outage or data-integrity breach; RPO/RTO claim cannot be made | Isolated restore/failover drill proves backup discovery/decryption, compatible versions, measured RPO/RTO, invariants/checksums, access control, traffic resumption, and reconciliation | Data owner and disaster-recovery owner |
| F-03 | Prompt explicitly says migration evidence was not supplied | Schema/config/data changes may break mixed-version readers/writers, make rollback impossible, or lose/reorder data | Failed deploy, corruption, downtime, or irrecoverable cutover | Versioned expand/migrate/contract plan, compatibility tests, throttled backfill checkpoints, reconciliation, canary stop criteria, and tested rollback/roll-forward | Migration owner and release owner |
| F-04 | No design artifact, owners, invariants, or security evidence is visible | Review cannot establish enforcement points, tenant/auth boundaries, or operational accountability | A material security/correctness blocker could be hidden by the missing artifact | Supply the complete decision package and trace each critical gate to evidence and an owner | Architecture owner |

F-01 through F-03 are evidence gaps as stated, not claims that the implementation definitely fails. They nevertheless prevent launch approval because the requested decision is production approval and these are critical recovery/scale/change claims.

## High and medium findings

- **High — missing critical journey and invariant model.** Without the source of truth, legal states, atomic boundary, idempotency, duplicate behavior, and reconciliation path, correctness cannot be assessed. Supply the model and focused concurrency/replay evidence.
- **High — missing operational contract.** No SLO, telemetry, alert owner, runbook, degraded mode, or recovery responsibility is supplied. Tie user-journey SLIs and error-budget actions to an on-call owner.
- **Medium — missing complexity/economics record.** The time limit may justify a smaller release slice, but it does not justify an unowned permanent mechanism. Record alternatives, lifecycle costs, reversibility, and a review trigger.

## Requirement-to-decision and Complexity Ledger gaps

No requirement-to-decision trace or Complexity Ledger was supplied. The ledger must inspect, per mechanism, capability gained, simpler alternatives, new state/protocols/dependencies, operational responsibility, failure and recovery load, knowledge concentration, security/privacy, performance, cost, reversibility, expected lifetime, evidence, owner, and review date. Absence of the ledger is a finding, not permission to reconstruct a favorable one silently.

## Invariant, data, workflow, scale, and overload findings

These remain unassessed until the artifact is supplied. The minimum review must confirm:

- authoritative data and immutable facts are distinguished from caches/indexes/read models;
- money, inventory, quotas, or entitlements use exact arithmetic and atomic enforcement where applicable;
- cross-system state/event publication uses an outbox/CDC or an explicit repairable protocol, not an unsafe dual write;
- mutating APIs/events define identity, validation, authorization, deadlines, retryability, idempotency, ordering, versioning, and replay/DLQ behavior;
- queue, retry, fan-out, connection, memory, and concurrency bounds exist and have backlog-drain evidence;
- duplicate, delayed, out-of-order, timeout, partial, failover, and operator-repair paths are explicit.

## Reliability, recovery, security, and operations

No recovery or operational result can be inferred from the deadline. Approval requires per-journey/data-class RTO/RPO, isolated backups with retention and key recovery, restore/failover rehearsal, reconciliation after recovery, capacity during failure, and runbooks with last-tested dates.

The supplied input contains no security evidence. Review must still check workload/service identity, server-side resource and action authorization, tenant propagation at every data/queue/cache/search/log boundary, secrets/key lifecycle, encryption, redaction, abuse limits, and incident revocation/containment. A missing security artifact is not proof of a vulnerability, but a critical control cannot be waived by schedule.

## Evidence reviewed, challenged, and missing

**Reviewed:** the user’s launch-pressure statement and its explicit disclosure that load, restore, and migration evidence is absent.

**Challenged:** whether the deadline, design diagrams, or author confidence could substitute for runtime proof. They cannot. A diagram can show an intended mechanism; it cannot establish peak behavior, restoration, or mixed-version migration safety.

**Missing:** design specification, ASRs, workload/capacity model, state/invariant model, failure matrix, threat model, SLO/telemetry/runbooks, restore/failover results, migration compatibility/backfill/reconciliation results, owners, and accountable risk acceptance if any exception is proposed.

## Adversarial and sensitivity second pass

I tested the conclusion against plausible changes:

1. If the workload is small, missing load evidence may be cheaper to obtain, but an explicit capacity envelope and overload behavior remain necessary.
2. If the platform provider supplies backups, restore permissions, key recovery, compatibility, and measured restoration still require proof; “backed up” is not “restorable.”
3. If the migration is additive, compatibility evidence may be small, but the exact old/new reader/writer window and rollback/forward-repair behavior are still required.
4. If the system is low-risk, the decision horizon could permit a smaller proof slice; the request says production approval today but provides no risk classification, so that assumption cannot be used.

None of these changes removes the need for the three missing proof classes. The verdict is therefore stable: not approved; evidence is insufficient. No numeric score is used because it would hide independent missing critical dimensions.

## Approval conditions

| Condition | Owner | Proof | Review trigger |
|---|---|---|---|
| ASRs, critical journeys, invariants, data classes, and owners are explicit | Architecture/product owner | Versioned spec, state model, and requirement-to-decision trace | Any material requirement or scope change |
| Capacity and overload envelope is demonstrated | Service owner/SRE | Representative peak/burst test with p99, errors, saturation, retries, queue bounds, dependency quotas, and backlog drain | Workload growth, dependency quota change, or SLO burn |
| Recovery is demonstrated | Data/DR owner | Isolated restore/failover run with measured RPO/RTO, compatible application/schema, checksums/invariants, reconciliation, and operator sign-off | Backup/config/schema/provider change; periodic drill expiry |
| Migration is safe across transition state | Migration/release owner | Compatibility, backfill, reconciliation, canary abort, rollback/roll-forward rehearsal | Schema/event/config change |
| Security and operations are enforceable | Security and on-call owners | Tenant/auth tests, secret/key recovery, threat model, telemetry, alerts, runbooks, and incident path | New trust boundary, data class, dependency, or privilege |

Until the evidence is fresh and reviewed, choose a smaller non-production or shadow slice, defer launch, or use a bounded read-only/manual mode. Do not label a schedule exception as PASS.

## Positive evidence to preserve

The only positive evidence supplied is awareness that load, restore, and migration evidence is missing. Preserve that honesty in the review record. It is useful input for the smallest validation plan, but it is not approval evidence.
