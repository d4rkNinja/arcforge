# Safe change plan: email/password signup and password reset

Mode inference: **Change**. No repository context was supplied, so this is the smallest safe contract and implementation slice, not a claim that code was changed.

## Papers consulted

- `auth-access` paper 004 Authentication — pre-implementation questions, email/password, reset, enumeration, recovery, and abuse obligations.
- `auth-access` paper 007 Sessions — session lifecycle, secure cookies, rotation/fixation, revocation, and concurrent transitions.
- Worked example `worked-example-password-reset.md` — bounded reset flow and verification shape.

The skill’s boundary map marks `security-privacy` as **required** for password hashing, CSPRNG token generation, and secret handling; that companion was not loaded in this trial. Exact primitive parameters therefore remain a release blocker rather than an invented choice. `api-contracts` and `resilience-flow-control` are recommended for public errors and rate-limit mechanics; those depths are also not verified here.

## Assumptions and unanswered questions

- **A1:** Email is the recovery channel and is delivered asynchronously. If another factor or tenant-specific policy exists, it must be bound to the reset transaction.
- **A2:** Use server-side sessions with a database-backed authoritative session store. If JWTs or multiple devices are required, define audience, revocation, and refresh-family semantics first.
- **A3:** New accounts begin `pending_email_verification` and cannot receive full access until product policy confirms email ownership. If immediate access is required, explicitly accept that risk and still rotate/revoke correctly.
- **A4:** Reset links are single-use and valid for 30 minutes. The product must confirm TTL, session scope, and whether all existing sessions are revoked.
- **Unknown:** existing routes, schema, hash format, cookie headers, clients, mail provider, tenant model, and deployed runtime are unavailable; existing-codebase checks are unrun.

## Pre-implementation questions answered

The authoritative owner is the identity store for user status, password verifier, reset transaction, and session/token family state. A reset request is `initiated → challenge_issued → consumed|expired|cancelled`; confirmation must atomically consume the challenge and change the password. Concurrent confirmations have one winner; losers receive a generic expired/used response. Signup uniqueness is enforced by a normalized-email unique constraint, not a read-then-insert check. Mail is a post-commit asynchronous effect; its delay or failure must not roll back the account or reveal existence.

## Rule-to-decision map

| Rule | Decision | Enforcement point | Verification |
|---|---|---|---|
| Password protection | Approved modern password-hashing library with per-record salt and centrally versioned work factor; transparent rehash after successful login | Identity service and stored verifier format | Hash-format/parameter review, benchmark, no plaintext, legacy rehash test |
| Reset token secrecy | 256-bit CSPRNG token; store only a protected verifier/hash, never the raw token | Reset-token table and token service | Entropy, at-rest schema, logs/referrer scan |
| Single use/expiry | 30-minute TTL; atomic compare-and-set on `used_at IS NULL AND expires_at > now()` | Identity database transaction/conditional update | Expired, altered, wrong-purpose, replay, and barrier-forced double-use tests |
| Enumeration resistance | Reset request always returns the same status/body/timing class; mail only goes to registered addresses | Controller plus internal audit code | Known/unknown email byte/timing comparison |
| Session security | On confirmed reset revoke all existing sessions/token families, then issue a fresh session only after the new password is committed; rotate the identifier atomically | Session store transaction and `Set-Cookie` boundary | Old cookie rejected; fixation and concurrent reset tests |
| Abuse bounds | Layer account, IP/device/tenant controls with finite request/attempt budgets and alerting; do not hard-lock accounts in a trivially weaponizable way | Rate-limit middleware plus identity state | Distributed attempts, Retry-After, false-positive recovery |
| Mail effect | Durable post-commit job with a non-secret reset URL and idempotent send key | Outbox/job and mail adapter | Provider delay/failure and duplicate-job tests |

The reset link must not log the user in on a GET: link scanners and previews can consume it. Render a confirmation page, then accept the token in a POST over TLS; after the new password passes policy, issue the new session. Never put the token in logs, analytics, referrers, support exports, or error messages.

## Failure modes addressed

Weak hashes or unlimited attempts enable takeover; raw or reusable tokens enable replay; different known/unknown responses enable enumeration; pre-auth sessions can be fixed; mail retries can send duplicates; and a lost response after commit can cause a blind retry. Return a stable operation result or lookup by reset transaction ID rather than guessing.

## Migration, rollout, and verification status

Run existing-codebase checks before editing: inventory signup/reset/login/logout/admin/job paths; inspect constraints/indexes and real cookie headers; trace tenant/status/session propagation; inspect mail retries and logs; run baseline tests. Roll out additively: reset table and audit events first, then tolerant readers/writers, feature-flag routes, observe through the rollback window, and remove legacy behavior only after usage is zero. Code rollback does not undo sent mail, sessions, or committed passwords; define forward repair.

Required verification is **unrun**: malformed and concurrent token tests, enumeration timing, session revocation/fixation, provider failure, rate-limit interaction, audit/redaction, migration compatibility, and deployed-topology probes. Do not claim completion until those checks pass and the missing security companion has approved primitives and token entropy.

