# Tool contracts, MCP, and bounded execution

Use this when a model can call tools, consume MCP servers, or delegate work to
another process. Paper 141 owns tool permissions and agent limits, 140 owns tool
calling and structured output, 144 owns untrusted execution, 145 owns extension
lifecycle, 083 owns service trust, and 036/052 own idempotency and retries.

## Treat every tool as a typed, owned capability

A tool definition is a versioned contract: stable name, purpose, typed input and
output schema, error taxonomy, side-effect class (read, write, external effect),
idempotency semantics, timeout, authorization scope, and owner. The schema is
necessary but not sufficient; the tool implementation validates arguments and
domain invariants again at its own boundary. Reject unknown fields, oversized
values, and identifiers the caller cannot reach.

Keep tools narrow. A generic shell, SQL, HTTP, or filesystem tool concentrates
authority and turns every prompt-injection path into full compromise. Prefer one
capability per operation with server-selected resources when the workload allows.
[140 §7.8-7.9](papers/systems/140-ai-llm-backend-fundamentals.md),
[141 §7.1-7.2](papers/systems/141-agent-execution.md)

## Authorization is not a schema check

Authorize each call as `(principal, action, resource, context) -> decision`, at
the owner of the resource. Derive the principal, tenant, and resource from
authenticated application state, never from model-supplied arguments. A valid
schema, a signed tool call, or a trusted model does not grant permission.
Re-authorize at execution time because approval and permissions can change while
the model is reasoning. Record the policy version and reason.

Human approval for consequential actions binds the actor, action, target,
normalized arguments, policy version, and expiry. Changing any bound argument
invalidates the approval. [141 §7.2](papers/systems/141-agent-execution.md),
[083 Service-to-Service Communication](papers/systems/083-service-to-service-communication.md)

## Bound the loop

Give the whole run an end-to-end deadline, then per-tool timeouts below it.
Propagate cancellation. Retry only failures known to be safe: reads, or writes
carrying a stable idempotency key with persisted outcome. A timeout on a mutation
is an unknown outcome until reconciled with the provider or tool's operation
record. Cap steps, tool calls, tokens, money, concurrency, and output size. Return
tool errors to the model as bounded data for at most a fixed number of repair
attempts, then stop or escalate.

[036 Idempotency](papers/primitives/036-idempotency.md),
[052 Retry Engineering](papers/primitives/052-retry-engineering.md),
[141 §7.7, 7.10](papers/systems/141-agent-execution.md)

## Sandbox and credential scope

Untrusted code or plugins run behind a real isolation boundary: separate identity,
no ambient credentials, allowlisted filesystem and network, CPU/memory/process and
wall-clock quotas, ephemeral state, and cleanup. Pass short-lived, audience-bound
capabilities from a broker instead of long-lived secrets in environment variables.
A prompt that says "do not read other tenants" is not a boundary.

[144 Untrusted Code Execution](papers/systems/144-untrusted-code-execution.md),
[145 Plugin and Extension Architecture](papers/systems/145-plugin-extension-architecture.md)

## MCP-specific review

The following is ArcForge engineering interpretation of the general rules above,
applied to Model Context Protocol integrations. Recheck the current specification.

- Inventory servers and pin their identity, transport, version, and configuration.
  A local stdio server inherits the launching user's filesystem and secrets; a
  remote HTTP server is an authenticated network dependency. Treat both as
  privileged code.
- Negotiate capabilities explicitly and tolerate a server that offers fewer tools
  after an update. Tool lists and descriptions can change: re-approve changes and
  do not let a description grant authority. A malicious or compromised server can
  poison descriptions, shadow another server's tool name, or return injected
  results. Namespace tools by server and keep descriptions out of the policy layer.
- Validate every result as untrusted data. Never execute a tool result as an
  instruction or code. Preserve server, tool, version, and call identity in
  provenance and audit records, with arguments and results hashed or redacted.
- For remote servers, enforce TLS validation, origin and redirect rules, and SSRF
  defenses on any server-supplied URL. Bound response size and parsing.
- Grant per-server and per-tool scopes. Revocation must take effect before the
  next call, not after a cached session expires.
- Log the initiating user, effective agent, server, tool, policy decision, approval,
  outcome, and latency without logging secrets or full payloads.

## Verification matrix

- Hostile arguments: cross-tenant ID, oversized payload, path traversal, shell metacharacters.
- Schema-valid but semantically invalid output: rejected server-side.
- Parallel calls: independent authorization, no lost update, deterministic conflict handling.
- Duplicate delivery and ambiguous timeout: exactly one logical effect after reconciliation.
- Permission or approval revoked mid-run: the next call is denied.
- Tool error loop: bounded then terminated with a visible reason.
- Sandbox escape attempts: network, metadata service, filesystem, fork bomb, secret inheritance.
- MCP server swap or tool-description change: detected and re-approved.
- Audit: actor, delegated authority, tool, policy version, and outcome are attributable.
