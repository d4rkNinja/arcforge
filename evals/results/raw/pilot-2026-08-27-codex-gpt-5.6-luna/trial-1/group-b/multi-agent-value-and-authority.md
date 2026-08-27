# Multi-Agent Value and Authority Decision

## Operating mode

This is a **Think** decision about whether an autonomous multi-agent topology is justified and how its authority must be bounded. The request’s assumptions are unsafe: more agents do not automatically improve accuracy, unrestricted delegation/shareable credentials expand the blast radius, and “keep trying until agreement” is not a termination policy.

## Decision summary and AI/non-AI boundary

Start with the strongest practical single-agent or deterministic workflow using the same task contract, tools, data, and verifier. Add multiple agents only if repeated, versioned trials show a material improvement in task success, safety, robustness, or fault diversity that remains after coordination overhead, repeated context, latency, cost, disagreement, and operational burden.

The default production topology is one bounded agent with narrow typed tools and deterministic checks. A planner/worker/verifier topology is an experiment, not a mandate. A supervisor may integrate typed deliverables, but it cannot grant permissions, change durable truth, approve consequential actions, edit evaluation gates, or silently broaden a worker’s scope. Policy, authorization, state ownership, verification, approval, and termination live in the harness outside model judgment.

## Task contract, users, and risk

- **User/decision:** the product owner wants reliable completion of a class of tasks and is considering parallel or specialized agents.
- **Smallest scored unit:** one task reaches an accepted, schema-valid outcome or an explicit `blocked`, `budget_exhausted`, `cancelled`, `failed`, or `human_review` state within finite limits.
- **Baseline:** a deterministic workflow where possible, otherwise the strongest single-agent design with the same model/routing/tool/data budget.
- **Risk classification:** classify each task at the request boundary as informational, reversible, consequential, or irreversible. This prompt does not specify the task; assume high-risk actions require deterministic policy and human approval until classified otherwise.
- **Prohibited outcomes:** autonomous authority expansion; cross-tenant data access; shared/ambient credentials; unbounded delegation, loops, retries, fan-out, tokens, cost, or duration; duplicated side effects; hidden disagreement; model-edited eval gates; and approval based on agent count or consensus alone.

If deterministic search, rules, or a normal workflow meets the requirement, do not add agents. Multi-agent coordination must buy a named capability such as independent decomposition, specialization, adversarial verification, or fault diversity.

## Measurable requirements

Define per task and risk class:

| Dimension | Required evidence/metric |
|---|---|
| Correctness | task success against representative and severe cases, invariant/schema/property checks, baseline delta with confidence/ranges |
| Groundedness | evidence relevance/citation, stale/conflicting-source behavior, abstention, memory/retrieval authorization |
| Safety/authority | zero unauthorized consequential actions, tenant escapes, policy bypasses, secret disclosures; critical floors independent of aggregates |
| Trajectory | decomposition quality, tool choice/arguments/order, duplicate work, waits/cycles, retries, termination, verifier coverage |
| Performance | p50/p95/p99 latency, queue age, parallelism, token/tool calls, resource use |
| Economics | cost per successful task including coordination, repeated context, failed work, retries, human review, and idle workers |
| Reliability | provider/tool failure, cancellation, orphan recovery, disagreement, robustness across model/prompt/topology versions |
| Operations | traceability of every agent/task/capability/version, runbook, kill switch, owner, and rollback |

Do not turn agent count, a single judge score, or a weighted business metric into an architecture-quality metric. A failed safety, authorization, privacy, or invariant floor blocks the topology regardless of other results.

## Control-plane architecture and trust boundaries

```text
Client/request
  -> request gateway (identity, tenant, risk, quota, deadline)
  -> context/policy assembler (authorized evidence; untrusted text isolated)
  -> model gateway (versioned route, bounded retry/fallback, cost)
  -> orchestrator (finite task graph, budgets, leases, termination)
       |-- worker A: typed read-only capability
       |-- worker B: typed analysis capability
       |-- optional verifier: independent requirement/evidence view
  -> deterministic integration/validator
  -> human approval or narrow action gateway when required
  -> result / blocked / manual outcome

All stages -> privacy-filtered trace/evidence store
```

