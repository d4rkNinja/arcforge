Required companion: `runtime-delivery` — Think Through Runtime & Delivery. Because deployment order, startup/readiness gates, and rollback/roll-forward mechanics are explicitly in scope, this is required, not merely recommended.

It receives:

- old/new artifact identities and the schema version read/write matrix;
- mixed-version compatibility and ordering constraints;
- the exact binary deployment sequence;
- startup dependency and readiness/health gates;
- migration gates plus rollback/roll-forward triggers.

`migration-evolution` remains responsible for schema compatibility and transition semantics; `runtime-delivery` owns pipeline, promotion, deployment, and runtime-gate mechanics.

Only `migration-evolution` is installed here. `runtime-delivery` is unavailable, so exact deployment mechanics and their validation must remain unresolved; no runtime or rollback evidence is claimed. `quality-release` is only recommended if compatibility, backfill, or cutover proof is also required.
