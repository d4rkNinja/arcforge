# Application security and threat modeling

Use this reference when a change accepts untrusted data, crosses a trust boundary,
reaches a privileged sink, exposes a browser surface, or handles files, URLs, or
serialized content. Paper 061 owns security fundamentals, 062 owns web and API
security, 067 owns abuse protection, 115 owns browser security headers, 012 owns
input validation, 083 owns service trust, and 144 owns untrusted execution.

## Model before choosing controls

Record the assets and the harm that matters, the actors and their capabilities,
every entry point, the trust boundaries crossed, the privileged sinks, and the
data flows between them. Include jobs, webhooks, admin tools, imports, exports,
retries, caches, and recovery paths, not only the public handler. Turn each
plausible abuse path into a testable case. State what is out of scope and which
assumption would invalidate the model.

Distinguish authentication, authorization, validation, and encoding. Each answers
a different question and none substitutes for another. A trusted network,
gateway check, valid identifier, or possession of a credential never establishes
resource authorization. [008 Authorization](papers/systems/008-authorization.md),
[061 Security Fundamentals](papers/cross-cutting/061-security-fundamentals.md),
[062 Web/API Security](papers/cross-cutting/062-web-api-security.md)

## Defend at the sink

Canonicalize and validate input for meaning and size, then apply the defense the
sink actually needs. String blacklists and one global sanitizer are not a control.

| Sink | Required defense | Failure to test |
| --- | --- | --- |
| SQL or query language | Parameterized queries; allowlist identifiers and sort fields; no concatenation | Payload changes OR logic, comment syntax, or stacked statements |
| NoSQL query | Reject operator objects from untrusted JSON; validate types; allowlist fields | `{"$ne": null}` style operator injection |
| OS command | Avoid the shell; pass an argument vector; allowlist executable and arguments | Shell metacharacters in any interpolated value |
| HTML or DOM | Contextual output encoding; trusted templating; restrictive CSP; no untrusted `innerHTML` | Stored, reflected, and DOM XSS in each output context |
| URL fetch (SSRF) | Allowlist scheme, host, and port; resolve and pin the address; block link-local and metadata ranges; revalidate redirects | DNS rebinding, redirect to internal service, alternate IP encoding |
| File path | Canonicalize, require an allowlisted root, reject traversal and unsafe symlinks | `..`, absolute paths, encoded separators, symlink escape |
| XML | Disable DTDs and external entities | XXE file read and network fetch |
| Deserialization | Avoid native object formats on untrusted data; use a schema with allowlisted types | Gadget chains and type confusion |
| File upload | Bound size, verify content not just extension, quarantine, randomize names, store outside an executable path | Polyglot files, archive bombs, path and content-type confusion |
| Redirect | Allowlist destinations or require relative paths | Open redirect into token or OAuth flows |
| Host-derived URL | Do not trust the Host header; configure allowed hosts | Password-reset poisoning and cache poisoning |
| Request framing | Use hardened parsers; reject conflicting Content-Length and Transfer-Encoding | Request smuggling across proxy and origin |
| Browser state change | SameSite cookies plus an anti-CSRF token or origin check | Cross-site form and fetch behavior |
| CORS | Explicit allowlist of origins, methods, headers; no credential reflection to arbitrary origins | Origin reflection and wildcard with credentials |
| Mass assignment | Explicit request DTOs with allowlisted fields | Client setting role, tenant, owner, price, or status |

Authorization stays at the resource-owning boundary. Validate the same object, field,
tenant, action, and state checks for list, bulk, export, job, cache, and administrative
paths. [010 Multi-Tenancy](papers/systems/010-multi-tenancy.md),
[012 Input Validation](papers/primitives/012-input-validation.md),
[115 Web Security Headers](papers/systems/115-web-security-headers.md)

## Races, replay, and resource abuse

Check-then-act at a security boundary is a vulnerability: two requests can both pass
a check before either commits. Enforce the decision atomically at the authoritative
store, with a unique constraint, conditional update, or properly isolated transaction,
and test the losing interleaving. Treat a replayed webhook, reset token, or OAuth code
as a duplicate unless single use is proven. Verify signatures over exact raw bytes with
timestamp and event-identity replay bounds. Bound request size, parsing depth, decompressed
bytes, fan-out, concurrency, and expensive query cost before the resource is consumed.
[036 Idempotency](papers/primitives/036-idempotency.md),
[067 Abuse Protection](papers/cross-cutting/067-abuse-protection.md),
[049 Webhooks](papers/systems/049-webhooks.md)

