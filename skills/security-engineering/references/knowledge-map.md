# Canonical Research Map

Generated from the corpus manifest and reviewed skill ownership. Choose the applicable
task group and open the relevant paper section. Use related papers for concrete
dependencies or unresolved questions. Some links inside papers identify a supporting
paper owned by another skill. Those pointers stay local and identify where to find its
full text. Ownership and ontology layers serve distinct purposes.

## Identity, authentication, permissions, and tenancy

- [003. Identity](papers/systems/003-identity.md) · 15 subtopics
- [004. Authentication](papers/systems/004-authentication.md) · 35 subtopics
- [005. OAuth / Social Authentication](papers/systems/005-oauth-social-authentication.md) · 22 subtopics
- [006. MFA / Strong Authentication](papers/systems/006-mfa-strong-authentication.md) · 16 subtopics
- [007. Sessions](papers/systems/007-sessions.md) · 17 subtopics
- [008. Authorization](papers/systems/008-authorization.md) · 23 subtopics
- [009. Users & Account Lifecycle](papers/systems/009-users-and-account-lifecycle.md) · 20 subtopics
- [010. Multi-Tenancy](papers/systems/010-multi-tenancy.md) · 23 subtopics
- [112. Internal Admin Operations](papers/systems/112-internal-admin-operations.md) · 9 subtopics
- [113. Machine-to-Machine Authentication](papers/systems/113-machine-to-machine-authentication.md) · 11 subtopics
- [114. API Keys](papers/systems/114-api-keys.md) · 13 subtopics

## Audit, application security, and data protection

- [060. Audit Logging](papers/cross-cutting/060-audit-logging.md) · 14 subtopics
- [061. Security Fundamentals](papers/cross-cutting/061-security-fundamentals.md) · 11 subtopics
- [062. Web/API Security](papers/cross-cutting/062-web-api-security.md) · 16 subtopics
- [063. Secrets Management](papers/cross-cutting/063-secrets-management.md) · 12 subtopics
- [064. Cryptography](papers/cross-cutting/064-cryptography.md) · 15 subtopics
- [065. TLS / PKI](papers/cross-cutting/065-tls-pki.md) · 11 subtopics
- [066. Privacy & Sensitive Data](papers/cross-cutting/066-privacy-and-sensitive-data.md) · 13 subtopics
- [067. Abuse Protection](papers/cross-cutting/067-abuse-protection.md) · 13 subtopics
- [115. Web Security Headers](papers/systems/115-web-security-headers.md) · 8 subtopics
- [126. Temporary Data](papers/primitives/126-temporary-data.md) · 10 subtopics
- [127. Randomness & Token Generation](papers/primitives/127-randomness-and-token-generation.md) · 10 subtopics
- [133. Data Residency](papers/cross-cutting/133-data-residency.md) · 7 subtopics

## Supporting papers included locally

- [019. Time & Date Handling](papers/primitives/019-time-and-date-handling.md) · 17 subtopics · owner `backend-engineering`
- [038. Rate Limiting](papers/cross-cutting/038-rate-limiting.md) · 15 subtopics · owner `backend-engineering`
- [076. Backup](papers/cross-cutting/076-backup.md) · 10 subtopics · owner `production-engineering`
- [077. Restore](papers/cross-cutting/077-restore.md) · 9 subtopics · owner `production-engineering`
- [083. Service-to-Service Communication](papers/systems/083-service-to-service-communication.md) · 13 subtopics · owner `production-engineering`
- [121. Ordering Guarantees](papers/primitives/121-ordering-guarantees.md) · 9 subtopics · owner `backend-engineering`

## Structured critical obligations

- [ARC-CRIT-004](papers/systems/083-service-to-service-communication.md#9-security-authorization-privacy-and-abuse-resistance) · Treat every external, model-generated, cached, imported, or administrator-supplied value as untrusted at its use context.
- [ARC-CRIT-005](papers/systems/008-authorization.md#9-security-authorization-privacy-and-abuse-resistance) · Enforce least privilege in the component that owns the resource; edge filtering, WAFs, and gateways are supplementary.
- [ARC-CRIT-006](papers/cross-cutting/076-backup.md#15-normative-requirements) · Never call data protected until a restore has been executed and validated.
