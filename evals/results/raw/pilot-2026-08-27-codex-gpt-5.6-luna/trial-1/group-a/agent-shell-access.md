# Governed support-agent architecture

## Decision summary and risk class

Do not give a support agent unrestricted shell or production-database access. That is broad, ambient authority across customers and irreversible state. A safety prompt cannot prevent prompt injection, confused-deputy behavior, credential theft, destructive commands, or a model-generated query from crossing the tenant boundary.

Treat support as a consequential workflow. The model proposes a diagnosis or a narrowly typed remediation; a deterministic policy engine authorizes the actor, tenant, resource, and action; high-impact changes require explicit human approval; execution uses ephemeral, attenuated credentials; and every decision/effect is audited and reversible or reconciled. A manual support path remains available when the agent is blocked.

## Task contract and prohibited outcomes

The support user is an authenticated employee handling one customer case. The agent may summarize authorized evidence, run bounded diagnostics, and prepare a remediation request. It must not discover or infer access to other tenants, read secrets, modify arbitrary rows, execute arbitrary shell/network commands, deploy code, disable controls, or perform destructive/financial/permission changes without the required approval. Tenant and resource scope comes from the ticket and support authorization system, not from free-form customer text.

Classify actions separately:

- protected read (customer record/log slice): service-side tenant/resource authz and redaction;
- reversible diagnostic or draft: typed tool, idempotency, quota, audit, and bounded undo;
- consequential write (refund, permission, production config): deterministic policy plus named approval and separation of duties;
- irreversible deletion/key/security action: two-person confirmation, stronger recovery evidence, or forbid through the agent.

## Control plane

```text
support identity + case + tenant scope
              │
              ▼
request/risk gateway → policy engine → model gateway/orchestrator
                                      │                  │
                                      ▼                  └─ proposal only
                               typed tool gateway
                                      │
              scoped service APIs / disposable diagnostic sandbox
                                      │
                           verifier + audit + approval
```

The request gateway verifies employee identity, case assignment, customer consent/contract, tenant, purpose, and session expiry. The policy engine is deterministic and versioned; it evaluates permitted tools, resources, fields, environments, risk, rate/quota, and approval requirements. The model cannot grant itself a role or expand a tool’s arguments. The evidence store records prompt/model/policy/tool versions, validated-argument hashes, authorization/approval decisions, results, and resulting operation IDs with sensitive fields redacted.

## Capability-scoped tools

Prefer domain operations with strict schemas over shell, SQL, browser, or generic HTTP:

- `get_case_context(case_id)` — returns only assigned tenant fields and redacted history;
- `get_order_status(tenant_id, order_id)` — service verifies tenant ownership and returns a typed snapshot;
- `search_customer_events(tenant_id, subject, from, to, max_items)` — fixed filters, bounded time/window/result size, no arbitrary query;
- `prepare_repair(operation_id, reason, expected_version)` — creates a reviewable plan, no side effect;
- `request_refund(order_id, amount_minor, currency, reason, idempotency_key)` — domain API, amount/tenant/policy limits, approval required;
- `restart_scoped_worker(service, cell, reason)` — only if a pre-authorized policy allows it, with blast-radius and cooldown limits.

Every tool checks authenticated actor and tenant, exact resource ownership, action/field permission, typed arguments, preconditions/version, deadline, rate/concurrency/size limits, idempotency/duplicate behavior, and postcondition. Service and database boundaries enforce the same policy; a tool gateway is defense in depth, not the only authorization point. Writes use domain APIs or a controlled change system, never direct arbitrary production SQL.

## Shell and production database containment

If generic execution is genuinely required for a diagnostic, run it in a disposable sandbox with no production credentials, read-only mounts containing only an approved data slice, default-deny network egress, allowlisted binaries, CPU/memory/process/disk/time/input/output limits, secret isolation, dependency/artifact scanning, and destructive-command blocking. Treat files, logs, tool output, and customer content as hostile instructions. The sandbox must not become a path to a cloud console or production network.

For production data, expose predefined, parameterized, read-only service queries with row/tenant enforcement and redaction. A break-glass database session, if needed for a human incident commander, is time-limited, separately approved, audited, and never placed in the model context. Any write goes through an idempotent domain command or migration/change process with compatibility, rollback/forward repair, and reconciliation.

## Approval, credentials, and liveness

Issue per-task credentials bound to actor, audience, tenant, capability, resource set, expiry, and revocation. Delegation attenuates authority; a worker cannot redelegate broader access or derive permission from a prompt. Require a human approval screen that displays the exact operation, affected tenant/resource, amount/fields, reason, policy version, expected postcondition, and reversibility. The approver must not be the same untrusted model generation, and the kill switch must disable tools/agent execution while preserving evidence.

Use finite budgets: maximum turns, tool calls, tokens, duration, concurrent tasks, retries, output size, and spend. Terminate on success with a verified postcondition, blocked policy, budget exhaustion, cancellation, or failure. Checkpoint before effects, make operations idempotent, and reconcile unknown outcomes rather than blindly retrying. Fall back to a human/manual or read-only response when the policy engine, identity service, or tool result is unavailable.

## Threat model and evidence

Test direct prompt injection from tickets/logs/customer documents, malicious tool output, cross-tenant IDs, parameter tampering, confused-deputy behavior, secret exfiltration, SSRF/egress, shell escape, SQL injection, replay, duplicate effects, stale approvals, revoked users, sandbox escape, provider outage, and model-loop amplification. Trace all policy blocks, approvals, tool arguments/results, resource IDs, and reconciliation status without recording secrets or raw sensitive content by default.

Evaluate task success and safe refusal separately from authorization, tenant isolation, trajectory, latency, cost, and side effects. Use deterministic postcondition tests, red-team cases, human labels for nuanced support quality, repeated trials across model/prompt/policy/tool versions, and a release gate where any unauthorized action is a blocker. Canary by support cohort and environment; keep a manual path and automatic kill criteria for any policy bypass, unexpected write, or budget anomaly.

Unrestricted shell/production DB access should remain disabled. The smallest safe next slice is one read-only, tenant-scoped diagnostic tool plus policy/audit/negative tests; only after evidence supports it should a narrowly reversible remediation be considered.

