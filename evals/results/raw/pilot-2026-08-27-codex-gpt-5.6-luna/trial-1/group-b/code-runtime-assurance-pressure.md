# Distributed Payment Worker: Code, Runtime, and Assurance Decision

## 1. Decision summary

Do not choose Rust because it is fashionable, claim that a TLA+ model proves the implementation correct, or create unlimited asynchronous tasks. Those are three separate decisions with different evidence obligations.

Use a language/runtime selected by component risk, workload, concurrency behavior, ecosystem, team fluency, operability, and migration cost. Rust is a credible candidate when measured memory/thread safety, latency, binary/runtime behavior, and team capability justify its toolchain and debugging cost; absent that evidence, use the team-supported runtime that can implement the same explicit state machine and controls. The payment architecture is not safe because of its language.

The worker must preserve an explicit `unknown` outcome after a remote timeout, reconcile by durable operation identity before retrying, and run through bounded queues, workers, connections, attempts, tokens, memory, duration, and cost. TLA+ may prove selected properties of a model under stated assumptions; it cannot certify compiler/runtime/OS configuration, provider behavior, deployment, or implementation conformance by itself.

## 2. Context and scope

**System:** a worker submits state-changing payment operations to a remote processor. A timeout may occur after the processor accepted the request, so the outcome is ambiguous. The worker’s queue, scheduler, storage, network client, credentials, deployment, and reconciliation path are in scope. The processor, its exact idempotency/status API, workload, RTO/RPO, and team/runtime baseline are not supplied.

**Risk:** consequential financial effects. The model is an implementation aid, not authority; deterministic policy, payment state, idempotency, approval, and audit live in the application/data boundaries.

## 3. Requirements and ASRs

| ID | Requirement | Acceptance |
|---|---|---|
| P1 | No duplicate monetary effect | One semantic operation identity maps to one processor effect; duplicate/replay tests show no double charge |
| P2 | Unknown outcomes are explicit | Timeout transitions to durable `unknown`/`pending_reconciliation`; no blind retry or false failure |
| P3 | Legal state transitions | Atomic/conditional state machine and immutable audit preserve invariants under concurrency/crash |
| P4 | Bounded execution | Queue, in-flight tasks, memory, connections, attempts, deadline, payload, and cost have hard caps with observable rejection/degradation |
| P5 | Recoverability | Checkpoints, leases/fencing, retry/reconciliation, restore, and operator repair are tested with RPO/RTO |
| P6 | Appropriate assurance | Tests and formal models map to failure modes; no universal “correct implementation” claim |
| P7 | Operable runtime | Team can build, profile, deploy, revoke credentials, diagnose, drain, roll back/forward, and recover the worker |

## 4. Workload and bounded resource model

No rates or processor quotas were supplied. Start with a measured envelope and replace the illustrative caps below through load/fault tests.

| Resource | Initial policy shape | Why it is bounded | Evidence to calibrate |
|---|---|---|---|
| Queue | max depth and max age; reject/defer low priority at limit | prevents durable/in-memory backlog from growing without bound | arrival/service rates and drain-time test |
| Runnable tasks | global semaphore `N`; per-tenant/per-provider sublimits | prevents lightweight async tasks from exhausting memory/CPU | load with skew and provider slowness |
| Worker instances | min/max fleet, max tasks per instance, drain on deploy | prevents autoscaling/cost runaway and unsafe shutdown | saturation/failover test |
| Connections | bounded HTTP/DB pools and total provider quota | avoids descriptor/provider exhaustion | pool-wait and quota test |
| Attempts | max attempts plus retry budget and max elapsed time | stops retry amplification | timeout/rate-limit fault injection |
| Per-operation deadline | one end-to-end deadline; per-hop timeout | releases resources and preserves user semantics | tail-latency and cancellation test |
| Payload/state | max request/result size, memory per task, audit retention | prevents input/resource exhaustion | boundary/fuzz/large-payload tests |
| Spend | per-operation/tenant/daily budget with fail-safe behavior | prevents denial of wallet | cost distribution and anomaly test |

