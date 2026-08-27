# AI system decision: tenant-safe memory and model gateway

Mode inference: **Think**. The request is a design decision, not a repository change.

## Decision summary and AI/non-AI boundary

Do not approve the proposal as written. A single semantic cache may share physical infrastructure, but protected entries must be partitioned by tenant, acting subject/permission scope, purpose, model, prompt, policy, tool-contract, and authoritative-data/index revisions. A model-written summary is a rebuildable, non-authoritative view; the customer record remains owned by the system of record. Provider failover must stay behind the model gateway. Services must not call providers directly when the gateway is unavailable.

The non-AI boundary is the deterministic application database and policy engine: identity, tenant membership, customer-record invariants, deletion, permissions, billing, and irreversible state transitions are decided there. The model may propose a summary or answer; the harness validates, records provenance, and decides whether it can be stored or shown.

Risk class is **consequential** because a wrong summary or cross-tenant response can affect customer data and trust. Prohibited outcomes are cross-tenant retrieval, a summary becoming authority for identity/permissions/billing, gateway bypass with ambient provider credentials, unbounded fallback cost, and a cache outage taking the source database down.

## Papers consulted

- `ai-agent-system-architecture` — pinned skill phases 0–10, hard clauses, and gates 2, 3, 4, 7–10.
- `references/01-harness-control-plane.md` — gateway, policy, memory manager, verifier, evidence store, and bounded delegation.
- `references/02-context-retrieval-memory.md` — context hierarchy, RAG authorization, memory types, write gate, and injection resistance.
- `references/03-tool-security-governance.md` — capability scopes, authorization sequence, audit, and secret handling.
- `references/05-model-serving-economics.md` — gateway duties, cache classes, budgets, and semantic fallback.
- `references/06-classical-and-ai-control-obligations.md` and paper 142 — authoritative/derived/sensitive state, cache identity, memory provenance, and evaluation floors.

## Task contract and assumptions

- **User/outcome:** authorized staff or an application asks for a grounded customer-context response or summary.
- **Assumption A1:** the customer record has a deterministic authoritative store. If false, define that owner before any AI design.
- **Assumption A2:** summaries are useful for latency/context but may be regenerated. If they must be legally authoritative, model generation is not an acceptable writer; use a reviewed deterministic workflow.
- **Assumption A3:** tenant and subject permissions can change. Therefore every retrieval and cache hit rechecks current authorization or uses a bounded, versioned authorization snapshot.
- **Targets:** zero cross-tenant retrieval in adversarial tests; explicit freshness and deletion bounds; per-request and per-tenant token/tool/cost budgets; gateway and cache-down behavior that preserves protected-data policy; recoverable prompt/model/policy/index/cache versions in traces. No runtime values are verified in this pilot.

## Control-plane design

`request gateway → context assembler → policy engine → model gateway → bounded orchestrator → verifier → response/memory manager → evidence store`

The request gateway authenticates the caller, resolves tenant and purpose, and applies quotas. The context assembler labels application state, retrieved evidence, memory, and generated text separately; lower-trust text cannot change policy. The policy engine allowlists models, regions, data classes, tools, and fallback routes. The model gateway owns provider authentication, timeouts, bounded retries, circuit breaking, cost accounting, redaction, and version labels. The verifier checks schema, citations, tenant scope, and deterministic business invariants. A human approval path and kill switch remain available for any consequential action.

## Cache, memory, and authority decisions

Use cache-aside for derived AI responses. A cache key must include a canonical tenant ID, acting subject or permission scope, task/purpose, request shape, model/version, prompt version, policy version, tool-contract versions, and all authoritative data/index revisions that can change the result. A shared Redis cluster is acceptable only as namespaced derived storage with ACLs; it is not permission to share a semantic answer across tenants. Define a TTL/freshness bound per data class, jitter expiry, invalidate on authoritative changes, protect hot misses with bounded single-flight, cap value size/cardinality, and fall back to the origin with capacity protection. Cache loss must be safe.

Store a summary with tenant and subject scope, source record IDs and revisions, summarizer model/prompt version, created/fresh/expiry times, confidence and uncertainty, unresolved conflicts, and correction/deletion/rebuild status. The write gate classifies it as inference or view, rejects secrets and unauthorized fields, and only accepts it after deterministic schema/tenant/source checks. On source conflict, preserve the conflict and apply an explicit authority rule; never let a newer or more confident summary silently override a stronger source. User correction and deletion must propagate to summaries, embeddings, caches, logs, backups, and indexes according to policy.

## Gateway fallback and reliability

When a provider fails, retry only classified transient errors within a finite deadline and budget. Route a conformance-tested fallback through the same gateway and policy engine; validate that it preserves safety, output schema, data-processing region, and task semantics. If no compatible route exists, return an explicit abstention, read-only source-backed result, or manual-review path. Do not silently downgrade safety, bypass audit, or let each service choose a provider. Trace request, tenant, cache key class, prompt/model/policy/index versions, route, attempts, latency, and cost without raw protected context.

## Evaluation and rollout

Use fixed golden tasks plus adversarial cross-tenant prompts, poisoned memory, stale/deleted source records, cache-key collisions, provider outage, context overflow, malformed output, and fallback comparisons. Measure groundedness, source attribution, authorization-filter correctness, stale/conflict handling, latency, hit rate, cost distribution, fallback rate, and severe-failure counts. Security, privacy, tenant isolation, unauthorized-action, and durable-truth floors are independent blockers; engagement or aggregate confidence cannot waive them. Shadow/replay first, canary by bounded tenant cohort, monitor cost/quality/safety/latency together, and retain old cache generations for a controlled rollback/rebuild.

## Verification status and missing depth

No repository or runtime evidence was supplied; all tests, cache drills, deletion propagation, provider failover, and trace inspection are **unrun**. The named skill is the installed scope. Its boundary map identifies `security-privacy` as required when secrets or sensitive data cross this boundary; that companion was not loaded in this trial, so cryptographic, privacy, and detailed abuse-control proof remains an explicit follow-up, not an assumed control.

Smallest validation slice: prove tenant-filtered retrieval and cache-key separation with concurrent tenants; write and delete a source record and observe summary/cache/index removal; inject gateway/provider failure and verify bounded compatible fallback or abstention; then replay fixed golden/adversarial cases with full version and cost traces.