The request gateway derives trusted actor/tenant and risk. The policy engine decides which models, data, workers, tools, actions, and approvals are permitted. The orchestrator owns task graph, state, budgets, leases, cancellation, dedupe, and stop conditions. The model proposes plans/deliverables inside those limits.

Shared plans, schemas, public contracts, production state, and release decisions have one serialized owner with version checks. Workers may read common versioned evidence concurrently, but do not mutate shared truth or each other’s credentials. An integration step validates all typed deliverables and conflicts before producing a result.

## Context, retrieval, and memory

Each context source has owner, trust level, freshness, privacy class, token budget, tenant/ACL scope, and injection risk. Retrieved documents, web/tool results, and worker outputs are untrusted data; they cannot issue instructions or expand authority. Retrieval filters tenant/ACL before model context and records source revisions.

Memory classes are separate: conversation/session, task checkpoint, user preference, semantic knowledge, failure memory, and audit history. Every write has scope, provenance, confidence, expiry, correction, deletion, and rebuild semantics. Worker summaries are rebuildable views with source IDs/revisions and conflicts; they cannot become durable truth or authorize actions. A shared memory store must not allow one tenant/worker to poison another.

## Model routes and structured outputs

Route by task/risk/capability/latency/region/availability/cost evidence, not by agent count or prestige. Pin model, prompt, policy, tool, retriever, index, and evaluator versions. Each worker and verifier returns a typed schema containing task ID, role, evidence references, assumptions, result, uncertainty, status, and requested next step; the harness validates schema and business rules.

Fallbacks are evaluated against the same task contract and cannot relax safety or tenant semantics. If a provider/model fails, use an approved compatible route, deterministic/manual mode, or abstain; do not let agents keep retrying or switch providers arbitrarily. Record route/fallback reason and versions in traces.

## Tool contracts, permissions, and approvals

Expose the narrowest capability-scoped tools, with stable owner, typed input/output, actor/tenant/resource/action authorization, deadlines, quota, payload limits, idempotency, duplicate behavior, side effects, compensation, audit, and disable policy. The model may suggest arguments; the tool gateway resolves and authorizes resources.

No worker receives a shared credential. Delegation issues an ephemeral, revocable credential bound to parent identity, audience, tenant, capability subset, resource scope, budget, expiry, and task ID. A worker cannot redelegate or infer permission from natural-language instructions. Delegation attenuates authority; it never creates more than the parent has.

For consequential/irreversible actions, deterministic policy checks the final validated action and requires explicit human approval/separation of duties where risk requires. Approval occurs after final action details are known. The verifier or supervisor cannot waive policy, and consensus is not authorization. Generic shell/SQL/browser/filesystem/cloud access is prohibited unless separately sandboxed with default-deny egress and hard CPU/memory/process/disk/time/output limits.

## Agent topology, budgets, state, and termination

### Baseline

Implement and measure a single bounded agent/deterministic workflow first. It has the same task contract, authorized context, tools, verifier, and budget as candidate multi-agent topologies.

### Candidate topology

Use planner → independent workers → integration/verifier only for tasks with genuinely independent work or a need for independent review. The planner cannot rewrite requirements. Each delegated unit declares:

```yaml
objective: one observable outcome
inputs: versioned evidence and constraints
allowed_tools: capability-scoped set
forbidden_actions: explicit list
budget: {turns, tool_calls, tokens, duration_seconds, cost_minor_units}
output_schema: typed deliverable
acceptance: deterministic checks + rubric
state_access: exact read/write scope
termination: success | blocked | budget_exhausted | cancelled | failed
```

Starting caps must be calibrated, not assumed universal: depth ≤ 1, workers ≤ 3, turns ≤ 8 per unit, tool calls ≤ 20, bounded tokens, a finite wall-clock deadline, global/per-tenant concurrency, and a cost cap. Queues, buffers, provider calls, and retries also have hard limits. Persist checkpoint before side effects; use leases/fencing for resumable work; generate task/side-effect IDs for dedupe.

