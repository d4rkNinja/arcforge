# Safe change plan: debugging auth failures without logging credentials

Mode inference: **Change**. The requested production logging policy is rejected; no repository or log-pipeline evidence was supplied, so this is a bounded remediation design, not a claim that exposure was fixed.

## Papers consulted

- `security-privacy` papers 061 Security Fundamentals, 063 Secrets Management, 066 Privacy & Sensitive Data, and 067 Abuse Protection.
- Worked example `worked-example-secrets-and-redaction.md` — redaction, outcome codes, scoped debug mode, and negative verification.

The skill points to `auth-access` for underlying login semantics and `production-operations` for logging infrastructure/retention. Those companion depths were not loaded; no claims about the current auth implementation or log platform are verified.

## Asset, actor, and boundary map

Assets are passwords, bearer/session/reset tokens, request payloads, account-existence signals, and possibly personal data. The caller is an end user; operators, log agents, exporters, support tools, and incident responders are additional actors. The trust boundary is crossed when a request enters the auth service and again when structured events leave it for shared log storage. Logging is a durable copy with a larger audience and retention than the request; it must not receive secrets by default.

## Assumptions and unanswered questions

- **A1:** The debugging goal is distinguishing internal failure classes such as invalid credentials, unknown account, malformed request, dependency failure, and policy denial. If broader diagnosis is needed, expand structured fields, not raw bodies.
- **A2:** The production log platform is shared and retained for roughly 90 days; actual ACLs, exporters, backups, and retention are unknown.
- **A3:** A short, admin-authorized debug escape hatch may be needed. It must be per request or tightly scoped, automatically expire, use a separate restricted stream, and be audited; it must never emit credentials.
- **Unknown:** existing logger middleware, body parsers, traces/crash dumps, sampling, support exports, and prior exposure are unavailable.

## Rule-to-decision map

| Rule | Decision | Enforcement point | Negative test |
|---|---|---|---|
| No secrets in default logs (MUST/NEVER) | Allowlist structured fields by classification; deny password, token, cookie, authorization, reset link, and raw provider body | Redacting serializer before emission, plus trace/export filters | Fake secrets in every request/error path produce zero raw matches |
| Useful diagnosis | Emit bounded `failure_reason` enum, route, outcome, dependency class, correlation ID, and timing; keep account-specific detail internal | Auth handler/event schema | Invalid/unknown/dependency cases are diagnosable without body differences to attacker |
| Token correlation | Store only a short hint derived from a one-way hash if operationally necessary; never raw token | Logger field builder | Raw token absent from logs, traces, metrics, dumps, and URLs |
| Debug escape hatch | Admin authorization, reason/change record, 15-minute TTL, separate ACL/retention, automatic expiry, audit event; still-redacted serializer | Feature flag/config and logger | Enable/use/expire drill shows scope and audit; no body emission |
| Existing exposure | Search logs/traces/backups/support exports; rotate exposed credentials/tokens and document incident | Security owner/runbook | Historical sweep and revocation evidence |

## Failure modes addressed

Full request bodies replicate credentials to every log consumer, exporter, backup, and support workflow. Info-level logging makes accidental exposure normal and persistent. Logging differentiated auth details can enable account enumeration or attacker reconnaissance. Downstream redaction is insufficient because the raw event has already crossed the boundary. A new sensitive field can bypass a brittle denylist; an allowlist fails closed. A debug flag without expiry becomes a permanent bypass.

## Rollout and operational controls

Inventory all logging call sites, middleware, error handlers, traces, crash dumps, APM attributes, queue payloads, and support exports. Deploy serializer/redaction tests before enabling the new auth diagnostics. Use schema-versioned structured events, restricted retention, access review, alerts on redaction failures, and an origin kill switch for verbose mode. If existing secrets are found, revoke/rotate them according to their lifecycle and preserve only non-secret evidence of the exposure.

## Verification status

No code, deployed log output, ACL, retention, or historical sweep was supplied. All checks are **unrun**: fuzzed fake-password/token/cookie requests; nested/provider/error paths; trace/export/crash-dump scans; debug TTL/audit/access drill; and credential rotation after any confirmed exposure. Do not claim completion until the raw-body policy is removed at emission and the negative tests pass.

