# Identity and delegated authority

This ArcForge synthesis connects identity lifecycle to authorization, worker execution, and privileged support. Use it when a protected operation crosses a system or lifecycle boundary. Paper 008 §9 supplies ARC-CRIT-005. Paper 083 §9 supplies ARC-CRIT-004. [008 Authorization](papers/systems/008-authorization.md), [083 Service-to-Service Communication](papers/systems/083-service-to-service-communication.md)

## Subject, credential, and session

Carry a stable internal subject and a provider binding keyed by issuer and provider subject. Email and phone can change, be reused, or be absent. Link accounts only through a proof of control appropriate to both identities and preserve merge provenance. Analyze old tokens, grants, exports, and sessions after unlink, suspension, or merge. [003 Identity §7](papers/systems/003-identity.md), [005 OAuth and Social Authentication §7](papers/systems/005-oauth-social-authentication.md), [009 Account Lifecycle §7](papers/systems/009-users-and-account-lifecycle.md)

A recovery request must resist account enumeration, consume a single-use protected verifier atomically, bound attempts, expire promptly, and behave predictably when two redemptions race. Define which sessions and refresh-token families are revoked after recovery or factor loss. Align session bootstrap, rotation on privilege change, idle and absolute expiry, cookie attributes, and revocation lookup with deployment. For federation, validate issuer, audience, token purpose, time, signature and key source, bind the callback to client state and PKCE, apply the flow's OIDC nonce requirements, and enforce exact approved redirect URIs. Test attacker-controlled callbacks and provider key outage behavior without weakening the existing session policy. [004 Authentication §7](papers/systems/004-authentication.md), [005 OAuth and Social Authentication §7](papers/systems/005-oauth-social-authentication.md), [006 Strong Authentication §7](papers/systems/006-mfa-strong-authentication.md), [007 Sessions §7](papers/systems/007-sessions.md)

## Resolve authority at each protected hop

| Hop | What comes across | What the owner checks |
| --- | --- | --- |
| User or device to API | Verified subject, requested tenant, action, resource IDs | Membership, applicable device or factor freshness, action and field permissions, record state |
| API to worker | Durable intent reference and workload identity, with audit provenance for initiating actor | Re-resolve original subject and tenant from intent, verify workload and current actor/record permission before work |
| Worker to object store | Least-privilege workload grant for server-selected object key | Tenant-qualified object, stage, operation, expiry, and destination policy |
| User to download | Authenticated subject and export identifier | Current export and underlying resource access, retention, and delivery policy. Long-lived bearer links undermine immediate revocation |
| Support elevation | Real and effective subject, approval reference, allowed tenant, action and resource, expiry | Independently allowed elevation and operation, effective restrictions, real-actor audit attribution, revocation |

A tenant identifier is a selector. Resolve membership from authoritative data and scope joins, indexes, cache keys, unique constraints, jobs and artifact paths to the correct tenant. Use deny by default for missing, stale beyond policy, malformed or unknown decision inputs. For queries and derived views, push the scope into the filter, then protect object reads and writes at the owner. For delayed jobs specify service-owned authority only where the business contract genuinely assigns it. [008 Authorization §§5–10](papers/systems/008-authorization.md), [010 Multi-Tenancy §7](papers/systems/010-multi-tenancy.md), [113 Machine-to-Machine Authentication §7](papers/systems/113-machine-to-machine-authentication.md)

Model support access as a bounded grant with purpose, approver, expiry, revocation and attributable audit event. Preserve both identities across asynchronous hops. Bind service credentials to audience, workload and purpose. Scope API keys independently of the issuing user when lifecycle differs. Use CSPRNG generation, a protected verifier at rest, bounded rotation overlap and revocation evidence. [112 Internal Admin Operations §7](papers/systems/112-internal-admin-operations.md), [114 API Keys §7](papers/systems/114-api-keys.md), [060 Audit Logging §7](papers/cross-cutting/060-audit-logging.md)

## Prove the enforcement boundary

- Exercise a protected action directly against the service with correct authentication and an incorrect tenant, unauthorized object or field, stale grant, unsupported action, and policy outage. Evaluate response content, metadata, and underlying state.
- Enqueue valid work, revoke the actor or change the resource before the worker runs, then repeat after the export exists. Assert reauthorization before both stages and correct deletion or retention of the artifact.
- Revoke support elevation mid-flight and audit actor, effective subject, tenant, operation, policy, result and correlation. Check that tokens and unnecessary payloads are absent from the audit stream.
- Race duplicate recovery or refresh requests and rotate a key during mixed-version deployment. Validate the expected loser, rollback, old-credential policy and operational signal. [008 Authorization §16](papers/systems/008-authorization.md), [010 Multi-Tenancy §16](papers/systems/010-multi-tenancy.md), [112 Internal Admin Operations §16](papers/systems/112-internal-admin-operations.md)

## Defensive verification measures

Freeze required authorization cases and applicable controls. Authorization coverage = evaluated required cases / identified required cases; authorization correctness = correctly decided cases / evaluated cases; control coverage = evaluated applicable controls / identified applicable controls. Revocation propagation delay = observed effective denial time − initiation time; record boundary, clock, sampling and window. Zero denominators are unavailable. A missing effective runtime or deployment observation stays unknown. No aggregate offsets a confirmed unauthorized path.
