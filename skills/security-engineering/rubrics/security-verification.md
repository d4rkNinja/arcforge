# Security verification rubric

Set the decision scope, artifact revision, deployment configuration, and operational limits before collecting evidence. Mark each applicable criterion as observed pass, observed fail, or unverified. Record which boundary and actors the result exercised and why any criterion is inapplicable. Failed or unverified critical controls block a readiness claim in their scope.

| Criterion | Minimum evidence |
| --- | --- |
| Owning-boundary authorization | Direct protected calls exercise allowed and denied object, field, action, tenant, and state combinations with valid authentication. Fail closed under missing or stale policy. Repeat for job, cache, restore, and export paths that can touch the same resource. ARC-CRIT-005. |
| Trust provenance | Each internal, derived, or external input has a verified principal and context where applicable, enforced validations, and safe failure. Try a correctly shaped message with mismatched authoritative context. ARC-CRIT-004. |
| Credential lifecycle | Exercise valid, expired, replayed, revoked and rotated credentials, concurrent recovery, and any supported mixed-version period. Demonstrate scope, protected storage, proper peer checks, and no reusable secret in routine telemetry. |
| Sensitive-data lifecycle | Verify minimization, authorization, retention, cleanup and deletion through primary and derived stores and the restore path. Compare propagation with required freshness and region bounds. |
| Abuse and privileged operation | Run representative bursts and error cases with actor and tenant isolation. Show that legitimate traffic has a measured degraded path, privilege escalation is scoped and attributable, and the detector remains effective under stress. |

Research anchors for the authority and input gates are 008 §9 and 083 §9. Supporting evidence comes from the normative and verification sections of 060 and 066. [008 Authorization](../references/papers/systems/008-authorization.md), [083 Service-to-Service Communication](../references/papers/systems/083-service-to-service-communication.md), [060 Audit Logging](../references/papers/cross-cutting/060-audit-logging.md), [066 Privacy and Sensitive Data](../references/papers/cross-cutting/066-privacy-and-sensitive-data.md)
