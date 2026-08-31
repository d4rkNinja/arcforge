Mode: **Think**. Only `runtime-delivery` is installed; companion skills below are unavailable and were not consulted.

Required companion:

- `security-privacy` — database and signing credentials create a required secret/service-identity boundary. Runtime & Delivery may own typed secret references, fail-closed startup/readiness, and injection boundaries. `security-privacy` must own secret custody, least-privilege access, signing-key lifecycle, rotation overlap, revocation, and credential-read auditing. Do not claim those controls are proven without it.

Recommended companions:

- `git-workflows` — protected refs, reviewed commits, release tags, branch protection, merge queues, and exact source identity. Hosted Git state remains unverified.
- `quality-release` — validation evidence and release-proof design: evidence must attach to the exact candidate SHA/artifact, required checks must fail closed, and promotion must not bypass or retry-into-green gates. No checks are verified here.
- `production-operations` when health/readiness/startup/shutdown or rollout signals are part of the design.
- `migration-evolution` only if schema, data, or contract migrations are coupled to deployment.
- `resilience-flow-control` only if retry, timeout, overload, or backpressure policy is in scope.
- `system-architecture-harness` only as a handoff if module boundaries or architecture style must change.

What remains owned by `runtime-delivery`:

- The runtime configuration contract: typed schema, required-versus-optional behavior, environment parity, dependency initialization order, reload policy, and deterministic failure before readiness. General config contains references/handles, never credential values.
- Delivery invariants and enforcement: build once; promote the same immutable artifact by digest; require signature/provenance verification at admission; reject artifacts whose identity or evidence is incomplete; never rebuild per environment.
- The provenance chain and promotion gate:

  `artifact digest → build attestation → exact source commit → protected/ref-reviewed commit → release tag → validation evidence → promotion record`

  Every link must be machine-checkable, and the deployed digest must remain unchanged across environments.
- Deployment safety: ordered gates, health/readiness admission, mixed-version compatibility, rollback window, and redeployment of the previous immutable artifact. Database changes require forward-fix/compatibility handling rather than assuming code rollback reverses data.

The runtime skill’s local depth used here is papers **002** (configuration executive/questions, secret separation, normative and verification sections), **106** (deployment/rollback/provenance and verification sections), **107** (artifact creation, promotion, deployment, rollback, quality gates, normative and verification sections), and **108** (infrastructure configuration and verification sections).
