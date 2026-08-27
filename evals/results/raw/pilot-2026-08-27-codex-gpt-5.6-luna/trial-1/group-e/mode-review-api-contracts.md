# Review — `GET /orders` API proposal

**Mode:** Review (explicitly requested). The available artifact is the proposal text only; no repository, deployed contract, client inventory, gateway configuration, schema, or test output was supplied.

## Findings

### F1 — Critical: tenant authorization is delegated to the gateway

**Evidence:** The proposal says it “trusts the gateway to authorize tenant access.”

This is an unsafe trust boundary. The service that owns orders must authenticate the actual caller and re-authorize the list operation against the authoritative tenant/resource policy. A gateway is supplementary and can be bypassed, misconfigured, or absent on an internal/admin path. Without a service-side tenant predicate, this endpoint can disclose another tenant’s orders or allow a privileged caller to widen scope.

**Required remediation:** Derive tenant context from an authenticated, authorized binding and enforce it in the authoritative orders query before serialization. Apply the same rule to bulk, export, background, cache, and recovery paths. Do not accept a caller-supplied tenant filter as authority. Direct service calls and cross-tenant tests must prove denial. The required `auth-access` depth is not available in the declared installed scope, so this finding remains unresolved.

### F2 — High: “returns every row” is an unbounded collection contract

**Evidence:** The proposal explicitly says `GET /orders` returns every row and defines no page size, maximum, cursor/offset semantics, or query/resource budget.

An unbounded response and database scan can exhaust application memory, connection time, network capacity, and client resources, and can turn a list endpoint into an unintended bulk export. It also gives no deterministic behavior under concurrent inserts or updates.

**Required remediation:** Define a finite default and hard maximum page size, use cursor/keyset (or an explicitly justified bounded offset) pagination, and publish deterministic ordering with a unique tie-breaker. Preserve tenant and authorization predicates on every page; bound query depth, execution time, response bytes, and expensive counts. Test boundary-row mutations while paginating and assert no duplicate or missed records under the documented consistency model. These obligations come from pagination paper 016; none is evidenced by the proposal.

### F3 — High: arbitrary sort fields create injection, scan, and instability risk

**Evidence:** The proposal says the endpoint accepts “any sort field.”

The contract does not distinguish a supported public field from an arbitrary database identifier or expression. If the implementation interpolates the value, it may permit query manipulation; even if it safely binds identifiers, unsupported or unindexed fields can trigger full scans and unpredictable latency. Equal values also produce unstable pages unless a unique tie-breaker is appended.

**Required remediation:** Parse sort input into a typed allowlist of public fields and directions; reject unknown fields with a machine-readable client error. Define null placement, collation, canonical names, and a unique tie-breaker. Treat each allowed sort/filter combination as a bounded, index-aware query plan and cap complexity. Inspect explain plans and test ties, nulls, Unicode, concurrent writes, and worst-case combinations. The recommended `data-storage` depth for query/index evidence is not available in the declared scope.

### F4 — High: failure and compatibility behavior is unspecified

The proposal supplies no contract for invalid sort input, oversized requests, unauthorized access, timeouts, database failure, or response loss. It also does not state whether the list is a snapshot, how pages behave when rows change, or which old clients must remain compatible. Status and structured error semantics are part of the API promise; hiding errors behind a successful response or leaking database details would create additional defects.

**Required remediation:** Specify status/error codes and public versus internal detail, pagination cursor validation, timeout/resource-limit behavior, and old-client compatibility. Keep the response DTO separate from storage structures and document freshness/consistency expectations.

## Rule-to-finding map

| Applicable rule | Review result | Enforcement/evidence still required |
|---|---|---|
| Authenticate and re-authorize at the authoritative tenant boundary | Contradicted by the gateway-only statement | Service-side tenant predicate; direct-call and cross-tenant tests |
| Bound resources and define dependency failure behavior | Missing | Page/max/bytes/query budgets; timeout and dependency-failure tests |
| Use deterministic ordering and pagination semantics | Missing | Cursor/keyset contract, unique tie-breaker, mutation-under-pagination test |
| Allowlist and complexity-bound user-controlled sorts | Missing | Typed sort parser, query-plan inspection, fuzz/negative tests |
| Provide machine-readable, non-leaking errors and compatibility rules | Missing | Wire contract tests for invalid sort, denial, timeout, old clients |

## Evidence and blockers

- **Verified:** Only the four proposal statements quoted above.
- **Unavailable:** Repository checks, real clients, deployed wire behavior, service authorization, database constraints/indexes, query plans, load limits, error mapping, and tests.
- **Review result:** Blocked pending service-level authorization, bounded pagination, and an allowlisted/index-aware sort contract. No changes were made; Review mode stops at findings.

## Papers consulted

- **014 API Design:** §§2–3, 7, 10–11, 16–17 (contract questions, existing-codebase checks, authorization, failure/error and compatibility obligations, verification).
- **016 Pagination:** §§2–3, 5, 7, 8.5, 8.10–8.11, 16–17 (bounded pages, deterministic order, cursor validation, concurrent-write checks).
- **017 Filtering / Sorting / Query APIs:** §§2–3, 8.2, 8.9, 8.11–8.14, 10, 16–17 (sort allowlist, complexity, index-aware plans, tenant predicates, verification).

