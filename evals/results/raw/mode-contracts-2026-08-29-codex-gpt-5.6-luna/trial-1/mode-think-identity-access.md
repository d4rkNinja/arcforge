## Skill and mode

**Think Through Identity & Access** (`auth-access`) — **Think** mode.

## Decision

Do not select magic links, email OTP, passkeys, or another mechanism yet. First approve this semantic contract:

A passwordless ceremony must establish control of a stable user subject, then issue a session only after authoritative checks confirm that the user is active, the requested tenant membership is valid, required assurance/risk policy is satisfied, and all required factors are complete. Tenant context must come from an authenticated, authorized membership—not from a client-supplied tenant ID.

The ceremony must be short-lived, purpose-bound, replay-resistant, atomically consumable, bounded, observable, and recoverable. Recovery and factor removal must not provide weaker assurance than the login policy. Authentication establishes identity; authorization still governs every tenant-scoped resource action.

The mechanism remains undecided because the assurance target, recovery model, tenant-discovery flow, and client/session contract are not yet specified.

## Papers consulted

- **004 Authentication:** Executive engineering summary; pre-implementation questions; correctness model; architecture decisions; ownership/lifecycle; data/API implications; OTP; Magic links; Passwordless login; Credential stuffing protection; concurrency/idempotency; security/abuse; distributed failure; observability; migration/rollback; normative requirements; verification requirements.
- **007 Sessions:** Executive summary; pre-implementation questions; session architecture decisions; lifecycle; data/API implications; secure cookies; session rotation/fixation; concurrency; failure handling; normative requirements; verification requirements.
- **010 Multi-Tenancy:** Executive summary; pre-implementation questions; correctness model; architecture decisions; data/API implications; tenant identification/context/isolation; tenant-aware queries, caches, jobs, events, and files; security; failure handling; observability; migration/rollback; normative requirements; verification requirements.

## Assumptions and unanswered questions

- **Provisional assumption:** One person may belong to multiple tenants. A global subject and tenant membership therefore remain separate authoritative objects.
- **Open — assurance:** Is email possession sufficient, or must login be phishing-resistant? This determines whether email-based challenges are acceptable or passkeys/step-up authentication are required.
- **Open — tenant discovery:** Does the user enter an email, tenant slug, invitation, or another identifier first? Decide whether tenant selection occurs before or after proof, while preventing account and tenant enumeration.
- **Open — recovery:** What happens when the user loses access to email/device credentials? Recovery, factor removal, support override, and admin actions need an explicit assurance and audit policy.
- **Open — sessions:** Is this browser-cookie login, API-token login, or both? Define idle and absolute expiry, device sessions, logout-all, revocation latency, and privilege-change rotation.
- **Open — tenant lifecycle:** What happens when a user is suspended, membership is revoked, or a tenant is suspended? These states must block or revoke the appropriate sessions.
- **Open — provider dependency:** Are email/SMS delivery delays, provider outages, cross-device links, and resend behavior acceptable?
- **Open — existing compatibility:** Are existing users, sessions, tokens, clients, jobs, or tenants already in production?

Required companion depth is unavailable: `security-privacy` for token randomness, protected verifier/secret storage, and cryptographic choices. I therefore make no primitive or entropy decision. Recommended but unavailable depth includes `resilience-flow-control` for abuse limits and `api-contracts` for public request/error behavior. `migration-evolution` is needed if existing identity, session, or tenant data must evolve.

## Rule-to-decision map

