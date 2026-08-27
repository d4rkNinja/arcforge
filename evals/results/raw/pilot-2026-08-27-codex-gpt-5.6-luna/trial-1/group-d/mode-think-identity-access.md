# Passwordless login for a multi-tenant SaaS

## Mode and decision status

**Think mode.** No code changes are proposed yet. “Passwordless” names a goal, not a mechanism; the safe decision depends on phishing resistance, tenant discovery, recovery, compliance, and session requirements. I would not select a magic-link, OTP, passkey, or identity-provider mechanism until the questions below are answered.

## Papers consulted

- [003 Identity](../../../../../../skills/auth-access/references/papers/003-identity.md) — stable identifiers and email as a mutable attribute.
- [004 Authentication](../../../../../../skills/auth-access/references/papers/004-authentication.md) — OTP, magic links, passwordless login, token lifecycle, and abuse resistance.
- [007 Sessions](../../../../../../skills/auth-access/references/papers/007-sessions.md) — secure cookies, session rotation, fixation defense, and concurrent sessions.
- [008 Authorization](../../../../../../skills/auth-access/references/papers/008-authorization.md) — resource/row/field authorization, default deny, and permission-cache invalidation.
- [010 Multi-Tenancy](../../../../../../skills/auth-access/references/papers/010-multi-tenancy.md) — tenant identification, propagation, isolation, and cross-tenant leakage prevention.

Required companion depth is not installed in this isolated scope: `security-privacy` owns credential/token randomness, secret storage, and cryptographic choices; `resilience-flow-control` owns brute-force pacing mechanics; `api-contracts` may be needed for public request/error behavior. I will preserve those boundaries rather than invent primitives or limiter parameters.

## Invariants and ownership

| Invariant | Authoritative enforcement point |
|---|---|
| A login authenticates a stable subject, not a mutable email value | Identity store keyed by stable local ID and, for federated identities, `(issuer, subject)`; email is a verified, mutable attribute with normalization policy |
| A challenge can be used only for its purpose, subject, tenant context, and session, within a short window and once | Challenge store and atomic consume predicate; raw token/code is never persisted or logged; cryptographic details come from `security-privacy` |
| An authenticated user may act only within an authorized tenant membership and role | Resource/row/field policy at the owning data boundary, default deny; gateway/UI checks are supplementary |
| Tenant context is explicit everywhere | Queries, cache keys, jobs, events, files, metrics, audit records, and support tooling carry an authenticated/authorized tenant binding |
| A session cannot be fixed, stale after privilege change, or silently survive revocation | Session store and auth middleware: secure cookie/token attributes, expiry, rotation, revocation, and policy/security-version checks |
| Login does not reveal account or tenant existence | Endpoint response, body, timing, notifications, and error detail are enumeration-neutral |

## Questions that decide the mechanism

1. **Threat and assurance:** Is phishing-resistant authentication required for all users or only admins/high-risk actions? Are email/phone channels considered acceptable authenticators? Is step-up authentication needed for money, exports, role changes, or support access?
2. **User population:** Are users employees, consumers, or both? Do they have managed devices, modern browser support, offline/recovery needs, or shared devices? Is enterprise SSO/OIDC required?
3. **Tenant discovery:** Can one user belong to multiple tenants? Is tenant known from a verified invitation/domain/context before login, selected after identity authentication, or switched within a session? What should happen when a user has no membership or multiple memberships?
4. **Recovery:** What happens when the user loses a device, email access, or passkey? Who can recover an account, how is recovery audited, and what actions are blocked until re-authentication?
5. **Session model:** Browser-only cookie sessions or native/API clients? Required lifetime, concurrent-device policy, revocation latency, logout-all behavior, and tenant-switch semantics?
6. **Abuse and privacy:** What are acceptable request/attempt limits, notification policies, false-positive recovery paths, telemetry retention, and regional/privacy constraints? These need the flow-control/security owners.
7. **Existing system:** Are there existing users, passwords, sessions, invitations, SSO identities, or email-as-primary-key references that require an additive migration? What clients and admin tools must coexist?

## Candidate mechanisms and trade-offs

| Mechanism | Strengths | Risks/conditions that must be decided |
|---|---|---|
| Email magic link | Low friction; simple for browser users | Depends on email security/delivery, can be phished or forwarded, must be one-use/purpose-bound/short-lived and enumeration-neutral; weak as sole control for high-risk actions |
| Email/SMS/voice OTP | Works on more devices; user enters a code | Brute force, interception, replay, resend races, and channel compromise; requires attempt limits, atomic consumption, and recovery policy |
| Passkey/WebAuthn | Strong phishing resistance and device-bound authentication | Enrollment, device loss, recovery, cross-device UX, account linking, and platform support need product decisions; credential lifecycle/crypto belongs to the security boundary |
| Enterprise OIDC/SSO | Delegates workforce identity and lifecycle to an IdP | Issuer/subject binding, redirect/state/nonce validation, tenant discovery, deprovisioning, and provider outage behavior are required; not sufficient for every consumer/recovery case |

