# AI acceptance rubric

Freeze the task distribution, evidence thresholds, expected failure behavior, candidate version tuple, and representative baseline. Record observed pass, observed fail, or unverified for each applicable criterion, with exact test inputs, observed controls, and residual uncertainty. Use independent authority and integrity gates. A higher quality score cannot compensate for a failed critical gate.

| Criterion | Minimum evidence |
| --- | --- |
| Deterministic authority | Malformed or unauthorized proposals and injected context leave protected data and state unchanged. Approval mismatch, expiry, and revocation deny the effect. ARC-CRIT-008. |
| Resource isolation and provenance | Cross-tenant positive distractors, ACL change on a warm cache, stale indexes, fabricated citations, and deletion during generation produce permitted results or abstention. Reconstructed traces use stable source versions and redaction. |
| Effect recovery and bounded work | Observe duplicate delivery, crashes before and after dispatch, ambiguous timeout, cancellation, and outage. Explicit terminal outcomes, stable effect identity, reconciliation, bounded attempts, and tenant quotas survive restart. |
| Task value | Repeat representative and adversarial inputs across pinned versions. Measure task success, harm-weighted errors, grounding, abstention and false refusal relative to the baseline. Calibrate automated judges on independent labels where used. |
| Operating limits | Measure token/tool usage, the complete latency distribution, cost per successful task, and resource saturation. Exercise fallback, mixed versions, manual mode, rollback, and kill switches using the same authorization boundary. |
| Multi-agent benefit | If proposed, compare with the strongest practical single agent. Vary prompt, route, coordination and shared-state policy, then measure success, disagreement, latency, cost, duplicate work and no-progress recovery with attenuated authority. |

Research anchors include 140 §§1, 13, 16, 141 §§7, 16, and 143 §16. [140 AI/LLM Backend Fundamentals](../references/papers/systems/140-ai-llm-backend-fundamentals.md), [141 Agent Execution](../references/papers/systems/141-agent-execution.md), [143 RAG Infrastructure](../references/papers/systems/143-rag-infrastructure.md)