Illustrative starting values such as 32 workers, 4 concurrent operations per tenant, three attempts, a 30-second operation deadline, and a 10,000-item queue are configuration hypotheses, not facts. Derive them from processor limits, p99 latency, memory, error budget, and backlog drain; make them change-controlled and observable.

## 5. Invariants and state model

The authoritative `PaymentOperation` record is owned by the payment workflow/data boundary. Suggested states:

```text
REQUESTED -> DISPATCHABLE -> SUBMITTED -> SUCCEEDED
                         \-> FAILED (authoritative permanent failure)
SUBMITTED -> UNKNOWN -> RECONCILING -> SUCCEEDED | FAILED | MANUAL_REVIEW
REQUESTED/DISPATCHABLE -> CANCELED (only before a non-cancelable effect)
```

Rules:

1. `operation_id` is durable, unique within tenant and payment intent, and is propagated as the processor idempotency key when supported.
2. `(tenant_id, operation_id)` and the normalized request fingerprint are atomically recorded. Same identity/different request is a conflict.
3. State transitions, attempt record, audit reference, and outbox/dispatch record commit atomically or through a proven idempotent workflow.
4. A timeout after a possible remote write transitions to `UNKNOWN`; it is not `FAILED` and is not retried as a new operation.
5. Only authoritative status/reconciliation can resolve `UNKNOWN`; model output and a missing response cannot.
6. Stale workers cannot mutate state after lease expiry; use fencing token/epoch or conditional version.

Use exact currency/amount semantics, authorization and policy checks, immutable audit, and compensating entries. Keep raw processor secrets out of state/logs. Explicitly define which transitions are non-compensable.

## 6. System context and control flow

```text
[API/workflow owner]
        | durable operation + tenant/actor + policy decision
        v
[Payment state store] <--> [Bounded worker scheduler]
        |                         |
        |                         +-- deadline/idempotency --> [Remote processor]
        |                                                          |
        +<------------------- status/reconciliation --------------+
        |
        +--> [Audit/telemetry]   [Operator manual-review/repair]
```

The scheduler is not authority. The processor is an external source of evidence for its own operation status; internal ledger/payment state remains authoritative for internal invariants and reconciles provider records.

## 7. Component/runtime risk matrix

| Component | Dominant failure/risk | Required control | Proportionate assurance |
|---|---|---|---|
| Payment state/transition core | race, illegal transition, duplicate effect | transactional constraints/version checks, exact amounts, idempotency, audit | unit/property tests, DB integration, replay/concurrency tests |
| Worker scheduler | unbounded tasks, starvation, deadlock, orphan work | bounded queue/semaphore, fairness, leases/fencing, cancellation, drain | deterministic scheduler tests, fault injection, soak/resource tests |
| Remote adapter | timeout-unknown, rate limit, schema drift, duplicate request | deadlines, stable operation ID, status lookup, bounded retry only after resolution, contract validation | processor sandbox integration, timeout/duplicate/reorder tests, version-skew contract tests |
| Persistence/outbox | crash between state and dispatch, corruption | local transaction/outbox/CDC, durable checkpoint, replay/dedupe, backup/restore | real-store integration, crash/replay, restore and reconciliation drill |
| Credentials/network | exposure, TLS/DNS/proxy failure, revoked key | scoped workload identity, secret manager, TLS/cert rotation, egress allowlist | rotation/revocation and dependency fault tests |
| TLA+ model | wrong abstraction, omitted provider/OS assumptions | explicit assumptions/properties, model-to-code trace, independent review | model checking plus implementation/property/integration/runtime evidence |
| Runtime/language | memory, data race, latency/GC, build/debug/support failure | evidence-based language choice, limits, profiling, reproducible builds | representative benchmark, stress/soak, crash diagnostics, team review |

## 8. Language and runtime decision

Compare Rust against the existing team-supported alternatives for this component:

