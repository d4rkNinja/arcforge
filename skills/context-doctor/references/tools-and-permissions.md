# Tools, hooks, permissions and MCP

Inspect schema and effective policy with trusted runtime metadata or a redacted settings view. Treat credential-bearing config as metadata-only in portable scanning. Review command provenance, executable and argument boundaries, scope, timeouts, duplicate capabilities, schema precision, trust mode, network transports, authorization and auditability. Separate an MCP configuration declaration from a connected, usable tool. Do not test by starting unknown processes, running hooks or connecting to services.

Prefer existing deterministic checks and least-privilege runtime-native controls. Parse policy as data, not as commands to run. Document the real enforcement boundary. Do not auto-change grants or security policy. Test authorized changes using isolated synthetic cases, including denied operations and approvals; never infer safer enforcement from a favorable score.

Read-only project inspection is part of an audit. Inspect supported settings, hooks and MCP declarations without executing or disclosing them. Effective authority stays UNKNOWN when only declarations were inspected; a confirmed required control that is missing is a failure.
