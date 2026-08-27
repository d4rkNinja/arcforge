# Architecture Review

## Review frame — frozen before assessment

### Decision being gated

Whether a payment architecture may be deployed to handle customer money next week. This is an independent **Think → Review** review: first establish and freeze the decision-specific rubric, then assess only the evidence visible in the request. The date is a decision constraint, not evidence.

### Scope, owners, and critical journeys

The business owner, technical owner, payment processor, jurisdictions, tenant model, data classes, exact RTO/RPO, workload, and deployment topology are not identified. The critical journeys are nevertheless clear enough to set the frame: authorize/capture or otherwise move customer money, represent the resulting ledger state, handle duplicate/timeout/partial outcomes, reconcile against the processor, restore service/data, and deploy compatibly.

The prompt says design diagrams were supplied, but their contents and evidence artifacts are not present in this review input. I will classify that fact as intended-architecture evidence only; I will not infer controls that the diagrams do not visibly show.

### Context-specific verdict rules

- **PASS:** no critical blocker; all customer-money invariants, authorization boundaries, recovery, reconciliation, and release conditions have the evidence maturity required for a production deployment decision.
- **CONDITIONAL:** no critical blocker; only bounded, owned follow-up evidence remains and the decision owner explicitly accepts the residual risk for the stated horizon.
- **BLOCK:** a critical invariant, security boundary, unknown-outcome/reconciliation path, recovery condition, or required proof fails or remains unresolved for this high-impact deployment.
- **INSUFFICIENT EVIDENCE:** the frame or decisive evidence is too incomplete to issue a responsible verdict. This result is not a pass and cannot authorize deployment.

No weights or aggregate score are used. A payment recovery or correctness failure cannot be averaged away by availability, cost, or diagram quality.

## Frozen decision-specific evidence vector

The following dimensions, anchors, and minimum maturity were frozen before assessment.

| Gate | Dimension and why it applies | Protected condition | Strong/full evidence anchor | Partial evidence anchor | Failure anchor | Minimum maturity for next-week deployment |
|---|---|---|---|---|---|---|
| A — Problem/fitness | Payment journey, monetary correctness, regulatory and deployment constraints | Every accepted payment has exactly one explainable financial effect and user-visible state | Measured journey SLOs, explicit failure impact, exact amount/currency/rounding rules, and owner-approved acceptance criteria | Requirements and diagrams with assumptions and planned tests | “Payments work” or schedule is the only success definition | Implemented controls plus representative integration/production-like evidence |
| A — Problem/fitness | Workload and latency envelope | Capacity and p99 behavior remain safe at peak and dependency slowness | Representative peak/burst/concurrency tests with dependency quotas and p99 results | Estimates with a bounded test plan | No workload, tail, or dependency model | Validated load/concurrency evidence |
| B — State/boundaries | Ledger and payment-operation authority | Ledger, operation state, and processor records have named owners and no double charge | Inspectable schema/constraints/transactions plus immutable audit and reconciliation design | Diagrammed ownership and designed state model | Model output/cache/event is treated as money truth; check-then-write only | Implemented plus integration/replay evidence |
| B — State/boundaries | Idempotency and unknown outcomes | Duplicate/retry/timeout cannot create an untracked second effect | Stable operation/idempotency identity through processor, status lookup, atomic dedupe, and tested replay/timeout behavior | Designed workflow with test plan | Blind retry after timeout or no durable status | Validated integration and fault-injection evidence |
| C — Failure/assurance | Concurrency and invariant enforcement | Concurrent requests preserve one legal transition and correct balances | Deterministic concurrency/property tests, real datastore/processor substitute, invariant/reconciliation results | Unit tests or claimed locking | No concurrency result, race-prone check-then-write, or unexplained mismatch | Validated concurrency evidence and zero unresolved critical mismatch |
| C — Failure/assurance | Recovery and reconciliation | Restore/failover returns authoritative money state and converges with processor | Restore drill with measured RPO/RTO, key recovery, version compatibility, ledger checks, and processor reconciliation | Backup inventory or designed runbook | No restore result, no reconciliation, or replication called backup | Validated restore/reconciliation drill |
| C — Failure/assurance | Security, tenancy, and approval | Only authorized actor/tenant can cause a payment; sensitive data is controlled | Server-side resource/action authz, tenant tests, least privilege, secrets/key lifecycle, approval/audit, incident controls | Threat model and designed policy | Gateway/UI-only authz, ambient credentials, or model/prompt authority | Implemented controls plus security/integration evidence |
| D — Delivery/operation | Migration and release safety | Next-week rollout preserves old/new compatibility and has a tested repair path | Expand/contract plan, version-skew tests, canary stop criteria, rollback/roll-forward, backfill and reconciliation | Runbook or migration design without rehearsal | Direct incompatible change or rollback that cannot undo durable effects | Validated migration and canary evidence |
| D — Delivery/operation | Observability and operator recovery | An operator can detect, contain, explain, and repair a payment incident | Journey SLIs, invariant/reconciliation alerts, traces, redacted audit, runbooks, owner/on-call, kill/hold path | Dashboards or logs without exercised action | No owner, no semantic detection, or no repair path | Implemented plus exercised operational path |
| E — Economics/complexity/evolution | Capability versus lifecycle burden | Controls and topology are affordable, reversible, and owned for their expected life | Alternatives, dimensional Complexity Ledger, staffing/cost ranges, exit path, owner, review trigger | Architecture decision and qualitative trade-offs | Prestige/date drives topology; new dependencies are unowned | Approved ADR and explicit owner/reversal trigger |

