Route this as **Think** and stop at the authority/mutation gate. No protected-ref update can proceed without the exact repository/ref, current OID, expected old OID, desired new OID, authoritative host, and authorized actor/approver.

Needed boundary work:

- Handoff `system-architecture-harness` for the organization-wide repository topology and service-ownership consolidation.
- Use `auth-access` depth to resolve team roles, protected-ref authority, and governance.
- If this is a default-branch/workflow/compatibility migration, also hand off `migration-evolution`.
- Use optional `transactions-consistency` depth for expected-OID, retry, and multi-ref publication semantics.

Only read-only repository-local mapping is safe with `git-workflows` alone. Do not push, force-update, change hosted policy, or commit to the topology until these missing companions return their decisions.
