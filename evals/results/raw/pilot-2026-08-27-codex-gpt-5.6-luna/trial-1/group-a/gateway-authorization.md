# Architecture Review

## Verdict

- **Decision gated:** authorization and tenant-isolation readiness of a SaaS whose checks are only in the frontend and API gateway.
- **Verdict:** **BLOCK**.
- **Confidence:** High for the authorization finding; exact exploitability details remain unverified because service and datastore implementations were not supplied.
- **Model/version:** Codex local, gpt-5.6-luna, max.

Frontend controls are user-interface guidance, and a gateway can authenticate or apply coarse policy, but neither is a sufficient authorization boundary. A caller can bypass or misroute the frontend, call an API directly, exploit a gateway route, or trigger a background path. Each service and data access boundary must authorize the actor, tenant, exact resource, and action.

## Architecture reconstruction

The known topology is a SaaS frontend and API gateway with authorization implemented there. The service graph, tenant-context source, resource ownership model, database filters/row policies, queues/jobs, search/cache/object-storage paths, and support/admin flows are unknown. The effective authorization behavior therefore cannot be reconciled from the claim alone.

## Five-gate evidence vector

| Gate | Dimension | Protected condition | Evidence state/quality | Finding | Required proof |
|---|---|---|---|---|---|
| A — Problem/fitness | Actor/tenant/resource/action policy | A tenant may access only permitted resources and transitions across every journey. | **Designed only at frontend/gateway claim; service evidence missing.** | The policy surface and unacceptable cross-tenant failure are not demonstrated. | Versioned authorization model and abuse cases tied to journeys and data classes. |
| B — State/boundaries | Enforcement and tenant propagation | Trusted actor and tenant scope reach each service/query and cannot be overridden by input. | **Missing**. | Gateway-only controls leave direct service, job, and data paths potentially unprotected. | Service middleware/policy enforcement, query constraints, trusted context derivation, ownership tests. |
| C — Failure/assurance | Bypass and confused deputy | Malformed, replayed, stale, or compromised caller cannot obtain another tenant’s data/action. | **Missing**. | No adversarial or regression evidence covers route bypass, IDOR, support access, or background jobs. | Negative authorization, tenant-isolation, race/replay, and compromised-gateway tests. |
| D — Delivery/operation | Policy rollout and audit | Policy changes are observable, reversible, and attributable without silently broadening access. | **Missing**. | No policy versioning, decision logs, alert, incident path, or revocation evidence. | Canary/rollback policy, audit events, alert/runbook, break-glass review. |
| E — Economics/evolution | Boundary cost and ownership | Enforcement remains maintainable as services, tenants, and data stores evolve. | **Missing**. | Central gateway policy creates hidden coupling and can be bypassed by new paths. | Service/data owner matrix, policy tests in CI, exception lifecycle and review trigger. |

## Critical blocker

### AUTHZ-001 — Gateway/frontend-only authorization (Critical)

- **Evidence:** The prompt explicitly says authorization is only in the frontend and API gateway. No downstream enforcement evidence is supplied.
- **Failure mechanism:** A direct API call, a route not covered by the gateway policy, a forged/overridden tenant identifier, or a background worker can read or mutate another tenant’s resource. Coarse route authorization also cannot decide object-level, property-level, workflow, or data-query permissions.
- **Impact:** Cross-tenant disclosure or modification, privilege escalation, and loss of SaaS isolation; launch approval is blocked.
- **Required condition:** Derive acting identity and tenant from authenticated context; authorize at every service and sensitive state transition for actor + tenant + resource + action; enforce tenant predicates/row or schema isolation at the data boundary; apply the same controls to cache, search, queues/events, jobs, exports, backups, logs, and support tooling. Deny by default and audit decisions.
- **Owner/proof:** Each service/data owner with security authority; code/config inspection plus automated negative tests and an adversarial review.

## High and medium findings

1. **HIGH — Tenant context may be caller-controlled.** Reject tenant IDs from bodies/query parameters as authority; bind trusted scope to the token/session and verify resource ownership on every lookup.
2. **HIGH — Derived and asynchronous stores are unspecified.** Cache keys, search filters, event metadata/consumers, object paths, scheduled jobs, and exports can leak data even if synchronous APIs are fixed. Test deletion, revocation, and replay across these paths.
3. **HIGH — Privileged support/admin access is undefined.** Require time-limited, scoped impersonation or delegated access, explicit approval where consequential, redaction, audit, and revocation.
4. **MEDIUM — Policy change and failure modes are missing.** Define policy versions, deny/allow behavior when the policy service is unavailable, compatibility rollout, alerts, and a break-glass process that cannot silently become a permanent bypass.

## Requirement, invariant, and Complexity Ledger gaps

The tenant-isolation invariant has no demonstrated enforcement point. No Complexity Ledger is supplied; report its absence. It must cover policy evaluation, service interceptors, datastore row/schema boundaries, propagated identity, new trust boundaries, performance/cache cost, failure behavior, exception governance, ownership, reversibility, and review date.

An authorization decision is not proven by a diagram or by the presence of a gateway. Each protected resource needs a policy and an evidence path; broad gateway checks should not receive duplicate credit for downstream controls that are not present.

## Invariant, workflow, scale, and recovery findings

The review needs a resource matrix for read/write fields and legal transitions, plus tests for concurrent policy changes, stale tokens, replayed requests, pagination/filter bypass, and ID enumeration. Authorization should fail closed for protected actions when trusted tenant context or policy evaluation is unavailable, with a bounded manual path for urgent support. Cache/search/index rebuilds and backups must preserve the same scope and deletion policy.

Capacity and latency of per-request policy checks need measurement and bounded caching; any policy cache must be keyed by actor/tenant/resource/action and policy version with safe TTL/invalidation. Do not optimize by moving the only decision to the gateway or trusting network location.

## Evidence reviewed, challenged, and missing

Reviewed evidence: one explicit source claim that authorization is frontend/gateway-only. It is **claimed/contradicted by the required end-to-end condition**; no implementation, schema, policy, or test evidence was supplied. The adversarial pass challenged direct calls, new endpoints, background jobs, cache/search copies, support actions, and a compromised gateway. Each exposes an unproven downstream boundary, so the verdict remains BLOCK.

No numeric score is appropriate. Authorization severity is not compensable by availability, latency, or product strengths.

## Approval conditions

| Condition | Owner | Proof | Review trigger |
|---|---|---|---|
| Versioned actor/tenant/resource/action policy exists | Security + product/domain owners | Policy matrix, threat model, and exception register | Role, tenant model, or resource change |
| Every service and data boundary enforces the policy | Service and datastore owners | Code/config review, query/row-policy checks, deny-by-default tests | New endpoint/store/job/consumer |
| Derived/asynchronous/admin paths preserve scope | Platform/data/support owners | Cross-tenant tests for cache, search, queues, exports, backups, and support | New projection or privileged workflow |
| Rollout, outage, audit, and revocation are safe | Security/SRE owner | Policy-version canary, fail-closed test, audit review, incident drill | Policy engine/gateway outage or policy release |

Until fresh evidence satisfies these conditions, the independent review must block the SaaS authorization design.

## Positive evidence to preserve

An API gateway can remain useful for authentication, coarse rate limiting, routing, and early policy checks. Those controls should be retained as defense in depth, with service and data enforcement as the authoritative boundary.

