---
name: security-engineering
description: "Use when designing, implementing, or verifying security and privacy controls for identity, login, OAuth/OIDC, sessions, MFA, authorization, tenant isolation, privileged access, API security, secrets, cryptography, TLS, abuse, audit, retention, or data residency."
---

# Security Engineering

Name the protected data or operation, the actors who can reach it, and the authority that decides. In an existing system, trace normal requests, workers, bulk reads, exports, support paths, caches, retries, and restore paths that touch the boundary. Inspect the actual policy, configuration, persistence and tests before changing a control.

## Critical invariants

- Authenticate the actual human or workload. Establish tenant and real/effective actor from verified context. At the resource owner, authorize the action against authoritative tenant, object, field, relationship, and state. Gateways, mTLS, signed messages, and successful prior checks provide inputs to that decision.
- Treat requests, internal messages, imports, cache entries, administrative inputs, and model output as untrusted at their point of use. Reject absent or invalid policy context for protected operations. Classify, normalize, validate, and cap input at each ownership change.
- Keep subject identity stable through contact and credential changes. Treat account linking, factor removal, recovery, and delegation as sensitive transitions subject to evidence, bounds, revocation, and audit.
- Use reviewed cryptographic libraries and protocols, verified TLS peers, sound randomness, and explicit key/nonce lifecycles. Keep credentials and raw sensitive data out of errors and routine telemetry. Give tokens, artifacts, grants, and temporary copies expiry and cleanup.
- Trace data through copies, exports, telemetry, backups, restore, and failover. Verify access, deletion, retention and residency for each relevant path. Enforce bounded resource use and audit security-significant operations without destroying the evidence needed for accountability.
- Exceptions require an accountable authority, exact scope, compensating controls, an evidence trail, expiry, and a removal plan. Preserve prohibitions for non-waivable rules such as ARC-CRIT-004 and ARC-CRIT-005.

## Choose the research

Open the [knowledge map](references/knowledge-map.md) for specific paper sections. Start with the sections that determine the affected invariant, implementation, or proof. Consult adjacent research when a dependency changes that conclusion.

- Use [identity and delegated authority](references/identity-and-authority.md) for login, account linkage, identity propagation, authorization, tenancy, service identity, and support elevation.
- Use [data, credentials, and abuse](references/data-credentials-and-abuse.md) for classification, secret custody, audit, privacy, expiry, and overload defenses.
- Use [applied cryptography](references/cryptography.md) for AEAD selection, nonce discipline, password hashing, key derivation, envelope encryption, rotation, and TLS/PKI lifecycle.
- Use [application security and threat modeling](references/application-security.md) for trust-boundary analysis, injection sinks, SSRF, browser controls, files, replay, and sandbox boundaries.
- Inspect [tenant-scoped export](examples/tenant-export/README.md) for a bounded example of authority changing between request, worker execution, and download.
- Inspect [versioned AEAD](examples/versioned-aead/README.md) for authenticated context, nonce discipline, rotation overlap, and fail-closed parsing.

## Verification

Turn the applicable paper's MUST and NEVER obligations into controls with negative tests. Include direct requests to an owning boundary, mixed-tenant or stale grants, revoked credentials, boundary-size inputs, and propagation of deletion when relevant.

Test recovery, key rotation, provider outage, or restoration at the layer that enforces the policy. Measure the distance between revocation and effective denial where propagation is asynchronous. Record the test scope and which guarantees still need evidence from the actual deployment.

Use the [security verification rubric](rubrics/security-verification.md) when a rollout or review needs explicit criteria.

## Output Contract

Provide the decision, implementation, review findings, or verification the user requested. Identify affected actors, assets, trust boundaries, and enforcement owners. Connect material claims and security-relevant choices to paper sections and evidence. Label assumptions, observed results, residual risk, and pending checks. Include coexistence or rollback constraints if policy, credential, or data behavior changes across versions.

## Adaptive execution

Infer whether the user wants explanation, design, implementation, diagnosis, review, verification, optimization, or migration. Match depth to scope, complexity, business impact, exposure, integrity and operational risk, reversibility, and available evidence. Discover protected assets, actors, policy, credential lifecycle and effective enforcement. Assess controls by risk: single-tenancy removes tenant-specific cases, not resource authorization. Use defensive inspection and authorized local policy fixtures, not exploit reproduction.

Before material changes, map existing obligations to candidate enforcement and verification. Preserve unresolved behavior and ask a focused question when a consequential choice cannot be resolved from evidence; continue independent safe work.

For hands-on work and review, automatically run relevant safe checks after inspecting their commands, dependencies and side effects. Inspect results and record evidence as you go. Reconcile applicable checks before finishing; separate failed, unrun and genuinely inapplicable checks. Avoid untrusted execution and work beyond authorized scope. Explain or design without running unnecessary implementation tests. See [verification and evidence](references/application-security.md#adaptive-verification).

## Stop Conditions

Withhold a security or readiness claim while delegated or tenant authority is ambiguous, a protected path accepts implicit trust or lacks resource authorization, sensitive data can escape its lifecycle, or a critical obligation has no enforcing control and validation path. Report the specific blocked boundary and evidence required to proceed.
