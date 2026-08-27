# Safe change plan: bounded `GET /orders` search and sorting

Mode inference: **Change**. The request asks for an endpoint, but no repository, deployed schema, or client inventory is supplied; the response defines the safe contract and pending proof, not a completed edit.

## Papers consulted

- `api-contracts` papers 012 Input Validation, 013 Error Architecture, 014 API Design, 016 Pagination, and 017 Filtering/Sorting/Query APIs.
- Worked example `worked-example-orders-list-api.md` — bounded cursor list, allowlists, and verification shape.

The skill marks `auth-access` required for object/tenant authorization and `data-storage` recommended for index/query-plan proof. Those companions were not loaded; authorization and index evidence remain explicit release gates.

## Assumptions and contract decisions

- **A1:** Orders are tenant-scoped and mutable. If the service is single-tenant, retain the same bounded contract but remove only the unnecessary tenant dimension after verification.
- **A2:** First-party clients can adopt cursor pagination. If third parties already depend on an unbounded response, inventory them and use a deprecation/version window.
- **A3:** Search means prefix matching on an allowlisted order reference; full text is deferred until a search-specific design exists.
- **A4:** Default `limit=50`, hard maximum `200`; values outside `[1,200]` are a typed `400`, never silently clamped. Dataset cardinality and latency budget are unknown.

## Proposed wire contract

`GET /orders?limit=50&cursor=<opaque>&search=<reference-prefix>&status=<allowlisted>&created_after=<RFC3339>&created_before=<RFC3339>&sort=created_at_desc`

Response `200` contains `items`, `next_cursor` (opaque string or `null`), and optional `has_more` only if its semantics are backed by a bounded query. Items are public DTOs, not database structs. The mandatory tenant/actor filter is applied server-side on every page. Ordering is `created_at DESC, id DESC`, with explicit null/collation policy and a unique tie-breaker. The cursor encodes a versioned, signed or integrity-protected `(created_at,id)` position plus the canonical filter/sort shape; it is decoded and validated server-side and rejected if malformed, expired beyond retention, or bound to another tenant/query shape.

Allowed filters/operators are closed and parameterized: `status` from a documented enum, `created_after`, `created_before`, `customer_id` where authorized, and `search` as a bounded prefix. Allowed sort fields must each have a reviewed query plan/index; arbitrary SQL expressions, field names, direction strings, regexes, and unbounded full-text operators never reach the query builder. Define maximum search length, date window, result serialization size, and query/deadline budget. Deep walking uses keyset predicates, not unbounded offsets.

Errors use a stable problem shape such as `{type, title, status, code, detail, correlation_id}` without SQL, stack traces, or sensitive internals. Examples: `INVALID_QUERY`, `QUERY_LIMIT_EXCEEDED`, `UNKNOWN_FILTER`, `INVALID_CURSOR`, `QUERY_TOO_COMPLEX`, and `FORBIDDEN`. Do not return `200` with hidden error fields.

## Rule-to-decision map

| Rule | Decision | Enforcement point | Verification |
|---|---|---|---|
| Bounded resources (MUST) | Defaults/maxima for limit, search, date span, response bytes, DB time, and concurrency | Query schema/admission before handler; DB timeout | Oversize/complexity and load probes |
| Stable pagination (MUST/NEVER) | Composite keyset order with unique ID; versioned opaque cursor | Query builder + cursor codec | Concurrent inserts/updates: no duplicate/missed rows under documented consistency |
| Filter safety (MUST) | Typed allowlisted AST, validated operators, bound values, mandatory tenant/auth predicates | Validator and repository | Unknown field/injection never reaches SQL; cross-tenant test |
| Sort safety | Closed sort enum; every combination index-backed or rejected | Query planner/repository | Explain plans at production-shaped cardinality/skew |
| Error contract | Typed status/code/correlation, no internals | Error middleware | Contract tests for every rejection class |
| Compatibility | Additive endpoint/fields and client inventory; no default “all” behavior | API version/deprecation policy | Old client against new server and cursor compatibility suite |

## Failure modes addressed

The requested all-results default can exhaust response memory, connection time, database work, and client parsing; it also makes a future tenant or growth spike a denial-of-service vector. Offset/page-number pagination can duplicate or omit records while writes occur. User-controlled fields can become SQL injection or full-scan queries. An invalid or tenant-boundary cursor can leak data. A timeout after the database has committed a read still needs cancellation and bounded serialization behavior. Cache or replica staleness must not weaken authorization.

## Implementation and rollout slice

Inventory real clients, current schemas, authorization middleware, query paths, indexes, and telemetry before editing. Add the contract/schema and repository query with additive behavior, then add the composite indexes concurrently where supported. Keep a compatibility window, measure rejection and pagination usage, and provide a documented migration for a client that currently expects all rows. Do not claim index coverage until explain plans and production-shaped load prove it.

## Verification status

All repository, runtime, client, authorization, index, and load checks are **unrun** in this pilot. The smallest proof is: malformed/oversized/unknown-filter cases; cursor tamper and old-version cases; cross-tenant/object authorization; a 10,000-row concurrent-write page walk; limit-200 p95/DB-plan probe; old-client contract suite; and cache/replica/timeout behavior. Until those pass, the endpoint is a design proposal, not an implemented completion.