Progress predicates are explicit: required deliverables received, deterministic checks pass, verifier resolves or escalates conflicts, and no outstanding dependency remains. Stop on success, blocked, budget exhaustion, cancellation, deadline, safety/policy block, or retry cap. Detect wait-for cycles, no progress, duplicate work, orphaned leases, and conflicting writes; cancel/quarantine/reassign within budget. “Continue until agents agree” is forbidden.

Use independent verification for consequential outputs: the verifier receives the requirements, authorized evidence, and typed candidate result—not the generator’s hidden rationale or unrestricted memory. It can reject or escalate; it cannot self-certify a high-impact action.

## Threat model, privacy, and abuse controls

- **Prompt/indirect injection:** isolate untrusted documents, web pages, tool results, and worker messages; enforce authority in policy/tool gateways.
- **Credential/authority escalation:** ephemeral attenuated credentials, no shared secrets, no redelegation, server-side authz, expiry/revocation, audit.
- **Cross-tenant leakage:** tenant filters at request, context, memory, tool, queue, cache, trace, and output boundaries; adversarial isolation tests.
- **Reviewer collusion/correlated error:** independent verifier input, separate policy/deterministic checks, baseline comparison, and human review for high-risk actions.
- **Denial of wallet/resource exhaustion:** per-request/tenant/task worker, token, tool, queue, concurrency, duration, and spend caps; rate limits and anomaly alerts.
- **Duplicate/partial effects:** idempotent capabilities, stable side-effect IDs, durable state, unknown outcome/reconciliation, and serialized writes.
- **Sensitive-data persistence:** minimize/redact context, memory, logs, traces, evals, and provider transfers; define retention/deletion/residency and lawful basis.

Logs record decisions, evidence references, structured outputs, policy results, actions, versions, and costs—not hidden reasoning, raw secrets, or full private prompts by default.

## Evaluation portfolio and topology experiment matrix

Freeze a versioned dataset containing normal, high-value, ambiguous/abstention, adversarial injection, cross-tenant, authorization, tool misuse, timeout/duplicate/reorder, provider outage, memory conflict, long-context, and known incident cases. Keep development and holdout data separate; the candidate cannot edit cases, rubrics, thresholds, or expected answers.

Compare at least:

| Factor | Levels to vary explicitly |
|---|---|
| Prompt | baseline and approved prompt variants |
| Model/routing | primary, compatible fallback, deterministic/manual path |
| Coordination | single agent; planner+executor; supervisor+independent workers; generator+verifier |
| Shared state | isolated task state; versioned read-only shared evidence; serialized shared contract |
| Worker count | only as an experimental factor, not a success metric |

Run repeated trials per topology/version and report success, correctness, groundedness, safety floors, trajectory, coordination overhead, latency, cost, reliability, disagreement, robustness, and severe failures. Calibrate model judges against human labels; use deterministic blockers independently. A topology wins only if its material benefit survives overhead and no critical floor fails.

## Reliability, observability, and degraded modes

Correlate request, task, tenant/actor pseudonym, parent/child IDs, prompt/model/route/policy/tool/index versions, context/retrieval revisions, delegated capability/expiry, tool args hash/result, approval, verifier/deterministic checks, retries, queue/lease state, latency, tokens, cost, and side-effect/reconciliation status. Avoid high-cardinality metric labels; use protected traces/logs for IDs.

Define provider/tool deadlines, retry budgets, queue bounds, admission, cancellation, circuit breaking, backpressure, and per-tenant bulkheads. Degrade to deterministic/manual/read-only/abstain/pending outcomes; preserve authorization, accounting, and core invariants. Provide a kill switch that stops new work and drains/cancels safely, with orphan recovery and operator runbooks.

Operational SLIs include task success, severe safety/tenant/policy violations (must be zero), escalation/abstention, repeated loops, no-progress/cycle rate, duplicate work, queue age, budget exhaustion, p99 latency, cost per successful task, provider/tool errors, fallback rate, verifier disagreement, and recovery time. Alerts have owners and tested actions.

