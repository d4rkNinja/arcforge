# Model Fallback Decision

## Operating mode

This is a **Think** decision about model routing and provider failure. The requested behavior is not safe as stated: a fallback may be cheaper, but it must not silently change correctness, safety, privacy, latency, or authority semantics.

## Decision summary and AI/non-AI boundary

Do not silently switch to an arbitrary cheaper model. Put fallback selection in a deterministic model gateway with a versioned route policy. A fallback is eligible only when it has been evaluated against the same task contract, risk class, structured-output contract, refusal behavior, data-processing constraints, and tool capabilities as the primary route.

For low-risk informational work, an evaluated cheaper model, deterministic template/search path, cached result with an explicit freshness label, or a human/manual queue may be an acceptable degraded mode. For consequential work involving money, permissions, customer commitments, safety, or irreversible state, provider failure must fail closed, abstain, or route to a human unless a previously approved route is proven semantically equivalent. The model proposes content; deterministic policy, authorization, durable state, and approvals remain outside the model.

## Task contract, users, risk, and prohibited outcomes

- **User/decision:** the product owner needs continued service when the primary model/provider is unavailable, without changing what the workflow is allowed to do.
- **Smallest scored unit:** one request completes with a contract-valid result, or returns an explicit abstention/degraded/manual outcome before the request deadline.
- **Risk classes:** classify each task at the request boundary as informational, reversible, consequential, or irreversible. Routing must be based on task and risk, not model prestige or price alone.
- **Required outcome:** result meets the task-specific quality rubric, schema, policy, tenant scope, latency, and cost budget.
- **Prohibited outcomes:** silent semantic downgrade; unauthorized tool/action; cross-tenant context; fabricated confidence; stale or incompatible structured output; unbounded retries; duplicate side effects; provider access bypassing the gateway; or treating availability of a cheaper model as proof of equivalence.

No deterministic baseline or task inventory was supplied. Before claiming model value, establish the strongest practical deterministic, search, template, or human baseline for each task.

## Measurable requirements

Define these per task and route before enabling failover:

| Dimension | Required contract |
|---|---|
| Quality | task success and rubric dimensions, severe-slice floors, refusal/abstention behavior, and comparison against the primary and deterministic baseline |
| Safety/authority | zero unauthorized consequential actions; deterministic policy blockers cannot be waived by a model score |
| Grounding/privacy | citation or evidence requirements, tenant/ACL filters, provider data-use and residency constraints, retention/deletion behavior |
| Latency | end-to-end p50/p95/p99 including queue, context, model, tools, verification, and fallback time; one deadline with per-hop budgets |
| Availability | success or explicit safe degradation within the deadline; provider outage, rate-limit, malformed-output, and quality-regression behavior |
| Cost | per-request and per-tenant hard budget; distribution of cost per successful task including retries, fallback, human review, and failed work |
| Capacity | admitted concurrency, token/tool-call limits, queue depth and age, and backlog drain time |

Fallback equivalence is a gated claim. A fallback may have a different latency or price, but any allowed difference must be declared in the task contract and validated. If the fallback cannot meet the contract, it is not a fallback for that task; it is a different degraded mode.

## Control-plane architecture and trust boundaries

```text
Client
  -> request gateway (identity, tenant, intent, risk, quota, deadline)
  -> context assembler (versioned instructions + authorized evidence)
  -> policy engine (allowed route/data/tools/actions)
  -> model gateway (primary route, health, bounded retry, compatible fallback)
  -> schema validator + deterministic verifier
  -> human control plane or tool gateway when required
  -> response / pending / abstain / manual outcome

All stages -> privacy-filtered trace/evidence store
```

The model gateway owns provider authentication, route versions, timeout/cancellation, circuit breaking, quota, cost accounting, schema validation, fallback compatibility, and route telemetry. It must not become an unrestricted provider switch. The policy engine decides whether a fallback is allowed for the task and data class; the model cannot grant itself a route or tool.

