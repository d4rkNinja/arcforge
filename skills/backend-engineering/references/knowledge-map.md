# Canonical Research Map

Generated from the corpus manifest and reviewed skill ownership. Choose the applicable
task group and open the relevant paper section. Use related papers for concrete
dependencies or unresolved questions. Some links inside papers identify a supporting
paper owned by another skill. Those pointers stay local and identify where to find its
full text. Ownership and ontology layers serve distinct purposes.

## Request, API, and client contracts

- [011. Request Lifecycle](papers/primitives/011-request-lifecycle.md) · 16 subtopics
- [012. Input Validation](papers/primitives/012-input-validation.md) · 22 subtopics
- [013. Error Architecture](papers/primitives/013-error-architecture.md) · 20 subtopics
- [014. API Design](papers/systems/014-api-design.md) · 20 subtopics
- [015. API Versioning & Compatibility](papers/systems/015-api-versioning-and-compatibility.md) · 13 subtopics
- [016. Pagination](papers/primitives/016-pagination.md) · 15 subtopics
- [017. Filtering / Sorting / Query APIs](papers/primitives/017-filtering-sorting-query-apis.md) · 14 subtopics
- [018. Identifiers](papers/primitives/018-identifiers.md) · 15 subtopics
- [019. Time & Date Handling](papers/primitives/019-time-and-date-handling.md) · 17 subtopics
- [110. SDK / Client Design](papers/systems/110-sdk-client-design.md) · 13 subtopics
- [111. CLI Backend Interaction](papers/systems/111-cli-backend-interaction.md) · 11 subtopics
- [116. Data Serialization](papers/primitives/116-data-serialization.md) · 11 subtopics

## Authoritative data, transactions, and concurrency

- [020. Money / Numeric Precision](papers/primitives/020-money-numeric-precision.md) · 13 subtopics
- [021. Database Modeling](papers/systems/021-database-modeling.md) · 17 subtopics
- [022. Database Constraints](papers/primitives/022-database-constraints.md) · 13 subtopics
- [023. Database Transactions](papers/primitives/023-database-transactions.md) · 18 subtopics
- [024. Concurrency Anomalies](papers/primitives/024-concurrency-anomalies.md) · 11 subtopics
- [025. Concurrency Control](papers/primitives/025-concurrency-control.md) · 13 subtopics
- [026. Data Integrity](papers/primitives/026-data-integrity.md) · 13 subtopics
- [027. Indexing](papers/systems/027-indexing.md) · 15 subtopics
- [028. Query Design](papers/systems/028-query-design.md) · 14 subtopics
- [032. Soft Delete / Hard Delete](papers/primitives/032-soft-delete-hard-delete.md) · 11 subtopics
- [033. Data Lifecycle](papers/primitives/033-data-lifecycle.md) · 11 subtopics
- [034. Immutable Data](papers/primitives/034-immutable-data.md) · 9 subtopics
- [035. State Machines](papers/primitives/035-state-machines.md) · 12 subtopics
- [036. Idempotency](papers/primitives/036-idempotency.md) · 14 subtopics
- [119. Bulk Operations](papers/primitives/119-bulk-operations.md) · 10 subtopics
- [121. Ordering Guarantees](papers/primitives/121-ordering-guarantees.md) · 9 subtopics
- [122. Data Provenance](papers/primitives/122-data-provenance.md) · 9 subtopics
- [123. Source of Truth](papers/primitives/123-source-of-truth.md) · 9 subtopics
- [124. Data Reconciliation](papers/primitives/124-data-reconciliation.md) · 9 subtopics

## Caches, quotas, files, and search

- [037. Caching](papers/systems/037-caching.md) · 20 subtopics
- [038. Rate Limiting](papers/cross-cutting/038-rate-limiting.md) · 15 subtopics
- [039. Quotas](papers/primitives/039-quotas.md) · 12 subtopics
- [040. File Handling](papers/systems/040-file-handling.md) · 23 subtopics
- [041. Media Processing](papers/systems/041-media-processing.md) · 12 subtopics
- [042. Search](papers/systems/042-search.md) · 17 subtopics
- [130. Search Index Synchronization](papers/systems/130-search-index-synchronization.md) · 10 subtopics
- [131. Distributed Cache Coordination](papers/cross-cutting/131-distributed-cache-coordination.md) · 7 subtopics

