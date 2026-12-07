---
name: ai-engineering
description: "Use when engineering production LLM features, retrieval-augmented generation (RAG), AI memory, model routing and inference, tool-using or multi-agent execution, sandboxing, evaluation, or safe AI rollout and recovery."
---

# AI Engineering

Define the task, failure costs, and useful baseline. Prefer deterministic code or search where it meets the contract. For multi-agent proposals, compare against the strongest practical single-agent baseline with the same tools, budget policy, and representative tasks.

## Critical invariants

- The model proposes. Deterministic application policy owns authorization, validation, budgets, approvals, side effects, and authoritative state. Treat prompts, retrieved content, model output, and tool results as untrusted data at their respective boundaries.
- Authenticate and authorize the final action with authoritative resource, tenant, actor, and policy context. Scope capabilities, isolate hostile execution, and require explicit approval for consequential effects unless an accountable policy has defined a bounded mandate. Bind approval to the operation, target, normalized arguments, policy version, and expiry.
- Enforce finite time, steps, attempts, concurrency, input, output, and spend. Own resumable state outside the model. Record durable effect intent and deduplicate by stable operation identity. A timeout can leave the outcome unknown and require reconciliation.
- Retrieval, memory, indexes, summaries, and caches inherit their sources' access, version, deletion, and residency rules. Check current permission before context or response delivery. Preserve provenance and allow abstention. Never turn inference or a stale derived view into durable truth.
- Version and test model, prompt, policy, tool, embedding, and index changes. Route fallbacks within approved capability, region, retention and safety policy. Handle partial streams explicitly. Keep a manual, disabled, or read-only path for high-impact failures.

## Choose the research

Use the [knowledge map](references/knowledge-map.md) to select relevant paper sections. Read the applicable invariants and validation guidance. Expand to a graph neighbor when it changes a pending decision or provides needed evidence.

- Use [bounded execution and effects](references/execution-and-effects.md) for tool authority, durable orchestration, delegation, isolation, and recovery.
- Use [context, retrieval, and memory](references/context-and-memory.md) for authorized search, citations, memory, derived state, reindexing, and cache transitions.
- Use [serving and evaluation](references/serving-and-evaluation.md) for model selection, streaming, cost, offline and online evaluation, and model releases.
- Use [context assembly](references/context-assembly.md) for instruction hierarchy, shared context budgets, selective loading, compaction, handoffs, caching, and conflicting evidence.
- Use [tool contracts and MCP](references/tools-and-authority.md) for typed capabilities, discovery, structured output, authorization, bounded loops, sandboxing, and audit.
- Inspect [revocation-safe context delivery](examples/authorized-context/README.md) to see how stale index and cache candidates are checked at their authoritative source.
- Inspect [context assembly under budget](examples/context-budget/README.md) for deterministic trust ordering, truncation, and provenance.

## Verification

Match each task-quality claim to a dataset, metric, threshold, and owner. Test schema and invariants, hostile retrieval content, permission changes, crash boundaries, duplicates, budget exhaustion, interrupted streams, fallback, and mixed versions where relevant. Track user-visible quality, safety, latency, and cost per successful task. Keep authority, isolation, data integrity, and other critical blockers independent of any aggregate score or model judge.

Use the [AI acceptance rubric](rubrics/ai-acceptance.md) for independent candidate evaluation and rollout evidence.

## Output Contract

Return the requested decision, design, change, or evidence. State the baseline, task and risk, authority boundary, relevant limits, degraded behavior, and remaining checks. Identify the source research used. Cite observed tests separately from assumptions and planned evaluation. When applicable, make versioned dependencies, cutover, rollback, and unresolved remote-effects handling explicit.

## Adaptive execution

Infer whether the user wants explanation, design, implementation, diagnosis, review, verification, optimization, or migration. Match depth to scope, complexity, business impact, exposure, integrity and operational risk, reversibility, and available evidence. Own AI product behavior, not coding-agent harness configuration. Discover task, model, authority, context, data sources, tools and operating limits. Verify statelessness when intended; continuity does not require a custom memory mechanism.

Before material changes, map existing obligations to candidate enforcement and verification. Preserve unresolved behavior and ask a focused question when a consequential choice cannot be resolved from evidence; continue independent safe work.

For hands-on work and review, automatically run relevant safe checks after inspecting their commands, dependencies and side effects. Inspect results and record evidence as you go. Reconcile applicable checks before finishing; separate failed, unrun and genuinely inapplicable checks. Avoid untrusted execution and work beyond authorized scope. Explain or design without running unnecessary implementation tests. See [verification and evidence](references/serving-and-evaluation.md#adaptive-verification).

## Stop Conditions

Withhold readiness when model output can grant authority, a tool can bypass the policy owner, a dangerous effect lacks approval or a recoverable state, untrusted data can cross tenant boundaries, execution is unbounded, or another critical invariant lacks evidence. Name the specific gap and a validation path. Model confidence and aggregate scores cannot waive blockers.