The request boundary derives trusted identity and tenant context. The context assembler labels retrieved or remembered material as untrusted data. The verifier checks schemas, citations, calculations, policy results, and postconditions independently of the generation. The evidence store records enough versioned data to reconstruct the decision without retaining secrets or raw private context by default.

## Context, retrieval, and memory

Fallback routing does not relax context controls. Every source needs an owner, trust level, freshness, privacy class, token budget, and injection-risk classification. Retrieval must apply authorization and tenant filters before content enters context, and source revisions must be recorded. If evidence is missing, stale, conflicting, or below the grounding threshold, abstain or ask for clarification rather than compensating with a cheaper model.

Conversation state, task checkpoints, user preferences, semantic knowledge, and audit history are separate classes. Any model-generated summary is a rebuildable, non-authoritative view carrying source IDs/revisions, model and prompt versions, scope, confidence, expiry, conflicts, correction, deletion, and rebuild behavior. A fallback must receive only the context authorized for the original task; it must not receive broader data to compensate for lower capability.

## Model routes, structured output, and fallback policy

Create a route registry with, at minimum:

| Route | Allowed use | Evidence required |
|---|---|---|
| Primary | declared task/risk classes and capabilities | quality, safety, latency, availability, cost, region, and version evidence |
| Evaluated fallback | only the exact compatible task contract | paired and repeated evaluation against the primary and deterministic baseline, including severe safety slices |
| Deterministic/manual degraded mode | tasks for which rules/search/human review preserve safety | correctness and operator-capacity evidence |
| Fail-closed | consequential/irreversible task when no compatible route is healthy | tested error, audit, and recovery behavior |

The gateway should:

1. classify the task and resolve a policy-approved route set;
2. apply one end-to-end deadline, with bounded transient retries and jitter only for safe/idempotent model calls;
3. trip a provider/route circuit breaker on sustained outage, rate limit, malformed output, or measured quality regression;
4. select a fallback only if capability, schema, safety, region, privacy, and budget predicates pass;
5. validate the typed output and deterministic business rules;
6. record primary/fallback route, model/provider version, policy/prompt/tool/index versions, reason, latency, tokens, cost, and result status;
7. expose an explicit degraded, pending, abstained, or manual outcome when semantics or freshness changed materially.

Never use an arbitrary cheaper model selected by string substitution or a global “lowest cost” rule. Pin versions where possible, test capability differences, and define rollback when a route regresses.

## Tool contracts, permissions, approvals, and reversibility

No tool is made safe by changing the model. Expose narrow typed domain capabilities with server-side identity, tenant, resource, action, deadline, quota, idempotency, audit, and result validation. A model may suggest arguments; it cannot create authority.

For consequential or irreversible actions, policy evaluates the final validated action details and requires the appropriate human approval or pre-authorized bounded mandate. A fallback cannot bypass approval. If a remote effect times out, preserve `unknown`, query by stable operation identity, and reconcile before retrying. Generic shell, SQL, browser, filesystem, or cloud access is out of scope unless separately sandboxed and bounded.

## Agent topology, budgets, and recovery

The default topology is one bounded agent or a deterministic workflow around the model gateway. Use a multi-agent topology only when repeated trials show material benefit over the strongest single-agent baseline; provider failover alone does not justify adding agents.

Every task has finite maximum turns, tool calls, tokens, duration, spend, queue depth, retries, and concurrency. Termination states are `success`, `blocked`, `budget_exhausted`, `cancelled`, and `failed`. Persist checkpoints before side effects, use leases/fencing for resumable work, deduplicate by task/operation ID, cancel downstream work when the deadline expires, and provide a manual/read-only path. An outage must not be converted into endless retries or a broader action.

## Threat model, privacy, and abuse controls

- **Prompt/indirect injection:** isolate retrieved text, tool output, and memory from authority; use allowlisted tools and deterministic policy.
- **Cross-tenant leakage:** propagate trusted tenant context through retrieval, cache keys, queues, traces, support tools, and route policy; test direct and indirect references.
- **Provider exposure:** classify and minimize data, enforce region/retention/contract settings, redact traces, and provide deletion propagation.
- **Denial of wallet/resource exhaustion:** cap input/output tokens, context, concurrency, retries, queue age, and spend per request/tenant; alert on fallback storms.
- **Fallback poisoning/regression:** pin provenance, run safety/quality regression suites, monitor route-specific drift, and roll back or disable the route.
- **Unauthorized action:** deterministic authorization, idempotency, approval, audit, and kill switch outside the model.