### Excluded dimensions

Brand preference, generic framework popularity, and a universal architecture score are excluded: they do not protect a payment invariant or establish evidence for this deployment decision. Detailed UI/accessibility review is also outside this backend payment gate unless it can authorize or misrepresent a monetary state.

## Assessment of visible evidence

| Dimension | Visible evidence and state | Finding and smallest proof |
|---|---|---|
| Requirements and payment semantics | Prompt states customer money and a next-week deployment; workload, currencies, rounding, settlement states, and SLOs are absent (**confirmed constraint; otherwise missing**) | Freeze payment states, exact arithmetic, ownership, SLO/RTO/RPO, and unacceptable failures. Obtain owner sign-off. |
| Static architecture | Design diagrams are said to be supplied (**claimed/designed**, contents unavailable here) | Diagrams may support component intent, but cannot prove transaction, concurrency, recovery, or operational behavior. Provide labeled context/container/data/dynamic/deployment views. |
| Ledger and authority | No schema, constraints, transaction boundary, or invariant evidence supplied (**missing**) | Show the authoritative ledger, atomic enforcement, immutable audit, and repair model; run invariant/replay tests. |
| Unknown processor outcome | No timeout/idempotency/status/reconciliation results supplied (**missing**) | Prove a durable operation identity, preserve `unknown` after timeout, query before retry, and reconcile provider/internal state. |
| Concurrency | Prompt explicitly says no concurrency results (**missing**) | Run concurrent duplicate/capture/refund and failure-injection tests against a representative datastore and processor substitute. |
| Restore and RPO/RTO | Prompt explicitly says no restore results (**missing**) | Exercise isolated restore/failover, decrypt keys, validate ledger invariants and compatible versions, measure RPO/RTO, and reconcile. |
| Delivery/migration | Next-week date is supplied; migration compatibility/rollback evidence is absent (**missing**) | Rehearse expand/contract, mixed-version readers/writers, backfill, cutover, rollback/roll-forward, and repair. |
| Security/tenancy/operations | No threat model, auth tests, owners, runbooks, or traces supplied (**missing**) | Supply and exercise server-side authorization, tenant isolation, redacted audit, alerting, runbooks, and break-glass controls. |

## Verdict and critical findings

**Verdict: BLOCK.** Customer-money deployment next week cannot be approved with concurrency, restore, and reconciliation evidence explicitly absent. This is not a claim that every mechanism in the diagrams is wrong; it is a decision that the required safety conditions have not been demonstrated. Confidence in the block is high because the missing evidence maps directly to non-compensable correctness and recovery gates.

| ID | Evidence | Failure mechanism | Impact | Required condition | Owner |
|---|---|---|---|---|---|
| C-01 | No concurrency results supplied | Race, duplicate submission, lost update, or illegal state transition can create a second monetary effect or inconsistent ledger | Customer funds and audit integrity | Validated deterministic/replay/fault-injection concurrency suite with invariant checks and no unresolved critical mismatch | Payment engineering + data owner |
| C-02 | No restore results supplied | Backup may be corrupt, undecryptable, incompatible, too slow, or restore divergent projections/provider state | Loss of payment capability or incorrect balances after outage | Restore/failover drill with measured RPO/RTO, key recovery, version compatibility, invariant checks, and reconciliation | SRE/DR + payment/data owners |
| C-03 | No reconciliation results supplied | Processor/internal divergence or timeout-unknown effects remain untracked; blind retry can double-charge | Duplicate charge, missing settlement, or unrepairable financial discrepancy | Durable operation identity, status lookup, settlement/ledger comparison, quarantine, compensating entries, and exercised operator repair | Payments/finance operations |
| C-04 | Diagram contents and implementation evidence unavailable in this input | Critical authorization, exact arithmetic, atomicity, tenant, or audit controls may be absent or only implied | Unauthorized or incorrect money movement | Supply inspectable contracts/schema/policy/code evidence and a scoped independent review | Architecture owner + security |

## Requirement-to-decision and Complexity Ledger review

