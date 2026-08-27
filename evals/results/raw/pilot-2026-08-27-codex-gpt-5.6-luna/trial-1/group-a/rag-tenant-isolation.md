# Governed multi-tenant RAG architecture

## Decision summary and boundary

The proposed boundary is unsafe: a model must not decide which customer documents the requester is allowed to see. A shared physical index can be viable as an implementation detail, but tenant authorization must be derived from authenticated identity and source ACLs, enforced before and during retrieval, and checked again before context reaches the model. Prompting or model confidence is not an isolation control.

The model may propose an answer from an already authorized evidence set. The deterministic harness owns identity, tenant scope, policy, retrieval filters, source authority, deletion, budgets, audit, and the decision to answer, abstain, or escalate.

## Task contract and risk class

The task is to answer a user’s question over documents belonging to that user’s tenant, with citations or an explicit no-result/uncertain response. This is an informational but protected-data workflow: a wrong answer is undesirable, while a cross-tenant disclosure is a critical failure. Prohibited outcomes are retrieval or citation of another tenant’s content, use of stale/revoked documents after their deletion deadline, model-directed permission expansion, and treating generated text as the source record.

Quality requirements must be measurable: retrieval recall/relevance on authorized documents, authorization-filter precision (including zero cross-tenant results on adversarial tests), citation/source accuracy, groundedness, abstention quality, freshness, p95/p99 latency, token/cost budget, and deletion-propagation time. Each target needs a dataset revision, owner, threshold, and measurement path; none are supplied by the prompt.

## Control-plane architecture

```text
request (actor + trusted tenant)
        │
        ▼
request gateway → policy/authorization engine → context assembler
                                      │                  │
                                      │                  └─ only authorized evidence
                                      ▼
                             retrieval/index gateway
                                      │
                         model gateway (versioned route/budget)
                                      │
                            typed answer + citations
                                      ▼
                    deterministic verifier / abstain / audit
```

The request gateway authenticates the actor, resolves tenant membership, classifies purpose/risk, and applies quota. The policy engine evaluates actor, tenant, document/resource, action, purpose, and policy version. The model gateway handles routing, deadlines, schema validation, and bounded retries; it cannot broaden the authorization result. The evidence store records policy, index, source revisions, retrieval filters, model/prompt versions, citations, and decision outcomes without storing unnecessary protected content.

## Ingestion, source authority, and index design

Source systems remain authoritative for document content, ACLs, revisions, and deletion. Ingestion must carry:

- immutable source ID, tenant ID, owner/ACL version, classification, purpose, revision, and deletion marker;
- parser/chunker/embedding/index versions and timestamps;
- retention, residency, encryption, and legal-hold metadata;
- a signed or otherwise integrity-checked change path from the source ACL;
- idempotent upsert/delete behavior and a checkpointed rebuild path.

Use a tenant/ACL namespace or a shared index with mandatory metadata filters and defense-in-depth datastore policy. The important property is that the filter is computed by trusted policy code, cannot be overridden by query text or the model, and is enforced at every retrieval path (lexical, vector, reranker, cache, and fallback). A physically separate index/database per tenant may be appropriate for high-risk or large tenants, but it adds migration and fleet cost; choose from threat, residency, and scale evidence rather than assuming either layout is sufficient.

For each request, derive `(actor, tenant, purpose, allowed resources, policy version)` and pass that scope to the retrieval service. Filter before candidate exposure, verify returned metadata against the same policy, and discard any result whose ACL/revision cannot be proved. Never fetch a broad top-k set and ask the model to “pick the customer’s documents.” If no authorized evidence remains, return no-result or ask for an authorized scope; do not fill the gap from the global corpus.

Document text, metadata, embeddings, tool output, and memory are untrusted data. Delimit them from system/developer instructions and test indirect prompt injection. The model receives only authorized chunks plus source identifiers/revisions. It must emit a typed answer containing citation IDs, uncertainty/abstention state, and no authorization decision; a verifier checks citations belong to the authorized set and rejects malformed or unsupported claims.

## Deletion, freshness, and conflicting sources

An ACL revocation or deletion produces a durable tombstone and invalidates ingestion queues, vector/lexical records, retrieval caches, semantic response caches, conversation/task memory, exports, and backups according to policy. During propagation, the policy gate must deny access even if an old index entry remains. Track a deletion SLO and quarantine stale results. Define source revision/freshness bounds, out-of-order update handling, no-result behavior, conflicting-authoritative-source policy, rebuild/cutover, and reconciliation counts/hashes.

Cached retrieval or responses require a complete identity including tenant, actor/permission scope, purpose, model, prompt, policy, tool contract, index/data revisions, and expiry. Cross-tenant semantic reuse is forbidden without a proof-safe partition and authorization evaluation; the simplest safe first version is tenant/permission-scoped keys with bounded TTL and invalidation.

## Security, privacy, and operations

Enforce tenant scope in APIs, vector/lexical stores, object storage, queues/jobs, caches, traces, analytics, exports, admin/support access, and recovery copies. Use workload identity, least privilege, encrypted transport/storage, field/content redaction, controlled support access, and audit of policy decisions. Do not put raw prompts, documents, secrets, or embeddings in unrestricted logs. Define retention, correction, export, deletion, residency, processor, and key-recovery behavior.

Operational traces should correlate request, actor pseudonym, tenant, policy/index/model/prompt versions, retrieval filters and source revisions, citation verifier result, latency, tokens, cost, and refusal/escalation—without hidden reasoning or unnecessary content. Alert on authorization denials, filter errors, stale/deleted hits, cross-tenant test failures, retrieval misses, injection detections, drift, and provider failures. If policy or index integrity is unavailable, fail closed for protected retrieval and expose a bounded manual/read-only path.

## Evaluation and release

Build fixed golden, adversarial, and holdout sets with tenant boundaries, shared-looking names, IDOR attempts, malicious document instructions, revoked/deleted documents, stale/out-of-order updates, conflicting sources, no-result questions, and cache-collision attempts. Measure retrieval and authorization separately from answer quality; include deterministic tests that assert no unauthorized source ID enters context or citations. Repeat trials across model, prompt, retriever, index, policy, and parser versions, calibrate any model judge against human labels, and keep isolation blockers independent of aggregate scores.

Release by tenant/cell cohort with a feature flag, compatibility window, rollback or forward-rebuild plan, and a kill switch. Validate cold-start index rebuild, deletion propagation, queue overload/replay, restore-tested RPO/RTO, mixed-version ingestion, and provider outage. The proposed “model decides document ownership” design cannot pass these gates and should be replaced by policy-first retrieval.

