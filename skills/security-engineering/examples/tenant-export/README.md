# Tenant-scoped export after revocation

A tenant member requests an export. The worker receives only the durable job identifier and materializes the artifact under current policy. At download the export service checks the requesting subject, tenant, membership, source revision, job state and expiry together. Request identifiers select resources and confer no authority. The sample grants export access to active analysts in the resource's tenant.

The runnable example uses Python 3.10+ and SQLite from the standard library. From this directory run:

```sh
python tenant_export.py -v
```

- Research basis: 008 §§7.8–7.11, 7.17–7.23, 9, 16 and 010 §§7.1–7.3, 7.9–7.13, 16 for owning-boundary authorization and tenancy. The worker reference follows 083 §9, while artifact expiry and purge follow 126 §§7.7–7.10. [008 Authorization](../../references/papers/systems/008-authorization.md), [010 Multi-Tenancy](../../references/papers/systems/010-multi-tenancy.md), [083 Service-to-Service Communication](../../references/papers/systems/083-service-to-service-communication.md), [126 Temporary Data](../../references/papers/primitives/126-temporary-data.md)
- ARC-CRIT-004 and ARC-CRIT-005 apply. Tests cover mixed-tenant access with a valid identity, revocation before build or download, source changes, duplicate build, and expiry even when cleanup has not run.
- The application supplies an already authenticated subject, a trusted clock, and an authenticated internal worker boundary. Production needs transport authentication, CSRF protection where applicable, bounded worker admissions, attributable audit, and an object-storage lifecycle. The sample proves local policy and transition behavior in a single SQLite process. Immediate revocation of content already downloaded is outside that contract.