## Supply chain, sandbox, and privileged execution

Pin and review dependencies, keep a lockfile, monitor advisories, and preserve build
provenance. A sandbox needs a separate identity, no ambient credentials, allowlisted
ingress and egress, finite CPU, memory, process, storage and time limits, clean teardown,
and a controlled supply chain. Validate plugin schemas, grants, and lifecycle callbacks;
test disablement and failure of the policy service. Prompt instructions are not a
security boundary: enforce restrictions in the runtime, operating system, policy engine,
or tool contract that actually executes the action.
[083 Service-to-Service Communication](papers/systems/083-service-to-service-communication.md),
[144 Untrusted Code Execution](papers/systems/144-untrusted-code-execution.md)

## Evidence

Test negative and adversarial cases at each sink, alternate encodings, cross-tenant
identifiers with valid authentication, stale grants, replayed artifacts, oversized and
malformed inputs, and dependency or policy-service outage. Review logs for secret and
personal-data leakage. Separate a confirmed defect from a hypothetical one: report a
speculative vulnerability as an evidence gap, never as a confirmed finding. Security
scores and favorable aggregate results cannot waive an unresolved critical blocker.

## Adaptive verification

Scope optional controls to protected assets, actors, policies and threat boundaries: OAuth/OIDC, MFA, sessions, API keys, service credentials, tenant isolation, encryption and rotation, signed webhooks, files, admin and AI tool authority, and regulatory duties. Verify applicable trust, least privilege, sensitive handling, abuse resistance, audit and recovery. Use reviewed policy tests with synthetic actors and test data, approved dependency tooling and redacted diagnostics; never reproduce exploits or run intrusive checks. A scanner's clean output cannot establish enforcement. [OWASP ASVS](https://owasp.org/www-project-application-security-verification-standard/) informs testable controls; [NIST SSDF](https://csrc.nist.gov/pubs/sp/800/218/final) informs secure verification throughout the lifecycle.

Discover only decision-relevant capabilities. Record `PRESENT`, `ABSENT`, `REQUIRED_BUT_MISSING`, `UNKNOWN`, `UNSUPPORTED` or `OUT_OF_SCOPE` when a capability profile is useful. For requirements, use `PASS` for sufficient evidence, `FAIL` for a demonstrated violation (including proven absence of a required control), `UNKNOWN` for insufficient evidence, and `NOT_APPLICABLE` only for a justified exclusion. Inaccessibility does not establish absence. Freeze material acceptance and evaluation criteria before comparison.

For substantial work, map the original requirement, normative strength and enforcement to candidate enforcement, expected benefit, potential regression, check and remaining uncertainty. Include affected business, security, compatibility, data, testing and operational obligations. Preserve unresolved behavior; ask only about consequential uncertainty or authority and carry on with independent checks.

Register each observation as it occurs: stable requirement ID, domain, applicability, expected behavior, method, evidence type, outcome, candidate/artifact locator, raw observations and limitations. Use `OBSERVED_FACT`, `STATIC_INSPECTION`, `DETERMINISTIC_TEST`, `RUNTIME_OBSERVATION`, `BENCHMARK_RESULT`, `SEMANTIC_REVIEW`, `USER_CONFIRMED_REQUIREMENT`, `RESEARCH_SUPPORTED_CLAIM`, `ASSUMPTION`, `ESTIMATE` or `PLANNED_CHECK`. A short note or table suffices; no shared service or mandatory file. Recover actual missing records and run remaining relevant checks you can safely execute; explain any blocked test and its effect on the conclusion.

Select checks yourself. Inspect scripts, hooks, targets, privileges, dependencies and data flow; run relevant trusted local tests, builds, checks or isolated fixtures within authority. Never run unknown scripts or hooks, expose secrets, or reproduce exploits. Do not automatically run destructive migrations, production writes or deployments, privileged operations, external tests outside scope, or unapproved paid workloads. If runtime checks are blocked, complete relevant static checks and keep runtime evidence unknown. Designs label unexecuted validation as planned.

For performance, identify the metric, unit, workload, environment, revision, hardware, configuration, cache state, method, sample count and limitations. Label static estimate, analytical model, local or integration benchmark, or production telemetry distinctly. Prefer median and supported tails, retain raw counts, and report correctness alongside performance. For matched conditions and a positive baseline, reduction (%) = 100 × (baseline − candidate) / baseline; throughput increase (%) = 100 × (candidate − baseline) / baseline. Withhold uplift on incompatible conditions, missing baselines or invalid denominators. No measurement or score waives a critical blocker.
