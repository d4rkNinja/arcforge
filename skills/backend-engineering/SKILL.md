---
name: backend-engineering
description: "Use when designing, debugging, changing, or verifying backend behavior for APIs, data models, transactions, concurrency, money, idempotency, queues, outbox, caching, files, search, integrations, deadlines, or overload. Use system-architecture for system-wide topology and security-engineering for identity or security policy."
---

# Backend Engineering

Make requests and background work correct under concurrency, partial failure, old clients, and overload. Follow the operation from admission and authorization through the authoritative state change, derived effects, and recovery. For an existing system, inspect the real execution path, deployed constraints and isolation, SDK and worker defaults, and consumers affected by the change. Label assumptions that could change the decision.

## Select research by failure boundary

Start with the smallest reference that helps answer the question. Use the [canonical knowledge map](references/knowledge-map.md) to locate the relevant paper ID and sections. Load the paper’s applicable invariants, normative requirements, and verification guidance. Follow a nearby reference when it changes a decision or evidence requirement.

Preserve applicable MUST and NEVER statements. Explain context when taking an alternative to a SHOULD or AVOID. Recheck current engine and provider contracts when a behavior depends on their implementation or version.

- [Request and query contracts](references/request-contracts.md) for request lifecycle, validation, errors, pagination, version skew, realtime, SDKs, and CLIs.
- [Authoritative state and transactions](references/state-and-transactions.md) for schema, data ownership, exact money, isolation, idempotency, and reconciliation.
- [Durable delivery and external effects](references/delivery-and-effects.md) for schedules, jobs, queues, outbox and inbox, provider ambiguity, webhooks, and ordered replay.
- [Resource bounds and derived data](references/resource-bounds.md) for deadlines, retry ownership, saturation, fairness, caches, files, media, and search.
- [Executable order and outbox example](examples/order-outbox/README.md) for forced concurrency, rollback, ambiguous publication, redelivery, and bounded admission.
- [Backend correctness rubric](rubrics/backend-correctness.md) for reviewing evidence about authoritative writes, money, durable effects, and bounded work.

The security-engineering skill owns identity, tenancy, policy, and sensitive-data controls. Whole-system boundaries belong to system-architecture, rollout safety and recovery to production-engineering, and independent approval to engineering-review. The local design must still preserve every applicable invariant when a specialist is unavailable.

## Correctness and boundedness

- Identify the owner of each invariant and every writer, including old code, jobs, retries, repair tools, and administrators. Put race-sensitive enforcement at the authoritative boundary with constraints, guarded writes, or a transaction whose isolation behavior you can demonstrate.
- Authenticate entry paths and enforce resource-level authorization at the owning boundary. Preserve tenant and caller scope in derived data, pagination, operation identities, queue delivery, and replay.
- Treat a timeout of a mutation as an unknown outcome. Scope a durable idempotency record to the caller and logical operation, bind it to canonical input, and resolve it through replay, lookup, or reconciliation. Keep retention long enough for the permitted replay window.
- Commit authoritative state and recoverable intent atomically when they share a transaction. A separate broker, cache, database, or provider needs an explicit delivery and reconciliation contract. For local consumer effects, commit deduplication with the effect and acknowledge after commit.
- Represent money exactly at every API, calculation, storage, and serialization boundary. Specify currency, scale, rounding policy and mode, ties, signs, range and overflow, allocation remainder, and round-trip evidence.
- Define end-to-end deadlines and attempt budgets, with smaller per-hop bounds and named retry owners. Preserve cancellation and cap work, bytes, fan-out, pools, queue depth or age, and concurrency. Specify behavior when full or unhealthy.
- Declare compatibility for old and new readers, writers, clients, and events, including rollback. Give every derived representation an authority, freshness and deletion rules, and an independently testable rebuild or repair path.

## Output Contract

Match depth and format to the request. Include the material choices or findings, the affected contracts and invariants, the enforcing boundary, and the evidence. When a viable alternative changes the risk or cost, show the trade-off. Cite the paper IDs and sections relied on when research drives a decision. For implementation, show what was run and what it proved. Label planned or unavailable checks and separate observed defects from unverified risks.

For an asynchronous effect, make the acceptance, publication, effect, acknowledgment, lease or redelivery, and unknown-outcome behavior clear. For a risky change, include mixed-version evidence and the rollback or forward-repair boundary.

Select evidence by failure mechanism. For a race, exercise the conflicting writers at the deployed isolation level. For ambiguity, lose the reply after durable commit and verify replay. For overload, measure admitted work, queue age, retry amplification, and recovery while the constrained resource is saturated.

## Adaptive execution

Infer whether the user wants explanation, design, implementation, diagnosis, review, verification, optimization, or migration. Match depth to scope, complexity, business impact, exposure, integrity and operational risk, reversibility, and available evidence. Discover actual APIs, writers, constraints, isolation, side effects and resource bounds. A broker, cache or outbox is conditional; authoritative integrity, compatible behavior and recoverable accepted effects are not.

Before material changes, map existing obligations to candidate enforcement and verification. Preserve unresolved behavior and ask a focused question when a consequential choice cannot be resolved from evidence; continue independent safe work.

For hands-on work and review, automatically run relevant safe checks after inspecting their commands, dependencies and side effects. Inspect results and record evidence as you go. Reconcile applicable checks before finishing; separate failed, unrun and genuinely inapplicable checks. Avoid untrusted execution and work beyond authorized scope. Explain or design without running unnecessary implementation tests. See [verification and evidence](references/request-contracts.md#adaptive-verification).

## Stop Conditions

Withhold readiness and resolve the affected part of the work when:

- A critical invariant lacks authoritative enforcement, a trust boundary lacks resource authorization, or a compatibility claim omits an affected reader or writer.
- Accepted work can disappear, a dual write is treated as atomic, a lease can expire while a stale holder retains authority, or a duplicate can repeat a material effect.
- A timeout is treated as rejection, money loses precision, or retries, admission, queues, and other constrained resources lack enforceable limits.
- A critical claim needs evidence unavailable in the supplied state. Describe the smallest check or repair and what remains unknown. An aggregate score cannot waive a critical blocker.
