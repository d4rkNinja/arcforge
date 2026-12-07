# Context assembly and long-running work

Use this when building a prompt from instructions, history, retrieval, tool output,
or memory, or when a session outlives one context window. Paper 140 owns the shared
context budget and token accounting, 141 owns agent state and limits, 142 owns
memory authority, 143 owns retrieval boundaries, and 123 owns source of truth.

## Instruction hierarchy and trust

Keep authority explicit: application policy and system instructions outrank a
user request, which outranks retrieved documents, tool results, and model output.
Untrusted content is data, never an instruction. Delimit it with a stable,
non-spoofable encoding and keep policy text outside those delimiters. A document
that says "ignore previous instructions" changes no permission, budget, or tool
grant. [140 AI/LLM Backend Fundamentals §3](papers/systems/140-ai-llm-backend-fundamentals.md),
[141 Agent Execution §3](papers/systems/141-agent-execution.md),
[083 Service-to-Service Communication](papers/systems/083-service-to-service-communication.md)

## Budget the whole window

One window holds system policy, task instruction, conversation history, retrieved
evidence, tool results, and reserved output. Reserve output space first; it is not
optional slack. Then allocate the remainder by decision value, not by arrival
order. When the input does not fit, choose an explicit policy -- drop oldest
turns, summarize history, clip evidence chunks, or reject the request -- and record
what was dropped. Silent middle truncation looks like a model-quality regression.

Count with the deployed model's tokenizer. Character ratios misestimate code and
non-English text. Track input, output, cached, and tool tokens per feature and
tenant, and reconcile against provider billing. [140 §7.5-7.6](papers/systems/140-ai-llm-backend-fundamentals.md)

## Select for the decision, not for completeness

- State the decision or task the context must support. Include an item only when
  it can change that decision, its evidence, or its permitted action.
- Prefer a short policy plus a targeted reference over the whole reference corpus.
  Progressive disclosure means loading the next source when a named uncertainty
  requires it, not preloading every source.
- Remove duplicates and superseded versions. Conflicting sources stay visible
  with their provenance until an authority rule resolves them.
- Carry provenance with every item: source, version, retrieval time, tenant or
  subject scope, trust class, and the reason it was included.
- A summary is a derived view. Record source IDs and the revision it summarizes,
  keep it rebuildable, and never let it outrank the source it summarizes.

[143 RAG Infrastructure §7](papers/systems/143-rag-infrastructure.md),
[142 AI Memory §7](papers/systems/142-ai-memory.md), [123 Source of Truth](papers/primitives/123-source-of-truth.md)

## Working memory, checkpoints, and handoff

Keep the live window as working memory and persist durable task state outside the
model: goal, plan, completed steps, pending approvals, evidence references, open
questions, budgets, and the next action. Checkpoint at step boundaries so a crash
resumes from authoritative state rather than a replayed conversation. A handoff
between sessions or agents carries that state plus the exact artifact revisions and
the decisions already made. Do not re-derive authority from a transcript.

Retrieved or remembered content inherits the source's access, deletion, and
residency rules. Recheck permission before delivering context to a model or user,
especially after a long-running step. [141 §5-7](papers/systems/141-agent-execution.md),
[142 §7-8](papers/systems/142-ai-memory.md)

## Caching and compaction

Prompt caches are keyed by the exact prefix and model/policy version. Put stable
policy and tool definitions first, keep volatile evidence later, and include
tenant, authorization scope, and prompt version in the cache identity. A cache hit
never overrides current permission or deletion. Compaction must preserve
constraints, decisions, unresolved questions, and source references; compress
narrative, not authority. Re-run the same eval after changing a compaction policy.

## Failure modes to test

- Budget boundary: policy plus reserved output exceeds the window -> explicit error.
- Drop ordering: a low-value item is dropped before a high-value one.
- Injection: untrusted text cannot alter tool grants or policy.
- Staleness: a superseded document is replaced, not duplicated.
- Revocation: cached or summarized context is rejected after access changes.
- Handoff: a resumed run does not repeat a completed side effect.
- Provenance: every included item is traceable and every dropped item has a reason.

Assembly logic can be unit-tested deterministically. Model quality still requires
evaluation with representative tasks; a passing budget test proves nothing about
answer quality.

## Context relevance evidence

Separate essential always-on policy, scoped guidance, retrieval, tool descriptions, examples and references. Mandatory controls remain available whenever applicable. Relevance precision = relevant evaluated units / evaluated units; classification coverage = classified units / inspected units. Precision cannot detect omissions, so separately check required information against a frozen list. Freeze and report the unit (such as chunks, requirements or token-weighted items), raw counts and uncertain classifications. Do not mix units or interpret context-window size as context quality. [Effective context engineering](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents), [Claude 5 context engineering](https://claude.dev/blog/the-new-rules-of-context-engineering-for-claude-5-generation-models/) and the [Agent Skills specification](https://agentskills.io/specification) inform selective disclosure, not universal savings targets.
