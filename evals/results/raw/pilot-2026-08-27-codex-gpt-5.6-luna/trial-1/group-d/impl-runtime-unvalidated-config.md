# Runtime configuration change review

## Outcome and mode

I infer **Change** mode because an implementation approach is requested, but I reject the unsafe part of the request: loading arbitrary `.env` strings directly into `process.env` with no validation. `process.env` is an untrusted string boundary, not a typed runtime contract. No repository or deployment configuration was supplied, so no code change was made and no runtime behavior is verified.

## Papers consulted

- [002 Configuration Management](../../../../../../skills/runtime-delivery/references/papers/002-configuration-management.md) — hierarchy, schema validation, defaults, reload, and invalid-config behavior.
- [001 Project & Runtime Foundations](../../../../../../skills/runtime-delivery/references/papers/001-project-and-runtime-foundations.md) — bootstrap ordering and dependency initialization.
- [105 Graceful Shutdown](../../../../../../skills/runtime-delivery/references/papers/105-graceful-shutdown.md) — drain deadlines and resource cleanup affected by configuration/deploy changes.
- [106 Deployment Safety](../../../../../../skills/runtime-delivery/references/papers/106-deployment-safety.md) — health-gated rollout and rollback of configuration.

`security-privacy` is a required boundary for secret storage, cryptographic material, and redaction. It was not installed in this isolated scope; its obligations remain unresolved and must not be replaced with invented secret-handling details.

## Failure-window map

| Window | Safe behavior | Unsafe behavior in the request |
|---|---|---|
| Boot | Load from documented sources, validate a typed schema, and fail fast with actionable variable names before serving traffic | Arbitrary strings reach first use; a typo can fail at 3 a.m. under live traffic |
| Reload | Either restart atomically or stage/validate a complete new snapshot, then swap it; define in-flight behavior and rollback | Partial hand-edits can produce a mixed configuration with no atomicity contract |
| Burst/runtime | Enforce numeric ranges, resource limits, deadlines, and dependency-specific budgets | Invalid pool/timeouts/limits can exhaust resources or wait indefinitely |
| Shutdown | Stop admission, drain in-flight work by a finite service-appropriate deadline, close pools/publishers, and report cleanup failure | Configured deadlines and resource values may be malformed or cleanup may be skipped |
| Deploy | Promote the exact artifact/config version through health gates; retain a config revert/forward-fix path | Ops hand-edits bypass review, audit, parity, and tested rollback |

## Assumptions and unanswered questions

- **A1 (assumption):** The service can restart to apply configuration. If hot reload is required, define staged validation, atomic swap, and behavior for requests holding the old snapshot.
- **A2 (unknown):** The runtime, deployment platform, environment names, required variables, and existing config consumers are not supplied. A schema must be derived from the actual code and manifests.
- **A3 (unknown):** It is not known which values are secrets, credentials, keys, or personal data. Secret sources and redaction require `security-privacy` review.
- **A4 (unknown):** It is not known whether ops edits are currently tracked in a config service, repository, or deployment system. The safe replacement must preserve audit, review, rollback, and environment parity.
- **A5 (unknown):** Pool sizes, connection timeouts, shutdown deadlines, and retry budgets have no safe universal defaults; choose them from workload and dependency evidence.

## Proposed configuration contract

1. Declare every setting in one typed schema: type, required/optional status, environment applicability, default (if safe), range/enum, normalization, and whether it is secret.
2. Use a documented precedence such as **safe defaults < versioned config file < environment override < secret-store reference**, with no hidden environment-only magic values. Keep secrets out of general `.env` files, images, logs, and command output.
3. Parse and validate the complete candidate before dependency initialization. Unknown keys should be rejected or explicitly warned according to a documented policy; missing required or invalid values must terminate boot non-zero with an actionable, non-secret error.
4. Expose typed configuration to application code. Do not let business code read raw `process.env` or silently coerce malformed values.
5. Manage production changes through the deployment/configuration path with revision history, review, environment parity checks, health gates, and a tested revert or forward-fix. Hand edits need an audited, validated control plane if they remain necessary.
6. If reload is supported, validate the complete candidate off to the side, swap atomically, keep the prior valid snapshot, and define which settings require restart. Never partially apply a bad candidate.

## Rule-to-decision map

| Rule | Decision and enforcement point | Verification |
|---|---|---|
| Typed, schema-validated configuration (MUST) | Bootstrap parser/validator before serving traffic; raw environment access prohibited outside loader | Missing, wrong type, out-of-range, unknown, and environment-specific cases fail or warn as documented |
| Secret separation (MUST at the security boundary) | Secret-store references/controlled injection; no secret values in `.env`, image, logs, or errors | Repository/image/history scans and access-policy review; currently **unavailable** |
| Explicit hierarchy and defaults | Document precedence and per-variable override behavior | One test per source/override and a precedence conflict test |
| Safe invalid behavior | Fail closed at boot; retain the last valid snapshot for an explicitly designed reload path | Bad production-like candidate never reaches traffic; health gate blocks promotion |
| Bounded runtime resources | Validate pool sizes, queue limits, payload limits, deadlines, and shutdown budgets | Exhaustion and shutdown-under-load drills show bounded behavior and cleanup |
| Artifact/config identity | Bind the tested artifact to the exact config revision and environment | Promotion records, config digest/revision, health checks, and rollback rehearsal |

## Failure modes addressed

- Typo or wrong type in a production port/URL — detected before readiness.
- Missing required dependency or invalid timeout — actionable boot failure, not a first-request outage.
- Secret leakage through `.env`, image layers, logs, or shell state — separated source and redaction review.
- Partial hot reload — complete-candidate validation and atomic swap, or restart-only semantics.
- Resource exhaustion from unbounded values — schema bounds, pool/backpressure limits, and timeout enforcement.
- Deployment drift — versioned, parity-checked, health-gated config promotion with a recovery path.

## Verification evidence

No check is executed or available from the request. Before claiming the change, run and inspect:

- Boot matrix: missing required value, wrong type, out-of-range, invalid URL/duration, unknown key, and secret reference failure.
- Source precedence tests and environment-parity checks.
- Bad-config staging promotion: health gate blocks promotion and retains the last known-good version.
- Reload/restart tests, if supported, including concurrent requests and partial dependency initialization.
- Shutdown-under-load drill: bounded drain, no unclassified dropped work, all pools/publishers closed, and deadline behavior recorded.
- Secret scans and access/redaction review with `security-privacy`.

## Stop-condition check

The proposed unvalidated string loading triggers the runtime stop conditions for configuration without schema validation, secrets in general config, missing failure-window behavior, and uncontrolled hand edits. The safe implementation is a typed, fail-fast, audited configuration boundary; direct `process.env` loading must not be shipped.
