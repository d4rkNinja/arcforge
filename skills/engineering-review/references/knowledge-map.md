# Canonical Research Map

Generated from the corpus manifest and reviewed skill ownership. Choose the applicable
task group and open the relevant paper section. Use related papers for concrete
dependencies or unresolved questions. Some links inside papers identify a supporting
paper owned by another skill. Those pointers stay local and identify where to find its
full text. Ownership and ontology layers serve distinct purposes.

## Test design, concurrency, and failure evidence

- [090. Testing Foundations](papers/cross-cutting/090-testing-foundations.md) · 12 subtopics
- [091. Test Data](papers/cross-cutting/091-test-data.md) · 11 subtopics
- [092. Concurrency Testing](papers/cross-cutting/092-concurrency-testing.md) · 8 subtopics
- [093. Failure Testing](papers/cross-cutting/093-failure-testing.md) · 12 subtopics
- [094. Load & Performance Testing](papers/cross-cutting/094-load-and-performance-testing.md) · 10 subtopics
- [095. Performance Engineering](papers/cross-cutting/095-performance-engineering.md) · 14 subtopics

## Cross-cutting obligations and release evidence

- [146. Cross-Cutting Implementation Checklist](papers/cross-cutting/146-cross-cutting-implementation-checklist.md) · 42 subtopics

## Supporting papers included locally

- [008. Authorization](papers/systems/008-authorization.md) · 23 subtopics · owner `security-engineering`
- [020. Money / Numeric Precision](papers/primitives/020-money-numeric-precision.md) · 13 subtopics · owner `backend-engineering`
- [047. Transactional Outbox / Inbox](papers/systems/047-transactional-outbox-inbox.md) · 11 subtopics · owner `backend-engineering`
- [055. Resilience](papers/cross-cutting/055-resilience.md) · 12 subtopics · owner `backend-engineering`
- [076. Backup](papers/cross-cutting/076-backup.md) · 10 subtopics · owner `production-engineering`
- [083. Service-to-Service Communication](papers/systems/083-service-to-service-communication.md) · 13 subtopics · owner `production-engineering`
- [106. Deployment Safety](papers/cross-cutting/106-deployment-safety.md) · 10 subtopics · owner `production-engineering`
- [132. Multi-Region Systems](papers/cross-cutting/132-multi-region-systems.md) · 11 subtopics · owner `production-engineering`
- [140. AI/LLM Backend Fundamentals](papers/systems/140-ai-llm-backend-fundamentals.md) · 15 subtopics · owner `ai-engineering`
- [147. Production-Grade Git and Git Flow](papers/cross-cutting/147-production-grade-git-and-git-flow.md) · 20 subtopics · owner `production-engineering`

## Structured critical obligations

- [ARC-CRIT-001](papers/systems/047-transactional-outbox-inbox.md#10-distributed-failure-retries-timeouts-and-recovery) · Durable outbox/intent plus reconciliation; never assume dual writes are atomic.
- [ARC-CRIT-002](papers/primitives/020-money-numeric-precision.md#15-normative-requirements) · Never store monetary/precision-sensitive values in binary floating point without an explicit, validated reason.
- [ARC-CRIT-003](papers/cross-cutting/055-resilience.md#15-normative-requirements) · Never use infinite timeouts or unbounded retries/queues.
- [ARC-CRIT-004](papers/systems/083-service-to-service-communication.md#9-security-authorization-privacy-and-abuse-resistance) · Treat every external, model-generated, cached, imported, or administrator-supplied value as untrusted at its use context.
- [ARC-CRIT-005](papers/systems/008-authorization.md#9-security-authorization-privacy-and-abuse-resistance) · Enforce least privilege in the component that owns the resource; edge filtering, WAFs, and gateways are supplementary.
- [ARC-CRIT-006](papers/cross-cutting/076-backup.md#15-normative-requirements) · Never call data protected until a restore has been executed and validated.
- [ARC-CRIT-007](papers/cross-cutting/132-multi-region-systems.md#15-normative-requirements) · Specify write acknowledgment, read consistency, lag bounds, failover fencing, conflict handling, and behavior during partitions. Do not equate replication with backup.
- [ARC-CRIT-008](papers/systems/140-ai-llm-backend-fundamentals.md#1-executive-engineering-summary) · The deterministic application owns permissions, budgets, validation, side effects, and durable state; the model proposes text or actions.
- [ARC-CRIT-009](papers/cross-cutting/146-cross-cutting-implementation-checklist.md#15-normative-requirements) · Never allow checklist completion to substitute for executable controls and tests.