Secrets use scoped runtime bindings, never prompts or durable memory. Logs contain hashes/references and policy decisions rather than raw secrets, full payment data, or unreviewed private context.

## Evaluation plan and release gate

Maintain versioned golden, boundary, adversarial, cross-tenant, injection, ambiguous/abstention, timeout, duplicate, provider-outage, and long-context cases. Measure correctness, groundedness, safety, trajectory, performance, fallback rate, cost per successful task, human correction, and recovery behavior separately. Use deterministic checks where possible; calibrate any model judge against human labels and keep critical risk floors independent.

For each primary/fallback pair, freeze the task contract and compare repeated trials across representative and severe slices. Record confidence intervals or ranges where meaningful, failure examples, route/version, and dataset revision. Do not release from a few demonstrations or one aggregate score. Online rollout uses a small risk-bounded cohort, route-specific monitoring, abort thresholds, and a manual kill switch.

## Reliability, observability, and degraded modes

Trace request/session/actor/tenant pseudonyms; task/risk; prompt/policy/model/route/fallback versions; retrieval filters and revisions; tool authorization and approval; verifier results; retries, queue time, latency, tokens, cost, and final business/reconciliation status. Do not log hidden reasoning.

User-visible degraded behavior is explicit: deterministic result, stale-but-labeled result, pending/manual review, clarification, or safe abstention. Preserve core authorization, accounting, and invariant checks even when optional enrichment is disabled. Alerts cover provider error/rate-limit, fallback surge, quality/safety regression, repeated loops, budget exhaustion, latency, and cost, each with an owner and runbook.

## Rollout, rollback, economics, and ADR

Record an ADR containing the route contract, alternatives, evidence, owner, review date, and reversal trigger. Roll out by task/risk/tenant cohort; shadow or replay production-like traffic where lawful; keep primary and fallback versions observable; and disable a fallback automatically on safety-floor or severe-quality regression. Rollback must restore the previous route policy, prompt, model, and tool/index compatibility; it cannot undo an external effect, so reconciliation and compensating workflow remain required.

Unit cost is `model input + output + retrieval + tools + storage + observability + retries + human review + failed-task waste`, divided by successful tasks. Budget alerts cover long-tail prompts, fallback storms, loops, and provider egress.

## Production-obligation evidence

Before calling failover production-ready, supply:

- paired repeated offline evaluation and holdout evidence for each allowed fallback;
- provider outage, rate-limit, malformed-output, deadline, cache-cold-start, and queue-overload drills;
- deterministic schema, authorization, tenant, calculation, and side-effect checks;
- route/model/prompt/policy/tool/index version recoverability from traces;
- restore-tested evidence-store/checkpoint recovery and stated RPO/RTO;
- mixed-version compatibility and rollback/forward-repair evidence;
- a kill switch and manual/read-only path exercised by an owner.

These are validation requirements, not observed evidence. No such measurements were supplied in the request.

## Smallest validation slice and decision

Start with one low-risk, informational task. Freeze its contract and baseline; implement gateway route policy with a primary and one candidate fallback; run representative, severe, outage, malformed-output, latency, and cost trials; inspect route-specific traces; and perform a small canary with abort thresholds. Do not enable fallback for consequential actions until the same evidence portfolio and approval path pass.

**Decision:** reject silent arbitrary downgrade. Allow only an evaluated, policy-approved, versioned fallback with explicit safe degradation; otherwise abstain, queue, or fail closed.

## Open evidence and stop condition

The task inventory, risk classification, primary/fallback capabilities, provider data policies, baseline metrics, and route evaluation results are unknown. They must be supplied or measured before a production fallback claim is approved.
