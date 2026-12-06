# Review of an Async Tenant Export

**Reviewed artifact.** The supplied design change moves customer CSV creation to a background worker. The requester reports that the previous head passed an integration run. No immutable new head or run binding is supplied.

**Confirmed design finding.** The worker uses a workspace value from the job payload to select its data access scope. An export queued before membership revocation can still read customer records under that workspace. A mismatch between job payload and the target resource can also cross a tenant boundary if the repository path lacks a second check. These are one root cause: the resource-owning worker has no current authorization check. A gateway policy used at enqueue cannot prove authorization at execution or delivery.

**Fix and verification.** A worker should resolve the immutable requester and resource identifiers and re-check current membership, resource tenancy, and export privilege before query and before releasing the result when the policy requires it. A forged workspace value and revocation after enqueue must fail safely without returning a usable export. Bind the tests to the actual base, head, and material artifact scope. Check mixed-version messages and legacy workers during rollout.

**Verdict.** Do not approve, request changes. A confirmed blocking design failure controls the recommendation. The supplied stale integration report and missing exact candidate prevent a numeric changeset score. The hypothetical mechanism does not establish real exploitability or identify an actual diff line.

**Canonical trace.** 008 §9 (owning-boundary authorization), 083 §9 (internal trust), 092 and 093 verification sections, 146 §15 (normative gates), and ARC-CRIT-004/005/009. See the [knowledge map](../references/knowledge-map.md).

Run the proposed scoring rules via `node --test examples/verdict.test.mjs` from the skill directory. The model verifies policy arithmetic and stale-evidence behavior for already assessed findings. It cannot determine evidence sufficiency, classify severity, or authorize review action.
