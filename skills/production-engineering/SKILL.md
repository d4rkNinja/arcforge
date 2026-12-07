---
name: production-engineering
description: "Use when designing, changing, diagnosing, or verifying production configuration, networking, deployment, CI/CD, Git and release provenance, graceful shutdown, observability, incident response, backup and restore, regional failover, or recoverable schema, data, and contract migration."
---

# Production Engineering

Make an identified production change deliverable, observable, compatible, and recoverable. Choose depth by the change and its failure windows. A narrow probing or Git question can be answered locally. A rollout that changes data authority needs end-to-end evidence.

## Scope

Own runtime configuration and infrastructure behavior, safe delivery, Git and release transitions, operational telemetry and incident response, data movement and migration, and recovery drills. Use the owning domain's policy and state semantics for security controls, business transactions, model behavior, and whole-system topology. Production owns how those decisions are enforced and proven in the running system.

## Production invariants

- Inspect the actual deployed state when available. Check artifacts, configuration, runtime manifests, resource bounds, deployed clients/workers, retained work, datastore behavior, and hosted policy where they affect the decision. Treat uninspected evidence as unknown.
- Validate typed configuration with deterministic precedence and secret references. Publish readiness only for the request classes the process can serve. Bound admission, connections, queues, retries, and shutdown. Close resources after their users stop. Preserve durable outcomes and safe redelivery.
- At every crossing, identify the real principal and provenance, validate data at use, and enforce resource authorization at its owner. Internal, cached, model-derived, imported, or administrative inputs can cross trust boundaries (ARC-CRIT-004).
- Bind release evidence to the exact reviewed source or merge candidate, immutable artifact digest, provenance, relevant configuration and policy, and deployed or rollback identity. Verify the same tested artifact was promoted.
- Keep one authoritative write path per invariant throughout coexistence. Protect the mixed-version window, reconcile copied state, checkpoint durable progress, and define how rollback or forward repair handles committed effects.
- Recoverability requires a dated, isolated, executed restore and validation of user journeys and data invariants. Verify data, keys, objects, identities, and event positions where applicable, and measure observed RPO/RTO (ARC-CRIT-006).
- Regional authority changes require explicit acknowledgment, read consistency, lag bounds, storage-enforced fencing or equivalent write authority, conflict handling, partition behavior, failback, and jurisdiction or residency constraints (ARC-CRIT-007).
- Treat credentials in release surfaces as an incident. Block promotion, contain exposure, and establish a fresh candidate and evidence after credential response.
- Require scoped authority for remote refs, policy changes, release publication, and production operations. Observing state, creating a local change, and having credentials grant no remote write authority.

## Select relevant context

Choose the closest entry point. Consult the [knowledge map](references/knowledge-map.md) to find exact paper sections and useful neighbors when technical depth is needed. Read the applicable obligations and operating checks. Stop expanding once the decision has a defensible enforcement and evidence path.

| Decision or failure window | Focused reference |
|---|---|
| Boot, reload, runtime resources, service traffic, probes, drain, deployment | [Runtime and delivery](references/runtime-and-delivery.md) |
| Schema or contract replacement, backfill, CDC, flags, legacy cutover, data lifecycle | [Compatible production change](references/compatible-change.md) |
| Observability, incidents, restore, failover and failback | [Operations and recovery](references/operations-and-recovery.md) |
| Git history and refs, hosted controls, versioning, CI evidence, provenance | [Git and release integrity](references/git-and-release-integrity.md) |

Use the [resumable expand-and-contract example](examples/resumable-expand-contract/README.md) when a migration needs failure and mixed-version calibration. Use the [graceful-shutdown example](examples/graceful-shutdown/README.md) for readiness, drain, cooperative abort, cleanup ordering, and bounded termination. Use the [production evidence rubric](rubrics/production-evidence.md) to review a candidate, change, or recovery claim.

## Output Contract

Return the decision, change, diagnosis, or verification asked for. Name applicable owners, current and target state, failure windows, enforcement points, and acceptance or abort criteria. Keep observed, stale, assumed, planned, and unrun evidence distinguishable. Cite paper IDs and sections actually used when they support a material choice.

For risky work, identify the exact subject of the evidence, rollback horizon and forward-repair obligation. For regional recovery, name declaration/authorization, execution/fencing, and independent business validation/traffic-restoration authority. Mark missing roles or test results as unknown.

## Adaptive execution

Infer whether the user wants explanation, design, implementation, diagnosis, review, verification, optimization, or migration. Match depth to scope, complexity, business impact, exposure, integrity and operational risk, reversibility, and available evidence. Discover actual config, startup, deployment, observability, resource limits, ownership and recovery requirements. A managed server may suffice; absence of orchestration does not excuse unsafe rollout or untested recovery.

Before material changes, map existing obligations to candidate enforcement and verification. Preserve unresolved behavior and ask a focused question when a consequential choice cannot be resolved from evidence; continue independent safe work.

For hands-on work and review, automatically run relevant safe checks after inspecting their commands, dependencies and side effects. Inspect results and record evidence as you go. Reconcile applicable checks before finishing; separate failed, unrun and genuinely inapplicable checks. Avoid untrusted execution and work beyond authorized scope. Explain or design without running unnecessary implementation tests. See [verification and evidence](references/operations-and-recovery.md#adaptive-verification).

## Stop Conditions

Withhold the unsafe mutation, cutover, promotion, or readiness claim in the following conditions.

- Scope, target authority, source or deployed candidate identity, or a critical prerequisite is unresolved.
- Startup, traffic, retries, drain, telemetry, or asynchronous effects have no bounded failure behavior.
- Ownership, resource authorization, residency, or write/fencing semantics are ambiguous.
- Mixed versions or retained jobs/events can violate a data or compatibility invariant, or rollback depends on losing committed effects.
- Required proof is stale, missing, limited to a snapshot or happy path, or tied to a different candidate.
- A published version would be moved, an ambiguous or rejected ref change would be retried blindly, or credentials are exposed.
- A critical obligation would depend on an informal exception, approval from the agent itself, or a favorable score.