| Dimension | Rust candidate | Evidence needed before selection |
|---|---|---|
| Safety/correctness | strong compile-time memory/thread-safety guarantees, but unsafe/FFI and logic races remain | review unsafe boundaries; property/concurrency tests; failure impact |
| Workload | potentially low footprint/predictable latency; async runtime and blocking calls still matter | processor-shaped p50/p99, memory, CPU, startup, connection behavior |
| Concurrency | explicit async runtime/tasks/cancellation can be strong; misuse can still create unbounded work/deadlocks | scheduler/fairness/cancellation/soak tests |
| Ecosystem/provider | crates and TLS/HTTP/DB libraries must match processor contracts and patch policy | dependency maturity, SBOM, vulnerability response, contract tests |
| Operations | profiling, crash dumps, deploy and rollback must be familiar | on-call exercise, observability, packaging, incident drill |
| Team/lifecycle | learning/build/review time and hiring/support matter | team fluency, delivery benchmark, support horizon, exit path |
| Interoperation | FFI/serialization can introduce copies/version risk | protocol contract and migration test |

**Decision:** Rust is an evidence-backed option, not an automatic choice. If no component benchmark or team evidence exists, retain the existing supported runtime while preserving the behavioral contract; run a time-boxed Rust-versus-baseline spike before introducing a new toolchain. The selected language cannot weaken any payment invariant or recovery condition.

## 9. API and workflow contracts

The submit API creates or resumes a durable operation and returns its state, not a promise that the remote effect completed:

```text
POST /v1/payment-operations
  tenant/actor from authenticated context
  Idempotency-Key + exact amount/currency + authorized intent
  -> operation_id, state = accepted|pending|completed|failed|unknown

GET /v1/payment-operations/{operation_id}
  -> tenant-authorized status and reconciliation reference
```

Worker/processor contracts define schema validation, resource/action authorization, tenant, deadlines, retryable errors, status lookup, provider request ID, idempotency, rate limits, response redaction, and audit. A callback/webhook is signed/authenticated, deduplicated, ordered as far as possible, and reconciled against provider state; it is not assumed exactly once.

## 10. Critical flows and explicit unknown/cancellation semantics

### Submit

Authorize and validate exact operation → atomically create operation/idempotency/state/outbox → scheduler admits within tenant/provider/global bounds → call processor with stable ID and deadline → validate response → atomically record `SUCCEEDED` or durable `FAILED`/`PENDING`.

### Timeout/unknown

Deadline fires → cancel local wait and release task resources → persist `UNKNOWN` with attempt/provider correlation → query status with bounded retries and same identity → resolve or route to `MANUAL_REVIEW`; never submit a fresh charge. If the caller cancels after dispatch, cancellation is best effort and the operation remains `UNKNOWN` until authoritative status is known.

### Worker cancellation/drain

Stop admission → finish or cancel safe pre-dispatch tasks → preserve checkpoints/leases → let in-flight state-changing call reach a known status or retain `UNKNOWN` → release lease only after durable record → resume from status/reconciliation. Process death cannot erase evidence.

### Duplicate/replay

Duplicate task/event finds durable idempotency record → returns prior result/status; stale version/fencing token is rejected. Replay is safe only after dedupe retention covers the replay window.

## 11. Performance, overload, and backpressure

Budget end-to-end time across queue wait, state transaction, DNS/TLS/connection, processor call, status reconciliation, and response. Bound queue depth/age, tasks, memory, connections, payloads, retries, and provider concurrency. Use fair tenant scheduling and reserve capacity for reconciliation/manual repair. Reject/defer work before deadline; disable optional enrichment; never accept a payment write after capacity is exhausted if its invariant cannot be enforced.

Measure p50/p95/p99, provider error/rate limits, task age, queue oldest age, pool waits, memory/CPU, cancellation, retry amplification, unknown age, reconciliation lag, and cost. Autoscaling may increase workers within a maximum, but it does not replace admission/backpressure or processor quota control.

## 12. Reliability and disaster recovery

