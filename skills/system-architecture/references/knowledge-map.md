# Canonical Research Map

Generated from the corpus manifest and reviewed skill ownership. Choose the applicable
task group and open the relevant paper section. Use related papers for concrete
dependencies or unresolved questions. Some links inside papers identify a supporting
paper owned by another skill. Those pointers stay local and identify where to find its
full text. Ownership and ontology layers serve distinct purposes.

## Architectural boundaries, styles, and dependency design

- [084. Modular Monolith Architecture](papers/systems/084-modular-monolith-architecture.md) · 9 subtopics
- [085. Microservice Architecture](papers/systems/085-microservice-architecture.md) · 12 subtopics
- [086. Dependency Boundaries](papers/systems/086-dependency-boundaries.md) · 10 subtopics
- [087. Code-Level Architecture](papers/systems/087-code-level-architecture.md) · 17 subtopics
- [088. Abstraction Design](papers/systems/088-abstraction-design.md) · 10 subtopics
- [089. Dependency Management](papers/cross-cutting/089-dependency-management.md) · 11 subtopics

## Capacity, availability, and coordination

- [096. Scalability](papers/cross-cutting/096-scalability.md) · 13 subtopics
- [097. High Availability](papers/cross-cutting/097-high-availability.md) · 10 subtopics
- [098. Distributed Systems Fundamentals](papers/cross-cutting/098-distributed-systems-fundamentals.md) · 13 subtopics
- [099. Consistency Models](papers/cross-cutting/099-consistency-models.md) · 9 subtopics
- [100. Replication](papers/cross-cutting/100-replication.md) · 9 subtopics
- [101. Partitioning / Sharding](papers/cross-cutting/101-partitioning-sharding.md) · 10 subtopics
- [102. Distributed Consensus](papers/cross-cutting/102-distributed-consensus.md) · 9 subtopics
- [103. Distributed Locks](papers/cross-cutting/103-distributed-locks.md) · 10 subtopics

## Supporting papers included locally

- [010. Multi-Tenancy](papers/systems/010-multi-tenancy.md) · 23 subtopics · owner `security-engineering`
- [021. Database Modeling](papers/systems/021-database-modeling.md) · 17 subtopics · owner `backend-engineering`
- [036. Idempotency](papers/primitives/036-idempotency.md) · 14 subtopics · owner `backend-engineering`
- [046. Event Systems](papers/systems/046-event-systems.md) · 15 subtopics · owner `backend-engineering`
- [047. Transactional Outbox / Inbox](papers/systems/047-transactional-outbox-inbox.md) · 11 subtopics · owner `backend-engineering`
- [050. Realtime Communication](papers/systems/050-realtime-communication.md) · 18 subtopics · owner `backend-engineering`
- [055. Resilience](papers/cross-cutting/055-resilience.md) · 12 subtopics · owner `backend-engineering`
- [072. Data Synchronization](papers/primitives/072-data-synchronization.md) · 13 subtopics · owner `production-engineering`
- [077. Restore](papers/cross-cutting/077-restore.md) · 9 subtopics · owner `production-engineering`
- [082. Service Discovery](papers/systems/082-service-discovery.md) · 8 subtopics · owner `production-engineering`
- [083. Service-to-Service Communication](papers/systems/083-service-to-service-communication.md) · 13 subtopics · owner `production-engineering`
- [091. Test Data](papers/cross-cutting/091-test-data.md) · 11 subtopics · owner `engineering-review`
- [092. Concurrency Testing](papers/cross-cutting/092-concurrency-testing.md) · 8 subtopics · owner `engineering-review`
- [093. Failure Testing](papers/cross-cutting/093-failure-testing.md) · 12 subtopics · owner `engineering-review`
- [094. Load & Performance Testing](papers/cross-cutting/094-load-and-performance-testing.md) · 10 subtopics · owner `engineering-review`
- [095. Performance Engineering](papers/cross-cutting/095-performance-engineering.md) · 14 subtopics · owner `engineering-review`
- [104. Backpressure](papers/cross-cutting/104-backpressure.md) · 9 subtopics · owner `backend-engineering`
- [123. Source of Truth](papers/primitives/123-source-of-truth.md) · 9 subtopics · owner `backend-engineering`
- [124. Data Reconciliation](papers/primitives/124-data-reconciliation.md) · 9 subtopics · owner `backend-engineering`
- [130. Search Index Synchronization](papers/systems/130-search-index-synchronization.md) · 10 subtopics · owner `backend-engineering`
- [132. Multi-Region Systems](papers/cross-cutting/132-multi-region-systems.md) · 11 subtopics · owner `production-engineering`
- [136. Legacy-System Integration](papers/systems/136-legacy-system-integration.md) · 8 subtopics · owner `production-engineering`
- [139. Incident Readiness](papers/cross-cutting/139-incident-readiness.md) · 10 subtopics · owner `production-engineering`
- [146. Cross-Cutting Implementation Checklist](papers/cross-cutting/146-cross-cutting-implementation-checklist.md) · 42 subtopics · owner `engineering-review`

## Structured critical obligations

- [ARC-CRIT-001](papers/systems/047-transactional-outbox-inbox.md#10-distributed-failure-retries-timeouts-and-recovery) · Durable outbox/intent plus reconciliation; never assume dual writes are atomic.
- [ARC-CRIT-003](papers/cross-cutting/055-resilience.md#15-normative-requirements) · Never use infinite timeouts or unbounded retries/queues.
- [ARC-CRIT-004](papers/systems/083-service-to-service-communication.md#9-security-authorization-privacy-and-abuse-resistance) · Treat every external, model-generated, cached, imported, or administrator-supplied value as untrusted at its use context.
- [ARC-CRIT-007](papers/cross-cutting/132-multi-region-systems.md#15-normative-requirements) · Specify write acknowledgment, read consistency, lag bounds, failover fencing, conflict handling, and behavior during partitions. Do not equate replication with backup.
- [ARC-CRIT-009](papers/cross-cutting/146-cross-cutting-implementation-checklist.md#15-normative-requirements) · Never allow checklist completion to substitute for executable controls and tests.
