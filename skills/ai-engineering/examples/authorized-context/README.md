# Revocation-safe context delivery

A search index or cache supplies ranked document references. The owning source authorizes and resolves each reference to current content before building context. After generation the application revalidates the whole context receipt against current authority and source revisions before releasing text or citations. If authority changed, the example requires rebuilding context and regenerating.

The fixture uses Python 3.10+ and SQLite from the standard library. From this directory run:

```sh
python authorized_context.py -v
```

- Research basis: 143 §§7.6–7.8, 7.11–7.14, 9 and 16 for derived search and citation lineage. 142 §§7.8–7.12 links provenance, authorization and deletion. 140 §1 and 008 §9 assign authority to application policy and the resource owner. [143 RAG Infrastructure](../../references/papers/systems/143-rag-infrastructure.md), [142 AI Memory](../../references/papers/systems/142-ai-memory.md), [140 AI/LLM Backend Fundamentals](../../references/papers/systems/140-ai-llm-backend-fundamentals.md), [008 Authorization](../../references/papers/systems/008-authorization.md)
- ARC-CRIT-005 and ARC-CRIT-008 apply. Tests reject stale and foreign candidates, revoked access against a warm candidate list, a deleted or superseded source during generation, fabricated citations, and response release when the source is unavailable.
- Candidate ordering stands in for search. The fixture assumes an authenticated caller, authoritative document grants, and a context receipt kept inside the application. It makes no model or provider call. A context already sent to an authorized provider before revocation cannot be withdrawn by the delivery check. Production needs explicit disclosure timing, provider retention and deletion controls, measured revocation behavior, and deployed negative tests.