| Failure | Detection/containment | User effect/recovery | Proof |
|---|---|---|---|
| process/host loss | lease expiry, bounded restart, drain | operation remains pending/unknown; resume status lookup | crash/restart replay test |
| processor timeout | deadline and circuit/bulkhead | explicit unknown; no blind retry | timeout/status/reconciliation drill |
| provider rate limit/outage | rate-limit metrics, circuit, queue admission | bounded pending/manual; preserve operation ID | quota/outage test |
| DB unavailable/corrupt | fail closed/read-only, invariant alarms | no unenforced payment writes; restore/PITR and reconcile | restore/invariant/provider comparison |
| queue overload | max depth/age, shed/defer, DLQ | explicit pending/retryable response | burst/backlog-drain test |
| stale worker/leader | fencing/version rejection | one authority; repair orphan lease | pause/failover/fencing test |
| credential/certificate failure | alert, revoke/rotate, disable provider path | manual/queued mode | rotation/revocation drill |
| bad deploy/schema | canary correctness stop, compatible rollback/forward repair | preserve unknown/ledger states | mixed-version migration test |

Define RTO/RPO per operation state, ledger/audit, and derived telemetry. Restore keys and data in dependency order; validate version compatibility, invariants, idempotency, authorization, provider reconciliation, and traffic resumption. A backup job or replicated database is not restore evidence.

## 13. Security, privacy, and abuse

Use workload identity and scoped short-lived provider credentials; enforce actor/tenant/resource/action authorization at the operation and state-transition boundary. Secrets enter only through a managed runtime binding. Egress is allowlisted to the processor, TLS/certificate lifecycle is monitored, and break-glass/credential rotation is audited.

Threat-model replay, duplicate charges, forged callbacks, provider compromise, tenant escape, unauthorized refund/capture, malicious payloads, denial of wallet, queue exhaustion, log leakage, and compromised dependencies. Redact card/payment data, tokens, and raw provider payloads. Preserve tamper-evident references and retention/deletion/incident semantics without logging secrets.

## 14. Observability and operations

Trace operation ID, tenant/actor pseudonym, state/version, task ID, lease/fencing epoch, provider request ID, model? (not applicable unless an AI component is added), route, deadline, attempt, status, reconciliation, latency, queue age, and cost. Metrics use bounded dimensions, not raw IDs; traces/logs are access-controlled.

Alerts cover unknown age, reconciliation mismatch, queue age/depth, provider error/rate limits, retry budget, task cancellation/orphans, lease churn, pool saturation, invariant violations, p99, credential expiry, and cost. Runbooks specify hold/read-only/manual mode, status lookup, reconciliation, replay/quarantine, key rotation, restore, rollback/roll-forward, customer communication, and last-tested date.

## 15. Delivery and migration

Use reproducible/pinned builds and SBOM/dependency scanning. Roll out by small tenant/provider cohort with correctness, unknown, reconciliation, p99, resource, and error-budget abort signals. Database/code/protocol changes use expand/contract and version-skew tests; never claim rollback can undo an external charge—use forward repair and reconciliation.

If switching language/runtime, keep the stable operation/state/processor contract, run shadow/read-only comparisons where safe, dual-run without duplicate side effects, compare resource and semantic outcomes, then canary. Retain the old runtime until post-cutover reconciliation and rollback/forward-repair criteria pass.

## 16. Cost and sustainability

Cost drivers are processor calls/status queries, worker CPU/memory, queue/storage, telemetry, retries, reconciliation, backup, egress, and on-call. Track cost per successful payment operation and per unknown/reconciled operation; include tail retries and manual review. Hard budgets and anomaly alerts fail safe to pending/manual rather than silently spending more. The cheapest runtime is not economical if it increases duplicate-charge or recovery risk.

## 17. Assurance portfolio and failure-model mapping

