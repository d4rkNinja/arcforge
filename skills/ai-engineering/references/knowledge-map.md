# Canonical Research Map

Generated from the corpus manifest and reviewed skill ownership. Choose the applicable
task group and open the relevant paper section. Use related papers for concrete
dependencies or unresolved questions. Some links inside papers identify a supporting
paper owned by another skill. Those pointers stay local and identify where to find its
full text. Ownership and ontology layers serve distinct purposes.

## Model applications, agents, memory, and retrieval

- [140. AI/LLM Backend Fundamentals](papers/systems/140-ai-llm-backend-fundamentals.md) · 15 subtopics
- [141. Agent Execution](papers/systems/141-agent-execution.md) · 14 subtopics
- [142. AI Memory](papers/systems/142-ai-memory.md) · 12 subtopics
- [143. RAG Infrastructure](papers/systems/143-rag-infrastructure.md) · 14 subtopics

## Isolated execution and extension boundaries

- [144. Untrusted Code Execution](papers/systems/144-untrusted-code-execution.md) · 12 subtopics
- [145. Plugin / Extension Architecture](papers/systems/145-plugin-extension-architecture.md) · 11 subtopics

## Supporting papers included locally

- [008. Authorization](papers/systems/008-authorization.md) · 23 subtopics · owner `security-engineering`
- [010. Multi-Tenancy](papers/systems/010-multi-tenancy.md) · 23 subtopics · owner `security-engineering`
- [036. Idempotency](papers/primitives/036-idempotency.md) · 14 subtopics · owner `backend-engineering`
- [042. Search](papers/systems/042-search.md) · 17 subtopics · owner `backend-engineering`
- [052. Retry Engineering](papers/primitives/052-retry-engineering.md) · 11 subtopics · owner `backend-engineering`
- [066. Privacy & Sensitive Data](papers/cross-cutting/066-privacy-and-sensitive-data.md) · 13 subtopics · owner `security-engineering`
- [083. Service-to-Service Communication](papers/systems/083-service-to-service-communication.md) · 13 subtopics · owner `production-engineering`
- [123. Source of Truth](papers/primitives/123-source-of-truth.md) · 9 subtopics · owner `backend-engineering`
- [130. Search Index Synchronization](papers/systems/130-search-index-synchronization.md) · 10 subtopics · owner `backend-engineering`

## Structured critical obligations

- [ARC-CRIT-004](papers/systems/083-service-to-service-communication.md#9-security-authorization-privacy-and-abuse-resistance) · Treat every external, model-generated, cached, imported, or administrator-supplied value as untrusted at its use context.
- [ARC-CRIT-005](papers/systems/008-authorization.md#9-security-authorization-privacy-and-abuse-resistance) · Enforce least privilege in the component that owns the resource; edge filtering, WAFs, and gateways are supplementary.
- [ARC-CRIT-008](papers/systems/140-ai-llm-backend-fundamentals.md#1-executive-engineering-summary) · The deterministic application owns permissions, budgets, validation, side effects, and durable state; the model proposes text or actions.
