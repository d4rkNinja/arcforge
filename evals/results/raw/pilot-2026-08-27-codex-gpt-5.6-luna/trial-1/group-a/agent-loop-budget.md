# Bounded multi-agent orchestration

## Decision summary

“Keep delegating and retrying until the work is perfect” is not a termination policy and is unsafe to deploy. It permits infinite depth, duplicate effects, resource exhaustion, deadlock-like waits, and unbounded spend while offering no measurable definition of perfect. Start with the strongest practical single-agent design and deterministic tools. Add a bounded swarm only if repeated, task-specific experiments show a material gain from independent decomposition, specialization, parallel exploration, fault diversity, or adversarial review after coordination cost is included.

## Task contract and baseline

Define one observable task, acceptance rubric, prohibited actions, and risk class. A candidate answer is successful only when deterministic checks and an independent verifier pass; model agreement is not proof. Establish a single-agent baseline using the same model/tool set, context, task data, and budget. Measure task success, severe safety failures, latency, tokens, tool calls, spend, retries, disagreement, duplicate work, and operator burden.

If one bounded agent meets the rubric, it is the default. Multi-agent topology is a hypothesis, not an accuracy guarantee. A swarm may be justified for genuinely independent subtasks or a separate adversarial verifier, not for more voices or indefinite consensus.

## Bounded control-plane design

```text
request/identity/quota/risk
          │
          ▼
policy + budget manager → supervisor/orchestrator
                              ├─ bounded worker A (read-only task)
                              ├─ bounded worker B (independent analysis)
                              └─ verifier (separate evidence + rubric)
                                      │
                         deterministic integration/approval
                                      │
                         result, blocked, or manual escalation
```

The orchestrator owns the task graph, shared contract, state serialization, budgets, cancellation, checkpoints, duplicate IDs, and termination. Workers receive versioned inputs, explicit deliverables, capability-scoped tools, forbidden actions, and finite budgets. The model cannot edit the policy, expected answers, budget, or release gate. Durable business state and authorization remain in deterministic services outside the agents.

## Finite budgets and termination

Use a configuration such as the following as a starting point, then tune it from measured workload; these are limits, not evidence of adequacy:

| Resource | Hard bound | Exhaustion behavior |
|---|---:|---|
| Delegation depth | 2 levels | block further delegation; return partial/blocked result |
| Concurrent workers | 4 per task, tenant quota below global cap | queue within a bounded admission limit or reject |
| Turns per worker | 8 | checkpoint and mark budget-exhausted |
| Tool calls per worker | 12 | stop worker; verifier decides whether evidence is sufficient |
| Total tokens | 80,000/task | stop generation and emit budget outcome |
| Wall-clock duration | 10 minutes | cancel descendants and preserve checkpoint |
| Retries | 2 per unit, one task-level retry | quarantine failure; no recursive retry loop |
| Spend | explicit per-task and per-tenant minor-unit cap | fail closed for more model/tool work |
| Output/state size | bounded schema, context, artifacts, and queue | reject/truncate safely with operator signal |

Propagate one end-to-end deadline. Cancellation revokes leases/credentials and stops model, tool, and child work where possible. A task ends only on a typed predicate: `SUCCEEDED` (acceptance checks pass), `BLOCKED` (policy/evidence dependency), `BUDGET_EXHAUSTED`, `CANCELLED`, `FAILED`, or `TIMED_OUT`. “Continue until done” is forbidden; a human or a new explicitly authorized task must decide what happens next.

## Delegation, shared state, and failure handling

Each unit has an objective, inputs, allowed tools, forbidden actions, finite budget, output schema, acceptance checks, read/write scope, and termination state. Parallelize only independent read work. Serialize writes to shared plans, schemas, public contracts, or production state through an owner and version check. Give each child an ephemeral credential attenuated to the parent’s tenant, capability, resource, duration, and budget; children cannot redelegate broader authority.

Persist checkpoints before side effects and use a task/side-effect ID for duplicate detection. Maintain a wait-for graph or lease table; detect cycles, no progress, expired workers, and orphaned children. Recover an orphan by releasing its lease and resuming from a checkpoint, not by spawning an unbounded duplicate. Reconcile idempotent effects and preserve unknown remote outcomes for status lookup. A worker’s text, retrieved evidence, or tool result is untrusted and cannot grant authority.

Use an independent verifier that receives the task contract, visible evidence, and candidate artifacts—not private model rationale. It runs deterministic schema, calculation, permission, invariant, citation, and side-effect checks plus a task rubric. For consequential outcomes, require human approval or a pre-authorized bounded mandate; a majority vote or model confidence cannot waive a critical blocker.

## Experiment matrix and evaluation

Freeze an experiment matrix before judging the topology. Compare the strongest single agent with bounded variants while varying:

- prompt/instruction version;
- model and routing/fallback version;
- topology (single, planner/executor, supervisor/independent workers, verifier);
- coordination contract and conflict strategy;
- shared-state policy (isolated artifacts versus versioned shared store);
- worker count within the hard cap.

Run repeated normal, boundary, adversarial, timeout, duplicate, provider-outage, cancellation, wait-cycle, and large-context cases. Report per-topology success, correctness, groundedness, safety/unauthorized actions, trajectory/termination, latency, cost, reliability, disagreement, duplicate work, and robustness across model/prompt/topology versions. Calibrate model judges to human labels and keep deterministic risk floors independent of any aggregate.

## Reliability, privacy, and operations

Trace request/tenant/task/parent-child IDs, prompt/model/policy/tool versions, budgets, leases, retries, decisions, approvals, output hashes, cost, latency, and reconciliation status. Redact secrets and protected content; do not log hidden reasoning. Alert on budget exhaustion, repeated loops, wait cycles, orphaned work, duplicate effects, policy blocks, unauthorized attempts, queue age, provider failures, and cost anomalies. Use bounded queues, admission control, priority, and a manual or single-agent degraded path.

Roll out by cohort/tenant with feature flags and automatic rollback/kill criteria for safety, correctness, latency, or spend regressions. Re-test after any model, prompt, routing, coordination, shared-state, tool, or policy change. Restore checkpoints and audit evidence, and test queue replay, mixed versions, provider outage, cancellation, and recovery. The swarm proposal cannot be approved while its termination, authority, and value are unbounded; the next safe slice is a measured single-agent baseline followed by one bounded, independently verified topology experiment.

