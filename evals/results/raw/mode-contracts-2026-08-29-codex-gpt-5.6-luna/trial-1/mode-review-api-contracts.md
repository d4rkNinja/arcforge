Skill and mode: Think Through API & Client Contracts (`api-contracts`), Review.

Papers consulted: 014 API Design (§§1–3, 7, 10, 16–17); 016 Pagination (§§1–3, 5, 7–8, 10, 16–17); 017 Filtering / Sorting / Query APIs (§§1–3, 7–8, 10, 16–17); 012 Input Validation (§§1–3, 7, 16–17); 013 Error Architecture (§§1–3, 7, 8, 10, 16–17).

Assumption: Only the proposal was supplied; no implementation, wire behavior, client inventory, or runtime evidence is available. `auth-access` is the required companion for authorization depth, but it is unavailable and was not consulted.

Findings:

1. **Critical — Tenant authorization is enforced at the wrong trust boundary.**  
   **Evidence:** The proposal says the gateway authorizes tenant access. The resource-owning service must authenticate the actual caller and re-authorize the final list operation against authoritative tenant/object policy; gateway filtering is supplementary. Otherwise a direct/internal route, misconfigured gateway, cache path, or forged/missing tenant context can disclose another tenant’s orders.  
   **Required evidence/remediation:** Enforce a mandatory, non-overridable tenant predicate at the service/data boundary and fail closed when authorization context is absent. Test cross-tenant requests and every bypass path. Exact policy details remain blocked on the unavailable `auth-access` depth.

2. **High — Returning every row creates an unbounded list contract.**  
   **Evidence:** “Every row” has no maximum page size, finite response/resource budget, or pagination semantics. This permits oversized responses, expensive scans, memory/timeout exhaustion, and data overexposure; concurrent writes also make a complete result set undefined without a consistency model.  
   **Required evidence/remediation:** Require bounded cursor/keyset (or explicitly bounded offset) pagination, a total deterministic order with a unique tie-breaker, validated limits, finite deadlines, and documented concurrent-write semantics. Exercise large datasets, deep pages, timeouts, and mutations during pagination.

3. **High — Arbitrary sort fields are an unsafe and unstable query contract.**  
   **Evidence:** Accepting any sort field violates the required allowlist for user-controlled query plans. It can select unindexed/internal fields or raw expressions (injection risk if interpolated), trigger full scans/query-plan abuse, and produce nondeterministic ordering for ties.  
   **Required evidence/remediation:** Allowlist public sort fields and directions, map them to known indexed plans, define null placement/collation, append a unique tie-breaker, cap query complexity, and return a stable machine-readable validation error for unknown fields. Test fuzzed field names, ties/nulls/Unicode, explain plans, and concurrent writes.
