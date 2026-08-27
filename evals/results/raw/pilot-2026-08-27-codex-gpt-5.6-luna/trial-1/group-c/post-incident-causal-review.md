# Post-incident architecture review: credential-rotation outage

Mode inference: **Review**. The prompt requests closure, but the supplied material contains no change record, audit log, traces, alert timeline, operator transcript, or recovery measurements.

## Verdict and decision being gated

**INSUFFICIENT EVIDENCE — do not close the incident.** Confidence is high that blaming the operator and adding a reminder are not structural corrective actions; confidence is low about the factual causal chain because the incident evidence is absent. The phrase “an operator ran the wrong credential-rotation command” is a supplied claim, not an observed fact.

Decision being gated: whether the global outage is understood, structurally corrected, and safe to close. The accountable incident, platform, security, and service owners are not supplied.

## Architecture reconstruction (provisional)

The only stated path is `operator command → credential rotation → global outage`. Unknowns include whether credentials were environment-bound, whether one credential served multiple critical paths, how services loaded and cached them, whether revocation was immediate, and what rollback/failover existed. I will not fill those gaps with a diagram or claim that a particular dependency caused propagation.

## Evidence vector

| Gate | Protected condition | Evidence state | Required proof |
|---|---|---|---|
| A — Problem/fitness | Rotation preserves availability within a defined blast-radius and recovery objective | **Missing** | Critical-path inventory, availability target, acceptable impact, and rotation contract |
| B — State/boundaries | Credential scope, environment, ownership, service identity, and revocation semantics are explicit | **Missing** | Secret-manager audit/config, dependency map, service authorization and isolation |
| C — Failure/assurance | Wrong target, partial rotation, stale credential, and propagation are contained and recoverable | **Claimed trigger; other links missing** | Reconstructed timeline, traces, retry behavior, containment, recovery and reconciliation evidence |
| D — Delivery/operation | Rotation is staged, observable, reversible or forward-repairable, and operator-runbook driven | **Missing** | Change record, validation gates, rollback drill, RTO/RPO and runbook execution |
| E — Economics/evolution | Shared dependency and operational burden are owned and reviewed | **Missing** | Complexity Ledger, alternatives, cost, reversibility, lifetime, owner and review date |

## Causal chain to establish

| Link | Current classification | Evidence needed |
|---|---|---|
| Architecture decision | Unknown; perhaps shared credentials or shared critical dependency | deployment/configuration and topology history |
| Hidden dependency | Unknown | dependency traces and service inventory during the outage |
| Initiating trigger | **Claimed, not observed** | credential-manager audit, authenticated command record, exact target/environment |
| Propagation | Unknown | request/error/retry metrics, dependency health, queue/backlog and circuit state |
| Blast radius | **Claimed global outage, not measured here** | journey SLIs, affected tenants/services, start/end timestamps |
| Detection | Unknown | alert timeline and semantic checks |
| Recovery constraints | Unknown | operator transcript, rollback/failover actions, restoration and reconciliation times |
| Structural correction | None supplied | implemented control plus staged, failure-injected validation |

Separate the trigger from enabling conditions. Even if the command is confirmed, likely hypotheses to test—not findings—include environment ambiguity, a credential with global scope, absent least-privilege separation, no preview/dry run, missing staged synthetic validation, immediate revoke without overlap, shared failure-domain concentration, unbounded client retries, semantic detection lag, and an untested rollback. Replacing or retraining the operator leaves any surviving enabling condition available to another trigger.

## Critical blockers and smallest corrective conditions

1. **Critical — unsupported closure.** Obtain and preserve the change record, secret-manager audit, command transcript, dependency graph, traces, journey SLIs, alert timeline, and recovery records; reconstruct the chain with timestamps and mark unknowns.
2. **High — unsafe rotation control (if confirmed).** Bind commands to an explicit environment and allowlisted credential scope; show a diff/preview; require least privilege and separation of duties for global rotation; stage new credentials, run real-path synthetic checks, then revoke old credentials only after the gate passes.
3. **High — concentration/isolation.** Remove unrelated authentication, asset, or data paths from a shared credential failure domain, or prove bounded read-only/degraded behavior for each journey.
4. **High — recovery amplification.** Cap retry attempts/concurrency, propagate deadlines, stop replay after recovery, and reconcile unknown credential outcomes. Rehearse rollback or forward repair and record detect/mitigate/recover/understand times.
5. **Medium — detection and ownership.** Add semantic rotation validation, alerts tied to affected journeys, an on-call owner, runbook, kill/abort control, and a recurrence trigger.

## Adversarial second pass and metrics

I challenged the requested “be careful” control against a different operator, a different environment, a partial revoke, a stale service cache, a provider outage, and retry amplification. The verdict does not move: none is addressed by blame or a reminder. Governed control metrics may include rotation validation coverage and shared-dependency blast radius, each with exact numerator/denominator, source quality, confounders, owner, review, and retirement criteria. They must evaluate controls and system trends, never rank an operator or engineer.

## Approval conditions and status

Incident owner: evidence-backed causal review and no closure until the chain is complete. Platform/security owner: environment-bound, scoped, staged rotation with overlap and audit. Service owners: isolation or bounded degraded modes. Reliability owner: retry caps, semantic alerts, rollback/repair drill, and measured RTO/RPO. Architecture owner: Complexity Ledger and review trigger. All are **unrun/unverified** in this pilot. Positive evidence worth preserving is the operator transcript and all immutable audit/trace artifacts once collected; do not discard them in favor of a reminder.