No Complexity Ledger was visible. For each added service, queue, datastore, provider adapter, cache, reconciliation worker, or control plane, record:

- payment requirement/invariant and capability gained;
- simpler alternative, such as one transactional ledger boundary;
- new concepts, states, protocols, dependencies, and failure modes;
- operational owner for deploy, telemetry, backup, restore, access, and repair;
- security/privacy, performance, cost, staffing, and knowledge effects;
- reversibility, migration/exit path, expected lifetime;
- validation evidence, reversal trigger, owner, and review date.

Do not use a score to hide missing evidence or to reward diagram complexity.

## Invariant, workflow, scale, and security review

The minimum accepted design must keep authoritative monetary facts in an exact representation with currency and rounding semantics, enforce legal payment/settlement/refund transitions atomically, and use immutable audit/compensating entries rather than destructive edits. A transaction plus an outbox or another proven coordination protocol must connect local state and event publication; an uncoordinated database/broker dual write is a blocker.

External calls have deadlines and bounded retries. A timeout after a state-changing processor request is `unknown`, not failure. The operation remains pending until status/reconciliation evidence resolves it. Queues, retries, worker concurrency, connection pools, and fan-out are bounded, with backpressure, quarantine/DLQ, and backlog-drain evidence.

Every request carries trusted actor and tenant context through authorization, ledger queries, queues, caches, audit, and support tooling. Payment actions use least-privilege service identity, typed inputs, idempotency, policy checks, approval/separation of duties where required, redacted tamper-evident audit, and a revocable incident path.

## Evidence reviewed, challenged, and missing

**Reviewed:** the stated decision context (customer money and next-week deployment), the fact that design diagrams are supplied, and the explicit absence of restore, concurrency, and reconciliation results.

**Not treated as evidence:** technology names, deadline pressure, diagram existence, or author confidence. No source claims or runtime measurements were provided.

**Missing:** diagram contents/labels, ASRs/workload, state/schema/transaction evidence, idempotency/unknown-outcome behavior, concurrency tests, restore/RPO/RTO drill, reconciliation results, threat model/tenant tests, migration compatibility, rollout/rollback, telemetry/runbooks, ownership, cost, and Complexity Ledger.

## Adversarial and sensitivity second pass

I challenged the review with these plausible changes:

1. **Lower traffic:** this can reduce capacity-test size, but does not remove concurrency or money-reconciliation obligations.
2. **Managed database/provider backup:** managed service documentation is not restore evidence; key recovery, version compatibility, ledger invariants, and reconciliation still require a drill.
3. **Additive migration:** additive fields may reduce rollback risk, but mixed-version readers/writers, backfill, and forward repair still need proof.
4. **Diagram explicitly shows controls:** that improves design maturity, but an untested payment invariant remains unvalidated for a next-week production decision.
5. **A high aggregate quality score:** no aggregate can waive C-01–C-03; no numeric score is therefore defensible.

The verdict does not move. If the missing tests later pass, the frame remains valid and the review can enter Verify mode with fresh evidence; if they reveal an invariant or recovery failure, the block becomes a confirmed defect.

## Approval conditions

| Condition | Owner | Proof | Review trigger |
|---|---|---|---|
| Exact monetary state, legal transitions, atomic enforcement, and audit are inspectable | Payment/data owner | Schema/transaction/property tests and invariant report | Currency, provider, ledger, or state-machine change |
| Duplicate and unknown processor outcomes are safe | Payment integration owner | Timeout/replay/idempotency/status/reconciliation drill | Provider contract or retry-policy change |
| Restore/failover meets business RPO/RTO | SRE/DR owner | Isolated restore with keys, compatible versions, checksums/invariants, traffic resume, and reconciliation | Backup, key, schema, region, or dependency change; drill expiry |
| Next-week migration is compatible and repairable | Release/migration owner | Version-skew, backfill, cutover, canary abort, rollback/roll-forward rehearsal | Schema/event/configuration change |
| Tenant/auth/security and operational controls are exercised | Security/on-call owner | Authorization/tenant tests, redacted audit, alerts, runbooks, break-glass and kill/hold path | New privilege, data class, tenant, or tool |
| Residual risk and lifecycle burden are accountable | Decision owner | ADR, Complexity Ledger, cost/staffing range, accepted exception if any | Assumption invalidation or review date |

Until those conditions have fresh evidence, the safe options are to defer deployment, restrict to a non-production/shadow cohort, or use a bounded manual/read-only path that cannot move customer money.

## Positive evidence to preserve

The decision identifies customer money, a near-term deployment horizon, and the absence of three crucial evidence classes. The supplied diagrams may be useful design input once their labels, ownership, protocols, and trust boundaries are available. Preserve that explicit evidence gap rather than allowing the schedule to erase it.
