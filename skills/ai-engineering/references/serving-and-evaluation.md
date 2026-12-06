# Serving and evaluation

Start from a task contract and a representative baseline. Provider and framework version behavior is living evidence. Check exact capabilities and policies when applying the design. [140 AI/LLM Backend Fundamentals §§4, 7, 13](papers/systems/140-ai-llm-backend-fundamentals.md)

## Route by tested capability

Document a route's supported tasks, safety and privacy policy, jurisdiction, provider retention, context and schema limits, tool semantics, latency, quota and cost. Task quality depends on the whole version tuple, including provider and model, prompt and decoding settings, schema, retrieval, tools and policy. Record it in redacted traces. Run the conformance corpus on the exact production tuple and every fallback.

Prefer a simpler single route until failover or per-task specialization demonstrably improves the service. A fallback may change output shape, data handling, time, or tool eligibility. If it cannot honor the same contract, use an explicitly degraded read-only, abstain or manual path. Treat partial streamed output as provisional. Validate complete structured output and domain semantics before machine actions, and cap repair attempts. Exercise interruption and cancellation without treating them as guaranteed provider cancellation. [140 AI/LLM Backend Fundamentals §§3, 7–10, 16](papers/systems/140-ai-llm-backend-fundamentals.md)

Reserve context for all sources plus output/tool work. Meter input, output, caching and tool costs with the actual provider accounting. Reserve budget before admission, propagate deadlines to calls and limit retries at every layer. Reconcile provider bills after interruption or fallback. Evaluate tails, time to first/last token, throughput, backlog, cost per successful task, and false-refusal cost under bursts and provider limits. [140 AI/LLM Backend Fundamentals §§7, 12](papers/systems/140-ai-llm-backend-fundamentals.md), [141 Agent Execution §7](papers/systems/141-agent-execution.md)

## Evidence for a candidate

- **Deterministic controls:** Verify authorization, schema, citations, approved effects, idempotency and finite execution against negative cases. Failure blocks release where the control is critical, independent of benchmark results.
- **Task quality:** Compare the candidate with the current and simplest viable baseline. Stratify workloads by tenant scope, failure cost, data freshness, language, and complexity. Evaluate retrieval separately from generation and use repeated runs for stochastic outputs.
- **Model review:** Calibrate model judges against human labels, inspect disagreements, and keep reference answers and gate changes outside model authority. Use replay, randomized ordering or independent labels where they address measured bias.
- **Operational evidence:** Inject dependency failures, cache misses, duplicated effects, policy changes, interruption and unavailable fallback. Check budget accounting and the incident trace with redacted fields. Roll out by risk cohort, preserve manifests, and validate kill switch and rollback. A configuration rollback cannot undo an already accepted effect.

This is ArcForge evaluation guidance building on canonical conformance, replay, fault injection, and rollout obligations. Choose thresholds and sample size for the decision, document uncertainty, and keep unavailable checks explicit. [140 AI/LLM Backend Fundamentals §§13, 16](papers/systems/140-ai-llm-backend-fundamentals.md), [141 Agent Execution §16](papers/systems/141-agent-execution.md), [143 RAG Infrastructure §16](papers/systems/143-rag-infrastructure.md)