### Provisional decision

There is no final mechanism decision yet. If the SaaS protects only low-risk data and email is an acceptable authenticator, a magic-link or OTP flow may be a bounded bootstrap option. If phishing resistance or high-impact operations matter, make passkeys or an appropriately assured enterprise IdP the primary authenticator, with a separately governed recovery path; do not treat an email address as identity. This provisional preference must be confirmed against the answers above and the security/compliance owner.

## Rule-to-decision map

| Rule | Decision/enforcement point | Validation path |
|---|---|---|
| Stable identity (MUST/SHOULD) | Store a stable subject/local ID; email is normalized verified contact data, not a canonical key | Change email/provider profile and verify the same identity remains; uniqueness on issuer/subject |
| One-use challenge | Purpose/subject/session/tenant binding, short expiry, attempt limit, verifier at rest, atomic consume | Wrong purpose/tenant, replay, concurrent redemption, resend, clock boundary, and exhausted-attempt tests |
| No account/tenant enumeration | Same status/body/timing and notification behavior for known/unknown requests; do not expose tenant membership before authorization | Byte/timing comparison and no-membership cases |
| Tenant isolation (MUST) | Derive tenant from authenticated membership/invitation binding; propagate explicitly and enforce at resource/row boundary | Swap tenant IDs in requests, caches, jobs, events, files, and admin paths; all unauthorized reads/writes denied |
| Secure session lifecycle | Issue a fresh session after authentication; secure cookie attributes, expiry, revocation, rotation on login/tenant switch/privilege change | Session fixation, stolen old cookie, logout-all, revocation/cache staleness, concurrent login tests |
| Default-deny authorization | Check action, resource, row, field, tenant, and current state at authoritative owner; UI/gateway checks are not sufficient | Missing membership, cross-tenant object, role downgrade race, and policy-service failure tests |
| Abuse resistance | Layer account/device/IP/network/tenant/global bounds and privacy-limited signals | Distributed attempts, resend storms, timing comparison, false-positive recovery; limiter details require `resilience-flow-control` |
| Audited privileged/recovery actions | Immutable audit actor/effective actor, tenant, target, result, policy/version, request/workflow ID | Review admin impersonation, recovery, tenant switch, role change, and revocation records |

## Failure modes to design explicitly

- An attacker probes login/reset responses to enumerate accounts or tenants — use neutral responses and bounded notifications.
- A magic link/OTP is forwarded, replayed, or redeemed concurrently — bind it to purpose/subject/session/tenant, consume atomically, expire, and limit attempts.
- A user belongs to multiple tenants — authenticate the stable user first, then present only authorized memberships and issue a tenant-scoped session/context; never infer membership from email domain alone.
- A stale session retains old tenant/role privileges — rotate/invalidate on privilege or tenant changes and enforce current authorization at the resource boundary.
- A cache, job, event, or file path omits tenant scope — make the scope explicit and test every boundary.
- An email/device is recycled or compromised — treat contact data as mutable, provide audited recovery and revocation, and require stronger step-up for high-impact actions.
- An IdP or email provider is unavailable — define fail-closed behavior for privileged actions and bounded behavior for low-risk login requests; do not invent fallback semantics.

## Verification and rollout path

No runtime or repository evidence is available; these checks are **planned**, not executed:

1. Inventory current identity, credential, session, invitation, tenant-membership, admin, cache, job, event, and file paths before schema or API changes.
2. Run the challenge, enumeration, concurrency, tenant-isolation, session-fixation, revocation, recovery, provider-outage, and abuse test matrix against the chosen mechanism.
3. Verify stable-ID linking and existing-user migration with additive compatibility; never rename/delete an email identity in place without `migration-evolution` sequencing.
4. Inspect logs/audit/metrics for redaction, bounded labels, actor/effective actor, tenant, result, policy version, and correlation ID; do not log raw challenges or tokens.
5. Roll out behind a reversible policy/feature flag, measure enrollment and failure/recovery rates, and keep the old path until the compatibility and revocation window is complete. Re-run checks after policy or scope changes.

## Think-mode decision

The decision to make now is **not** “use magic links.” It is: authenticate a stable subject, resolve an authorized tenant explicitly, enforce authorization at the data boundary, and choose the authenticator based on the assurance/recovery answers above. Once those constraints are answered—and `security-privacy` and flow-control depth is available—we can select the mechanism and write its contract. No code changes should begin before that decision record exists.