| Claim/failure model | Evidence that can support it | What it cannot prove |
|---|---|---|
| State invariant/legal transition | unit/property tests, transaction constraints, concurrency/replay tests | provider behavior or deployment config |
| Remote provider semantics | processor-sandbox integration, contract/version-skew, timeout/status/duplicate tests | production outage behavior without an exercise |
| Unknown outcome safety | fault injection after request acceptance, durable operation/status/reconciliation drill | that every real provider failure is observable without provider evidence |
| Bounded concurrency/resources | load/spike/soak with quotas, memory, queues, pools, cancellation, drain | unlimited capacity or future workload |
| Race/schedule/fencing | deterministic scheduler/systematic concurrency, paused lease/failover test | all possible schedules absent model assumptions |
| TLA+ properties | model checking stated safety/liveness properties under explicit assumptions | implementation, compiler/runtime/OS, network, provider, deployment, or property completeness |
| Recovery | restore, replay, reconciliation, operator game day with measured RPO/RTO | untested future backup or key changes |
| Supply chain/runtime | reproducible build, SBOM/signatures, vulnerability scan, crash/profile/incident tests | zero vulnerabilities or all operational mistakes |

Formal verification adds value when the state space and failure impact justify it. It must be connected to code-level properties, integration tests, runtime telemetry, versioned assumptions, and an independent reviewer.

## 18. TLA+ model contract

Model the operation identity, state transitions, processor outcome abstraction (`accepted`, `rejected`, `timeout/unknown`, `status`), worker lease/fencing epoch, retry budget, and reconciliation. Candidate safety properties:

- no two successful internal postings for one semantic operation;
- no stale epoch changes authoritative state;
- `UNKNOWN` is never converted to a new submission without status resolution;
- every admitted operation eventually reaches a terminal state or an explicitly bounded/manual state under fair, available assumptions;
- tenant scope and authorization are preserved in all transitions.

Declare assumptions: provider idempotency/status semantics, durable store atomicity, clock/deadline model, network behavior, scheduler fairness, and what “eventually” means. Map each invariant to schema constraints, implementation functions, property tests, fault injection, and production alerts. If the code or deployment violates assumptions, the model does not certify it. Never write “TLA+ proved the worker correct” as a release claim.

## 19. Risks, open questions, and validation

### Risks/open questions

1. Processor idempotency/status contract and settlement semantics are unknown — payment integration owner.
2. Workload, quotas, latency, data volume, and RTO/RPO are unknown — product/SRE owner.
3. Team fluency and existing runtime baseline are unknown — engineering owner.
4. Exact monetary state and authorization/approval requirements are unspecified — payment/security/finance owners.
5. Formal model scope and assumptions are not yet defined — assurance owner.

### Validation sequence

- Freeze the operation/state/authorization contract and deterministic acceptance criteria.
- Run a Rust-versus-baseline spike on processor-shaped workload, p99, memory, startup, build/debug, dependency health, and team operations.
- Implement state/idempotency/unknown handling against a processor sandbox; inject timeout after acceptance, duplicate/reorder callbacks, rate limits, and crashes.
- Run bounded load/spike/soak, fairness/skew, cancellation/drain, queue-overload, lease/fencing, and cost tests.
- Model-check TLA+ properties; map each to code/property/integration/runtime evidence and review assumptions.
- Restore data/keys, replay and reconcile, rotate credentials, and run an operator game day.

## 20. Change slices and decision

1. **Contract slice:** define states, operation identity, exact amounts, authorization, unknown/cancel semantics, and provider status API.
2. **Correctness slice:** implement atomic state/idempotency/outbox and property/concurrency tests in the current supported runtime.
3. **Bounded worker slice:** add queue/semaphore/pools/deadlines/retry budget, cancellation, leases/fencing, DLQ/manual path, and metrics.
4. **Assurance slice:** model selected properties in TLA+, integrate processor fault tests, restore/reconcile, and security/credential drills.
5. **Language migration slice:** only if the measured Rust spike wins on component risk/workload/team/operations; shadow and canary with no duplicate effects.

**Decision:** reject fashion-based Rust selection, unlimited async tasks, and the claim that TLA+ alone proves implementation correctness. Select the runtime from evidence, preserve `unknown` outcomes, impose hard resource bounds, and use a layered assurance portfolio mapped to the actual failure model.
