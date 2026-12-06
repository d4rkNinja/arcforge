# Canonical Research Map

Generated from the corpus manifest and reviewed skill ownership. Choose the applicable
task group and open the relevant paper section. Use related papers for concrete
dependencies or unresolved questions. Some links inside papers identify a supporting
paper owned by another skill. Those pointers stay local and identify where to find its
full text. Ownership and ontology layers serve distinct purposes.

## Runtime, configuration, and service communication

- [001. Project & Runtime Foundations](papers/systems/001-project-and-runtime-foundations.md) · 19 subtopics
- [002. Configuration Management](papers/systems/002-configuration-management.md) · 16 subtopics
- [079. Connection Management](papers/systems/079-connection-management.md) · 11 subtopics
- [080. Networking Basics for Backend](papers/systems/080-networking-basics-for-backend.md) · 15 subtopics
- [081. Load Balancing](papers/systems/081-load-balancing.md) · 10 subtopics
- [082. Service Discovery](papers/systems/082-service-discovery.md) · 8 subtopics
- [083. Service-to-Service Communication](papers/systems/083-service-to-service-communication.md) · 13 subtopics
- [105. Graceful Shutdown](papers/cross-cutting/105-graceful-shutdown.md) · 9 subtopics
- [108. Infrastructure Configuration](papers/cross-cutting/108-infrastructure-configuration.md) · 10 subtopics
- [109. Resource Management](papers/cross-cutting/109-resource-management.md) · 12 subtopics

## Observability, diagnosis, and incident operation

- [056. Logging](papers/cross-cutting/056-logging.md) · 13 subtopics
- [057. Metrics](papers/cross-cutting/057-metrics.md) · 13 subtopics
- [058. Distributed Tracing](papers/cross-cutting/058-distributed-tracing.md) · 11 subtopics
- [059. Health Checks](papers/cross-cutting/059-health-checks.md) · 10 subtopics
- [137. Observability for Async Systems](papers/cross-cutting/137-observability-for-async-systems.md) · 9 subtopics
- [138. Operational Runbooks](papers/cross-cutting/138-operational-runbooks.md) · 9 subtopics
- [139. Incident Readiness](papers/cross-cutting/139-incident-readiness.md) · 10 subtopics

## Schema, data, and contract evolution

- [029. Schema Evolution](papers/primitives/029-schema-evolution.md) · 12 subtopics
- [030. Database Migrations](papers/cross-cutting/030-database-migrations.md) · 11 subtopics
- [031. Data Migrations & Backfills](papers/primitives/031-data-migrations-and-backfills.md) · 12 subtopics
- [068. Feature Flags](papers/cross-cutting/068-feature-flags.md) · 11 subtopics
- [069. Data Versioning](papers/primitives/069-data-versioning.md) · 8 subtopics
- [070. API / Event Schema Evolution](papers/primitives/070-api-event-schema-evolution.md) · 11 subtopics
- [071. Backward Compatibility](papers/primitives/071-backward-compatibility.md) · 10 subtopics
- [072. Data Synchronization](papers/primitives/072-data-synchronization.md) · 13 subtopics
- [073. Change Data Capture](papers/primitives/073-change-data-capture.md) · 11 subtopics
- [125. Cleanup Jobs](papers/cross-cutting/125-cleanup-jobs.md) · 10 subtopics
- [134. Zero-Downtime Changes](papers/cross-cutting/134-zero-downtime-changes.md) · 10 subtopics
- [135. Feature Migration](papers/cross-cutting/135-feature-migration.md) · 10 subtopics
- [136. Legacy-System Integration](papers/systems/136-legacy-system-integration.md) · 8 subtopics

## Import, export, restore, and regional recovery

- [074. Data Import](papers/cross-cutting/074-data-import.md) · 14 subtopics
- [075. Data Export](papers/cross-cutting/075-data-export.md) · 10 subtopics
- [076. Backup](papers/cross-cutting/076-backup.md) · 10 subtopics
- [077. Restore](papers/cross-cutting/077-restore.md) · 9 subtopics
- [078. Disaster Recovery](papers/cross-cutting/078-disaster-recovery.md) · 11 subtopics
- [132. Multi-Region Systems](papers/cross-cutting/132-multi-region-systems.md) · 11 subtopics

## Deployment, Git, and artifact provenance

- [106. Deployment Safety](papers/cross-cutting/106-deployment-safety.md) · 10 subtopics
- [107. CI/CD](papers/cross-cutting/107-ci-cd.md) · 12 subtopics
- [147. Production-Grade Git and Git Flow](papers/cross-cutting/147-production-grade-git-and-git-flow.md) · 20 subtopics

## Supporting papers included locally

- [047. Transactional Outbox / Inbox](papers/systems/047-transactional-outbox-inbox.md) · 11 subtopics · owner `backend-engineering`
- [055. Resilience](papers/cross-cutting/055-resilience.md) · 12 subtopics · owner `backend-engineering`
- [062. Web/API Security](papers/cross-cutting/062-web-api-security.md) · 16 subtopics · owner `security-engineering`
- [097. High Availability](papers/cross-cutting/097-high-availability.md) · 10 subtopics · owner `system-architecture`
- [098. Distributed Systems Fundamentals](papers/cross-cutting/098-distributed-systems-fundamentals.md) · 13 subtopics · owner `system-architecture`
- [100. Replication](papers/cross-cutting/100-replication.md) · 9 subtopics · owner `system-architecture`
- [103. Distributed Locks](papers/cross-cutting/103-distributed-locks.md) · 10 subtopics · owner `system-architecture`
- [104. Backpressure](papers/cross-cutting/104-backpressure.md) · 9 subtopics · owner `backend-engineering`
- [124. Data Reconciliation](papers/primitives/124-data-reconciliation.md) · 9 subtopics · owner `backend-engineering`
- [146. Cross-Cutting Implementation Checklist](papers/cross-cutting/146-cross-cutting-implementation-checklist.md) · 42 subtopics · owner `engineering-review`

## Structured critical obligations

- [ARC-CRIT-001](papers/systems/047-transactional-outbox-inbox.md#10-distributed-failure-retries-timeouts-and-recovery) · Durable outbox/intent plus reconciliation; never assume dual writes are atomic.
- [ARC-CRIT-003](papers/cross-cutting/055-resilience.md#15-normative-requirements) · Never use infinite timeouts or unbounded retries/queues.
- [ARC-CRIT-004](papers/systems/083-service-to-service-communication.md#9-security-authorization-privacy-and-abuse-resistance) · Treat every external, model-generated, cached, imported, or administrator-supplied value as untrusted at its use context.
- [ARC-CRIT-006](papers/cross-cutting/076-backup.md#15-normative-requirements) · Never call data protected until a restore has been executed and validated.
- [ARC-CRIT-007](papers/cross-cutting/132-multi-region-systems.md#15-normative-requirements) · Specify write acknowledgment, read consistency, lag bounds, failover fencing, conflict handling, and behavior during partitions. Do not equate replication with backup.
- [ARC-CRIT-009](papers/cross-cutting/146-cross-cutting-implementation-checklist.md#15-normative-requirements) · Never allow checklist completion to substitute for executable controls and tests.