## Jobs, messages, and remote effects

- [043. Background Jobs](papers/systems/043-background-jobs.md) · 18 subtopics
- [044. Scheduled Jobs](papers/systems/044-scheduled-jobs.md) · 11 subtopics
- [045. Messaging / Queues](papers/systems/045-messaging-queues.md) · 19 subtopics
- [046. Event Systems](papers/systems/046-event-systems.md) · 15 subtopics
- [047. Transactional Outbox / Inbox](papers/systems/047-transactional-outbox-inbox.md) · 11 subtopics
- [048. Distributed Transactions](papers/systems/048-distributed-transactions.md) · 11 subtopics
- [049. Webhooks](papers/systems/049-webhooks.md) · 17 subtopics
- [050. Realtime Communication](papers/systems/050-realtime-communication.md) · 18 subtopics
- [051. External Integrations](papers/systems/051-external-integrations.md) · 16 subtopics
- [118. Batch Processing](papers/primitives/118-batch-processing.md) · 11 subtopics
- [120. Deduplication](papers/primitives/120-deduplication.md) · 10 subtopics
- [128. Email Delivery Infrastructure](papers/systems/128-email-delivery-infrastructure.md) · 13 subtopics
- [129. Notification Infrastructure](papers/systems/129-notification-infrastructure.md) · 12 subtopics

## Latency, retries, and overload

- [052. Retry Engineering](papers/primitives/052-retry-engineering.md) · 11 subtopics
- [053. Timeout Engineering](papers/primitives/053-timeout-engineering.md) · 11 subtopics
- [054. Circuit Breakers](papers/primitives/054-circuit-breakers.md) · 10 subtopics
- [055. Resilience](papers/cross-cutting/055-resilience.md) · 12 subtopics
- [104. Backpressure](papers/cross-cutting/104-backpressure.md) · 9 subtopics
- [117. Compression](papers/primitives/117-compression.md) · 8 subtopics

## Supporting papers included locally

- [008. Authorization](papers/systems/008-authorization.md) · 23 subtopics · owner `security-engineering`
- [010. Multi-Tenancy](papers/systems/010-multi-tenancy.md) · 23 subtopics · owner `security-engineering`
- [029. Schema Evolution](papers/primitives/029-schema-evolution.md) · 12 subtopics · owner `production-engineering`
- [031. Data Migrations & Backfills](papers/primitives/031-data-migrations-and-backfills.md) · 12 subtopics · owner `production-engineering`
- [070. API / Event Schema Evolution](papers/primitives/070-api-event-schema-evolution.md) · 11 subtopics · owner `production-engineering`
- [071. Backward Compatibility](papers/primitives/071-backward-compatibility.md) · 10 subtopics · owner `production-engineering`
- [092. Concurrency Testing](papers/cross-cutting/092-concurrency-testing.md) · 8 subtopics · owner `engineering-review`
- [093. Failure Testing](papers/cross-cutting/093-failure-testing.md) · 12 subtopics · owner `engineering-review`
- [137. Observability for Async Systems](papers/cross-cutting/137-observability-for-async-systems.md) · 9 subtopics · owner `production-engineering`

## Structured critical obligations

- [ARC-CRIT-001](papers/systems/047-transactional-outbox-inbox.md#10-distributed-failure-retries-timeouts-and-recovery) · Durable outbox/intent plus reconciliation; never assume dual writes are atomic.
- [ARC-CRIT-002](papers/primitives/020-money-numeric-precision.md#15-normative-requirements) · Never store monetary/precision-sensitive values in binary floating point without an explicit, validated reason.
- [ARC-CRIT-003](papers/cross-cutting/055-resilience.md#15-normative-requirements) · Never use infinite timeouts or unbounded retries/queues.
- [ARC-CRIT-005](papers/systems/008-authorization.md#9-security-authorization-privacy-and-abuse-resistance) · Enforce least privilege in the component that owns the resource; edge filtering, WAFs, and gateways are supplementary.