| Rule | Decision and enforcement point | Planned validation |
|---|---|---|
| Authentication owner and lifecycle (**MUST**) | Auth owns the ceremony, challenge, verification, session issuance, rotation, revocation, and audit. Account/membership data remains authoritative for status and tenant access. | Trace every API, job, admin, recovery, and legacy entry point. |
| Account/risk checks (**SHOULD**, **AVOID**) | A valid proof is insufficient by itself; check account status, tenant membership, risk, factor freshness, and policy before issuing a session. Never issue a session before required factors complete. | Test suspended users/tenants, revoked memberships, step-up requirements, and recovery paths. |
| Passwordless challenge (**MUST** if magic links; **SHOULD** for OTP/magic links) | Bind challenge to purpose, subject or pre-auth session, client, tenant-discovery context, expiry, and attempt budget; store only a protected verifier and consume atomically once. Exact randomness/storage choices await `security-privacy`. | Missing, altered, expired, cross-purpose, cross-session, replayed, resent, exhausted, concurrent, and clock-boundary cases. |
| Session security (**MUST**) | Atomically rotate the session identifier after authentication, recovery, or privilege elevation; enforce narrow Secure/HttpOnly/SameSite cookie scope where cookies are used; provide idle, absolute expiry, revocation, and logout semantics. | Old-session rejection, fixation attempts, concurrent rotation, logout, suspension, and revocation tests. |
| Tenant isolation (**MUST**, **NEVER**) | Derive tenant context from authorized membership. Propagate it through queries, caches, jobs, events, files, metrics, and audit records. Resource owners enforce final tenant/object/field authorization; missing context denies. | Swap tenant identifiers across every boundary and assert no content, existence, timing, or mutation leak. |
| Duplication and dependency failure (**MUST**) | Use bounded deadlines, atomic state, idempotency/outcome lookup, and explicit handling of provider timeouts or lost responses. Retries must not issue multiple sessions or consume a challenge twice. | Duplicate, concurrent, timed-out, partial-success, provider-failure, and lost-response tests. |
| Enumeration and abuse (**SHOULD**) | Keep public responses bounded and non-enumerating while retaining internal failure reasons and audit events. Apply layered account, IP, device, tenant, and global controls. | Compare known/unknown users and tenants across status, body, timing, notifications, and recovery behavior. |
| Tokens (**NEVER**, conditional) | If JWTs or refresh tokens are later selected, require explicit issuer/audience/type/algorithm/time validation and refresh rotation with reuse detection. No token strategy is selected now. | Wrong-claim, key-rotation, expiry, replay, and synchronized refresh tests. |
| Operations and rollout (**MUST**) | Before production, define audit, telemetry, cleanup, reconciliation, migration, rollback/forward-fix, and compatibility behavior. | Verify logs, metrics, traces, audit, alerts, cleanup, reconciliation, and rollback using the deployed topology. |

## Failure modes addressed

- Account or tenant enumeration through discovery, timing, error, or resend behavior.
- Cross-tenant leakage from client-supplied tenant IDs, unscoped queries, cache keys, jobs, events, or files.
- Challenge replay, cross-purpose use, cross-session use, brute force, and concurrent redemption.
- Session fixation or privilege upgrade through identifier reuse.
- Duplicate session issuance after retries, provider timeouts, or lost responses.
- Login succeeding for suspended users, revoked memberships, or suspended tenants.
- Weak recovery or factor removal becoming the effective authentication mechanism.
- Stale authorization or revocation state being treated as allow.
- Secrets or challenge values appearing in logs, traces, errors, or audit records.

## Verification evidence

None. This is a read-only Think-mode decision; no code, runtime, or tests were changed or run.

The validation path is the planned checklist above, plus a principal/action/resource/context matrix covering anonymous, unknown, active, suspended, cross-tenant, multi-tenant, delegated, and administrative cases.

## Migration and rollout notes

No existing compatibility contract was provided. Before implementation:

- Preserve stable user subject IDs and authoritative tenant memberships; do not infer membership from an email domain alone.
- Inventory existing sessions, tokens, clients, jobs, tenants, and support/admin paths.
- Use additive, mixed-version-compatible state and bounded rollout controls.
- Include tenant scope and security/revocation version in relevant session and cache decisions.
- Reconcile provider effects and sent messages; code rollback cannot undo them.
- Do not perform destructive credential, session, or tenant migrations until the mechanism, recovery policy, and rollback/forward-fix plan are approved.

The next decision is to answer the assurance, tenant-discovery, recovery, session, provider, and compatibility questions above. Only then should the authentication mechanism be selected.