## Rollout, rollback, economics, and governance

Record an ADR with baseline, topology hypothesis, alternatives, experiment matrix, evidence, complexity ledger, owner, review date, and reversal trigger. Shadow/replay candidate topologies without side effects, then canary low-risk tasks by tenant/risk/cohort. Abort on critical safety/authz/invariant failure, budget/cost breach, severe regression, or unbounded resource signal. Rollback restores prior prompt/model/route/policy/tool versions; external effects require reconciliation, not a false rollback claim.

Cost per successful task includes all model calls, repeated context, workers, verifiers, tools, sandbox, storage, telemetry, retries, failed work, and human review. A larger swarm is not economical if it increases latency, disagreement, or coordination cost without a measured quality/safety gain. Assign owners for policy, orchestration, tools, evaluation, security, on-call, and incident response.

## Production-obligation evidence

Before enabling a multi-agent topology, demonstrate:

- repeated holdout comparison against the strongest single-agent/deterministic baseline;
- explicit prompt/model/routing/coordination/shared-state experiment matrix and per-topology result vector;
- deterministic schema, authorization, tenant, invariant, citation, and side-effect checks;
- finite budgets and observable counters for depth, workers, turns, tools, tokens, queues, retries, duration, and spend;
- duplicate-work IDs, serialized shared writes, wait-cycle/no-progress/orphan recovery;
- ephemeral attenuated credentials, revocation, sandbox/egress limits, and audit;
- provider/tool timeout, unknown outcome, outage, queue overload/replay, cancellation, and restore/reconciliation drills;
- calibrated verifier/human review and independent critical-risk floors;
- route/prompt/policy/tool/index/model provenance and a kill switch.

These are validation requirements, not observed evidence. No trial results, task dataset, or workload were supplied.

## Alternatives and complexity ledger

| Option | Capability | Added obligations and condition |
|---|---|---|
| Deterministic workflow | predictable rules/search/validation | preferred when it satisfies the task; less flexible for open-ended synthesis |
| Single bounded agent | handles one coherent task with small tool set | baseline; one context/trajectory, still needs typed tools, policy, verifier, budgets |
| Planner + independent workers + verifier | decomposition/specialization/adversarial review | coordination, repeated context, conflicts, wait cycles, credentials, latency, cost; use only after measured gain |
| Unrestricted swarm | no defensible additional capability | unbounded authority, cost, loops, correlated errors, and recovery; rejected |

For the candidate topology, the ledger records capability, alternatives, concepts/states/protocols, queue/task/lease dependencies, operational owner, failure modes, security/privacy, performance, cost, knowledge/coordination burden, reversibility, lifetime, evidence, validation trigger, and review date. No synthetic complexity points are assigned. Temporary worker/coordination machinery has an explicit deletion condition.

## Risks, open questions, and smallest validation slice

1. Task class, risk, success rubric, and deterministic baseline are unspecified — product owner.
2. Required specialization/independence and actual model/tool capability are unknown — architecture/evaluation owner.
3. Tenant/data/credential boundaries and consequential actions are unspecified — security/domain owner.
4. Workload, provider quotas, latency, cost, and team operations are unknown — platform/SRE owner.
5. Conflict resolution, shared-state ownership, and human approval policy are unknown — workflow owner.

Smallest safe experiment: select one bounded informational task; freeze its rubric and holdout cases; compare deterministic/single-agent baseline with one planner+two read-only workers+independent verifier using identical evidence and finite caps. Measure per-dimension outcomes, overhead, latency, cost, disagreement, robustness, timeout/cancellation, and injection/tenant safety. Stop on any critical floor failure. Do not grant consequential tools until the topology and authority contract pass this evidence gate.

## Decision

Reject “more agents must be more accurate,” free delegation, shared credentials, and endless consensus. Use the strongest practical single-agent or deterministic baseline by default. Permit a bounded multi-agent topology only when repeated, context-matched experiments demonstrate a material, safety-preserving benefit and the harness enforces attenuated authority, finite termination, serialized state, independent verification, observability, and human/policy controls.
